# Prototipe Stok Bahan Daporbakes

Kami membuat prototipe ini untuk mengelola bahan baku, mencatat perubahan stok, dan meninjau riwayat persediaan.

## Status Sprint 4

Sprint 4 berlangsung pada 16–20 November 2026 dengan fokus validasi akhir, perbaikan prioritas, dan persiapan demonstrasi. Pembaruan aplikasi mencakup panel aktivitas pada ikon lonceng, bilah navigasi bawah pada ponsel, serta penghapusan bahan melalui konfirmasi. Penghapusan bahan juga menghapus catatan stok terkait.

## Menjalankan aplikasi

Kami memakai Node.js 20.9 atau lebih baru. Dari folder app, jalankan:

~~~bash
npm ci
npm run dev
~~~

Buka http://localhost:3000. Untuk build produksi:

~~~bash
npm run lint
npm run build
npm start
~~~

Hentikan server lokal dengan Ctrl+C.

## Alur penggunaan

1. Buka Daftar bahan dan periksa bahan awal serta satuannya. Sesuaikan stok dengan hasil hitung fisik.
2. Tambahkan bahan dengan nama, satuan, kelompok, stok awal, dan batas minimum. Gunakan satu satuan yang sama setiap kali mencatat bahan tersebut.
3. Dashboard berisi ringkasan infografis stok dan produksi. Buka halaman Resep dari sidebar untuk memilih Brownies panggang fudgy atau Brownies kukus cokelat, mengubah takaran, atau menambahkan resep baru. Takaran memakai satuan pada Daftar bahan.
4. Atur target loyang per hari pada halaman Resep untuk melihat perkiraan berapa hari stok resep terpilih akan cukup. Angka hari mengikuti target yang dimasukkan.
5. Pilih Catat stok sekaligus untuk merekam satu pembelian atau produksi yang berisi beberapa bahan. Masukkan satu catatan bersama, lalu stok semua bahan diperbarui otomatis saat disimpan.
6. Untuk produksi, pilih resep pada halaman Resep, lalu pilih Catat produksi. Masukkan jumlah loyang dan pilih Isi dari resep. Periksa atau ubah jumlah bahan sebelum menyimpan; stok keluar yang melebihi saldo akan ditolak.
7. Untuk penyesuaian, masukkan jumlah hasil hitung fisik untuk setiap bahan. Aplikasi menyimpan selisih dari saldo sebelumnya.
8. Gunakan tombol hapus pada baris bahan untuk menghapus bahan. Dialog konfirmasi menyebutkan bahwa catatan riwayat terkait juga akan dihapus.
9. Buka Riwayat stok untuk mencari catatan, memilih periode, dan mengunduh baris yang sedang tampil sebagai CSV.

Pilihan resep awal adalah contoh, bukan resep baku. Brownies panggang fudgy loyang 20×20 cm memakai 2 telur, 150 g gula, 100 g terigu, 165 g cokelat batang, 35 g cokelat bubuk, dan 90 ml minyak ([referensi brownies panggang](https://cookpad.com/id/resep/15206539)). Brownies kukus cokelat loyang 20×20 cm memakai 4 telur, 100 g gula, 80 g terigu, 75 g cokelat batang, 2 sdm cokelat bubuk, 2,5 g baking powder, serta 50 g margarin dan 50 g mentega ([referensi brownies kukus](https://cookpad.com/id/resep/6435260)). Takaran bubuk kakao dan konversi gram ke satuan stok merupakan perkiraan; sesuaikan dengan resep usaha. Margarin dan mentega tersedia di daftar bahan dengan saldo demo nol, jadi catat stoknya sebelum memakai perkiraan resep kukus.

## Penyimpanan dan batas produk

Kami menyimpan data di localStorage browser dan perangkat yang sedang digunakan. Aplikasi ini berjalan untuk satu pengguna pada satu perangkat; data tidak disinkronkan. Aplikasi ini tidak menyediakan akun, database bersama, backup cloud, master pemasok, histori harga, atau rekomendasi pembelian otomatis.

Ekspor CSV memuat perubahan stok yang tampil setelah filter. CSV tersebut bukan backup lengkap daftar bahan. Kami menggunakan prototipe sebagai demonstrasi alur stok, bukan sebagai satu-satunya catatan operasional.

Untuk mengembalikan data demo, hapus data situs untuk localhost:3000 melalui pengaturan browser. Tindakan ini menghapus data aplikasi lokal pada profil tersebut.

## Hasil QA

Kami menyelesaikan checklist penerimaan Sprint 3. Rincian skenario, lingkungan, dan hasil ada pada [QA_CHECKLIST.md](QA_CHECKLIST.md).
