import { go, back } from '../router.js';
import { store } from '../utils/storage.js';
import { $, $$, toast, formatDate, parseISO, dot } from '../utils/helpers.js';
import { icon, img, bottomNav, modal } from '../components.js';
import { placeOf, getGuide, SHORT, fmtDist } from '../data.js';
import { getOrders, statusOf, needText } from '../utils/orders.js';
import { syncOrderMessages } from '../utils/chatStore.js';
import { rupiah } from '../utils/pricing.js';

const TABS = [['Semua', null], ['Mendatang', 'cal'], ['Selesai', 'check'], ['Dibatalkan', 'x']];
const BADGE = { Berlangsung: ['live', 'bolt'], Mendatang: ['up', 'cal'], Selesai: ['done', 'check'], Dibatalkan: ['cancel', 'x'], 'Menunggu Pembayaran': ['wait', 'clock'] };
const ORDER = { Berlangsung: 0, 'Menunggu Pembayaran': 1, Mendatang: 2, Selesai: 3, Dibatalkan: 4 };
const inTab = (st, tab) => tab === 'Semua' || (tab === 'Mendatang' && ['Mendatang', 'Berlangsung', 'Menunggu Pembayaran'].includes(st)) || st === tab;
let tick;
const reviews = () => store.get('reviews', []);

const card = (o) => {
  const st = statusOf(o), d = placeOf(o.destId), g = getGuide(o.guideId), [bc, bi] = BADGE[st], rev = reviews().some((r) => r.code === o.code);
  return `<li class="acard"><article aria-label="${d.name}, ${st}">
    <div class="ahead"><img src="${img(d.card)}" alt="Foto ${d.name}" loading="lazy"><div class="ainfo"><h3>${d.name}</h3><p class="ocode">${o.code}</p>
      <p>${icon('cal')}${formatDate(parseISO(o.date))}</p><p>${icon('clock')}${dot(o.start)} - ${dot(o.end)}</p><p>${icon('userf')}${g.name}</p></div>
      <span class="b2 ${bc}">${icon(bi)}${st}</span></div>
    ${st === 'Berlangsung' ? `<div class="live"><h4>${icon('pin')}Panduan Aktif Lokasi</h4><div class="lmap"><img src="${img('backgrounds/map-active.jpg')}" alt="Peta titik pertemuan ${o.meeting} ${SHORT[o.destId]}">
      <span class="compass">${icon('compass')}</span><span class="tip">${o.meeting} ${SHORT[o.destId]}</span></div><p class="wait">${icon('alert')}Tunggu kedatangan pemandu di titik pertemuan.</p></div>` : ''}
    <div class="abtns">${st === 'Selesai' ? `<button type="button" class="abtn" data-act="review" data-code="${o.code}" ${rev ? 'disabled' : ''}>${icon('star')}${rev ? 'Sudah Diulas' : 'Berikan Ulasan'}</button>` : ''}
      ${o.paid && st !== 'Dibatalkan' ? `<button type="button" class="abtn" data-act="chat" data-code="${o.code}">${icon('chat')}Chat Pemandu</button>` : ''}
      ${st === 'Menunggu Pembayaran' ? `<button type="button" class="abtn" data-act="pay" data-code="${o.code}">Lanjutkan Pembayaran</button>` : ''}
      <button type="button" class="abtn" data-act="detail" data-code="${o.code}">Lihat Detail Pesanan</button></div></article></li>`;
};

