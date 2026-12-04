import { authState } from '../services/firebase.js';

/** Pengguna yang sedang login (dipulihkan oleh initAuth() di app.js; null jika belum login). */
export const currentUser = () => authState.user;
export const firstName = (u) => (u?.name || u?.username || '').trim().split(/\s+/)[0];
