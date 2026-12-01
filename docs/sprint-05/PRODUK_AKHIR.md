# Produk Akhir

## Digital Twin Stok Bahan Baku Daporbakes

Produk akhir adalah prototipe web lokal untuk mencatat persediaan bahan brownies dan membantu memperkirakan kapasitas produksi. Antarmuka menampilkan Bahasa Indonesia dan skala default 120%.

![Dashboard produksi lokal menampilkan bahan yang perlu dibeli dan kapasitas resep](evidence/dashboard-final.png)

## Fitur yang tersedia

### Dashboard infografis

Dashboard berisi ringkasan visual: jumlah bahan yang menyentuh batas minimum, jumlah yang perlu dibeli untuk mencapai minimum, kapasitas produksi per resep, serta perkiraan hari berdasarkan target loyang per hari. Daftar rinci bahan berada pada halaman Daftar bahan.

Pada data demo saat tangkapan layar diambil, empat bahan berada pada atau di bawah minimum. Resep panggang terpilih dapat dibuat hingga tujuh loyang dan stok diperkirakan cukup tujuh hari pada target satu loyang per hari. Kapasitas dibatasi oleh cokelat batang.

### Resep dan rencana produksi

Halaman Resep terpisah di navigasi samping. Pengguna dapat memilih brownies panggang fudgy, brownies kukus cokelat, atau membuat resep tambahan; takaran per loyang dapat diubah. Panel rencana produksi menghitung jumlah loyang yang didukung stok dan perkiraan hari sesuai target harian.

![Halaman Resep menampilkan resep aktif, takaran per loyang, dan rencana produksi](evidence/resep-final.png)

Resep panggang dan kukus disertakan sebagai pilihan siap pakai. Takaran setiap resep dapat disesuaikan dari halaman Resep.

### Pencatatan banyak bahan sekaligus

Satu transaksi dapat memuat beberapa bahan dengan satu jenis transaksi dan satu catatan. Jenis yang tersedia meliputi stok masuk, stok keluar untuk pemakaian/produksi, dan penyesuaian berdasarkan hasil hitung fisik. Saldo setiap bahan diperbarui saat transaksi disimpan. Stok keluar yang melebihi saldo ditolak.

Untuk produksi, pengguna mengisi jumlah loyang; aplikasi dapat mengisi jumlah bahan berdasarkan resep aktif. Jumlah tetap dapat ditinjau sebelum disimpan.

### Bahan dan riwayat

Pengguna dapat menambah, mengubah, mencari, menyaring, dan menghapus bahan. Bahan memiliki satuan, kelompok, saldo, dan batas minimum. Halaman Riwayat stok menyediakan pencarian, filter waktu, serta ekspor CSV dari catatan yang sedang tampil.

## Teknologi dan menjalankan aplikasi

| Bagian | Teknologi/ketentuan |
|---|---|
| Web | Next.js 15, React 19, TypeScript |
| Pemeriksaan kode | ESLint |
| Penyimpanan | localStorage pada browser dan perangkat yang aktif |
| Kebutuhan runtime | Node.js 20.9 atau lebih baru |
| Versi tampilan | Prototipe lokal v0.3 |

Dari folder app:

~~~bash
npm ci
npm run dev
~~~

Kemudian buka http://localhost:3000. Untuk build produksi, jalankan npm run lint, npm run build, lalu npm start.

## Model penggunaan

Prototipe dijalankan secara lokal pada browser di perangkat pengguna. Data contoh dan alur pencatatan siap digunakan untuk demonstrasi stok, resep, dan rencana produksi. Riwayat dapat diunduh dalam format CSV sesuai filter yang dipilih.