function detail(o) {
  const d = placeOf(o.destId), g = getGuide(o.guideId), p = o.pricing;
  modal({ title: `Detail Pesanan ${o.code}`, actions: [{ label: 'Tutup', primary: true }], html: `<dl class="dl2">
    <dt>Destinasi</dt><dd>${d.name}</dd><dt>Pemandu</dt><dd>${g.name}</dd><dt>Tanggal</dt><dd>${formatDate(parseISO(o.date))}</dd><dt>Waktu</dt><dd>${dot(o.start)} - ${dot(o.end)}</dd>
    <dt>Jumlah orang</dt><dd>${o.people}</dd><dt>Titik pertemuan</dt><dd>${o.meeting}</dd><dt>Aksesibilitas</dt><dd>${needText(o.access)}</dd><dt>Catatan</dt><dd></dd>
    <dt>Dibuat</dt><dd>${new Date(o.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</dd>${o.paidAt ? `<dt>Dibayar</dt><dd>${new Date(o.paidAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</dd>` : ''}<dt>Status</dt><dd>${statusOf(o)}</dd><dt>Total</dt><dd>${p ? rupiah(o.total ?? p.total) : 'Tidak tersedia'}</dd></dl>`,
    onOpen: (dlg) => { dlg.querySelectorAll('dd')[7].textContent = o.note || '-'; } });
}
function review(o, redraw) {
  let rating = 0;
  modal({ title: `Ulasan ${placeOf(o.destId).name}`, html: `<div class="stars" role="radiogroup" aria-label="Beri bintang">${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-checked="false" aria-label="${n} bintang" data-n="${n}">${icon('star')}</button>`).join('')}</div>
    <label class="sr" for="rv">Tulis ulasan</label><textarea id="rv" class="notebox" rows="4" maxlength="300" placeholder="Ceritakan pengalaman perjalananmu"></textarea><p class="err" id="rv-e" role="alert" style="display:block;min-height:18px"></p>`,
    actions: [{ label: 'Batal' }, { label: 'Kirim', primary: true, onClick: (dlg) => {
      if (!rating) { dlg.querySelector('#rv-e').textContent = 'Pilih jumlah bintang terlebih dahulu.'; return false; }
      store.set('reviews', [...reviews(), { code: o.code, dest: placeOf(o.destId).name, rating, text: dlg.querySelector('#rv').value.trim(), at: new Date().toISOString() }]);
      toast('Terima kasih! Ulasan terkirim.'); redraw();
    } }],
    onOpen: (dlg) => dlg.querySelector('.stars').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; rating = +b.dataset.n;
      dlg.querySelectorAll('.stars button').forEach((x) => { const on = +x.dataset.n <= rating; x.classList.toggle('on', on); x.setAttribute('aria-checked', +x.dataset.n === rating); }); dlg.querySelector('#rv-e').textContent = ''; }) });
}

export default {
  title: () => 'Aktivitas',
  render: () => `<div class="shell"><section class="screen main activity">
    <div class="center"><img class="logo-h sm" src="${img('logo/logo-header.png')}" alt="NEMANI — Ke Mana Aja, NEMANI Ada"></div>
    <div class="pagebar"><button type="button" class="iconbtn" id="back" aria-label="Kembali">${icon('back')}</button><h1 class="pagetitle">Aktivitas</h1></div>
    <div class="atabs" role="tablist" aria-label="Filter aktivitas">${TABS.map(([t, ic], i) => `<button type="button" role="tab" data-tab="${t}" aria-selected="${!i}">${ic ? icon(ic) : ''}${t}</button>`).join('')}</div>
    <p class="count" id="count" role="status"></p><ul class="alist2" id="alist"></ul>${bottomNav('/activity')}</section></div>`,

  mount(root) {
    $('#back', root).addEventListener('click', () => back('/home'));
    syncOrderMessages();
    let tab = 'Semua';
    const draw = () => {
      $$('[role=tab]', root).forEach((t) => t.setAttribute('aria-selected', t.dataset.tab === tab));
      const res = getOrders().filter((o) => inTab(statusOf(o), tab)).sort((a, b) => ORDER[statusOf(a)] - ORDER[statusOf(b)] || (statusOf(a) === 'Selesai' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
      $('#alist', root).innerHTML = res.map(card).join('');
      $('#count', root).textContent = res.length ? '' : tab === 'Semua' ? 'Belum ada aktivitas. Mulai jelajahi destinasi di menu Jelajah.' : `Belum ada aktivitas dengan status ${tab}.`;
    };
    $('.atabs', root).addEventListener('click', (e) => { const t = e.target.closest('[role=tab]'); if (t) { tab = t.dataset.tab; draw(); } });
    $('#alist', root).addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      const o = getOrders().find((x) => x.code === b.dataset.code);
      if (b.dataset.act === 'detail') detail(o);
      if (b.dataset.act === 'review') review(o, draw);
      if (b.dataset.act === 'chat') go('/chat/' + o.code);
      if (b.dataset.act === 'pay') { store.set('booking', { destId: o.destId, guide: o.guideId, date: o.date, start: o.start, end: o.end, people: o.people, access: o.access, meeting: o.meeting, note: o.note, orderCode: o.code, method: o.method }); go('/payment'); }
    });
    draw();
    tick = setInterval(draw, 60000);
  },
  destroy() { clearInterval(tick); },
};
