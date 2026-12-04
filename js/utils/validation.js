export const rules = {
  name: (v) => (v.trim().length >= 3 ? '' : 'Nama lengkap minimal 3 karakter.'),
  username: (v) => (/^[a-z0-9_.]{4,20}$/i.test(v.trim()) ? '' : 'Username 4–20 karakter: huruf, angka, titik, atau garis bawah.'),
  password: (v) => (v.length >= 8 ? '' : 'Password minimal 8 karakter.'),
  contact: (v) => {
    const s = v.trim();
    return /^\S+@\S+\.\S+$/.test(s) || /^(\+62|62|0)8\d{8,11}$/.test(s.replace(/[\s-]/g, '')) ? '' : 'Masukkan email atau No. HP yang valid.';
  },
  birth: (v) => (v && new Date(v) < new Date() ? '' : 'Pilih tanggal lahir yang valid.'),
  gender: (v) => (v ? '' : 'Pilih jenis kelamin.'),
  required: (msg = 'Wajib diisi.') => (v) => (String(v).trim() ? '' : msg),
  image: (file, { optional = false } = {}) => {
    if (!file) return optional ? '' : 'Unggah foto terlebih dahulu.';
    if (!file.type.startsWith('image/')) return 'File harus berupa gambar.';
    return file.size > 5 * 1024 * 1024 ? 'Ukuran gambar maksimal 5 MB.' : '';
  },
};

export function setError(el, msg) {
  const field = el.closest('.field');
  field.querySelector('.err').textContent = msg;
  field.classList.toggle('invalid', !!msg);
  el.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

/** schema: { namaInput: (value, form) => pesanError }. Fokus ke kolom pertama yang salah. */
export function validate(form, schema) {
  let first = null;
  for (const [name, fn] of Object.entries(schema)) {
    const el = form.elements[name];
    const msg = el.type === 'file' ? fn(el.files[0]) : fn(el.value, form);
    setError(el, msg);
    if (msg && !first) first = el;
  }
  first?.focus();
  return !first;
}
