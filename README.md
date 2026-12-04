# NEMANI — Ke Mana Aja, NEMANI Ada

NEMANI adalah prototipe web wisata Yogyakarta dengan katalog destinasi, pemesanan pemandu, aktivitas, dan chat. Frontend dibuat menggunakan HTML5, CSS3, dan Vanilla JavaScript ES Modules tanpa framework.

> **Status proyek:** prototipe frontend. Data akun, booking, dan chat masih tersimpan di `localStorage`. Login dan pesanan sudah terhubung ke Firebase (Auth + Firestore); ulasan, chat, dan data booking sementara masih di `localStorage`.

## Menjalankan proyek

Jalankan dari folder proyek (di Windows cukup klik dua kali `jalankan.bat`):

```bash
python -m http.server 8000
```

Buka `http://localhost:8000`. Jangan membuka `index.html` langsung dengan klik dua kali: modul ES butuh server. Untuk membuka tanpa server, pakai `nemani.html`.

- `index.html` adalah sumber pengembangan modular.
- `nemani.html` adalah hasil build satu berkas untuk demo offline.
- Setelah mengubah modul, buat ulang versi satu berkas:

```bash
python tools/build_single.py
```

Akun demo: **noviaroberts** / **nemani123**. Jangan gunakan akun demo atau data lokal untuk pengguna sungguhan.

## Struktur proyek

```text
index.html
nemani.html
assets/
  fonts/
  images/
css/
  variables.css
  global.css
  layout.css
  components.css
  pages.css
  responsive.css
js/
  app.js
  router.js
  data.js
  components.js
  config.js
  pages/
  utils/
  services/supabase.js
supabase/schema.sql
ACCESSIBILITY_REVIEW.md
point.md
jalankan.bat
tools/build_single.py
```

- `js/pages/` berisi render dan interaksi tiap halaman.
- `js/utils/` berisi storage demo, validasi, session, harga, dan order.
- `css/responsive.css` berisi breakpoint mobile, tablet, desktop, dan wide desktop.
- `ACCESSIBILITY_REVIEW.md` mencatat bukti sumber, tanggal, dan batas klaim aksesibilitas.

## Katalog dan foto destinasi

Katalog publik saat ini menampilkan enam destinasi unggulan:

1. Keraton Yogyakarta
2. Pantai Parangtritis
3. Candi Prambanan
4. Gembira Loka Zoo
5. Taman Sari
6. Malioboro

Destinasi lain tetap disimpan dalam `ALL_DESTINATIONS` agar rujukan booking lama tidak rusak, tetapi tidak dipromosikan di katalog sampai foto dan informasi pendukungnya ditinjau. Enam destinasi unggulan memakai foto yang sudah ada di arsip proyek. Metadata ZIP tidak cukup untuk memastikan lisensi atau atribusi foto; pastikan hak penggunaan sebelum publikasi.

## Verifikasi aksesibilitas

Setiap detail destinasi unggulan menampilkan:

- status aksesibilitas yang tidak menyamaratakan seluruh area;
- ringkasan fakta dan keterbatasan;
- tautan sumber beserta tanggal publikasi/akses;
- tanggal pemeriksaan sumber daring: **2 Desember 2026**.

Verifikasi ini merupakan pemeriksaan sumber daring, **bukan audit lapangan NEMANI, pengukuran teknis, atau sertifikasi aksesibilitas**. Fasilitas dapat berubah. Pengunjung harus menghubungi pengelola untuk memastikan kondisi pada tanggal kunjungan. Klaim yang tidak didukung sumber tidak ditampilkan sebagai fakta.

## Chat dan simulasi

Chat diberi penanda **MODE DEMO — BELUM TERHUBUNG KE SERVER**. Pesan yang diketik hanya tersimpan pada browser/perangkat lokal dan tidak dikirim ke admin atau pemandu. Pesan sistem diberi label **PEMBERITAHUAN OTOMATIS · SISTEM** agar tidak disalahartikan sebagai balasan manusia.

Login, booking, OTP/reset password, QR pembayaran, dan aktivitas masih memiliki bagian simulasi. Jangan menganggap transaksi atau pesan telah diterima layanan nyata.

## Backend: Firebase

- `js/config.js` — isi `FIREBASE_CONFIG` dari Firebase Console (Project settings → Your apps → Web).
- `js/services/firebase.js` — Auth (email + password) dan Firestore: daftar, login, logout, reset password, ubah profil, hapus akun.
- `js/utils/orders.js` — pesanan di Firestore dengan cache memori agar `getOrders()/saveOrder()` tetap sinkron.
- `firestore.rules` — Security Rules; salin ke Firestore → Rules lalu Publish.
- Admin: ubah field `role` di dokumen `profiles/{uid}` menjadi `admin` lewat Firebase Console.

Jalankan lewat `jalankan.bat` atau `python -m http.server 8000` (jangan buka `index.html` langsung dari folder).

## Pemeriksaan teknis yang dilakukan

- Seluruh file JavaScript diperiksa dengan `node --check`.
- Struktur CSS diperiksa tanpa error parse.
- Keenam destinasi katalog diperiksa memiliki foto utama dan foto kartu.
- Build `nemani.html` berhasil dibuat menggunakan `tools/build_single.py`.

Pemeriksaan tersebut bukan pengganti uji browser lintas perangkat, uji aksesibilitas manual, audit keamanan, maupun uji transaksi end-to-end.
