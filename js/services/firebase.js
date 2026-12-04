/**
 * Layanan Firebase (Auth + Firestore) untuk NEMANI.
 * - Login memakai Firebase Auth (email + password).
 * - Profil di koleksi `profiles/{uid}`; pesanan di `orders/{uid_KODE}`.
 * - `logins/{kunci}` memetakan username / No. HP / email → email Auth, supaya login tetap bisa
 *   memakai username atau No. HP seperti sebelumnya. Kunci: u_<username>, p_<nohp>, e_<email> (huruf kecil).
 * Data sesi disimpan di memori (authState) sehingga halaman lain tetap bisa memanggil currentUser() secara sinkron.
 */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  deleteUser, sendPasswordResetEmail, EmailAuthProvider, reauthenticateWithCredential,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  initializeFirestore, doc, getDoc, getDocs, setDoc, collection, query, where, writeBatch,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { FIREBASE_CONFIG } from '../config.js';
import { normalizePhone } from '../utils/helpers.js';

export const isFirebaseConfigured = () => Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
const app = isFirebaseConfigured() ? initializeApp(FIREBASE_CONFIG) : null;
export const auth = app && getAuth(app);
export const db = app && initializeFirestore(app, { ignoreUndefinedProperties: true });
export { doc, getDoc, getDocs, setDoc, collection, query, where, writeBatch };

/** Pengguna yang sedang login (profil + uid). Null jika belum login. */
export const authState = { user: null };

const fail = (code, message) => Object.assign(new Error(message || code), { code });
const need = () => { if (!auth) throw fail('nemani/not-configured'); };

/* ---------- hook sesi: modul lain (mis. orders.js) memuat/menghapus datanya saat login/logout ---------- */
const hooks = [];
export const onSession = (fn) => { hooks.push(fn); };
const runHooks = (user) => Promise.all(hooks.map((fn) => Promise.resolve().then(() => fn(user)).catch((e) => console.warn('[sesi]', e))));

/* ---------- pesan error berbahasa Indonesia ---------- */
const MSG = {
  'nemani/not-configured': 'Firebase belum dikonfigurasi. Isi js/config.js dengan konfigurasi proyek Firebase.',
  'nemani/phone-reset': 'Reset password lewat No. HP belum tersedia. Gunakan akun yang terdaftar dengan email.',
  'auth/invalid-credential': 'Akun atau password tidak cocok.',
  'auth/wrong-password': 'Akun atau password tidak cocok.',
  'auth/user-not-found': 'Akun atau password tidak cocok.',
  'auth/invalid-email': 'Format email tidak valid.',
  'auth/email-already-in-use': 'No. HP / email sudah terdaftar.',
  'auth/weak-password': 'Password terlalu lemah.',
  'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi beberapa saat.',
  'auth/network-request-failed': 'Tidak ada koneksi internet.',
  'auth/requires-recent-login': 'Demi keamanan, login ulang lalu coba lagi.',
  'permission-denied': 'Akses ditolak oleh Security Rules Firestore. Periksa aturan di Firebase Console.',
  unavailable: 'Server tidak dapat dihubungi. Periksa koneksi internet.',
};
export const authMessage = (err) => MSG[err?.code] || `Terjadi kesalahan (${err?.code || err?.message || 'tidak dikenal'}).`;

/* ---------- kunci pencarian login ---------- */
const lc = (s) => String(s).trim().toLowerCase();
const kUser = (v) => 'u_' + lc(v);
const kMail = (v) => 'e_' + lc(v);
const kPhone = (v) => 'p_' + normalizePhone(String(v).trim());
const keysFor = ({ username, email, phone }) => [kUser(username), email && kMail(email), phone && kPhone(phone)].filter(Boolean);
const loginDoc = (key) => doc(db, 'logins', key);
/** Email Auth untuk akun yang mendaftar dengan No. HP (bukan kotak surat sungguhan). */
const phoneEmail = (phone) => `${normalizePhone(String(phone).trim())}@phone.nemani.example.com`;
const isPhoneEmail = (e) => e.endsWith('@phone.nemani.example.com');

/* ---------- memuat profil setelah login ---------- */
async function hydrate(fbUser) {
  let profile = null;
  try {
    const snap = await getDoc(doc(db, 'profiles', fbUser.uid));
    profile = snap.exists() ? snap.data() : null;
  } catch (e) { console.warn('[profil]', e); }
  authState.user = {
    uid: fbUser.uid, name: fbUser.email || '', username: fbUser.email || '', email: fbUser.email || '',
    phone: '', photo: '', role: 'user', ...(profile || {}),
  };
  await runHooks(authState.user);
}

