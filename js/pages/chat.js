import { $, $$, toast, clock, dot, formatDate, parseISO } from '../utils/helpers.js';
import { icon, img, bottomNav, avatarSVG } from '../components.js';
import { getGuide, placeOf, SHORT } from '../data.js';
import { getOrders, getOrder, statusOf } from '../utils/orders.js';
import { keyGuide, keyAdmin, getThread, addMessage, clearThread, syncOrderMessages } from '../utils/chatStore.js';

const QUICK = ['Baik, siap!', 'Mohon ditunggu', 'Terima Kasih!'];
const esc = (s) => s.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
const LOCKED = ['Selesai', 'Dibatalkan'];

/** Pesanan yang boleh dichat dengan pemandu: sudah dibayar. Urut: berlangsung, mendatang, selesai. */
const chatOrders = () => {
  const rank = { Berlangsung: 0, Mendatang: 1, Selesai: 2 };
  return getOrders().filter((o) => o.paid).sort((a, b) => rank[statusOf(a)] - rank[statusOf(b)] || b.date.localeCompare(a.date));
};

/** Foto dikecilkan (maks 800 px, JPEG) lalu disimpan sebagai data URL agar tetap ada setelah dimuat ulang. */
const shrink = (file) => new Promise((ok, fail) => {
  const u = URL.createObjectURL(file), im = new Image();
  im.onload = () => {
    const k = Math.min(1, 800 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
    cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
    cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); ok(cv.toDataURL('image/jpeg', 0.7));
  };
  im.onerror = () => { URL.revokeObjectURL(u); fail(); }; im.src = u;
});

const dayLabel = (iso) => { const d = new Date(iso), t = new Date(); return d.toDateString() === t.toDateString() ? 'Hari ini' : formatDate(d); };
const bubble = (m, who) => {
  if (m.sys) return `<li class="sys"><span class="sys-label">PEMBERITAHUAN OTOMATIS · SISTEM</span><p>${esc(m.text)}</p><time>${dot(clock(new Date(m.at)))}</time></li>`;
  const body = m.photo ? `<img class="mphoto" src="${m.photo}" alt="Foto yang dikirim">` : `<p class="bub">${esc(m.text)}</p>`;
  return `<li class="msg ${m.me ? 'me' : 'them'}">${m.me ? '' : `<span class="av">${who.img ? `<img src="${who.img}" alt="">` : avatarSVG}</span>`}<div class="mb">${body}<time>${dot(clock(new Date(m.at)))}</time></div>${m.me ? `<span class="av">${avatarSVG}</span>` : ''}</li>`;
};

