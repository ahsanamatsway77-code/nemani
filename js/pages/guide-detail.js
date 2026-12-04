import { go, back } from '../router.js';
import { store } from '../utils/storage.js';
import { $, $$, toast, formatDate, parseISO, isToday } from '../utils/helpers.js';
import { icon, img, ii } from '../components.js';
import { getGuide } from '../data.js';

const tab = (id, t, on) => `<button type="button" role="tab" id="t-${id}" aria-controls="p-${id}" aria-selected="${on}" tabindex="${on ? 0 : -1}">${t}</button>`;

export default {
  title: (p, { id }) => getGuide(id)?.name || 'Pemandu',
  render(p, { id }) {
    const g = getGuide(id);
    if (!g) return `<section class="screen flow"><div class="pagebar"><h1 class="pagetitle">Pemandu tidak ditemukan</h1></div><a class="btn btn--ghost" href="#/guides">Kembali</a></section>`;
    const b = store.get('booking');
    const avail = b?.date && !isToday(parseISO(b.date)) ? `Tersedia ${formatDate(parseISO(b.date))}` : 'Tersedia hari ini';
    const certs = g.certs ? g.certs.map(([i, t]) => `<li>${ii('i-' + i)}${t}</li>`).join('') : '<li class="muted">Data sertifikasi belum tersedia.</li>';
    return `<section class="screen flow gdetail">
    <div class="ghero"><img src="${img(`guides/${g.id}-hero.jpg`)}" alt="Foto ${g.name}"><button type="button" class="rbtn l" id="back" aria-label="Kembali">${icon('back')}</button>
      <div class="gname"><h1>${g.name}</h1><span class="avail">${icon('bolt')}${avail}</span></div></div>
    <div class="gbody">
      <p class="grow">${ii('i-person')}${g.age} tahun</p><p class="grow">${ii('i-globe')}${g.langs.join(', ')}</p><p class="grow">${icon('star', 'gstar')}${g.rating}</p>
      <p class="grow gp">${ii('i-tag')}<b>Rp ${g.price.toLocaleString('id-ID')}</b>/ jam</p>
      <div class="tabs" role="tablist" aria-label="Profil pemandu">${tab('about', 'Tentang', true)}${tab('rev', 'Ulasan', false)}${tab('cert', 'Sertifikasi', false)}</div>
      <div id="p-about" role="tabpanel" aria-labelledby="t-about"><h2 class="sech2">Tentang Saya</h2><p class="bio">${g.bio || 'Profil lengkap pemandu ini belum tersedia.'}</p>
        <div class="icard"><div class="i2"><div>${ii('i-lang', 'lg')}<div><b>Bahasa</b><p>${g.langs.join(', ')}</p></div></div><div>${ii('i-brief', 'lg')}<div><b>Pengalaman</b><p>${g.exp || '-'}</p></div></div></div>
          <hr><div class="ct"><b>${ii('i-cert', 'lg')}Sertifikasi</b></div><ul class="cl">${certs}</ul></div></div>
      <div id="p-rev" role="tabpanel" aria-labelledby="t-rev" hidden><h2 class="sech2">Ulasan</h2><p class="bio">Belum ada ulasan untuk pemandu ini.</p></div>
      <div id="p-cert" role="tabpanel" aria-labelledby="t-cert" hidden><h2 class="sech2">Sertifikasi</h2><ul class="cl">${certs}</ul></div>
    </div>
    <div class="cta cta--flow"><button type="button" class="btn" id="choose">Pilih Pemandu</button></div></section>`;
  },
  mount(root, p, { id }) {
    const g = getGuide(id); if (!g) return;
    $('#back', root).addEventListener('click', () => back('/guides'));
    const tabs = $$('[role=tab]', root);
    const show = (t) => { tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls'), root).hidden = !on; }); t.focus(); };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t));
      t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length]); } });
    });
    $('#choose', root).addEventListener('click', () => {
      const b = store.get('booking');
      if (!b?.date) { toast('Lengkapi pemesanan destinasi terlebih dahulu.'); return go('/explore'); }
      store.set('booking', { ...b, guide: g.id }); toast(`${g.name} dipilih.`); go('/checkout');
    });
  },
};
