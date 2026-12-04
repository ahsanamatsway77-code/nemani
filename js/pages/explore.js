import { store } from '../utils/storage.js';
import { $, $$ } from '../utils/helpers.js';
import { icon, bottomNav, destCard } from '../components.js';
import { CATEGORIES, DESTINATIONS } from '../data.js';

export default {
  title: () => 'Jelajah',
  render: () => `<div class="shell"><section class="screen main explore">
    <div class="pagebar"><h1 class="pagetitle">Jelajah</h1></div>
    <form class="search" id="sf" role="search"><label class="srow">${icon('search')}<input id="q" type="search" placeholder="Cari destinasi..." aria-label="Cari destinasi"></label></form>
    <div class="chips" id="chips" role="group" aria-label="Filter kategori"><button type="button" data-cat="" aria-pressed="true">Semua</button>
      ${CATEGORIES.map((c) => `<button type="button" data-cat="${c.id}" aria-pressed="false">${c.id}</button>`).join('')}</div>
    <p class="count" id="count" role="status"></p><ul class="cards" id="list"></ul>
    ${bottomNav('/explore')}</section></div>`,

  mount(root) {
    const f = store.get('filter', {}); store.remove('filter');
    let cat = f.cat || '', q = f.q || '';
    const qEl = $('#q', root); qEl.value = q;
    const draw = () => {
      $$('#chips button', root).forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === cat));
      const s = q.toLowerCase();
      const res = DESTINATIONS.filter((d) => (!cat || d.cat === cat) && (!s || [d.name, d.area, d.cat].some((v) => v.toLowerCase().includes(s))));
      $('#list', root).innerHTML = res.map(destCard).join('');
      $('#count', root).textContent = res.length ? `${res.length} destinasi ditemukan` : 'Belum ada destinasi untuk filter ini. Coba kategori lain.';
    };
    qEl.addEventListener('input', () => { q = qEl.value.trim(); draw(); });
    $('#sf', root).addEventListener('submit', (e) => e.preventDefault());
    $('#chips', root).addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { cat = b.dataset.cat; draw(); } });
    draw();
  },
};
