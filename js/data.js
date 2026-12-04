import { store } from './utils/storage.js';
import { hash, addDays, toISO } from './utils/helpers.js';
import { calc } from './utils/pricing.js';

/** Akun demo (frontend saja). Password: nemani123 */
export const DEMO = {
  name: "Novia Roberts",
  username: "noviaroberts",
  email: "novia@gmail.com",
  phone: "081234567890",
  photo: "",
};

export async function seedUsers() {
  const users = store.get("users", []);
  if (!users.some((u) => u.username === DEMO.username)) {
    users.push({ ...DEMO, passHash: await hash("nemani123") });
    store.set("users", users);
  }
}

/** Tanggal pesanan dihitung relatif terhadap hari ini agar hari/tanggal selalu konsisten. */
export const bookingDates = () => ({
  ongoing: new Date(), // Keraton — "Berlangsung" = hari ini, jam 09.00–12.00
  upcoming: new Date(2026, 11, 14), // Pantai Parangtritis — 14 Des 2026 (Senin), 16.00–18.00
  done: new Date(2026, 7, 1), // Taman Sari — 1 Agu 2026, 10.00–13.00
});
export { addDays };

export const CATEGORIES = [
  { id: "Sejarah & Budaya", ico: "sejarah", bg: "#9ABEEA" },
  { id: "Wahana", ico: "wahana", bg: "#E1FFFE" },
  { id: "Kuliner & Belanja", ico: "kuliner", bg: "#DFC591" },
  { id: "Wisata Alam", ico: "alam", bg: "#9ABEEA" },
];

/** Data aksesibilitas selain destinasi unggulan belum diverifikasi; jangan dipromosikan. */
const NO_ACCESS_INFO = [
  "Informasi aksesibilitas belum terverifikasi.",
  "Hubungi pengelola sebelum berkunjung.",
];

