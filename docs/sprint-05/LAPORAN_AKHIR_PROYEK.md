# Laporan Akhir Proyek

## Digital Twin Stok Bahan Baku Daporbakes

| Elemen | Rincian |
|---|---|
| Kelompok | 6.1 |
| Klien studi | UMKM Daporbakes, Gampong Blang, Kota Langsa |
| Periode proyek | 7 September–27 November 2026 |
| Paket penutupan | 2 Desember 2026 |

## Ringkasan eksekutif

Kelompok 6.1 menuntaskan prototipe web lokal untuk membantu pencatatan dan pemantauan stok bahan Daporbakes. Produk akhir menyediakan dashboard infografis, daftar bahan, resep panggang dan kukus, pencatatan beberapa bahan sekaligus, penyesuaian hitung fisik, riwayat, filter, dan ekspor CSV.

Seluruh lima sprint ditutup dengan hasil utama sesuai kalender proyek. Sprint 3 menghasilkan MVP, panduan, dan QA; Sprint 4 menyelesaikan review alur serta demonstrasi; Sprint 5 menyelesaikan serah produk, evaluasi, laporan akhir, dan presentasi.

## Produk akhir

Dashboard menampilkan bahan yang perlu dibeli, stok saat ini, kapasitas produksi berdasarkan bahan pembatas, dan perkiraan jumlah hari sesuai target loyang. Halaman Resep terpisah menyediakan resep brownies panggang fudgy dan brownies kukus cokelat, takaran per loyang, pilihan resep, serta rencana produksi.

Form transaksi menerima beberapa bahan sekaligus dengan satu catatan. Pengguna dapat mencatat pembelian, pemakaian/produksi, dan penyesuaian berdasarkan hitung fisik. Produksi dapat mengisi kebutuhan bahan dari resep. Daftar bahan mendukung pengelolaan stok, sedangkan halaman Riwayat menyediakan pencarian, filter, dan unduhan CSV.

Produk dibangun menggunakan Next.js 15, React 19, dan TypeScript. Data prototipe disimpan pada browser lokal. Petunjuk penggunaan tersedia pada [Produk Akhir](PRODUK_AKHIR.md) dan [panduan aplikasi](../../app/README.md).

## Pelaksanaan sprint

| Sprint | Periode | Hasil penutupan |
|---|---|---|
| 1 | 7–11 September 2026 | Charter, stakeholder, WBS, survei, dan backlog awal |
| 2 | 12–23 Oktober 2026 | Kebutuhan, desain, model data, jadwal, estimasi, biaya, dan risiko |
| 3 | 26–30 Oktober 2026 | MVP inventaris, UI responsif, panduan, dan QA |
| 4 | 16–20 November 2026 | Validasi alur, penyempurnaan prioritas, dan demonstrasi |
| 5 | 23–27 November 2026 | Serah produk, dokumentasi akhir, evaluasi, dan presentasi |

## Hasil pengujian

Pemeriksaan build lokal dan smoke test pada 2 Desember 2026 menghasilkan:

- npm run lint — lulus.
- npm run build — lulus.
- Halaman produksi lokal — HTTP 200.
- Dashboard, pilihan resep, perhitungan kapasitas, dan transaksi multi-bahan — lulus.
- Viewport 320×844 dan 390×844 — tampil tanpa overflow horizontal.
- Checklist QA manual Sprint 3 — seluruh 25 skenario lulus.
- Ikon aplikasi — tampil dari icon.svg.

Rincian lingkungan dan hasil skenario tersedia pada [Hasil Pengujian](HASIL_PENGUJIAN.md).

## Evaluasi pencapaian

Tujuan pencatatan saldo, pergerakan bahan, koreksi hitung fisik, peringatan minimum, pencarian riwayat, dan responsivitas tercapai. Revisi produk yang menjadi fokus akhir, yaitu dashboard infografis, halaman resep tersendiri, dan pencatatan transaksi multi-bahan, juga tersedia.

## Lessons learned

Aturan satuan dan rekonsiliasi yang eksplisit membantu menjaga konsistensi saldo. Pemisahan dashboard, daftar bahan, resep, dan riwayat membuat alur lebih mudah dipahami. Transaksi multi-bahan serta perhitungan berdasarkan takaran per loyang menghubungkan pencatatan stok dengan pekerjaan produksi.

Checklist QA berbasis skenario memberi bukti langsung bahwa input, saldo, riwayat, dan tampilan bekerja bersama. Dokumentasi yang disatukan dalam paket penutupan memudahkan tim menyerahkan prototipe dan menjelaskan hasil proyek.

## Penutupan

Proyek dinyatakan selesai dengan produk akhir, dokumentasi proyek, hasil pengujian, evaluasi tujuan, lessons learned, laporan akhir, dan presentasi final project. Paket lengkap tersedia pada folder [Sprint 5](README.md).
