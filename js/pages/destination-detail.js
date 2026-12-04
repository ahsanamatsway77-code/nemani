import { go, back } from '../router.js';
import { store } from '../utils/storage.js';
import { $, toast } from '../utils/helpers.js';
import { icon, img, bottomNav, rp } from '../components.js';
import { getDest } from '../data.js';

const FAC = { museum: 'fac-museum.png', guide: 'fac-guide.png', camera: 'fac-camera.png', wheelchair: 'fac-wheelchair.png', delman: 'fac-delman.png', toilet: 'fac-toilet.png' };

export default {
  title: (p, { id }) => getDest(id)?.name || 'Destinasi',
  render(p, { id }) {
    const d = getDest(id);
    if (!d) return `<div class="shell"><section class="screen main"><div class="pagebar"><h1 class="pagetitle">Destinasi tidak ditemukan</h1></div><a class="btn btn--ghost" href="#/explore">Kembali ke Jelajah</a>${bottomNav('/explore')}</section></div>`;
    const fav = store.get('favs', []).includes(d.id);
    return `<div class="shell"><section class="screen main detail">
    <div class="hero"><img id="hero" src="${img(d.photos[0])}" alt="Foto ${d.name}">
      <button type="button" class="rbtn l" id="back" aria-label="Kembali">${icon('back')}</button>
      <button type="button" class="rbtn r2" id="fav" aria-label="Favorit" aria-pressed="${fav}">${icon('heart')}</button>
      <button type="button" class="rbtn r1" id="share" aria-label="Bagikan">${icon('share')}</button>
      <button type="button" class="gal" id="gal" aria-label="Galeri foto">${icon('gallery')}<span id="gcount">1/${d.photos.length}</span></button>
      <h1 class="dname">${d.name}</h1></div>
    <div class="dbody">
      <div class="dmain">
        <div class="drow"><div class="dleft">${d.rating ? `<p class="rating">${icon('star')}<b>${d.rating}</b> (${d.reviews} ulasan)</p>` : ''}
          <p class="meta">${icon('pin')}<span>${d.address}</span></p><p class="meta">${icon('clock')}<span>${d.hours}</span></p></div>
          <span class="pricepill">${rp(d.price)}</span></div>
        <hr class="sep"><p class="desc">${d.desc}</p>
        <h2 class="fh">${icon('gear')}Fasilitas</h2>
        <ul class="fac">${d.facilities.map(([k, l]) => `<li><img src="${img('icons/' + FAC[k])}" alt=""><span>${l}</span></li>`).join('')}</ul></div>
      <div class="dside">
        <a class="map" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.name + ' Yogyakarta')}" aria-label="Buka peta lokasi ${d.name}">
          <img src="${img('backgrounds/map.jpg')}" alt="Peta lokasi ${d.name}"><svg class="mpin" viewBox="0 0 24 32" aria-hidden="true"><path d="M12 31S2 19 2 11a10 10 0 0 1 20 0c0 8-10 20-10 20z" fill="#E02020"/><circle cx="12" cy="11" r="4.2" fill="#fff"/></svg><span class="mlabel">${d.name}</span></a>
        <section class="access-panel" aria-labelledby="access-title">
          <div class="access-heading"><h2 class="ah" id="access-title">Informasi Aksesibilitas</h2><span class="access-status ${d.accessibility?.level || 'unknown'}">${d.accessibility?.status || 'Belum terverifikasi'}</span></div>
          <ul class="alist">${(d.access || ['Informasi aksesibilitas belum terverifikasi.', 'Hubungi pengelola sebelum berkunjung.']).map((a) => `<li>${a}</li>`).join('')}</ul>
          <p class="access-note">${d.accessibility?.note || 'Belum ada sumber tepercaya yang cukup untuk menyatakan kondisi akses destinasi ini.'}</p>
          <div class="access-sources"><b>Sumber & tanggal pemeriksaan</b><span>Diperiksa ${d.accessibility?.checkedAt || 'belum tersedia'} · pemeriksaan sumber daring, bukan audit lapangan NEMANI.</span>
            ${(d.accessibility?.sources || []).map((src) => `<a href="${src.url}" target="_blank" rel="noopener noreferrer">${src.title} <small>${src.publisher} · ${src.date}</small></a>`).join('')}
          </div>
        </section></div>
    </div>
    <div class="cta"><button type="button" class="btn" id="order">Pesan Sekarang</button><button type="button" class="btn btn--ghost" id="book">Booking</button></div>
    ${bottomNav('/explore')}</section></div>`;
  },
  mount(root, p, { id }) {
    const d = getDest(id); if (!d) return;
    let i = 0;
    $('#back', root).addEventListener('click', () => back('/explore'));
    const fav = $('#fav', root);
    fav.addEventListener('click', () => {
      const list = store.get('favs', []), on = !list.includes(d.id);
      store.set('favs', on ? [...list, d.id] : list.filter((x) => x !== d.id));
      fav.setAttribute('aria-pressed', on); toast(on ? 'Ditambahkan ke favorit.' : 'Dihapus dari favorit.');
    });
    $('#share', root).addEventListener('click', async () => {
      const data = { title: `${d.name} — NEMANI`, url: location.href };
      try { if (navigator.share) return await navigator.share(data); await navigator.clipboard.writeText(data.url); toast('Tautan disalin.'); }
      catch (e) { if (e.name !== 'AbortError') toast('Tidak bisa membagikan di perangkat ini.'); }
    });
    $('#gal', root).addEventListener('click', () => {
      if (d.photos.length < 2) return toast('Baru ada 1 foto untuk destinasi ini.');
      i = (i + 1) % d.photos.length; $('#hero', root).src = img(d.photos[i]); $('#gcount', root).textContent = `${i + 1}/${d.photos.length}`;
    });
    $('#order', root).addEventListener('click', () => go(`/booking/${d.id}`));
    $('#book', root).addEventListener('click', () => go(`/booking/${d.id}`));
  },
};
