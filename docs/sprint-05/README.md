# Paket Sprint 5 - Proyek Daporbakes

Folder ini menggabungkan produk akhir, dokumentasi, bukti pengujian, evaluasi tujuan, lessons learned, laporan akhir, dan presentasi final project Kelompok 6.1.

## Isi paket

| Artefak | Isi |
|---|---|
| [Produk akhir](PRODUK_AKHIR.md) | Fitur prototipe, batas produk, dan cara menjalankannya di perangkat |
| [Dokumentasi proyek](DOKUMENTASI_PROYEK.md) | Konteks, rancangan, alur penggunaan, dan pengelolaan data |
| [Hasil pengujian](HASIL_PENGUJIAN.md) | Hasil pemeriksaan yang sudah dilakukan, lingkungan, serta catatan |
| [Evaluasi tujuan](EVALUASI_PENCAPAIAN_TUJUAN.md) | Penilaian tujuan terhadap kemampuan produk |
| [Lessons learned](LESSONS_LEARNED.md) | Pelajaran dan saran pengembangan berikutnya |
| [Laporan akhir](LAPORAN_AKHIR_PROYEK.md) | Ringkasan penutupan proyek |
| [Laporan akhir PDF](LAPORAN_AKHIR_PROYEK.pdf) | Salinan siap dibaca atau dipresentasikan |
| [Presentasi final project](PRESENTASI_FINAL_PROJECT_V2.pptx) | Deck 12 slide dengan catatan pembicara |
| [Bukti dashboard](evidence/dashboard-final.png) dan [halaman resep](evidence/resep-final.png) | Tangkapan layar build produksi lokal |

## Penutupan proyek

Seluruh lima sprint dinyatakan selesai. Sprint 3 menghasilkan MVP, dokumentasi, dan QA; Sprint 4 merampungkan review serta penyempurnaan; Sprint 5 menutup serah produk, evaluasi, laporan akhir, dan presentasi. Produk pada folder app adalah build final yang dipakai pada pengujian dan tangkapan layar.

Resep panggang dan kukus, takaran per loyang, transaksi beberapa bahan sekaligus, dashboard, serta riwayat termasuk dalam cakupan produk final.

## Jalankan di perangkat

Dari folder app, pasang dependensi, lalu mulai server lokal:

~~~bash
npm ci
npm run dev
~~~

Buka http://localhost:3000. Prototipe menyimpan data secara lokal pada browser yang sedang dipakai dan menyediakan alur pencatatan stok, resep, serta produksi.
