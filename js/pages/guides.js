import { go, back } from '../router.js';
import { store } from '../utils/storage.js';
import { $, $$, toast, formatDate, parseISO, isToday } from '../utils/helpers.js';
import { icon, img, ii } from '../components.js';
import { GUIDES, ACCESS_NEEDS, fmtDist } from '../data.js';

const rp = (n) => `Rp ${n.toLocaleString('id-ID')}`;
export const availText = (b) => (b?.date && !isToday(parseISO(b.date)) ? `Tersedia pada ${formatDate(parseISO(b.date))}` : 'Pemandu tersedia hari ini');

const card = (g) => `<li class="gcard"><a class="gphoto" href="#/guide/${g.id}" aria-label="Lihat profil ${g.name}"><img src="${img(`guides/${g.id}.jpg`)}" alt="Foto ${g.name}" loading="lazy"></a>
  <div class="ginfo"><h3><a href="#/guide/${g.id}">${g.name}</a></h3><p>${ii('i-person')}${g.age} tahun</p><p class="langs">${ii('i-globe')}${g.langs.join(', ')}</p>
    <p>${icon('star', 'gstar')}${g.rating}</p><p class="gprice">${ii('i-tag')}<b>${rp(g.price)}</b>/ jam</p></div>
  <div class="gside"><span class="avail">${g.cat === 'Premium' ? icon('bolt') : ''}Tersedia</span>${g.dist != null ? `<p class="dist">${ii('i-car')}&plusmn; ${fmtDist(g.dist)}</p>` : '<span></span>'}
    <button type="button" class="pick" data-id="${g.id}" aria-label="Pilih ${g.name}">Pilih</button></div></li>`;

export default {
  title: () => 'Pilih Pemandu Wisata',
  render() {
    const b = store.get('booking');
    if (!b?.date) return `<section class="screen flow"><div class="pagebar"><h1 class="pagetitle">Pilih Pemandu Wisata</h1></div><p style="margin:16px 0">Lengkapi pemesanan destinasi terlebih dahulu.</p><a class="btn btn--ghost" href="#/explore">Ke Jelajah</a></section>`;
    const need = b.access.some((a) => a !== ACCESS_NEEDS[4]);
    const today = !isToday(parseISO(b.date));
    const pill = (c, locked) => `<button type="button" class="cp" data-cat="${c}" ${locked ? 'aria-disabled="true"' : ''}>${locked ? icon('lock') : ''}${c}</button>`;
    const langs = [...new Set(GUIDES.filter((g) => g.cat === 'Premium').flatMap((g) => g.langs))].sort();
    return `<section class="screen flow guides">
    <div class="center"><img class="logo-h sm" src="${img('logo/logo-header.png')}" alt="NEMANI — Ke Mana Aja, NEMANI Ada"></div>
    <div class="pagebar"><button type="button" class="iconbtn" id="back" aria-label="Kembali">${icon('back')}</button><h1 class="pagetitle">Pilih Pemandu Wisata</h1></div>
    <div class="infobar">${today ? icon('calendar', 'big') : icon('bolt', 'big bolt')}<div><b>${availText(b)}</b><p>Atur kebutuhan perjalananmu.</p></div></div>
    <div class="cps" id="cps" role="group" aria-label="Kategori pemandu">${pill('Premium', !need)}${pill('Standar', !need)}${pill('Classic', need)}</div>
    <p class="locknote">${icon('lock')}Kategori ditentukan otomatis berdasarkan kebutuhan perjalanan Anda.</p>
    <div class="filters" id="filters">
      <label class="fsel" data-f="lang"><select id="f-lang" aria-label="Filter bahasa"><option value="">Bahasa</option>${langs.map((l) => `<option>${l}</option>`).join('')}</select>${icon('chevD')}</label>
      <label class="fsel"><select id="f-rate" aria-label="Filter rating"><option value="">Rating</option><option value="4.9">4.9</option><option value="4.8">4.8 ke atas</option><option value="4.7">4.7 ke atas</option></select>${icon('chevD')}</label>
      <label class="fsel" data-f="dist"><select id="f-dist" aria-label="Filter jarak"><option value="">Jarak</option><option value="500">Di bawah 500 m</option><option value="1000">Di bawah 1 km</option><option value="2000">Di bawah 2 km</option></select>${icon('chevD')}</label></div>
    <p class="count" id="count" role="status"></p><ul class="glist" id="glist"></ul></section>`;
  },

  mount(root) {
    const b = store.get('booking'); if (!b?.date) return;
    const need = b.access.some((a) => a !== ACCESS_NEEDS[4]);
    let cat = need ? 'Premium' : 'Classic';
    const draw = () => {
      $$('.cp', root).forEach((c) => c.setAttribute('aria-pressed', c.dataset.cat === cat));
      const classic = cat === 'Classic';
      $$('[data-f]', root).forEach((e) => (e.hidden = classic));
      const [l, r, d] = ['#f-lang', '#f-rate', '#f-dist'].map((s) => $(s, root).value);
      if (classic) { $('#f-lang', root).value = ''; $('#f-dist', root).value = ''; }
      const res = GUIDES.filter((g) => g.cat === cat && (!l || g.langs.includes(l)) && (!r || g.rating >= +r) && (!d || g.dist == null || g.dist < +d));
      $('#glist', root).innerHTML = res.map(card).join('');
      $('#count', root).textContent = res.length ? '' : cat === 'Standar' ? 'Data pemandu kategori Standar belum tersedia.' : 'Tidak ada pemandu yang cocok dengan filter.';
      $('#count', root).hidden = !!res.length;
    };
    $('#back', root).addEventListener('click', () => back(`/booking/${b.destId}`));
    $('#cps', root).addEventListener('click', (e) => {
      const c = e.target.closest('.cp'); if (!c) return;
      if (c.getAttribute('aria-disabled')) return toast(need ? 'Kategori Classic untuk perjalanan tanpa kebutuhan aksesibilitas.' : 'Kategori Premium dan Standar untuk perjalanan dengan kebutuhan aksesibilitas.');
      cat = c.dataset.cat; draw();
    });
    $('#filters', root).addEventListener('change', draw);
    $('#glist', root).addEventListener('click', (e) => {
      const p = e.target.closest('.pick'); if (!p) return;
      store.set('booking', { ...b, guide: p.dataset.id }); toast('Pemandu dipilih.'); go('/checkout');
    });
    draw();
  },
};
