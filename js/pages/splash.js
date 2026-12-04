import { go } from '../router.js';
import { currentUser } from '../utils/session.js';
import { img } from '../components.js';

let timer;
const next = () => go(currentUser() ? '/home' : '/login');

export default {
  title: () => 'NEMANI',
  render: () => `<button class="splash" type="button" id="skip" aria-label="NEMANI, Ke Mana Aja, NEMANI Ada. Ketuk untuk lanjut.">
    <img src="${img('backgrounds/splash.jpg')}" alt="Wisatawan dan pengguna kursi roda memandang candi Yogyakarta dengan Tugu di kejauhan"></button>`,
  mount(root) {
    root.querySelector('#skip').addEventListener('click', next);
    timer = setTimeout(next, 2500);
  },
  destroy() { clearTimeout(timer); },
};
