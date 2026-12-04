import { go, back } from '../router.js';
import { store } from '../utils/storage.js';
import { $, toast, dot, formatDateLong, parseISO } from '../utils/helpers.js';
import { icon, img } from '../components.js';
import { getDest, getGuide } from '../data.js';
import { rupiah } from '../utils/pricing.js';
import { getOrder, saveOrder, needText } from '../utils/orders.js';

let timer;
const ri = (n, c = '') => `<img class="ri ${c}" src="${img('icons/' + n + '.png')}" alt="">`;
const left = (o) => Math.floor((new Date(o.expiresAt) - Date.now()) / 60000);
const leftText = (o) => { const m = left(o); return m <= 0 ? 'Kedaluwarsa' : m >= 60 ? `( ${Math.round(m / 60)} Jam lagi )` : `( ${m} menit lagi )`; };
const ctx = () => { const b = store.get('booking'), o = b?.orderCode && getOrder(b.orderCode); return o && !o.paid ? { b, o, dest: getDest(o.destId), guide: getGuide(o.guideId) } : null; };

/** Pola QR DEMO: sengaja tidak dapat dipindai dan bukan pembayaran sungguhan. */
function demoQR(seed) {
  const n = 29; let s = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const finder = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  let r = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (finder(x, y)) {
      const [fx, fy] = [[0, 0], [n - 7, 0], [0, n - 7]].find(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
      const dx = x - fx, dy = y - fy, edge = dx === 0 || dx === 6 || dy === 0 || dy === 6, core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
      if (edge || core) r += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`;
    } else if (!(x === 7 || y === 7 || x === n - 8 || y === n - 8) && rnd() > 0.52) r += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`;
  }
  return `<svg class="qr" viewBox="-1 -1 ${n + 2} ${n + 2}" role="img" aria-label="Kode QR demonstrasi (simulasi, tidak dapat dipindai)"><rect x="-1" y="-1" width="${n + 2}" height="${n + 2}" fill="#fff"/><g fill="#000">${r}</g></svg>`;
}
const retailCode = (o) => 'RTL' + o.code.slice(3) + String(Math.round(o.total / 10)).slice(-4).padStart(4, '0');
/** Unduh file. Di halaman terpublikasi memakai capability `downloads`; selain itu unduhan peramban biasa. Mengembalikan true bila diserahkan ke pengguna. */
const download = async (blob, name) => {
  try {
    const dl = globalThis.claude?.use ? await globalThis.claude.use('downloads') : null;
    if (dl) { await dl.save({ filename: name, data: blob }); return true; }
  } catch (e) { if (e?.code === 'declined') return false; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000); return true;
};

export default {
  title: () => 'Pembayaran',
  render() {
    const c = ctx();
    if (!c) return `<section class="screen flow"><div class="pagebar"><h1 class="pagetitle">Pembayaran</h1></div><p style="margin:16px 0">Belum ada pesanan yang menunggu pembayaran.</p><a class="btn btn--ghost" href="#/checkout">Ke Detail Pesanan</a></section>`;
    const { o, dest } = c, qris = o.method === 'qris';
    return `<section class="screen flow payment">
    <div class="pagebar"><button type="button" class="iconbtn" id="back" aria-label="Kembali">${icon('back')}</button><img class="logo-h sm mid" src="${img('logo/logo-header.png')}" alt="NEMANI — Ke Mana Aja, NEMANI Ada"></div>
    <h1 class="pagetitle ttl">Pembayaran</h1>
    <section class="card2 top" aria-label="Ringkasan pembayaran"><div class="tr1"><img src="${img(dest.card)}" alt="Foto ${dest.name}"><div class="tn"><p class="dn">${icon('pin')}<b>${dest.name}</b></p><p class="da">${dest.address}</p></div>
      <div class="kb"><span>Kode Booking</span><b>${o.code}</b></div></div>
      <div class="tot">${ri('r-coins', 'big')}<div><span>Total Pembayaran</span><b>${rupiah(o.total)}</b></div></div></section>
    <section class="card2 pad pay" aria-labelledby="h-pm"><h2 id="h-pm">${ri('r-wallet')}Metode Pembayaran</h2>
      <div class="sel">${qris ? ri('r-qris', 'ql') : ri('r-cash', 'ql')}<div><b>${qris ? 'QRIS' : 'Bayar Tunai'}</b><p>${qris ? 'Scan kode QR untuk membayar' : 'Retail Payment'}</p></div><span class="chosen">${icon('shield')}Metode Terpilih</span></div>
      <div class="pcols"><div class="qbox"><p class="qt">${qris ? 'Scan QRIS untuk Melakukan Pembayaran' : 'Tunjukkan kode ini ke kasir'}</p>
        ${qris ? `<div class="qwrap">${demoQR(o.code)}<span class="sim">SIMULASI</span></div><button type="button" class="dl" id="dl-qr">Unduh Kode QR</button>`
               : `<div class="rcode" aria-label="Kode pembayaran retail simulasi">${retailCode(o)}</div><span class="sim sim2">SIMULASI</span>`}
        <p class="exp"><b>Berlaku hingga</b><span>${icon('clock')}<time id="exp-t">${dot(new Date(o.expiresAt).toTimeString().slice(0, 5))}</time></span><b id="exp-l">${leftText(o)}</b></p></div>
        <div class="how"><h3>${icon('shield')}Cara Pembayaran</h3><ol>${(qris
          ? ['Buka aplikasi pembayaran e-wallet atau mobile banking Anda.', 'Pilih menu Scan QRIS.', 'Arahkan kamera ke kode QR di samping.', 'Pastikan nominal sesuai lalu konfirmasi pembayaran.']
          : ['Datangi gerai retail yang bekerja sama.', 'Sebutkan kode pembayaran ke kasir.', 'Bayar tunai sesuai nominal.', 'Simpan struk sebagai bukti.']).map((s) => `<li>${s}</li>`).join('')}</ol></div></div>
      <p class="simnote">Ini simulasi frontend. Kode di atas bukan kode pembayaran sungguhan dan tidak dapat dipindai.</p></section>
    <section class="card2 pad stat" aria-labelledby="h-st"><h2 id="h-st">${icon('clock')}Status Pembayaran</h2><div class="sbox" id="status"><b>${left(o) > 0 ? 'Menunggu Pembayaran' : 'Pembayaran Kedaluwarsa'}</b><p>${left(o) > 0 ? 'Silahkan lakukan pembayaran untuk melanjutkan pesanan' : 'Batas waktu habis. Buat pesanan ulang untuk melanjutkan.'}</p></div></section>
    <div class="cta cta--flow"><button type="button" class="btn" id="paid" ${left(o) <= 0 ? 'disabled' : ''}>Saya sudah membayar</button>
      <button type="button" class="btn btn--ghost" id="dl-order">Unduh Detail Pesanan</button><p class="fine">Jika sudah melakukan pembayaran, mohon tunggu konfirmasi dari pemandu</p></div></section>`;
  },

  mount(root) {
    const c = ctx(); if (!c) return;
    const { b, o, dest, guide } = c;
    $('#back', root).addEventListener('click', () => back('/checkout'));
    timer = setInterval(() => {
      $('#exp-l', root).textContent = leftText(o);
      if (left(o) <= 0) { $('#paid', root).disabled = true; $('#status', root).innerHTML = '<b>Pembayaran Kedaluwarsa</b><p>Batas waktu habis. Buat pesanan ulang untuk melanjutkan.</p>'; clearInterval(timer); }
    }, 30000);

    $('#paid', root).addEventListener('click', () => {
      saveOrder({ ...o, paid: true, paidAt: new Date().toISOString() });
      store.remove('booking'); toast('Pembayaran dicatat. Chat dengan pemandu kini terbuka di Aktivitas.'); go('/activity');
    });

    $('#dl-order', root).addEventListener('click', () => {
      const p = o.pricing, L = [
        'NEMANI — Detail Pesanan (SIMULASI)', `Kode Booking : ${o.code}`, `Destinasi    : ${dest.name}`, `Alamat       : ${dest.address}`,
        `Pemandu      : ${guide.name}`, `Tanggal      : ${formatDateLong(parseISO(o.date))}`, `Waktu        : ${dot(o.start)}-${dot(o.end)} (${p.hours} jam)`,
        `Jumlah orang : ${o.people}`, `Titik temu   : ${o.meeting}`, `Aksesibilitas: ${needText(o.access)}`, `Catatan      : ${o.note || '-'}`, '',
        `Tiket wisata      ${rupiah(p.ticket)}`, `Akomodasi pemandu ${rupiah(p.accom)}`, `Jasa pemandu      ${rupiah(p.serviceTotal)}`, `PPn (1,1%)        ${rupiah(p.ppn)}`,
        `Admin             ${rupiah(p.admin)}`, ...(p.discount ? [`Diskon promo      -${rupiah(p.discount)}`] : []), `TOTAL             ${rupiah(o.total)}`, '',
        'Dokumen ini hasil simulasi frontend dan bukan bukti pembayaran.'];
      download(new Blob([L.join('\r\n')], { type: 'text/plain;charset=utf-8' }), `NEMANI-${o.code}.txt`).then((ok) => ok && toast('Detail pesanan diunduh.'));
    });

    $('#dl-qr', root)?.addEventListener('click', () => {
      const svg = new XMLSerializer().serializeToString($('.qr', root)), im = new Image();
      im.onload = () => {
        const cv = document.createElement('canvas'); cv.width = 640; cv.height = 760; const x = cv.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, 640, 760); x.drawImage(im, 40, 40, 560, 560);
        x.fillStyle = '#B3141B'; x.font = '700 34px sans-serif'; x.textAlign = 'center'; x.fillText('SIMULASI — BUKAN KODE PEMBAYARAN', 320, 650);
        x.fillStyle = '#3F6177'; x.font = '500 28px sans-serif'; x.fillText(`${o.code} · ${rupiah(o.total)}`, 320, 700);
        cv.toBlob((bl) => download(bl, `NEMANI-QR-${o.code}.png`).then((ok) => ok && toast('Kode QR demonstrasi diunduh.')));
      };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  },
  destroy() { clearInterval(timer); },
};
