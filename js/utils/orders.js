import { store } from './storage.js';
import { toast } from './helpers.js';
import { currentUser } from './session.js';
import { db, onSession, doc, setDoc, getDocs, collection, query, where, writeBatch } from '../services/firebase.js';

/**
 * Pesanan disimpan di Firestore (`orders/{uid_KODE}`) dan di-cache di memori setelah login,
 * sehingga getOrders()/getOrder()/saveOrder() tetap sinkron dan halaman lain tidak perlu diubah.
 */
let cache = [];
const docRef = (uid, code) => doc(db, 'orders', `${uid}_${code}`);

// Muat pesanan milik pengguna saat login / pulihkan sesi; kosongkan saat logout.
onSession(async (user) => {
  cache = [];
  if (!user) return;
  const snap = await getDocs(query(collection(db, 'orders'), where('ownerUid', '==', user.uid)));
  cache = snap.docs.map((d) => d.data());
});

/** Pesanan milik pengguna yang sedang login. */
export const getOrders = () => [...cache];
export const getOrder = (code) => cache.find((o) => o.code === code);

export function saveOrder(o) {
  const u = currentUser();
  if (!u) return false;
  const rec = JSON.parse(JSON.stringify({ ...o, owner: o.owner || u.username, ownerUid: u.uid })); // buang nilai undefined
  const i = cache.findIndex((x) => x.code === rec.code);
  if (i < 0) cache.push(rec); else cache[i] = rec;
  setDoc(docRef(u.uid, rec.code), rec).catch((e) => {
    console.error('[pesanan] gagal disimpan', e);
    toast('Pesanan belum tersimpan ke server. Periksa koneksi lalu coba lagi.');
  });
  return true;
}

export function newCode() {
  let c; do { c = 'NM-' + (Math.floor(Math.random() * 9000) + 1000); } while (cache.some((o) => o.code === c));
  return c;
}
export const SHORT_NEED = { 'Tunanetra atau gangguan penglihatan': 'Tunanetra', 'Tunarungu atau gangguan pendengaran': 'Tunarungu', 'Disabilitas fisik atau pengguna kursi roda': 'Disabilitas fisik' };
export const needText = (list) => list.map((a) => SHORT_NEED[a] || a).join(', ');

/** Status turunan dari waktu nyata & pembayaran. */
export function statusOf(o) {
  const now = new Date();
  if (!o.paid) return new Date(o.expiresAt) < now ? 'Dibatalkan' : 'Menunggu Pembayaran';
  const s = new Date(`${o.date}T${o.start}`), e = new Date(`${o.date}T${o.end}`);
  return now < s ? 'Mendatang' : now <= e ? 'Berlangsung' : 'Selesai';
}

/** Hapus semua pesanan milik pengguna (Firestore) + ulasan/chat lokal terkait. Dipakai saat Hapus Akun. */
export async function deleteAllOrders() {
  const u = currentUser();
  const mine = cache.map((o) => o.code);
  if (u) {
    for (let i = 0; i < mine.length; i += 400) {
      const b = writeBatch(db);
      mine.slice(i, i + 400).forEach((code) => b.delete(docRef(u.uid, code)));
      await b.commit();
    }
  }
  store.set('reviews', store.get('reviews', []).filter((r) => !mine.includes(r.code)));
  mine.forEach((c) => store.remove('chat:guide:' + c));
  if (u) store.remove('chat:admin:' + u.username);
  cache = [];
}