const ALL_DESTINATIONS = [
  {
    id: "parangtritis",
    name: "Pantai Parangtritis",
    area: "Kabupaten Bantul",
    cat: "Wisata Alam",
    price: 20000,
    address:
      "Pantai, Parangtritis, Kecamatan Kretek, Kabupaten Bantul, Daerah Istimewa Yogyakarta",
    hours: "Buka setiap hari",
    desc: "Pantai Parangtritis adalah ikon wisata pantai di pesisir selatan Yogyakarta yang terkenal dengan hamparan pasir hitam yang luas dan pemandangan matahari terbenam yang indah.",
    photos: ["destinations/parangtritis.jpg"],
    card: "destinations/parangtritis-card.jpg",
    facilities: [
      ["museum", "Tempat Wisata"],
      ["delman", "Delman Wisata"],
      ["camera", "Spot Foto Menarik"],
      ["toilet", "Toilet Umum"],
    ],
    access: [
      "Kajian akses wisata Bantul (2025) menampilkan jalur konblok di area Parangtritis sebagai contoh upaya akses pejalan kaki.",
      "Sumber yang ditinjau tidak memastikan akses kursi roda di atas pasir atau sampai ke bibir pantai.",
    ],
    accessibility: {
      status: "Jalur pejalan kaki tercatat; akses pasir belum jelas",
      level: "partial",
      checkedAt: "2 Desember 2026",
      note: "Kajian 2025 menunjukkan upaya jalur pejalan kaki di area wisata, tetapi tidak membuktikan akses menyeluruh di atas pasir atau ke bibir pantai. Fasilitas toilet khusus tidak diklaim karena data lokasi SISPARNAS yang ditemukan tidak konsisten dengan alamat Pantai Parangtritis.",
      sources: [
        { title: "Menuju Pariwisata Inklusif: Strategi Pemerintah dalam Meningkatkan Aksesibilitas Destinasi Wisata di Kabupaten Bantul", publisher: "Caraka Prabu, Vol. 9 No. 2", date: "Desember 2025", url: "https://ejournal.fisip.unjani.ac.id/index.php/jurnal-caraka-prabu/article/download/3543/1634/" },
      ],
    },
  },
  {
    id: "keraton",
    name: "Keraton Yogyakarta",
    area: "Kota Yogyakarta",
    cat: "Sejarah & Budaya",
    price: 15000,
    address:
      "Jl. Rotowijayan No.1, Panembahan, Kecamatan Kraton, Kota Yogyakarta, Daerah Istimewa Yogyakarta 55131",
    hours: "Buka setiap hari pukul 09.00 WIB",
    desc: "Keraton Yogyakarta adalah istana resmi Kesultanan Yogyakarta yang masih berfungsi hingga kini sebagai pusat budaya dan tradisi Jawa.",
    photos: ["destinations/keraton.jpg"],
    card: "destinations/keraton-card.jpg",
    facilities: [
      ["museum", "Museum Wahanarata"],
      ["guide", "Pemandu Wisata"],
      ["camera", "Spot Foto Menarik"],
      ["wheelchair", "Akses Kursi Roda Terbatas"],
    ],
    access: [
      "Pengelola menyatakan akses kursi roda dan lintasan tersedia di beberapa area.",
      "Sebagian bangunan bersejarah mungkin sulit diakses pengunjung dengan kebutuhan khusus.",
    ],
    accessibility: {
      status: "Akses terbatas pada area tertentu",
      level: "partial",
      checkedAt: "2 Desember 2026",
      note: "Informasi berasal dari FAQ resmi pengelola. Pengunjung sebaiknya menghubungi pengelola untuk memastikan rute yang dapat dilalui pada hari kunjungan.",
      sources: [
        { title: "FAQ resmi — aksesibilitas pengunjung difabel", publisher: "Pariwisata Kagungan Dalem Keraton Yogyakarta", date: "Diakses 2 Desember 2026", url: "https://tourism.kratonjogja.id/id-ID/faq/" },
        { title: "SISPARNAS — Kraton Yogyakarta", publisher: "Kementerian Pariwisata", date: "Diakses 2 Desember 2026", url: "https://sisparnas.kemenpar.go.id/p/13725" },
      ],
    },
  },

  /* ===== Museum (data dikumpulkan dari situs resmi & media; HARGA & JAM bisa berubah, verifikasi sebelum rilis) ===== */
  {
    id: "sonobudoyo",
    name: "Museum Sonobudoyo",
    area: "Kota Yogyakarta",
    cat: "Museum",
    price: 10000,
    address:
      "Jl. Trikora (Pangurakan) No. 6, Kota Yogyakarta, Daerah Istimewa Yogyakarta 55122",
    hours: "Selasa–Minggu pukul 08.00–21.00 WIB",
    desc: "Museum Sonobudoyo adalah museum sejarah dan budaya Jawa dengan perpustakaan, menyimpan koleksi seperti wayang, senjata tradisional, batik, dan naskah kuno.",
    photos: ["destinations/sonobudoyo.jpg"],
    card: "destinations/sonobudoyo-card.jpg",
    facilities: [
      ["museum", "Koleksi Budaya Jawa"],
      ["guide", "Pemandu Wisata"],
    ],
    access: NO_ACCESS_INFO,
  },
  {
    id: "ullensentalu",
    name: "Museum Ullen Sentalu",
    area: "Kabupaten Sleman",
    cat: "Museum",
    price: 50000,
    address:
      "Jl. Boyong KM 25, Kaliurang, Hargobinangun, Kecamatan Pakem, Kabupaten Sleman, Daerah Istimewa Yogyakarta 55582",
    hours: "Selasa–Minggu pukul 08.30–16.00 WIB (Senin tutup)",
    desc: "Museum Ullen Sentalu di kawasan Kaliurang mengangkat kehidupan keraton dan budaya Jawa melalui tur berpemandu. Harga tiket mengacu pada Tur Adiluhung Mataram.",
    photos: ["destinations/ullensentalu.jpg"],
    card: "destinations/ullensentalu-card.jpg",
    facilities: [
      ["museum", "Koleksi Budaya Jawa"],
      ["guide", "Tur Berpemandu"],
    ],
    access: NO_ACCESS_INFO,
  },
  {
    id: "museumbatik",
    name: "Museum Batik Yogyakarta",
    area: "Kota Yogyakarta",
    cat: "Museum",
    price: 30000,
    address:
      "Jl. Dr. Sutomo No. 13A, Bausasran, Kecamatan Danurejan, Kota Yogyakarta, Daerah Istimewa Yogyakarta 55211",
    hours: "Jam buka belum terverifikasi. Hubungi pengelola museum.",
    desc: "Museum Batik Yogyakarta adalah museum khusus batik dengan koleksi kain batik, alat membatik, dan sulaman, serta menyediakan workshop membatik bagi pengunjung.",
    photos: ["destinations/museumbatik.jpg"],
    card: "destinations/museumbatik-card.jpg",
    facilities: [
      ["museum", "Koleksi Batik"],
      ["guide", "Workshop Membatik"],
    ],
    access: NO_ACCESS_INFO,
  },
  {
    id: "monjali",
    name: "Monumen Yogya Kembali (Monjali)",
    area: "Kabupaten Sleman",
    cat: "Museum",
    price: 15000,
    address:
      "Jl. Ring Road Utara, Jongkang, Sariharjo, Kecamatan Ngaglik, Kabupaten Sleman, Daerah Istimewa Yogyakarta",
    hours: "Jam buka belum terverifikasi. Hubungi pengelola museum.",
    desc: "Monjali adalah museum berbentuk kerucut yang mengenang kembalinya Yogyakarta sebagai ibu kota Republik Indonesia pada 29 Juni 1949, dengan diorama, relief, dan ruang kenangan para pejuang.",
    photos: ["destinations/monjali.jpg"],
    card: "destinations/monjali-card.jpg",
    facilities: [["museum", "Diorama & Relief"]],
    access: NO_ACCESS_INFO,
  },
  {
    id: "museumsudirman",
    name: "Museum Jenderal Besar Sudirman",
    area: "Kota Yogyakarta",
    cat: "Museum",
    price: 0,
    address:
      "Jl. Bintaran Wetan No. 3, Kota Yogyakarta, Daerah Istimewa Yogyakarta",
    hours: "Setiap hari pukul 08.00–15.00 WIB (tutup pada hari besar nasional)",
    desc: "Museum Sasmitaloka Panglima Besar Jenderal Sudirman menempati bekas kediaman resmi sang jenderal di Bintaran, untuk mengenang perjuangannya mempertahankan kemerdekaan. Masuk gratis.",
    photos: ["destinations/museumsudirman.jpg"],
    card: "destinations/museumsudirman-card.jpg",
    facilities: [["museum", "Rumah Kenangan"]],
    access: NO_ACCESS_INFO,
  },
  {
    id: "prambanan",
    name: "Candi Prambanan",
    area: "Kabupaten Sleman",
    cat: "Sejarah & Budaya",
    price: 50000,
    address:
      "Jl. Raya Solo - Yogyakarta No.16, Kranggan, Bokoharjo, Kecamatan Prambanan, Kabupaten Sleman, Daerah Istimewa Yogyakarta 55571",
    hours: "Buka setiap hari pukul 06.30–17.00 WIB",
    desc: "Candi Prambanan dibangun pada abad ke-9 dan menjulang setinggi 47 meter dengan ornamen arsitektur Hindu yang megah, terletak sekitar 17 km ke arah timur dari pusat Kota Jogja.",
    photos: ["destinations/prambanan.jpg"],
    card: "destinations/prambanan-card.jpg",
    facilities: [
      ["museum", "Kompleks Candi"],
      ["guide", "Pemandu Wisata"],
      ["camera", "Spot Foto Menarik"],
      ["wheelchair", "Toilet Khusus Disabilitas"],
      ["toilet", "Toilet Umum"],
    ],
    access: [
      "SISPARNAS mencatat toilet khusus disabilitas dan lansia tersedia.",
      "Informasi jalur kursi roda yang menyambungkan seluruh area kompleks belum dijelaskan pada sumber yang ditinjau.",
    ],
    accessibility: {
      status: "Sebagian fasilitas tercatat",
      level: "partial",
      checkedAt: "2 Desember 2026",
      note: "Toilet khusus tercatat pada data SISPARNAS yang diverifikasi Dinas Pariwisata. Jangan menganggap seluruh area candi, tangga, dan jalur batu dapat diakses kursi roda.",
      sources: [
        { title: "SISPARNAS — Candi Prambanan", publisher: "Kementerian Pariwisata", date: "Diakses 2 Desember 2026", url: "https://sisparnas.kemenpar.go.id/p/25444" },
      ],
    },
  },

  {
    id: "tamansari",
    name: "Taman Sari",
    area: "Kota Yogyakarta",
    cat: "Sejarah & Budaya",
    price: 15000,
    address:
      "Patehan, Kecamatan Kraton, Kota Yogyakarta, Daerah Istimewa Yogyakarta 55133",
    hours: "Buka setiap hari pukul 09.00–15.00 WIB",
    desc: "Gemercik air, keindahan arsitektur kuno, serta lorong-lorong bawah tanah dan kolam pemandian menjadikan situs bekas taman kerajaan Keraton Yogyakarta ini penuh pesona sejarah.",
    photos: ["destinations/tamansari.jpg"],
    card: "destinations/tamansari-card.jpg",
    facilities: [
      ["museum", "Situs Bersejarah"],
      ["guide", "Pemandu Wisata"],
      ["camera", "Spot Foto Menarik"],
      ["toilet", "Toilet Umum"],
    ],
    access: [
      "Observasi lapangan yang dipublikasikan pada 6 Agustus 2026 menemukan tangga menuju loket dan permukaan batu tidak rata di area utama.",
      "Pengguna kursi roda dilaporkan tidak dapat mengakses beberapa area inti secara mandiri.",
    ],
    accessibility: {
      status: "Hambatan signifikan bagi kursi roda",
      level: "limited",
      checkedAt: "2 Desember 2026",
      note: "Berdasarkan laporan observasi lapangan 2026. Pengunjung dengan hambatan mobilitas sebaiknya menghubungi pengelola sebelum datang dan tidak mengasumsikan akses ke area utama tersedia.",
      sources: [
        { title: "Menguji Akses Wisata Heritage bagi Difabel di Yogyakarta", publisher: "Solidernews", date: "6 Agustus 2026", url: "https://solidernews.com/menguji-akses-wisata-heritage-bagi-difabel-di-yogyakarta/" },
      ],
    },
  },

  {
    id: "malioboro",
    name: "Kawasan Malioboro",
    area: "Kota Yogyakarta",
    cat: "Kuliner & Belanja",
    price: 0,
    address:
      "Jl. Malioboro, Sosromenduran, Gedong Tengen, Kota Yogyakarta, Daerah Istimewa Yogyakarta 55271",
    hours: "Buka 24 jam",
    desc: "Jantung Kota Yogyakarta dengan kawasan pedestrian, deretan pertokoan batik, kuliner khas angkringan, dan pertunjukan musisi jalanan.",
    photos: ["destinations/malioboro.jpg"],
    card: "destinations/malioboro-card.jpg",
    facilities: [
      ["delman", "Andong & Becak"],
      ["camera", "Spot Foto Ikonik"],
      ["wheelchair", "Jalur Pedestrian (kondisi bervariasi)"],
      ["toilet", "Toilet Umum"],
    ],
    access: [
      "Peraturan kawasan mengatur jalur pedestrian dan guiding block pada jaringan pedestrian Malioboro.",
      "Evaluasi Pemda DIY pada 2026 menemukan beberapa portal/regol perlu penyesuaian agar ruang lintas pengguna kursi roda dan alat bantu mobilitas memadai.",
    ],
    accessibility: {
      status: "Jalur pedestrian tersedia; titik hambatan perlu diperhatikan",
      level: "partial",
      checkedAt: "2 Desember 2026",
      note: "Kondisi akses berbeda antar ruas dan pintu masuk toko. Portal Regol Ayom masih dievaluasi pada 2026; pengguna kursi roda sebaiknya meminta bantuan petugas bila diperlukan.",
      sources: [
        { title: "PERWALI Kota Yogyakarta Nomor 49 Tahun 2024 — Kawasan Malioboro", publisher: "Pemerintah Kota Yogyakarta", date: "15 Juli 2024", url: "https://pasal.id/peraturan/perwali/perwali-kota-yogyakarta-49-2024" },
        { title: "Regol Ayom Diuji, Pemda DIY Pastikan Akses Difabel Terjaga", publisher: "RRI", date: "1 September 2026", url: "https://rri.co.id/yogyakarta/regional/2698499/regol-ayom-diuji-pemda-diy-pastikan-akses-difabel-terjaga" },
      ],
    },
  },

  {
    id: "beringharjo",
    name: "Pasar Beringharjo",
    area: "Kota Yogyakarta",
    cat: "Kuliner & Belanja",
    rating: 4.6,
    reviews: "29.5k",
    price: 0,
    address:
      "Jl. Margo Mulyo No.16, Ngupasan, Kecamatan Gondomanan, Kota Yogyakarta, Daerah Istimewa Yogyakarta 55122",
    hours: "Buka setiap hari pukul 08.30–21.00 WIB",
    desc: "Pasar tradisional tertua dan terlengkap di Yogyakarta sejak tahun 1758 yang menawarkan aneka batik, jajanan pasar, jamu tradisional, hingga barang antik.",
    photos: ["destinations/beringharjo.jpg"],
    card: "destinations/beringharjo-card.jpg",
    facilities: [
      ["museum", "Pasar Bersejarah"],
      ["toilet", "Toilet Umum"],
    ],
    access: [
      "Lorong dalam pasar cukup padat pada jam ramai",
      "Akses lantai dasar lebih mudah dijangkau pengguna kursi roda",
    ],
  },

  {
    id: "tebingbreksi",
    name: "Tebing Breksi",
    area: "Kabupaten Sleman",
    cat: "Wisata Alam",
    rating: 4.5,
    reviews: "24.8k",
    price: 10000,
    address:
      "Jl. Desa Lengkong, RT.02/RW.17, Gn. Sari, Sambirejo, Kecamatan Prambanan, Kabupaten Sleman, Daerah Istimewa Yogyakarta 55572",
    hours: "Buka setiap hari pukul 06.00–21.00 WIB",
    desc: "Bekas kawasan penambangan batuan kapur di Sambirejo, Prambanan yang disulap menjadi destinasi wisata unik dengan pahatan tebing artistik dan panorama Kota Jogja dari ketinggian.",
    photos: ["destinations/tebingbreksi.jpg"],
    card: "destinations/tebingbreksi-card.jpg",
    facilities: [
      ["camera", "Spot Foto Tebing"],
      ["toilet", "Toilet Umum"],
    ],
    access: [
      "Area pelataran bawah relatif datar dan mudah diakses",
      "Akses menuju puncak tebing menggunakan tangga batu",
    ],
  },

  {
    id: "gembiraloka",
    name: "Gembira Loka Zoo",
    area: "Kota Yogyakarta",
    cat: "Wahana",
    price: 60000,
    address:
      "Jl. Kebun Raya No.2, Rejowinangun, Kecamatan Kotagede, Kota Yogyakarta, Daerah Istimewa Yogyakarta 55171",
    hours: "Buka setiap hari pukul 08.00–16.00 WIB",
    desc: "Kebun binatang dan taman rekreasi keluarga di Yogyakarta dengan berbagai koleksi satwa, termasuk komodo, serta wahana permainan dan kereta keliling.",
    photos: ["destinations/gembiraloka.jpg"],
    card: "destinations/gembiraloka-card.jpg",
    facilities: [
      ["camera", "Taman Satwa"],
      ["wheelchair", "Layanan Kursi Roda (konfirmasi)"],
      ["toilet", "Toilet Umum"],
    ],
    access: [
      "Pengelola mencantumkan toilet khusus disabilitas dan layanan kursi roda.",
      "Penelitian UGM (2020) juga mencatat hambatan pengalaman wisata pengunjung difabel; rute dan bantuan petugas perlu dikonfirmasi.",
    ],
    accessibility: {
      status: "Fasilitas khusus tercatat; pengalaman rute perlu dikonfirmasi",
      level: "partial",
      checkedAt: "2 Desember 2026",
      note: "Informasi fasilitas berasal dari pengelola. Studi UGM menunjukkan adanya hambatan yang dialami pengunjung difabel, sehingga ketersediaan alat bantu tidak berarti seluruh rute bebas hambatan.",
      sources: [
        { title: "Fasilitas Gembira Loka Zoo — toilet khusus disabilitas dan kursi roda", publisher: "Gembira Loka Zoo", date: "3 Desember 2025 (halaman diperbarui; isi merujuk periode 2023/2024)", url: "https://gembiralokazoo.com/news/meriahkan-tahun-baru-2024-dengan-wisata-edukasi-di-gembira-loka" },
        { title: "Strategi Difabel dalam Menghadapi Hambatan Berwisata di Gembira Loka", publisher: "Repositori Universitas Gadjah Mada", date: "2020", url: "https://etd.repository.ugm.ac.id/penelitian/detail/186740" },
      ],
    },
  },

  {
    id: "tamanpintar",
    name: "Taman Pintar Yogyakarta",
    area: "Kota Yogyakarta",
    cat: "Wahana",
    rating: 4.6,
    reviews: "21.3k",
    price: 24000,
    address:
      "Jl. Panembahan Senopati No.1-3, Ngupasan, Kecamatan Gondomanan, Kota Yogyakarta, Daerah Istimewa Yogyakarta 55122",
    hours: "Buka setiap hari pukul 08.30–16.00 WIB",
    desc: "Wisata edukasi sains interaktif yang menghadirkan planetarium, wahana bahari, teater sains, kampung kerajinan, hingga zona permainan edukatif untuk anak dan keluarga.",
    photos: ["destinations/tamanpintar.jpg"],
    card: "destinations/tamanpintar-card.jpg",
    facilities: [
      ["museum", "Wahana Edukasi"],
      ["wheelchair", "Akses Disabilitas"],
      ["toilet", "Toilet Umum"],
    ],
    access: [
      "Area gedung utama dilengkapi ramp dan jalur kursi roda",
      "Tersedia fasilitas toilet ramah disabilitas",
    ],
  },

  {
    id: "ratuboko",
    name: "Keraton Ratu Boko",
    area: "Kabupaten Sleman",
    cat: "Sejarah & Budaya",
    rating: 4.6,
    reviews: "19.7k",
    price: 40000,
    address:
      "Jl. Raya Piyungan - Prambanan No.2, Gatak, Bokoharjo, Kecamatan Prambanan, Kabupaten Sleman, Daerah Istimewa Yogyakarta 55572",
    hours: "Buka setiap hari pukul 07.00–17.00 WIB",
    desc: "Kompleks reruntuhan istana megah dari abad ke-8 yang berdiri di atas perbukitan, terkenal dengan gerbang ikonik dan pemandangan matahari terbenam berlatar Candi Prambanan.",
    photos: ["destinations/ratuboko.jpg"],
    card: "destinations/ratuboko-card.jpg",
    facilities: [
      ["museum", "Situs Keraton"],
      ["guide", "Pemandu Wisata"],
      ["camera", "Spot Sunset"],
      ["toilet", "Toilet Umum"],
    ],
    access: [
      "Kontur berbukit dengan banyak tangga batu menuju area gerbang utama",
      "Tersedia pendopo dan taman untuk beristirahat",
    ],
  },

  {
    id: "pantaidrini",
    name: "Pantai Drini",
    area: "Kabupaten Gunungkidul",
    cat: "Wisata Alam",
    rating: 4.6,
    reviews: "14.5k",
    price: 15000,
    address:
      "Desa Banjarejo, Kecamatan Tanjungsari, Kabupaten Gunungkidul, Daerah Istimewa Yogyakarta 55881",
    hours: "Buka 24 jam",
    desc: "Pantai berpasir putih di Gunungkidul yang terbelah oleh pulau karang ikonik menjadi dua sisi karakter ombak: sisi timur yang tenang dan sisi barat yang berombak besar.",
    photos: ["destinations/pantaidrini.jpg"],
    card: "destinations/pantaidrini-card.jpg",
    facilities: [
      ["camera", "Pulau Karang & Spot Foto"],
      ["toilet", "Toilet Umum"],
    ],
    access: [
      "Area parkir dekat dengan bibir pantai",
      "Akses pasir pantai memerlukan pendampingan bagi pengguna kursi roda",
    ],
  },
];
// Hanya destinasi dengan foto proyek yang layak dan data aksesibilitas bersumber
// ditampilkan sebagai destinasi unggulan. Destinasi lain tetap tersimpan agar
// riwayat booking lama tidak rusak, tetapi tidak dipromosikan di katalog.
export const FEATURED_DESTINATION_IDS = [
  'keraton', 'parangtritis', 'prambanan', 'gembiraloka', 'tamansari', 'malioboro',
];
export const DESTINATIONS = FEATURED_DESTINATION_IDS.map((id) => ALL_DESTINATIONS.find((d) => d.id === id)).filter(Boolean);
export const getDest = (id) => ALL_DESTINATIONS.find((d) => d.id === id);

