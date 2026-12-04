import { $ } from './utils/helpers.js';
import { store } from './utils/storage.js';
import { toast } from './utils/helpers.js';

/** Jalur gambar. Pada build satu-berkas, window.__ASSETS berisi data URI tertanam. */
export const img = (name) => (globalThis.__ASSETS && globalThis.__ASSETS[name]) || `assets/images/${name}`;

const P = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="16" r="1"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  at: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h2M11 14h2M15 14h2M7 17h2M11 17h2"/>',
  gender: '<circle cx="9" cy="14" r="4"/><path d="M12 11l7-7M14 4h5v5"/>',
  idcard: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16c0-2 6-2 6 0M14 10h5M14 14h5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="currentColor"/>',
  compass: '<circle cx="12" cy="12" r="9.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="currentColor"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3" fill="currentColor"/><path d="M8 3v4M16 3v4"/><path d="M7 12h2M11 12h2M15 12h2M7 16h2M11 16h2M15 16h2" stroke="#fff"/>',
  chat: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-9l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8 11h.01M12 11h.01M16 11h.01" stroke-width="2.8"/>',
  userf: '<circle cx="12" cy="8" r="4.5" fill="currentColor"/><path d="M3.5 21c0-5 4-7.5 8.5-7.5s8.5 2.5 8.5 7.5z" fill="currentColor"/>',
  bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>',
  pin: '<path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="10" r="2.6" fill="#fff" stroke="none"/>',
  clock: '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 6.5V12l3.5 2" stroke="#fff"/>',
  star: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="currentColor" stroke="none"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>', chevD: '<path d="M5 9l7 7 7-7"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l5 5"/>',
  gallery: '<rect x="7" y="3" width="14" height="14" rx="2"/><path d="M3 7v12a2 2 0 0 0 2 2h12M7 14l3-3 3 3 2-2 4 4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9"/>',
  bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z" fill="currentColor" stroke="none"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19"/>',
  starO: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.8 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z"/>',
  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="2"/><rect x="17" y="14" width="4" height="6" rx="2"/><path d="M19 20c0 1.5-2 2-5 2"/>',
  doc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  logout: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
  pencil: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  phoneH: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  clip: '<path d="M20 11l-8 8a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8"/>',
  smile: '<circle cx="12" cy="12" r="9.5"/><path d="M8 14c1 2 3 3 4 3s3-1 4-3M9 9.5h.01M15 9.5h.01"/>',
  send: '<path d="M21 3L3 10.5l7 3 3 7z" fill="currentColor"/><path d="M10 13.5L21 3"/>',
  mic: '<rect x="9" y="3" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  users: '<circle cx="9" cy="8" r="3.5" fill="currentColor"/><circle cx="17" cy="9" r="2.5" fill="currentColor"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6zM16 14c3 0 6 1.5 6 5h-4" fill="currentColor"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.5"/>',
  verified: '<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M7.5 12.2l3 3 6-6" stroke="#fff"/>',
  alert: '<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M12 7v6M12 16.5h.01" stroke="#fff" stroke-width="2.5"/>',
  wheel: '<circle cx="12" cy="4.5" r="2" fill="currentColor"/><path d="M11 8v6h5l3 5M11 11h5M8 12a5.5 5.5 0 1 0 7 7"/>',
};
export const icon = (n, c = '') =>
  `<svg class="ico ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

export const googleLogo = `<svg class="gicon" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>`;

/** Kolom input bergaya PDF. box:true → label tebal + placeholder di dalam kotak (halaman Register). */
export function field({ name, label, type = 'text', ico, placeholder = '', auto = 'off', trail = '', box = false, options = null, accept = '' }) {
  const ctl = options
    ? `<select id="${name}" name="${name}"><option value="">Pilih jenis kelamin</option>${options.map((o) => `<option>${o}</option>`).join('')}</select>`
    : `<input id="${name}" name="${name}" type="${type}" placeholder="${placeholder}" autocomplete="${auto}" ${accept ? `accept="${accept}"` : ''} ${type === 'file' ? 'class="sr"' : ''}>`;
  const text = box
    ? `<span class="txt"><b>${label}</b>${ctl}</span>`
    : `<span class="txt"><span class="sr">${label}</span>${ctl}</span>`;
  return `<div class="field ${box ? '' : 'field--plain'} ${trail ? 'field--trail' : ''}">
    <label class="box" for="${name}">${icon(ico)}${text}</label>${trail}
    <p class="err" id="${name}-err" role="alert"></p></div>`;
}

/** Toggle kontras tinggi + tombol bahasa (dipakai di Login). */
export const topbar = () => `<div class="topbar">
  <button type="button" class="switch" id="contrast" role="switch" aria-checked="${store.get('contrast', false)}">Mode Kontras Tinggi<i></i></button>
  <button type="button" class="lang" id="lang" aria-label="Bahasa: Indonesia">ID</button></div>`;

export function applyContrast(on) {
  document.documentElement.dataset.contrast = on ? 'high' : '';
  store.set('contrast', on);
}
export function bindTopbar(root) {
  const sw = $('#contrast', root);
  sw.addEventListener('click', () => {
    const on = sw.getAttribute('aria-checked') !== 'true';
    sw.setAttribute('aria-checked', on);
    applyContrast(on);
  });
  $('#lang', root).addEventListener('click', () => toast('Bahasa Indonesia aktif. Bahasa lain belum tersedia.'));
}

export const authArt = `<aside class="auth-art" aria-hidden="true"><img src="${img('backgrounds/splash.jpg')}" alt=""></aside>`;

export const NAV = [
  { path: '/home', label: 'Beranda', ico: 'home' }, { path: '/explore', label: 'Jelajah', ico: 'compass' },
  { path: '/activity', label: 'Aktivitas', ico: 'cal' }, { path: '/chat', label: 'Chat', ico: 'chat' }, { path: '/account', label: 'Akun', ico: 'userf' },
];
export const bottomNav = (active) => `<nav class="bnav" aria-label="Menu utama">${NAV.map((n) =>
  `<a href="#${n.path}" ${n.path === active ? 'class="on" aria-current="page"' : ''}>${icon(n.ico)}<span>${n.label}</span></a>`).join('')}</nav>`;

export const rp = (n, space = false) => (n === 0 ? 'Gratis' : `Rp${space ? ' ' : ''}${n.toLocaleString('id-ID')}`);

export function destCard(d) {
  return `<li><a class="card" href="#/destination/${d.id}"><div class="cphoto"><img src="${img(d.card)}" alt="Foto ${d.name}" loading="lazy">
    ${d.rating ? `<span class="rate">${icon('star')}${d.rating}</span>` : ''}</div>
    <div class="cbody"><h3>${d.name}</h3><p class="cloc">${icon('pin')}${d.area}</p><span class="cprice">${rp(d.price, true)}</span><span class="cgo" aria-hidden="true">${icon('chevR')}</span></div></a></li>`;
}

export const ii = (n, c = '') => `<img class="ii ${c}" src="${img('icons/' + n + '.png')}" alt="">`;

/** Dialog modal aksesibel. actions: [{label, primary, danger, onClick(dlg)}]; onClick mengembalikan false untuk menahan dialog tetap terbuka. */
export function modal({ title, html = '', actions = [], onOpen }) {
  const d = document.createElement('dialog');
  d.setAttribute('aria-labelledby', 'md-t');
  d.innerHTML = `<h2 id="md-t">${title}</h2><div class="md-body">${html}</div><div class="actions">${actions.map((a, i) =>
    `<button type="button" class="btn ${a.primary ? '' : 'btn--ghost'} ${a.danger ? 'btn--danger' : ''}" data-i="${i}" style="font-size:15px">${a.label}</button>`).join('')}</div>`;
  document.body.append(d);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    const a = actions[+b.dataset.i];
    if (a.onClick?.(d) !== false) d.close();
  });
  d.showModal(); onOpen?.(d); return d;
}
export const avatarSVG = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#DADFEA"/><circle cx="50" cy="38" r="17" fill="#A3A7B3"/><path d="M14 100c0-22 16-32 36-32s36 10 36 32z" fill="#A3A7B3"/></svg>';
