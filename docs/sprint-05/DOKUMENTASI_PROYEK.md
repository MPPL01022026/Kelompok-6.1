# Dokumentasi Proyek

## Ringkasan

Kelompok 6.1 membangun Digital Twin Stok Bahan Baku Daporbakes, prototipe untuk membantu UMKM brownies mengelola saldo bahan dan mencatat perubahan stok. Konteks proyek berasal dari studi Daporbakes di Gampong Blang, Kota Langsa, yang sebelumnya mencatat stok pada buku tulis.

| Peran proyek | Penanggung jawab |
|---|---|
| Product Owner | Nurika Eliza |
| Project Manager dan UI/UX | Dara Anggun Fransisca |
| Pengembangan aplikasi | Lutfiah Naysilla Azzahra |
| Dokumentasi dan QA | Raisa Nurfaiza |

## Tujuan dan ruang lingkup produk

Prototipe menyediakan pencatatan bahan, stok masuk dan keluar, koreksi hitung fisik, penanda batas minimum, pencarian riwayat, serta antarmuka responsif. Revisi produk menambahkan dashboard infografis, halaman resep terpisah, proyeksi kapasitas dan hari, serta transaksi multi-bahan dalam satu input.

Model penggunaan lokal dan data bahan, resep, pergerakan, serta riwayat membentuk ruang lingkup final prototipe.

## Rancangan dan alur data

1. Data awal contoh ditampilkan pada halaman Daftar bahan. Setiap bahan mempunyai satu satuan utama, saldo, kelompok, dan batas minimum.
2. Pengguna mencatat stok masuk, stok keluar, atau hitung fisik. Satu transaksi dapat menyimpan beberapa baris bahan dan satu keterangan bersama.
3. Saldo diturunkan atau ditambah sesuai jenis transaksi. Penyesuaian membandingkan saldo sebelumnya dengan jumlah fisik yang dimasukkan.
4. Riwayat menyimpan jejak perubahan untuk pencarian dan filter. Ekspor CSV mengambil baris riwayat yang sedang tampil.
5. Resep menyimpan kebutuhan bahan per loyang. Jumlah produksi mengalikan kebutuhan resep dengan jumlah loyang, lalu memeriksa saldo sebelum transaksi dicatat.
6. Dashboard menghitung bahan yang menyentuh minimum, jumlah untuk mencapai batas minimum, kapasitas per bahan, bahan pembatas, dan perkiraan hari berdasarkan target produksi harian.

## Aturan produk

- Stok rendah berarti saldo sama dengan atau di bawah batas minimum.
- Semua jumlah memakai satuan bahan yang terdaftar; pengguna harus menjaga konsistensi satuan.
- Catatan transaksi wajib diisi.
- Saldo tidak boleh menjadi negatif melalui transaksi stok keluar.
- Resep dan takaran per loyang tersedia pada halaman Resep serta dapat diatur sesuai pilihan produksi.
- Data tersimpan lokal di browser; menghapus data situs dapat menghilangkan data aplikasi pada profil tersebut.

## Siklus proyek

| Sprint | Periode rencana | Fokus dan hasil |
|---|---|---|
| 1 | 7–11 September 2026 | Wawancara, charter, stakeholder, dan WBS |
| 2 | 12–23 Oktober 2026 | Kebutuhan, aturan produk, desain, estimasi, biaya, dan risiko |
| 3 | 26–30 Oktober 2026 | MVP inventaris, UI responsif, panduan, dan QA |
| 4 | 16–20 November 2026 | Validasi akhir, perbaikan prioritas, dan demonstrasi |
| 5 | 23–27 November 2026 | Serah produk, laporan akhir, dan presentasi |

Seluruh sprint dinyatakan selesai. Sprint 3 menghasilkan produk dan QA; Sprint 4 merampungkan validasi alur dan demonstrasi; Sprint 5 menyelesaikan serah produk, dokumentasi, laporan, serta presentasi.

## Dokumen sumber

- [Project Charter](../sprint-01/PROJECT_CHARTER.md)
- [Sprint Tracker](../SPRINT_TRACKER.md)
- [Project Backlog](../PROJECT_BACKLOG.md)
- [Keputusan Proyek](../DECISION_LOG.md)
- [Pelaksanaan Sprint 3](../sprint-03/SPRINT_EXECUTION.md)
- [Monitoring & Controlling](../sprint-04/MONITORING_CONTROLLING.md)
- [Panduan aplikasi](../../app/README.md)
