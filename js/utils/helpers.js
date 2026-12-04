export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let toastTimer;
export function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3500);
}

const idFmt = (d, o) => new Intl.DateTimeFormat('id-ID', o).format(d);
/** "Rabu, 25 November 2026" — hari dihitung dari tanggal, bukan ditulis manual. */
export const formatDateLong = (d) => idFmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const formatDate = (d) => idFmt(d, { day: 'numeric', month: 'long', year: 'numeric' });
export const addDays = (n, from = new Date()) => { const d = new Date(from); d.setDate(d.getDate() + n); return d; };
export const clock = (d = new Date()) => idFmt(d, { hour: '2-digit', minute: '2-digit', hour12: false }).replace(':', '.');

export async function hash(text) {
  if (!globalThis.crypto?.subtle) return 'plain:' + text; // fallback untuk konteks non-HTTPS
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export const normalizePhone = (v) => v.replace(/[\s-]/g, '').replace(/^\+?62/, '0');

export const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const isToday = (d) => toISO(d) === toISO(new Date());
export const dot = (t) => t.replace(':', '.');
