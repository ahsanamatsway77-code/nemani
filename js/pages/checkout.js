import { go, back } from '../router.js';
import { store } from '../utils/storage.js';
import { $, toast, formatDateLong, parseISO, dot } from '../utils/helpers.js';
import { setError } from '../utils/validation.js';
import { icon, img } from '../components.js';
import { getDest, getGuide, fmtDist } from '../data.js';
import { calc, rupiah, PROMOS } from '../utils/pricing.js';
import { saveOrder, getOrder, newCode, needText } from '../utils/orders.js';

const ri = (n, c = '') => `<img class="ri ${c}" src="${img('icons/' + n + '.png')}" alt="">`;
const ctx = () => {
  const b = store.get('booking'), dest = b && getDest(b.destId), guide = b && getGuide(b.guide);
  return b && dest && guide && b.date && b.start && b.end && b.people ? { b, dest, guide } : null;
};
const gate = `<section class="screen flow"><div class="pagebar"><h1 class="pagetitle">Detail Pesanan</h1></div>
  <p style="margin:16px 0">Pilih destinasi dan pemandu terlebih dahulu sebelum melihat detail pesanan.</p><a class="btn btn--ghost" href="#/explore">Ke Jelajah</a></section>`;

const costs = (c) => {
  const p = calc({ ...c.b, dest: c.dest, guide: c.guide });
  return { p, html: `<dl class="costs">
    <div><dt class="b">Tiket wisata ( ${c.b.people} Orang )</dt><dd class="b">${rupiah(p.ticket)}</dd></div>
    <div><dt class="b">Akomodasi Pemandu</dt><dd class="b">${rupiah(p.accom)}</dd></div>
    <div><dt class="b">Jasa Pemandu ( ${p.hours} Jam )</dt><dd></dd></div>
    ${p.extra ? `<div class="s"><dt>Tambahan Biaya (${c.b.people - 1} orang)</dt><dd>${rupiah(p.extra)}</dd></div>` : ''}
    <div class="s"><dt>Jasa Pemandu</dt><dd>${rupiah(p.service)}</dd></div>
    <div><dt class="b">Total Jasa Pemandu</dt><dd class="b">${rupiah(p.serviceTotal)}</dd></div>
    <div class="s"><dt>PPn (1,1%)</dt><dd>${rupiah(p.ppn)}</dd></div>
    <div><dt class="b">Admin</dt><dd class="b">${rupiah(p.admin)}</dd></div>
    ${p.discount ? `<div><dt class="b">Diskon promo</dt><dd class="b">&minus;${rupiah(p.discount)}</dd></div>` : ''}</dl>
    <div class="total"><span>Total Pembayaran</span><b>${rupiah(p.total)}</b></div>` };
};