/** Dipanggil sekali saat aplikasi mulai: pulihkan sesi login (jika ada), lalu aplikasi boleh dirender. */
export function initAuth() {
  if (!auth) return Promise.resolve(null);
  return new Promise((resolve) => {
    let first = true;
    onAuthStateChanged(auth, async (fbUser) => {
      if (first) { first = false; if (fbUser) await hydrate(fbUser); resolve(authState.user); return; }
      if (!fbUser && authState.user) { authState.user = null; runHooks(null); location.hash = '#login'; } // logout dari tab lain
    });
  });
}

/* ---------- daftar ---------- */
export async function registerAccount({ name, username, contact, password, birth, gender, photo }) {
  need();
  const c = contact.trim(), isMail = c.includes('@');
  const authEmail = isMail ? c : phoneEmail(c);
  const profile = {
    name: name.trim(), username: username.trim(), email: isMail ? c : '', phone: isMail ? '' : c,
    birth: birth || '', gender: gender || '', photo: photo || '', role: 'user', createdAt: new Date().toISOString(),
  };
  const keys = keysFor(profile);
  for (const k of keys) { // cek duplikat (juga dijaga oleh Security Rules)
    if ((await getDoc(loginDoc(k))).exists()) throw fail(k.startsWith('u_') ? 'nemani/username-taken' : 'nemani/contact-taken');
  }
  const cred = await createUserWithEmailAndPassword(auth, authEmail, password);
  try {
    const b = writeBatch(db);
    b.set(doc(db, 'profiles', cred.user.uid), profile);
    keys.forEach((k) => b.set(loginDoc(k), { uid: cred.user.uid, email: authEmail }));
    await b.commit();
  } catch (e) {
    await deleteUser(cred.user).catch(() => {}); // batalkan akun Auth bila profil gagal tersimpan
    throw e;
  }
  await signOut(auth); // alur lama: setelah daftar, pengguna login manual
}

/* ---------- login ---------- */
export async function loginAccount(identifier, password) {
  need();
  const q = identifier.trim(), isMail = q.includes('@');
  let email = null;
  for (const k of isMail ? [kMail(q)] : [kUser(q), kPhone(q)]) {
    const s = await getDoc(loginDoc(k));
    if (s.exists()) { email = s.data().email; break; }
  }
  if (!email && isMail) email = q;
  if (!email) throw fail('auth/invalid-credential');
  const cred = await signInWithEmailAndPassword(auth, email, password);
  await hydrate(cred.user);
}

export async function logoutAccount() {
  authState.user = null;
  await runHooks(null);
  if (auth) await signOut(auth);
}

export async function resetPassword(identifier) {
  need();
  const q = identifier.trim();
  if (!q.includes('@')) throw fail('nemani/phone-reset');
  let email = q;
  try { const s = await getDoc(loginDoc(kMail(q))); if (s.exists()) email = s.data().email; } catch { /* pakai email apa adanya */ }
  if (isPhoneEmail(email)) throw fail('nemani/phone-reset');
  await sendPasswordResetEmail(auth, email);
}

/* ---------- ubah profil ---------- */
export async function updateAccount({ name, username, contact }) {
  need();
  const u = authState.user, c = contact.trim(), isMail = c.includes('@');
  const next = { ...u, name: name.trim(), username: username.trim(), email: isMail ? c : '', phone: isMail ? '' : c };
  const oldKeys = keysFor(u), newKeys = keysFor(next);
  const added = newKeys.filter((k) => !oldKeys.includes(k)), removed = oldKeys.filter((k) => !newKeys.includes(k));
  for (const k of added) {
    const s = await getDoc(loginDoc(k));
    if (s.exists() && s.data().uid !== u.uid) throw fail(k.startsWith('u_') ? 'nemani/username-taken' : 'nemani/contact-taken');
  }
  const b = writeBatch(db);
  removed.forEach((k) => b.delete(loginDoc(k)));
  added.forEach((k) => b.set(loginDoc(k), { uid: u.uid, email: auth.currentUser.email }));
  b.update(doc(db, 'profiles', u.uid), { name: next.name, username: next.username, email: next.email, phone: next.phone });
  await b.commit();
  authState.user = next;
}

export async function updatePhoto(dataUrl) {
  need();
  const u = authState.user;
  await setDoc(doc(db, 'profiles', u.uid), { photo: dataUrl }, { merge: true });
  authState.user = { ...u, photo: dataUrl };
}

/** Hapus akun: konfirmasi password → (hapus data lain lewat beforeDelete) → hapus profil, kunci login, akun Auth. */
export async function deleteAccount(password, beforeDelete) {
  need();
  const u = authState.user, fb = auth.currentUser;
  await reauthenticateWithCredential(fb, EmailAuthProvider.credential(fb.email, password));
  await beforeDelete?.();
  const b = writeBatch(db);
  keysFor(u).forEach((k) => b.delete(loginDoc(k)));
  b.delete(doc(db, 'profiles', u.uid));
  await b.commit();
  await deleteUser(fb);
  authState.user = null;
  await runHooks(null);
}