export default {
  title: () => 'Chat',
  render() {
    return `<div class="shell"><section class="screen main chat">
    <div class="chead"><img class="logo-h sm" src="${img('logo/logo-header.png')}" alt="NEMANI — Ke Mana Aja, NEMANI Ada"><h1 class="pagetitle">Chat</h1></div>
    <div class="ctabs" role="tablist" aria-label="Jenis percakapan"><button type="button" role="tab" data-k="guide" aria-selected="true">${icon('users')}Chat Pemandu</button>
      <button type="button" role="tab" data-k="admin" aria-selected="false">${icon('chat')}Chat Admin${icon('verified', 'vf')}</button></div>
    <div class="ordbar" id="ordbar"><label class="sr" for="ord">Pilih pesanan</label><select id="ord"></select><a class="ordlink" id="ordlink" href="#/activity">Lihat di Aktivitas${icon('chevR')}</a></div>
    <div class="cwho"><span class="av big"><img id="who-img" src="" alt=""></span>
      <div class="wn"><b id="who"></b><span id="who-s"></span></div>
      <div class="menuw"><button type="button" class="ib" id="more" aria-label="Menu percakapan" aria-expanded="false" aria-haspopup="true">${icon('dots')}</button><div class="menu" id="menu" hidden><button type="button" id="clear">Hapus percakapan</button></div></div></div>
    <div class="msgs" id="msgs" role="log" aria-live="polite" aria-label="Percakapan"><ul id="list"></ul><p class="empty" id="empty" hidden></p></div>
    <aside class="cnote" id="cnote" role="note"><b>MODE DEMO — BELUM TERHUBUNG KE SERVER</b><span>Pesan yang diketik hanya tersimpan di browser/perangkat ini. Pesan tidak dikirim ke pemandu atau admin. Pemberitahuan otomatis dari sistem selalu diberi label.</span></aside>
    <div class="quick" id="quick"><h2>${icon('bolt')}Pesan Cepat</h2><div class="qs">${QUICK.map((q) => `<button type="button" data-q="${q}">${q}</button>`).join('')}</div></div>
    <form class="comp" id="cf"><label class="ib clipb" for="cfile" aria-label="Lampirkan foto">${icon('clip')}</label><input type="file" id="cfile" accept="image/*" class="sr">
      <div class="inp"><label class="sr" for="ci">Ketik pesan</label><input id="ci" type="text" placeholder="Ketik pesan...." autocomplete="off" maxlength="500">
        <button type="button" class="ib sm" id="emo" aria-label="Sisipkan emoji">${icon('smile')}</button><label class="ib sm" for="cfile2" aria-label="Kirim foto kamera">${icon('camera')}</label><input type="file" id="cfile2" accept="image/*" capture="environment" class="sr"></div>
      <button type="submit" class="mic sendb" id="send" aria-label="Kirim pesan">${icon('send')}</button></form>
    ${bottomNav('/chat')}</section></div>`;
  },

  mount(root, path, params) {
    syncOrderMessages();
    const orders = chatOrders();
    let kind = 'guide', code = (params.code && orders.some((o) => o.code === params.code) ? params.code : orders[0]?.code) || '';
    if (params.code && !getOrder(params.code)) toast('Pesanan tidak ditemukan di akunmu.');

    const ord = $('#ord', root), list = $('#list', root), box = $('#msgs', root), input = $('#ci', root), empty = $('#empty', root);
    ord.innerHTML = orders.map((o) => `<option value="${o.code}">${o.code} · ${SHORT[o.destId]} · ${formatDate(parseISO(o.date))} · ${statusOf(o)}</option>`).join('');
    ord.value = code;

    const cur = () => (kind === 'admin' ? { key: keyAdmin(), order: null } : { key: code ? keyGuide(code) : null, order: code ? getOrder(code) : null });
    const setComposer = (on, why = '') => {
      ['#ci', '#send', '#emo', '#cfile', '#cfile2'].forEach((s) => ($(s, root).disabled = !on));
      $$('[data-q]', root).forEach((b) => (b.disabled = !on));
      input.placeholder = on ? 'Ketik pesan....' : why;
    };

    const draw = () => {
      const { key, order } = cur(), g = order && getGuide(order.guideId);
      $('#ordbar', root).hidden = kind === 'admin' || !orders.length;
      $('#ordlink', root).setAttribute('href', '#/activity');
      $('#who', root).textContent = kind === 'admin' ? 'Admin NEMANI' : g ? g.name : 'Pemandu';
      $('#who-img', root).src = kind === 'admin' ? img('logo/logo-full.png') : g ? img(`guides/${g.id}.jpg`) : img('logo/logo-header.png');
      $('#who-s', root).textContent = kind === 'admin' ? 'Bantuan pesanan dan pembayaran' : order ? `${order.code} · ${placeOf(order.destId).name}` : '';
      const msgs = key ? getThread(key) : [], who = { img: kind === 'admin' ? img('logo/logo-full.png') : g && img(`guides/${g.id}.jpg`) };
      let last = '', html = '';
      msgs.forEach((m) => { const d = dayLabel(m.at); if (d !== last) { html += `<li class="day">${d}</li>`; last = d; } html += bubble(m, who); });
      list.innerHTML = html;
      const noGuide = kind === 'guide' && !orders.length;
      empty.hidden = !noGuide && msgs.length > 0;
      empty.innerHTML = noGuide ? 'Chat pemandu aktif setelah pesanan dibayar.<br><a href="#/explore">Mulai dari Jelajah</a>' : 'Belum ada pesan.';
      const lock = kind === 'guide' && order && LOCKED.includes(statusOf(order));
      if (noGuide) setComposer(false, 'Belum ada pesanan berbayar'); else if (lock) setComposer(false, `Pesanan ${statusOf(order).toLowerCase()}, chat hanya dibaca`); else setComposer(true);
      box.scrollTop = box.scrollHeight;
    };

    const send = (m) => {
      const { key } = cur(); if (!key) return;
      if (!addMessage(key, { me: true, ...m })) toast('Penyimpanan penuh. Hapus percakapan lama atau pakai foto lebih kecil.');
      draw();
    };

    $$('[role=tab]', root).forEach((t) => t.addEventListener('click', () => { kind = t.dataset.k; $$('[role=tab]', root).forEach((x) => x.setAttribute('aria-selected', x === t)); draw(); }));
    ord.addEventListener('change', () => { code = ord.value; draw(); });
    $('#cf', root).addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (!v) return input.focus(); input.value = ''; send({ text: v }); input.focus(); });
    $$('[data-q]', root).forEach((b) => b.addEventListener('click', () => send({ text: b.dataset.q })));
    ['#cfile', '#cfile2'].forEach((s) => $(s, root).addEventListener('change', async (e) => {
      const f = e.target.files[0]; e.target.value = '';
      if (!f) return; if (!f.type.startsWith('image/')) return toast('File harus berupa gambar.'); if (f.size > 8 * 1024 * 1024) return toast('Ukuran gambar maksimal 8 MB.');
      try { send({ photo: await shrink(f) }); } catch { toast('Gambar tidak dapat dibaca.'); }
    }));
    $('#emo', root).addEventListener('click', () => { input.value += '\u{1F60A}'; input.focus(); });
    const more = $('#more', root), menu = $('#menu', root);
    const close = () => { menu.hidden = true; more.setAttribute('aria-expanded', 'false'); };
    more.addEventListener('click', (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; more.setAttribute('aria-expanded', !menu.hidden); });
    menu.addEventListener('keydown', (e) => e.key === 'Escape' && (close(), more.focus()));
    $('#clear', root).addEventListener('click', () => { const { key } = cur(); if (key) clearThread(key); syncOrderMessages(); draw(); close(); toast('Percakapan dihapus. Catatan status pesanan dibuat ulang.'); });
    document.addEventListener('click', close, { once: true });
    draw();
  },
};