export default {
  title: () => 'Detail Pesanan',
  render() {
    const c = ctx(); if (!c) return gate;
    const { b, dest, guide } = c, method = b.method || 'qris';
    const row = (ico, label, val) => `<div class="row"><span class="ric">${ico}</span><p><span>${label}</span><b>${val}</b></p></div>`;
    return `<section class="screen flow checkout">
    <div class="pagebar"><button type="button" class="iconbtn" id="back" aria-label="Kembali">${icon('back')}</button><img class="logo-h sm mid" src="${img('logo/logo-header.png')}" alt="NEMANI — Ke Mana Aja, NEMANI Ada"></div>
    <h1 class="pagetitle ttl">Detail Pesanan</h1>
    <section class="card2" aria-labelledby="h-sum"><div class="mint"><h2 id="h-sum">Ringkasan Perjalanan</h2>
      <div class="dsum"><img src="${img(dest.card)}" alt="Foto ${dest.name}"><div><p class="dn">${icon('pin')}<b>${dest.name}</b></p><p class="da">${dest.address}</p></div></div></div>
      <div class="rows">
        <div class="row"><span class="ric"><img class="av" src="${img(`guides/${guide.id}.jpg`)}" alt="Foto ${guide.name}"></span><p><span>Pemandu</span><i>:</i><b>${guide.name}</b></p></div>
        ${row(ri('r-cal'), 'Tanggal :', formatDateLong(parseISO(b.date)))}
        ${row(ri('r-pin'), 'Titik Pertemuan :', b.meeting)}
        ${row(ri('r-clock'), 'Durasi Layanan :', `${calc({ ...b, dest, guide }).hours} Jam <small>(${dot(b.start)}-${dot(b.end)})</small>`)}
        ${guide.dist != null ? row(ri('r-dist'), 'Jarak Pemandu :', fmtDist(guide.dist)) : ''}
        ${row(ri('r-access'), 'Kebutuhan Aksesibilitas :', needText(b.access))}</div></section>
    <section class="mint2" aria-labelledby="h-note"><h2 id="h-note">${ri('r-note')}Catatan untuk Pemandu</h2><p class="nbox">${b.note ? b.note.replace(/[<>&]/g, (m) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[m])) : '-'}</p></section>
    <section class="card2 pad" aria-labelledby="h-cost"><h2 id="h-cost">${ri('r-coins')}Rincian Biaya</h2><div id="costs">${costs(c).html}</div>
      <div class="promo field"><label for="promo" class="b">Kode Promo</label><input id="promo" type="text" placeholder="Masukkan kode promo" autocomplete="off" value="${b.promo || ''}" ${b.promo ? 'readonly' : ''}>
        <button type="button" id="apply" class="lnk">${b.promo ? 'Hapus' : 'Terapkan'}</button><p class="err" role="alert" style="grid-column:1/-1"></p></div></section>
    <fieldset class="card2 pad pm"><legend class="sr">Metode Pembayaran</legend><h2>${ri('r-wallet')}Metode Pembayaran</h2>
      <label class="radio"><input type="radio" name="method" value="qris" ${method === 'qris' ? 'checked' : ''}><span>QRIS</span>${ri('r-qris', 'right')}</label>
      <label class="radio"><input type="radio" name="method" value="retail" ${method === 'retail' ? 'checked' : ''}><span>Bayar Tunai di Retail Payment</span>${ri('r-cash', 'right')}</label></fieldset>
    <section class="mint2 pol" aria-labelledby="h-pol"><h2 id="h-pol">${ri('r-shield')}Kebijakan Pembatalan</h2><p>Pembatalan gratis hingga 24 Jam sebelum jadwal</p></section>
    <div class="field"><label class="chk agree"><input type="checkbox" id="agree"><span>Saya menyetujui detail pesanan dan kebijakan pembatalan</span></label><p class="err" role="alert"></p></div>
    <div class="cta cta--flow"><button type="button" class="btn" id="confirm">Konfirmasi Pesanan</button><p class="fine">Pesanan diproses setelah konfirmasi</p></div></section>`;
  },

  mount(root) {
    const c = ctx(); if (!c) return;
    const { b, dest, guide } = c, save = () => store.set('booking', b);
    $('#back', root).addEventListener('click', () => back(`/guide/${guide.id}`));

    const draw = () => { $('#costs', root).innerHTML = costs(c).html; };
    const promo = $('#promo', root), apply = $('#apply', root);
    apply.addEventListener('click', () => {
      if (b.promo) { delete b.promo; promo.value = ''; promo.readOnly = false; apply.textContent = 'Terapkan'; setError(promo, ''); save(); draw(); return toast('Kode promo dihapus.'); }
      const code = promo.value.trim().toUpperCase();
      if (!code) { setError(promo, 'Masukkan kode promo.'); return promo.focus(); }
      if (!PROMOS[code]) { setError(promo, 'Kode promo tidak ditemukan atau sudah tidak berlaku.'); return promo.focus(); }
      b.promo = code; promo.value = code; promo.readOnly = true; apply.textContent = 'Hapus'; setError(promo, ''); save(); draw(); toast(`Promo diterapkan: ${PROMOS[code].label}.`);
    });
    root.querySelectorAll('input[name=method]').forEach((r) => r.addEventListener('change', () => { b.method = r.value; save(); }));
    const agree = $('#agree', root);
    agree.addEventListener('change', () => setError(agree, ''));

    $('#confirm', root).addEventListener('click', () => {
      if (!agree.checked) { setError(agree, 'Centang persetujuan untuk melanjutkan.'); return agree.focus(); }
      const p = calc({ ...b, dest, guide });
      const now = new Date(), found = b.orderCode && getOrder(b.orderCode), prev = found && !found.paid && new Date(found.expiresAt) > now ? found : null, code = prev ? prev.code : newCode();
      saveOrder({ code, destId: dest.id, guideId: guide.id, date: b.date, start: b.start, end: b.end, people: b.people, access: b.access, meeting: b.meeting,
        note: b.note, promo: b.promo || '', method: b.method || 'qris', pricing: p, total: p.total, paid: false,
        createdAt: prev ? prev.createdAt : now.toISOString(), expiresAt: prev ? prev.expiresAt : new Date(now.getTime() + 3600e3).toISOString() });
      b.orderCode = code; save(); toast('Pesanan dikonfirmasi. Lanjutkan pembayaran.'); go('/payment');
    });
  },
};
