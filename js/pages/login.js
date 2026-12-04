import { go } from '../router.js';
import { $, toast } from '../utils/helpers.js';
import { setError } from '../utils/validation.js';
import { field, icon, img, topbar, bindTopbar, authArt } from '../components.js';
import { loginAccount, resetPassword, authMessage } from '../services/firebase.js';

export default {
  title: () => 'Masuk',
  render: () => `<div class="auth-wrap">${authArt}
  <section class="screen login">
    ${topbar()}
    <img class="logo-full" src="${img('logo/logo-full.png')}" alt="NEMANI — Ke Mana Aja, NEMANI Ada">
    <form id="form" novalidate>
      <h1 class="h-welcome">SELAMAT DATANG!</h1>
      <p class="sub">Masuk untuk melanjutkan perjalananmu</p>
      ${field({ name: 'id', label: 'Email, No. HP, atau Username', ico: 'user', placeholder: 'Email / No.Hp / Username', auto: 'username' })}
      ${field({ name: 'pw', label: 'Password', type: 'password', ico: 'lock', placeholder: 'Password', auto: 'current-password',
        trail: `<button type="button" class="trail" id="eye" aria-label="Tampilkan password" aria-pressed="false">${icon('eye')}</button>` })}
      <button type="button" class="btn btn--link forgot" id="forgot">Lupa password ?</button>
      <button class="btn" type="submit">Login</button>
    </form>
    <p class="signup">Belum punya akun ? <a href="#/register">Daftar di sini</a></p>
    <dialog id="dlg" aria-labelledby="dlg-t"><form method="dialog" id="dlg-f" novalidate>
      <h2 id="dlg-t">Lupa password</h2><p>Masukkan email akunmu. Tautan reset dikirim ke email tersebut (akun yang hanya terdaftar dengan No. HP belum bisa reset di sini).</p>
      <div class="field field--plain" style="margin-top:12px"><label class="box" for="fe">${icon('user')}<span class="txt"><span class="sr">Email atau No. HP</span><input id="fe" name="fe" autocomplete="username" placeholder="Email / No.Hp"></span></label><p class="err" role="alert"></p></div>
      <div class="actions"><button type="button" class="btn btn--ghost" id="dlg-x">Batal</button><button class="btn" type="submit" style="font-size:15px">Kirim</button></div>
    </form></dialog>
  </section></div>`,

  mount(root) {
    bindTopbar(root);
    const form = $('#form', root), pw = $('#pw', root), eye = $('#eye', root), dlg = $('#dlg', root);

    eye.addEventListener('click', () => {
      const show = pw.type === 'password';
      pw.type = show ? 'text' : 'password';
      eye.innerHTML = icon(show ? 'eyeOff' : 'eye');
      eye.setAttribute('aria-pressed', show);
      eye.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const idEl = form.elements.id;
      setError(idEl, idEl.value.trim() ? '' : 'Isi email, No. HP, atau username.');
      setError(pw, pw.value ? '' : 'Isi password.');
      if (!idEl.value.trim()) return idEl.focus();
      if (!pw.value) return pw.focus();
      const btn = form.querySelector('button[type="submit"]'); btn.disabled = true;
      try { await loginAccount(idEl.value.trim(), pw.value); go('/home'); }
      catch (err) { setError(pw, authMessage(err)); pw.focus(); }
      finally { btn.disabled = false; }
    });

    $('#forgot', root).addEventListener('click', () => dlg.showModal());
    $('#dlg-x', root).addEventListener('click', () => dlg.close());
    $('#dlg-f', root).addEventListener('submit', async (e) => {
      e.preventDefault();
      const el = $('#fe', root);
      if (!el.value.trim()) return setError(el, 'Isi email akunmu.');
      setError(el, '');
      try { await resetPassword(el.value); dlg.close(); toast('Jika akun ditemukan, tautan reset dikirim ke email terdaftar.'); }
      catch (err) { setError(el, authMessage(err)); }
    });
  },
};
