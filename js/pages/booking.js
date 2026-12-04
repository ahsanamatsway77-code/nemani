import { go, back } from '../router.js';
import { store } from '../utils/storage.js';
import { $, $$, toast, formatDate, parseISO, toISO, isToday, dot } from '../utils/helpers.js';
import { setError } from '../utils/validation.js';
import { icon, img } from '../components.js';
import { getDest, ACCESS_NEEDS, MEETING_POINTS } from '../data.js';

const NONE = ACCESS_NEEDS[4];
const blank = (id) => ({ destId: id, date: '', start: '', end: '', people: 0, access: [], meeting: '', note: '' });
const load = (id) => { const b = store.get('booking'); return b && b.destId === id ? b : blank(id); };
const sec = (ic, t) => `<h2 class="sech"><img src="${img('icons/' + ic + '.png')}" alt="">${t}</h2>`;

export default {
  title: () => 'Pesan Destinasi Wisata',
  render(p, { id }) {
    const d = getDest(id);
    if (!d) return `<section class="screen flow"><div class="pagebar"><h1 class="pagetitle">Destinasi tidak ditemukan</h1></div><a class="btn btn--ghost" href="#/explore">Kembali ke Jelajah</a></section>`;
    const b = load(id);
    return `<section class="screen flow booking">
    <div class="pagebar"><button type="button" class="iconbtn" id="back" aria-label="Kembali">${icon('back')}</button><h1 class="pagetitle">Pesan Destinasi Wisata</h1></div>
    <form id="form" novalidate>
      <div class="dcard"><img src="${img(d.card)}" alt="Foto ${d.name}"><div><p>Destinasi yang akan dikunjungi :</p><h2>${d.name}</h2>
        <p class="addr">${icon('pin')}<span>${d.address}</span></p></div></div>

      ${sec('s-datetime', 'Tanggal &amp; Waktu')}
      <div class="field"><label class="bfield" for="date">${icon('calendar')}<span class="val" id="date-t">${b.date ? formatDate(parseISO(b.date)) : 'Pilih Tanggal'}</span>
        <input id="date" name="date" type="date" min="${toISO(new Date())}" value="${b.date}" class="ghost" aria-label="Pilih tanggal kunjungan"></label><p class="err" role="alert"></p></div>
      <div class="field"><button type="button" class="bfield" id="time" aria-haspopup="dialog">${icon('clock')}<span class="val" id="time-t">${b.start && b.end ? `${dot(b.start)} - ${dot(b.end)}` : 'Pilih Waktu Mulai - Selesai'}</span></button><p class="err" role="alert"></p></div>

      ${sec('s-people', 'Jumlah Orang')}
      <div class="field"><div class="counter"><button type="button" id="minus" aria-label="Kurangi jumlah orang">&minus;</button><output id="people" aria-live="polite">${b.people}</output><button type="button" id="plus" aria-label="Tambah jumlah orang">+</button></div><p class="err" role="alert"></p></div>

      ${sec('s-access', 'Kebutuhan Aksesibilitas')}
      <div class="field"><fieldset class="checks"><legend class="sr">Kebutuhan Aksesibilitas</legend>
        ${ACCESS_NEEDS.map((a, i) => `<label class="chk"><input type="checkbox" name="access" value="${a}" ${b.access.includes(a) ? 'checked' : ''}><span>${a}</span></label>`).join('')}</fieldset><p class="err" role="alert"></p></div>

      ${sec('s-pin', 'Titik Pertemuan')}
      <div class="field"><label class="bfield" for="meeting"><select id="meeting" name="meeting" class="plainsel"><option value="">Pilih titik pertemuan</option>${MEETING_POINTS.map((m) => `<option ${b.meeting === m ? 'selected' : ''}>${m}</option>`).join('')}</select>${icon('chevR', 'tr')}</label><p class="err" role="alert"></p></div>

      ${sec('s-note', 'Catatan untuk Pemandu')}
      <label class="sr" for="note">Catatan untuk Pemandu</label><textarea id="note" name="note" rows="5" class="notebox" maxlength="300" placeholder="Contoh: mohon bantu saya saat berjalan">${b.note}</textarea>
      <div class="cta cta--flow"><button class="btn" type="submit">Lanjut ke Pemilihan Pemandu</button></div>
    </form>
    <dialog id="tdlg" aria-labelledby="tdlg-t"><form method="dialog" id="tf" novalidate><h2 id="tdlg-t">Waktu Kunjungan</h2>
      <div class="trow"><label>Mulai<input type="time" id="t1" required></label><label>Selesai<input type="time" id="t2" required></label></div>
      <p class="err" id="terr" role="alert" style="display:block;min-height:20px"></p>
      <div class="actions"><button type="button" class="btn btn--ghost" id="tx">Batal</button><button class="btn" type="submit" style="font-size:15px">Simpan</button></div></form></dialog>
    </section>`;
  },

  mount(root, p, { id }) {
    if (!getDest(id)) return;
    const b = load(id), save = () => store.set('booking', b), form = $('#form', root);
    const err = (el, m) => setError(el, m);
    $('#back', root).addEventListener('click', () => back(`/destination/${id}`));

    const dateEl = $('#date', root);
    dateEl.addEventListener('click', () => dateEl.showPicker?.());
    dateEl.addEventListener('change', () => { b.date = dateEl.value; $('#date-t', root).textContent = b.date ? formatDate(parseISO(b.date)) : 'Pilih Tanggal'; err(dateEl, ''); save(); });

    const dlg = $('#tdlg', root), t1 = $('#t1', root), t2 = $('#t2', root);
    $('#time', root).addEventListener('click', () => { t1.value = b.start || '09:00'; t2.value = b.end || '12:00'; $('#terr', root).textContent = ''; dlg.showModal(); });
    $('#tx', root).addEventListener('click', () => dlg.close());
    $('#tf', root).addEventListener('submit', (e) => {
      e.preventDefault();
      const [a, z] = [t1.value, t2.value], m = (s) => { const [h, n] = s.split(':').map(Number); return h * 60 + n; };
      const now = new Date(), msg = !a || !z ? 'Isi waktu mulai dan selesai.' : m(z) - m(a) < 60 ? 'Durasi minimal 1 jam dan waktu selesai harus setelah waktu mulai.'
        : b.date && isToday(parseISO(b.date)) && m(a) < now.getHours() * 60 + now.getMinutes() ? 'Waktu mulai sudah lewat untuk hari ini.' : '';
      $('#terr', root).textContent = msg; if (msg) return;
      b.start = a; b.end = z; $('#time-t', root).textContent = `${dot(a)} - ${dot(z)}`; err($('#time', root), ''); save(); dlg.close();
    });

    const out = $('#people', root);
    const step = (n) => { b.people = Math.min(10, Math.max(0, b.people + n)); out.textContent = b.people; if (b.people) err($('#plus', root), ''); save(); };
    $('#minus', root).addEventListener('click', () => step(-1));
    $('#plus', root).addEventListener('click', () => step(1));

    const boxes = $$('input[name=access]', root);
    boxes.forEach((c) => c.addEventListener('change', () => {
      if (c.checked) boxes.forEach((o) => { if (o !== c && ((c.value === NONE) || o.value === NONE)) o.checked = false; });
      b.access = boxes.filter((o) => o.checked).map((o) => o.value); err(boxes[0], ''); save();
    }));
    $('#meeting', root).addEventListener('change', (e) => { b.meeting = e.target.value; err(e.target, ''); save(); });
    $('#note', root).addEventListener('input', (e) => { b.note = e.target.value; save(); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const today = parseISO(toISO(new Date()));
      const checks = [
        [dateEl, !b.date ? 'Pilih tanggal kunjungan.' : parseISO(b.date) < today ? 'Tanggal tidak boleh sebelum hari ini.' : ''],
        [$('#time', root), b.start && b.end ? '' : 'Pilih waktu mulai dan selesai.'],
        [$('#plus', root), b.people >= 1 ? '' : 'Jumlah orang minimal 1.'],
        [boxes[0], b.access.length ? '' : 'Pilih minimal satu kebutuhan aksesibilitas.'],
        [$('#meeting', root), b.meeting ? '' : 'Pilih titik pertemuan.'],
      ];
      checks.forEach(([el, m]) => err(el, m));
      const bad = checks.find(([, m]) => m);
      if (bad) return bad[0].focus();
      save(); go('/guides');
    });
  },
};
