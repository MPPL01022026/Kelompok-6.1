# Hasil Pengujian

## Ringkasan

Pada 2 Desember 2026, build produksi lokal berhasil dibuat dan halaman utama merespons HTTP 200. Smoke test UI dijalankan pada browser lokal menggunakan Playwright CLI bersama checklist penerimaan manual Sprint 3.

## Lingkungan uji ulang

| Elemen | Nilai |
|---|---|
| Sistem | Windows 11 |
| Runtime | Node.js lokal pada lingkungan proyek |
| Build | Next.js 15.5.28, production build |
| URL | http://localhost:3000 |
| Browser test | Playwright CLI, Chromium |
| Tanggal | 2 Desember 2026 |

## Hasil pemeriksaan

| Pemeriksaan | Hasil | Bukti/catatan |
|---|---|---|
| npm run lint | Lulus | Tidak ada temuan ESLint |
| npm run build | Lulus | Type check dan build statis berhasil |
| Halaman dashboard pada server produksi lokal | Lulus | HTTP 200; halaman memuat infografis |
| Dashboard dan batas minimum | Lulus | Menampilkan 4 bahan pada/bawah minimum, stok saat ini, kekurangan ke minimum, dan kapasitas |
| Kapasitas dan hari | Lulus | Resep panggang demo: 7 loyang; sekitar 7 hari pada target 1 loyang/hari |
| Navigasi ke Resep | Lulus | Halaman Resep dapat dibuka terpisah; pilihan resep tampil |
| Perhitungan resep | Lulus | Mengganti resep dan jumlah loyang memperbarui kebutuhan bahan |
| Transaksi multi-bahan | Lulus | Uji stok masuk untuk dua bahan dengan satu catatan; saldo serta riwayat berubah |
| Tampilan responsif | Lulus | Viewport 390×844 dan 320×844; tidak ditemukan overflow horizontal |
| Skala UI | Lulus | CSS zoom 120% terpasang sebagai nilai default |
| Checklist penerimaan Sprint 3 | Lulus | 25 butir; termasuk stok negatif, hitung fisik, filter, CSV, keyboard, dialog, dan fokus |
| Ikon aplikasi | Lulus | Ikon Daporbakes tampil dari route icon.svg |

Tangkapan layar halaman yang berjalan dari build produksi tersedia pada [dashboard](evidence/dashboard-final.png) dan [Resep](evidence/resep-final.png). Checklist lama dapat dibaca di [app/QA_CHECKLIST.md](../../app/QA_CHECKLIST.md).

## Hasil akhir

Seluruh pemeriksaan yang dirangkum pada dokumen ini lulus. Cakupan mencakup validasi build, alur stok utama, perpindahan halaman, penggunaan resep, transaksi multi-bahan, dan ukuran layar yang ditetapkan.
