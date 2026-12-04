import { $ } from './utils/helpers.js';
import { store } from './utils/storage.js';
import { currentUser } from './utils/session.js';

const PUBLIC = new Set(['/splash', '/login', '/register']);

const routes = new Map();
let current = null;

export const register = (path, page) => routes.set(path, page);
/** Hash polos (#home, #destination-keraton) agar aman di halaman terpublikasi; '#/path' lama tetap dipahami. */
const toHash = (path) => path.replace(/^\//, '').replace('/', '-');
const fromHash = (h) => { h = h.replace(/^#/, ''); return !h ? '/splash' : h.startsWith('/') ? h : '/' + h.replace('-', '/'); };
let lastHash = '';
export const go = (path) => (location.hash === '#' + toHash(path) ? render() : (location.hash = toHash(path)));
export const back = (fallback = '/login') => (history.length > 1 ? history.back() : go(fallback));

function match(path) {
  if (routes.has(path)) return [routes.get(path), {}];
  for (const [key, page] of routes) {
    if (!key.includes(':')) continue;
    const k = key.split('/'), p = path.split('/'), params = {};
    if (k.length === p.length && k.every((s, i) => (s[0] === ':' ? (params[s.slice(1)] = p[i], true) : s === p[i]))) return [page, params];
  }
  return [routes.get('/404'), {}];
}

function render() {
  const path = fromHash(location.hash);
  if (!PUBLIC.has(path) && !currentUser()) { store.remove('session'); location.replace('#login'); return; } // butuh login dengan akun yang valid
  if (location.hash !== '#' + toHash(path)) { try { history.replaceState(null, '', '#' + toHash(path)); } catch { /* abaikan */ } }
  lastHash = toHash(path);
  const [page, params] = match(path);
  const root = $('#app');
  current?.destroy?.();
  root.innerHTML = page.render(path, params);
  document.title = `${page.title(path, params)} — NEMANI`;
  current = page;
  page.mount?.(root, path, params);
  window.scrollTo(0, 0);
  root.focus({ preventScroll: true });
}

export function start() {
  addEventListener('hashchange', () => {
    if (location.hash === '#app') { // tautan "Lewati ke konten utama": fokuskan konten, jangan ganti halaman
      $('#app').focus();
      try { history.replaceState(null, '', '#' + lastHash); } catch { /* abaikan */ }
      return;
    }
    render();
  });
  render();
}
