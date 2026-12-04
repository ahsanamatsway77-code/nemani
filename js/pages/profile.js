import { go } from '../router.js';
import { store } from '../utils/storage.js';
import { $, $$, toast } from '../utils/helpers.js';
import { rules, setError } from '../utils/validation.js';
import { icon, img, bottomNav, modal, avatarSVG } from '../components.js';
import { currentUser } from '../utils/session.js';
import { getOrders, deleteAllOrders } from '../utils/orders.js';
import { updateAccount, updatePhoto, logoutAccount, deleteAccount, authMessage } from '../services/firebase.js';

const me = currentUser;
const phoneText = (p) => (/^0\d{3}\d{4}\d{3,5}$/.test(p) ? p.replace(/^(\d{4})(\d{4})(\d+)$/, '$1 $2 $3') : p);
const item = (id, ico, label, extra = '', danger = false) => `<li><button type="button" class="mi ${danger ? 'danger' : ''}" id="${id}" ${id === 'm-lang' ? 'aria-expanded="false"' : ''}>${icon(ico)}<span>${label}</span>${extra}${icon(id === 'm-lang' ? 'chevD' : 'chevR', 'mc')}</button></li>`;

const PRIVACY = `<p>Ringkasan untuk versi frontend NEMANI (draf, belum final):</p><ul><li>Data akun dan pesanan disimpan di Firebase (Google Cloud); ulasan dan percakapan masih tersimpan di peramban perangkat ini.</li><li>Foto KTP hanya dipakai untuk validasi di formulir dan tidak disimpan.</li><li>Password dikelola oleh Firebase Authentication dan tidak dapat dibaca oleh NEMANI.</li><li>Menghapus akun menghapus profil dan pesanan dari server serta ulasan/percakapan dari perangkat ini.</li></ul>`;
const TERMS = `<p>Ringkasan ketentuan layanan (draf, belum final):</p><ul><li>Pembatalan gratis hingga 24 jam sebelum jadwal.</li><li>Pesanan diproses setelah konfirmasi dan pembayaran.</li><li>Pembayaran pada versi ini adalah simulasi dan bukan transaksi sungguhan.</li><li>Ketentuan lengkap akan ditetapkan oleh tim NEMANI sebelum peluncuran.</li></ul>`;

function editProfile(u, redraw) {
  modal({ title: 'Edit Profil', html: `<form id="ef" novalidate>
    ${[['en', 'Nama Lengkap', u.name, 'name'], ['eu', 'Username', u.username, 'username'], ['ec', 'Email atau No. HP', u.email || u.phone, 'email']].map(([id, l, v, a]) => `<div class="field"><label for="${id}" class="lbl">${l}</label><input id="${id}" class="inp2" value="${v}" autocomplete="${a}"><p class="err" role="alert"></p></div>`).join('')}</form>`,
    actions: [{ label: 'Batal' }, { label: 'Simpan', primary: true, onClick: (dlg) => {
      const [n, un, c] = ['#en', '#eu', '#ec'].map((s) => dlg.querySelector(s));
      const e = [[n, rules.name(n.value)], [un, rules.username(un.value)], [c, rules.contact(c.value)]];
      e.forEach(([el, m]) => setError(el, m)); const bad = e.find(([, m]) => m); if (bad) { bad[0].focus(); return false; }
      (async () => {
        try { await updateAccount({ name: n.value, username: un.value, contact: c.value }); dlg.close(); toast('Profil diperbarui.'); redraw(); }
        catch (err) {
          if (err.code === 'nemani/username-taken') setError(un, 'Username sudah dipakai.');
          else if (err.code === 'nemani/contact-taken') setError(c, 'No. HP / email sudah terdaftar.');
          else toast(authMessage(err));
        }
      })();
      return false; // dialog ditutup manual setelah penyimpanan berhasil
    } }] });
}

