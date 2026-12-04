import { go } from '../router.js';
import { store } from '../utils/storage.js';
import { $, $$, toast } from '../utils/helpers.js';
import { icon, img, bottomNav, destCard, rp } from '../components.js';
import { CATEGORIES, DESTINATIONS, getDest } from '../data.js';
import { currentUser, firstName } from '../utils/session.js';

let auto = null, stopAuto = () => {};
const slides = () => {
  const k = getDest('keraton'), p = getDest('parangtritis');
  return [
    { href: '#/explore', img: 'backgrounds/banner.jpg', badge: 'Promo Spesial', title: 'Jelajahi Keindahan Yogyakarta', sub: 'Temukan pengalaman wisata bersama NEMANI.', alt: 'Ilustrasi Candi Prambanan' },
    { href: `#/destination/${k.id}`, img: k.card, title: k.name, sub: `Mulai ${rp(k.price)}`, alt: `Foto ${k.name}` },
    { href: `#/destination/${p.id}`, img: p.card, title: p.name, sub: `Mulai ${rp(p.price)}`, alt: `Foto ${p.name}` },
    { href: '#/explore', img: 'backgrounds/access.jpg', title: 'Akses Lebih Mudah, Jelajah Lebih Luas', sub: 'Wisata ramah disabilitas', alt: 'Wisatawan dan pengguna kursi roda di depan candi' },
  ];
};

export default {
  title: () => 'Beranda',
  render: () => `<div class="shell"><section class="screen main home">
    <h1 class="sr">Beranda NEMANI</h1><header class="homehead"><img class="logo-h" src="${img('logo/logo-header.png')}" alt="NEMANI — Ke Mana Aja, NEMANI Ada">
      <p class="hi">Halo, <b>${firstName(currentUser())}</b></p><button type="button" class="bell" id="bell" aria-label="Notifikasi">${icon('bell')}<i></i></button></header>
    <form class="search" id="sf" role="search">
      <label class="srow">${icon('search')}<input id="q" type="search" placeholder="Cari destinasi, pemandu, atau aktivitas..." aria-label="Cari destinasi, pemandu, atau aktivitas"></label>
      <label class="srow loc">${icon('pin')}<select id="loc" aria-label="Lokasi"><option>Yogyakarta</option></select>${icon('chevD', 'chev')}</label>
    </form>
    <div class="carousel" role="region" aria-roledescription="carousel" aria-label="Banner promo">
      <ul class="slides" id="slides">${slides().map((s, i) => `<li class="slide" aria-label="Banner ${i + 1} dari 4"><a href="${s.href}">
        <img src="${img(s.img)}" alt="${s.alt}">${s.badge ? `<span class="badge">${s.badge}</span>` : ''}
        <div class="stext"><h2>${s.title}</h2><p>${s.sub}</p></div><span class="sgo" aria-hidden="true">${icon('chevR')}</span></a></li>`).join('')}</ul>
      <div class="dots" id="dots">${slides().map((_, i) => `<button type="button" aria-label="Banner ${i + 1}" ${i ? '' : 'aria-current="true"'}></button>`).join('')}</div>
    </div>
    <section aria-labelledby="h-cat"><h2 class="sec" id="h-cat">Kategori Wisata</h2>
      <ul class="cats">${CATEGORIES.map((c) => `<li><button type="button" class="cat" data-cat="${c.id}"><span class="tile" style="background:${c.bg}"><img src="${img(`icons/cat-${c.ico}.png`)}" alt=""></span>${c.id}</button></li>`).join('')}</ul></section>
    <hr class="sep">
    <section aria-labelledby="h-top"><div class="rowh"><h2 class="sec" id="h-top"><img class="crown" src="${img('icons/crown.png')}" alt="">Destinasi Unggulan</h2>
      <a class="all" href="#/explore">Lihat Semua${icon('chevR')}</a></div>
      <ul class="cards">${DESTINATIONS.map(destCard).join('')}</ul></section>
    <section aria-labelledby="h-acc"><div class="rowh"><h2 class="sec" id="h-acc">Wisata Ramah Disabilitas</h2><a class="all" href="#/explore">Lihat Semua${icon('chevR')}</a></div>
      <a class="accban" href="#/explore"><span class="wic">${icon('wheel')}</span><div><h3>Kenali Akses Sebelum Berkunjung</h3><p>Baca kondisi aksesibilitas, sumber, dan tanggal pemeriksaan setiap destinasi.</p></div>
      <img src="${img('backgrounds/access.jpg')}" alt="" loading="lazy"></a></section>
    ${bottomNav('/home')}</section></div>`,

  mount(root) {
    $('#sf', root).addEventListener('submit', (e) => {
      e.preventDefault();
      store.set('filter', { q: $('#q', root).value.trim() });
      go('/explore');
    });
    $('#bell', root).addEventListener('click', () => toast('Belum ada notifikasi baru.'));
    $$('.cat', root).forEach((b) => b.addEventListener('click', () => { store.set('filter', { cat: b.dataset.cat }); go('/explore'); }));

    const sl = $('#slides', root), dots = $$('#dots button', root);
    let raf;
    sl.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const i = Math.round(sl.scrollLeft / sl.clientWidth);
        dots.forEach((d, n) => (n === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
      });
    }, { passive: true });
    const goTo = (i) => sl.scrollTo({ left: i * sl.clientWidth, behavior: 'smooth' });
    dots.forEach((d, i) => d.addEventListener('click', () => { goTo(i); restart(); }));

    // Geser otomatis tiap 4 dtk; berhenti saat disentuh/di-hover/difokus; dimatikan bila pengguna memilih kurangi gerakan.
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = dots.length;
    const cur = () => Math.round(sl.scrollLeft / sl.clientWidth);
    const tick = () => { if (!document.hidden) goTo((cur() + 1) % count); };
    const stop = () => { clearInterval(auto); auto = null; };
    const restart = () => { stop(); if (!reduce) auto = setInterval(tick, 4000); };
    ['pointerenter', 'focusin', 'touchstart'].forEach((ev) => sl.parentElement.addEventListener(ev, stop, { passive: true }));
    ['pointerleave', 'focusout', 'touchend'].forEach((ev) => sl.parentElement.addEventListener(ev, restart, { passive: true }));
    auto = null; restart();
    stopAuto = stop;
  },
  destroy() { stopAuto(); auto = null; },
};