export const ACCESS_NEEDS = [
  "Tunanetra atau gangguan penglihatan",
  "Tunarungu atau gangguan pendengaran",
  "Disabilitas fisik atau pengguna kursi roda",
  "Disabilitas lainnya",
  "Tidak memiliki kebutuhan aksesibilitas",
];
export const MEETING_POINTS = ["Pintu Masuk", "Area parkir"];
const P = ["Indonesia", "Inggris"];
export const GUIDES = [
  {
    id: "rafi",
    name: "Rafi Ibrahim",
    cat: "Premium",
    age: 25,
    langs: [...P, "Mandarin", "Prancis"],
    rating: 4.9,
    price: 25000,
    dist: 800,
    exp: "3 tahun",
    bio: "Halo! Saya Rafi, pemandu wisata berpengalaman di Yogyakarta. Saya senang berbagi cerita sejarah dan budaya dengan wisatawan, termasuk pendampingan untuk wisatawan disabilitas.",
    certs: [
      ["certok", "Sertifikat Pemandu Wisata"],
      ["train", "Pelatihan Pendamping disabilitas"],
    ],
  },
  {
    id: "fattah",
    name: "Fattah Syach",
    cat: "Premium",
    age: 24,
    langs: [...P, "Arab"],
    rating: 4.8,
    price: 25000,
    dist: 1000,
  },
  {
    id: "oliver",
    name: "Oliver Roberts",
    cat: "Premium",
    age: 21,
    langs: [...P, "Spanyol"],
    rating: 4.9,
    price: 25000,
    dist: 400,
  },
  {
    id: "nicole",
    name: "Nicole Rossi",
    cat: "Premium",
    age: 23,
    langs: [...P, "Mandarin"],
    rating: 4.8,
    price: 25000,
    dist: 1500,
  },
  {
    id: "valery",
    name: "Valery Verhey",
    cat: "Premium",
    age: 22,
    langs: [...P, "Prancis"],
    rating: 4.9,
    price: 25000,
    dist: 400,
  },
  {
    id: "arya",
    name: "Arya Mohan",
    cat: "Classic",
    age: 23,
    langs: ["Indonesia"],
    rating: 4.7,
    price: 15000,
  },
  {
    id: "aqeela",
    name: "Aqeela Calista",
    cat: "Classic",
    age: 21,
    langs: ["Indonesia"],
    rating: 4.8,
    price: 15000,
  },
  {
    id: "harry",
    name: "Harry Vaughan",
    cat: "Classic",
    age: 23,
    langs: ["Indonesia"],
    rating: 4.8,
    price: 15000,
    exp: "2 tahun",
    bio: "Halo! Saya Harry, pemandu wisata yang senang mengajak wisatawan menjelajahi keindahan alam Yogyakarta. Saya siap menemani perjalanan Anda menikmati panorama alam, mengenal keunikan lingkungan, dan menemukan pengalaman wisata yang berkesan.",
    certs: [["certok", "Sertifikat Pemandu Wisata"]],
  },
  {
    id: "fadi",
    name: "Fadi Alaydrus",
    cat: "Classic",
    age: 22,
    langs: ["Indonesia"],
    rating: 4.7,
    price: 15000,
  },
  {
    id: "jefan",
    name: "Jefan Nathanio",
    cat: "Classic",
    age: 24,
    langs: ["Indonesia"],
    rating: 4.8,
    price: 15000,
  },
];
export const getGuide = (id) => GUIDES.find((g) => g.id === id);
export const fmtDist = (m) =>
  m < 1000 ? `${m} m` : `${(m / 1000).toLocaleString("id-ID")} km`;