export default {
  title: () => 'Akun',
  render() {
    const u = me(); if (!u) return `<div class="shell"><section class="screen main"><h1 class="pagetitle">Akun</h1><p style="margin:16px 0">Sesi berakhir. Silakan login kembali.</p><a class="btn btn--ghost" href="#/login">Ke Login</a></section></div>`;
    return `<div class="shell"><section class="screen main account"><div class="center"><img class="logo-h sm" src="${img('logo/logo-header.png')}" alt="NEMANI — Ke Mana Aja, NEMANI Ada"></div>
    <h1 class="pagetitle ttl">Akun</h1>
    <section class="prof" aria-label="Profil"><label class="avatar2" for="pf" aria-label="Ganti foto profil">${u.photo ? `<img src="${u.photo}" alt="Foto profil ${u.name}">` : avatarSVG}<span class="cam">${icon('camera')}</span></label><input id="pf" type="file" accept="image/*" class="sr">
      <div class="pi"><b>${u.name}</b><span>@${u.username}</span>${u.email ? `<p>${icon('mail')}${u.email}</p>` : ''}${u.phone ? `<p>${icon('phoneH')}${phoneText(u.phone)}</p>` : ''}${u.birth ? `<p>${icon('calendar')}${u.birth.split('-').reverse().join('/')}${u.gender ? ' · ' + u.gender : ''}</p>` : ''}</div>
      <button type="button" class="editb" id="edit">${icon('pencil')}Edit Profil</button></section>
    <ul class="menul">${item('m-lang', 'globe', 'Pengaturan Bahasa', '<span class="pillb">Bahasa Indonesia</span>')}
      <li id="lang-p" class="langp" hidden><label class="radio"><input type="radio" name="lg" checked><span>Bahasa Indonesia</span></label><p class="muted2">Bahasa lain belum tersedia pada versi ini.</p></li>
      ${item('m-rev', 'starO', 'Riwayat Ulasan')}${item('m-help', 'headset', 'Pusat Bantuan')}${item('m-priv', 'shield', 'Kebijakan Privasi')}${item('m-terms', 'doc', 'Syarat dan Ketentuan')}${item('m-del', 'trash', 'Hapus Akun', '', true)}</ul>
    <button type="button" class="logout" id="m-out">${icon('logout')}Logout</button>${bottomNav('/account')}</section></div>`;
  },

  mount(root) {
    const u = me(); if (!u) return;
    const redraw = () => { const r = document.querySelector('#app'); r.innerHTML = this.render(); this.mount(r); };
    $('#edit', root).addEventListener('click', () => editProfile(u, redraw));
    $('#pf', root).addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return; const m = rules.image(f);
      if (m) return toast(m); if (f.size > 150 * 1024) return toast('Foto profil maksimal 150 KB agar muat di penyimpanan perangkat.');
      const r = new FileReader(); r.onload = async () => { try { await updatePhoto(r.result); toast('Foto profil diperbarui.'); redraw(); } catch (err) { toast(authMessage(err)); } }; r.readAsDataURL(f);
    });
    const lang = $('#m-lang', root), lp = $('#lang-p', root);
    lang.addEventListener('click', () => { lp.hidden = !lp.hidden; lang.setAttribute('aria-expanded', !lp.hidden); });
    $('#m-rev', root).addEventListener('click', () => { const mine = getOrders().map((o) => o.code), rs = store.get('reviews', []).filter((r) => mine.includes(r.code));
      modal({ title: 'Riwayat Ulasan', actions: [{ label: 'Tutup', primary: true }], html: rs.length ? `<ul class="rvl">${[...rs].reverse().map((r) => `<li><b>${r.dest}</b><span>${'&#9733;'.repeat(r.rating)}${'&#9734;'.repeat(5 - r.rating)} <small class="sr">${r.rating} dari 5</small></span><p>${r.text ? r.text.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c])) : '(tanpa komentar)'}</p></li>`).join('')}</ul>` : '<p>Belum ada ulasan. Ulasan dapat ditulis dari menu Aktivitas setelah perjalanan selesai.</p>' }); });
    $('#m-help', root).addEventListener('click', () => modal({ title: 'Pusat Bantuan', html: '<p>Butuh bantuan dengan pesanan atau pembayaran? Hubungi tim admin NEMANI melalui menu Chat.</p>', actions: [{ label: 'Tutup' }, { label: 'Buka Chat Admin', primary: true, onClick: () => { go('/chat'); } }] }));
    $('#m-priv', root).addEventListener('click', () => modal({ title: 'Kebijakan Privasi', html: PRIVACY, actions: [{ label: 'Tutup', primary: true }] }));
    $('#m-terms', root).addEventListener('click', () => modal({ title: 'Syarat dan Ketentuan', html: TERMS, actions: [{ label: 'Tutup', primary: true }] }));
    $('#m-out', root).addEventListener('click', async () => { await logoutAccount(); toast('Anda telah logout.'); go('/login'); });
    $('#m-del', root).addEventListener('click', () => modal({ title: 'Hapus Akun?', html: `<p>Akun <b>@${u.username}</b> beserta pesanan, ulasan, dan percakapan akan dihapus. Tindakan ini tidak dapat dibatalkan.</p><div class="field" style="margin-top:12px"><label for="dp" class="lbl">Konfirmasi dengan password</label><input id="dp" type="password" class="inp2" autocomplete="current-password"><p class="err" role="alert"></p></div>`,
      actions: [{ label: 'Batal' }, { label: 'Ya, Hapus Akun', primary: true, danger: true, onClick: (dlg) => {
        const pw = dlg.querySelector('#dp'); if (!pw.value) { setError(pw, 'Isi password untuk konfirmasi.'); pw.focus(); return false; }
        (async () => {
          try {
            await deleteAccount(pw.value, () => deleteAllOrders());
            ['booking', 'favs'].forEach((k) => store.remove(k)); dlg.close(); toast('Akun dihapus.'); go('/login');
          } catch (err) { setError(pw, authMessage(err)); }
        })();
        return false;
      } }] }));
  },
};
