import { store } from './storage.js';
import { getOrders, statusOf } from './orders.js';
import { currentUser } from './session.js';
import { getGuide, placeOf } from '../data.js';
import { formatDate, parseISO, clock } from './helpers.js';

/** Satu percakapan = satu kunci. Chat pemandu terikat ke kode pesanan; chat admin terikat ke akun. */
export const keyGuide = (code) => 'chat:guide:' + code;
export const keyAdmin = () => 'chat:admin:' + currentUser()?.username;
export const getThread = (key) => store.get(key, []);
export const addMessage = (key, m) => {
  const list = getThread(key), msg = { id: m.id || 'm' + Date.now() + Math.random().toString(36).slice(2, 6), at: new Date().toISOString(), ...m };
  if (m.id && list.some((x) => x.id === m.id)) return true;
  list.push(msg); list.sort((a, b) => a.at.localeCompare(b.at));
  return store.set(key, list);
};
export const clearThread = (key) => store.remove(key);

/** Peristiwa pesanan -> pesan sistem. Idempoten: id pesan = kode+jenis, jadi tidak pernah dobel. */
export function syncOrderMessages() {
  const now = Date.now();
  for (const o of getOrders()) {
    const d = placeOf(o.destId), g = getGuide(o.guideId), st = statusOf(o), at = (t) => new Date(t).toISOString();
    const add = (key, type, time, text) => { if (new Date(time).getTime() <= now) addMessage(key, { id: `sys:${o.code}:${type}`, sys: true, text, at: at(time) }); };
    const when = `${formatDate(parseISO(o.date))}, ${o.start.replace(':', '.')}-${o.end.replace(':', '.')}`;
    add(keyAdmin(), 'created', o.createdAt, `Pesanan ${o.code} dibuat: ${d.name}, ${when}. Menunggu pembayaran sampai ${clock(new Date(o.expiresAt))}.`);
    if (!o.paid && st === 'Dibatalkan') add(keyAdmin(), 'expired', o.expiresAt, `Pesanan ${o.code} dibatalkan otomatis karena batas waktu pembayaran habis.`);
    if (o.paid) {
      add(keyGuide(o.code), 'paid', o.paidAt || o.createdAt, `Pembayaran pesanan ${o.code} dicatat. Pemandu: ${g.name}. Titik pertemuan: ${o.meeting}.`);
      add(keyGuide(o.code), 'start', `${o.date}T${o.start}`, 'Jadwal pemanduan dimulai.');
      add(keyGuide(o.code), 'done', `${o.date}T${o.end}`, 'Jadwal pemanduan selesai. Ulasan dapat ditulis di menu Aktivitas.');
    }
  }
}
