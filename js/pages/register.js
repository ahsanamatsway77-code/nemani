import { go, back } from '../router.js';
import { $, toast } from '../utils/helpers.js';
import { rules, validate, setError } from '../utils/validation.js';
import { field, icon, img } from '../components.js';
import { registerAccount, authMessage } from '../services/firebase.js';

let urls = [];
const readData = (file) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(file); });

export default {
  title: () => 'Daftar Akun',
  render: () => `<div class="auth-wrap"><aside class="auth-art" aria-hidden="true"><img src="${img('backgrounds/splash.jpg')}" alt=""></aside>
  <section class="screen register">
    <div class="pagebar"><button type="button" class="iconbtn" id="back" aria-label="Kembali">${icon('back')}</button><h1 class="pagetitle">Daftar Akun</h1></div>
    <form id="form" novalidate>
      <div class="photo">
        <label class="avatar" for="foto">
          <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="38" r="17" fill="#A3A7B3"/><path d="M14 100c0-22 16-32 36-32s36 10 36 32z" fill="#A3A7B3"/></svg>
          <img id="foto-prev" src="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=" alt="Pratinjau foto profil" hidden>
          <span class="cam">${icon('camera')}</span><span class="sr">Unggah foto profil</span>
        </label>
        <input id="foto" name="foto" type="file" accept="image/*" class="sr">
        <div><h2>Foto Profil</h2><p>Unggah foto profil Anda</p></div>
      </div>
      <p class="err" id="foto-err" role="alert" style="margin:-16px 0 12px"></p>
      ${field({ name: 'name', label: 'Nama Lengkap', ico: 'user', placeholder: 'Masukkan nama lengkap Anda', auto: 'name', box: true })}
      ${field({ name: 'username', label: 'Username', ico: 'at', placeholder: 'Buat username Anda', auto: 'username', box: true })}
      ${field({ name: 'pw', label: 'Password', type: 'password', ico: 'lock', placeholder: 'Minimal 8 karakter', auto: 'new-password', box: true })}
      ${field({ name: 'pw2', label: 'Verifikasi Password', type: 'password', ico: 'lock', placeholder: 'Ulangi password Anda', auto: 'new-password', box: true })}
      ${field({ name: 'contact', label: 'No. HP / Email', ico: 'phone', placeholder: 'Masukkan No. HP atau email Anda', auto: 'email', box: true })}
      ${field({ name: 'birth', label: 'Tempat Tanggal Lahir', type: 'date', ico: 'calendar', placeholder: 'Tanggal lahir', auto: 'bday', box: true })}
      ${field({ name: 'gender', label: 'Jenis Kelamin', ico: 'gender', box: true, options: ['Laki-laki', 'Perempuan'] })}
      <div class="field"><label class="box" for="ktp">${icon('idcard')}<span class="txt"><b>Foto KTP</b><span id="ktp-name" style="font-size:14px;color:var(--muted)">Unggah foto KTP Anda</span></span>
        <img id="ktp-prev" class="ktp-prev" src="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=" alt="Pratinjau foto KTP" hidden></label>
        <input id="ktp" name="ktp" type="file" accept="image/*" class="sr"><p class="err" id="ktp-err" role="alert"></p></div>
      <p class="note">${icon('shield')}<span>Verifikasi akun melalui OTP/email<br>untuk keamanan akun Anda.</span></p>
      <button class="btn" type="submit">Daftar Akun</button>
    </form>
  </section></div>`,

  mount(root) {
    const form = $('#form', root);
    $('#back', root).addEventListener('click', () => back('/login'));

    const preview = (input, img, labelEl) => input.addEventListener('change', () => {
      const f = input.files[0];
      const msg = rules.image(f, { optional: input.name === 'foto' });
      if (input.name === 'foto') { $('#foto-err', root).textContent = msg; } else setError(input, msg);
      if (!f || msg) { img.hidden = true; return; }
      const u = URL.createObjectURL(f); urls.push(u);
      img.src = u; img.hidden = false;
      if (labelEl) labelEl.textContent = f.name;
    });
    preview($('#foto', root), $('#foto-prev', root));
    preview($('#ktp', root), $('#ktp-prev', root), $('#ktp-name', root));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ok = validate(form, {
        name: rules.name, username: rules.username, pw: rules.password,
        pw2: (v, f) => (v && v === f.elements.pw.value ? '' : 'Verifikasi password tidak sama.'),
        contact: rules.contact, birth: rules.birth, gender: rules.gender,
        ktp: (f) => rules.image(f),
      });
      if (!ok) return;
      const photo = form.elements.foto.files[0];
      const btn = form.querySelector('button[type="submit"]'); btn.disabled = true;
      try {
        await registerAccount({
          name: form.elements.name.value, username: form.elements.username.value, contact: form.elements.contact.value,
          password: form.elements.pw.value, birth: form.elements.birth.value, gender: form.elements.gender.value,
          photo: photo && photo.size < 150 * 1024 ? await readData(photo) : '', // KTP tidak disimpan
        });
        toast('Akun dibuat. Silakan login.');
        go('/login');
      } catch (err) {
        if (err.code === 'nemani/username-taken') { setError(form.elements.username, 'Username sudah dipakai.'); form.elements.username.focus(); }
        else if (err.code === 'nemani/contact-taken' || err.code === 'auth/email-already-in-use') { setError(form.elements.contact, 'No. HP / email sudah terdaftar.'); form.elements.contact.focus(); }
        else toast(authMessage(err));
      } finally { btn.disabled = false; }
    });
  },
  destroy() { urls.forEach(URL.revokeObjectURL); urls = []; },
};