/** Tempat yang muncul di Aktivitas (PDF hal. 17) tetapi belum punya halaman detail. */
export const EXTRA_PLACES = {
  tamansari: {
    id: "tamansari",
    name: "Taman Sari",
    card: "destinations/tamansari.jpg",
    price: 0,
    address: "Yogyakarta",
  },
};
export const placeOf = (id) => getDest(id) || EXTRA_PLACES[id];
export const SHORT = {
  keraton: "Keraton",
  parangtritis: "Pantai Parangtritis",
  tamansari: "Taman Sari",
  sonobudoyo: "Sonobudoyo",
  ullensentalu: "Ullen Sentalu",
  museumbatik: "Museum Batik",
  monjali: "Monjali",
  museumsudirman: "Museum Sudirman",
  keraton: "Keraton",
  parangtritis: "Pantai Parangtritis",
  tamansari: "Taman Sari",
  prambanan: "Candi Prambanan",
  malioboro: "Malioboro",
  beringharjo: "Pasar Beringharjo",
  tebingbreksi: "Tebing Breksi",
  gembiraloka: "Gembira Loka",
  tamanpintar: "Taman Pintar",
  ratuboko: "Ratu Boko",
  pantaidrini: "Pantai Drini",
  sonobudoyo: "Sonobudoyo",
  ullensentalu: "Ullen Sentalu",
  museumbatik: "Museum Batik",
  monjali: "Monjali",
  museumsudirman: "Museum Sudirman",
};
