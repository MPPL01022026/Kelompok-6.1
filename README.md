# Daporbakes: Catatan Stok Bahan

Daporbakes adalah prototipe lokal untuk mencatat dan memantau bahan baku usaha brownies. Pengguna dapat mengelola daftar bahan, mencatat perubahan beberapa bahan dalam satu transaksi, melihat peringatan stok minimum, memperkirakan kapasitas berdasarkan resep, dan meninjau riwayat perubahan.

## Status proyek

Produk akhir tersedia pada folder app. Seluruh lima sprint proyek selesai dalam kalender 7 September–27 November 2026, meliputi perencanaan, MVP dan QA, validasi, serah produk, laporan, serta presentasi.

Paket Sprint 5 berisi produk, dokumentasi, hasil pengujian, evaluasi tujuan, lessons learned, laporan akhir, dan presentasi: [buka folder Sprint 5](docs/sprint-05/README.md).

## Fitur

- Dashboard berupa infografis bahan yang perlu dibeli, kapasitas resep, dan perkiraan hari.
- Halaman Resep terpisah untuk memilih atau mengatur resep panggang/kukus dan takaran per loyang.
- Tambah, ubah, cari, saring, dan hapus bahan.
- Catat pembelian, produksi, dan penyesuaian banyak bahan sekaligus dengan satu catatan.
- Produksi dapat mengisi kebutuhan bahan dari resep dan jumlah loyang.
- Riwayat stok dengan pencarian, filter periode, dan ekspor CSV.
- Tampilan responsif dengan skala antarmuka default 120%.

## Menjalankan di perangkat

Kami memakai Node.js 20.9 atau lebih baru. Dari folder app:

~~~bash
npm ci
npm run dev
~~~

Buka http://localhost:3000. Untuk pemeriksaan lokal dan menjalankan build produksi:

~~~bash
npm run lint
npm run build
npm start
~~~

Hentikan server lokal dengan Ctrl+C. Panduan aplikasi ada pada [app/README.md](app/README.md), sedangkan checklist QA Sprint 3 ada pada [app/QA_CHECKLIST.md](app/QA_CHECKLIST.md).

## Batas prototipe

Data tersimpan secara lokal pada browser di perangkat yang digunakan. Riwayat stok yang sedang ditampilkan dapat diunduh sebagai CSV.

## Dokumen proyek

- [Paket akhir Sprint 5](docs/sprint-05/README.md)
- [Sprint Tracker](docs/SPRINT_TRACKER.md)
- [Roadmap](PLANNING.md)
- [Project Backlog](docs/PROJECT_BACKLOG.md)
- [Decision Log](docs/DECISION_LOG.md)
- [Laporan Sprint 3](docs/sprint-03/LAPORAN_PELAKSANAAN_SPRINT_3.md)
- [Monitoring & Controlling](docs/sprint-04/MONITORING_CONTROLLING.md)
