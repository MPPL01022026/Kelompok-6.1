# Daporbakes: Catatan Stok Bahan

Daporbakes adalah prototipe untuk mencatat dan memantau bahan baku usaha brownies. Pengguna dapat mengelola daftar bahan, mencatat pergerakan stok, melihat bahan yang perlu diperiksa, dan meninjau riwayat perubahan.

## Status proyek

Seluruh lima sprint telah selesai pada 27 November 2026. Produk final, dokumentasi, hasil pengujian, evaluasi, lessons learned, laporan akhir, dan presentasi tersedia di [paket Sprint 5](docs/sprint-05/README.md).

Produk akhir mencakup dashboard infografis, halaman Resep terpisah, pencatatan beberapa bahan sekaligus, notifikasi aktivitas, navigasi responsif, dan riwayat stok.

Dokumen [Monitoring & Controlling](docs/sprint-04/MONITORING_CONTROLLING.md) mencatat jadwal, effort, biaya, isu, dan tindakan pengendalian proyek.

## Akses produksi

- URL: [https://daporbakes.vercel.app](https://daporbakes.vercel.app)
- Username: `owner`
- Password: `owner`

## Fitur aplikasi

- Dashboard berupa infografis kondisi stok: bahan di batas minimum, kekurangan untuk dibeli, kapasitas per bahan, dan perkiraan produksi.
- Halaman Resep tersendiri di sidebar untuk memilih dan mengatur resep, membuat resep baru, dan merencanakan jumlah loyang per hari.
- Tambah, ubah, cari, saring, dan hapus bahan.
- Catat pembelian, produksi, dan penyesuaian beberapa bahan sekaligus dengan satu catatan. Produksi dapat mengisi jumlah bahan dari resep per loyang.
- Pilih antara resep brownies panggang fudgy dan brownies kukus cokelat, sesuaikan takaran per loyang, atau tambah pilihan resep sendiri di halaman Resep pada sidebar. Perkiraan di dashboard dan pengisian bahan produksi mengikuti resep terpilih.
- Lihat pemberitahuan aktivitas setelah stok atau daftar bahan diubah. Data persediaan tersimpan di database cloud dan tersinkron antar sesi; pemberitahuan disimpan di browser.
- Cari dan saring riwayat berdasarkan teks dan periode, lalu unduh hasil yang tampil sebagai CSV.
- Navigasi samping pada desktop dan bilah navigasi bawah pada ponsel.

## Menjalankan aplikasi

Kami memakai Node.js 20.9 atau lebih baru. Dari folder `app`, jalankan:

~~~bash
npm ci
npm run dev
~~~

Buka http://localhost:3000. Untuk memeriksa lint dan build produksi:

~~~bash
npm run lint
npm run build
npm start
~~~

Hentikan server lokal dengan Ctrl+C. Panduan aplikasi dan alur penggunaan tersedia pada [app/README.md](app/README.md). Checklist QA dan tinjauan UI Sprint 3 tersedia pada [app/QA_CHECKLIST.md](app/QA_CHECKLIST.md) dan [app/UI_REVIEW.md](app/UI_REVIEW.md).

## Tampilan aplikasi

Gambar berikut adalah cuplikan baseline Sprint 3; perbaikan Sprint 4 disebutkan pada bagian status di atas.

### Ringkasan

![Halaman Ringkasan Daporbakes menampilkan jumlah stok dan perubahan terbaru](docs/sprint-03/screenshots/01-ringkasan.png)

### Daftar bahan

![Halaman Daftar bahan Daporbakes menampilkan satuan, stok saat ini, dan batas minimum](docs/sprint-03/screenshots/02-bahan-baku.png)

### Riwayat stok

![Halaman Riwayat stok Daporbakes menampilkan bahan masuk, pemakaian, dan penyesuaian](docs/sprint-03/screenshots/03-riwayat-stok.png)

## Dokumen proyek

- [Sprint Tracker](docs/SPRINT_TRACKER.md)
- [Roadmap](PLANNING.md)
- [Project Backlog](docs/PROJECT_BACKLOG.md)
- [Decision Log](docs/DECISION_LOG.md)
- [Laporan Sprint 3](docs/sprint-03/LAPORAN_PELAKSANAAN_SPRINT_3.md)
- [Monitoring & Controlling](docs/sprint-04/MONITORING_CONTROLLING.md)
- [Paket Sprint 5](docs/sprint-05/README.md)

## Penyimpanan data

Aplikasi memakai login dan database cloud untuk menyimpan serta menyinkronkan persediaan antar sesi. Pemberitahuan aktivitas disimpan di browser pada perangkat yang sedang digunakan. Ekspor CSV memuat riwayat yang sedang tampil dan bukan backup lengkap aplikasi.

## Tim dan kontribusi Sprint 3

| Anggota | Hasil kerja |
|---|---|
| Lutfiah Naysilla Azzahra | Fondasi dan implementasi MVP inventaris |
| Dara Anggun Fransisca | Penyempurnaan UI responsif dan review aksesibilitas |
| Raisa Nurfaiza | Panduan, checklist QA, dan laporan |
