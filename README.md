<<<<<<< HEAD
# LemariKita — Prototipe Platform Pengelolaan & Penyaluran Pakaian Layak Pakai

Prototipe web **Next.js 14** (App Router + TypeScript + Tailwind CSS) berdasarkan `PRD_LemariKita.md`, siap di-deploy ke **Vercel Gratis (Hobby Plan)** tanpa memerlukan database eksternal.

## Fitur Utama (Sesuai PRD)

1. **Tiga Peran Terintegrasi**:
   - **Masyarakat Umum**: Satu akun untuk mendonasikan pakaian (multi-item, pratinjau foto lokal, pantau status pemeriksaan) dan memesan pakaian dari katalog dengan kontribusi sosial minimal Rp10.000/pcs, keranjang, checkout (pengiriman simulasi atau ambil langsung gratis ongkir), serta riwayat pesanan.
   - **Organisasi Sosial**: Pendaftaran beserta dokumen pendukung, status verifikasi, pengajuan bantuan pakaian gratis dalam satuan lusin (konversi otomatis `1 lusin = 12 pcs`), konfirmasi penerimaan, serta unggah/perbaikan bukti penyaluran.
   - **Admin**: Dashboard & laporan terfilter (periode & kategori), verifikasi organisasi & manajemen akun, pemeriksaan fisik donasi masuk, manajemen inventaris pusat & katalog beserta audit `stock_movements`, pemrosesan pesanan masyarakat, serta alokasi bantuan & verifikasi bukti penyaluran.

2. **Tanpa Database (Sesuai Ruang Lingkup Prototipe)**:
   - Seluruh entitas data (`users`, `organizations`, `clothing_donations`, `clothing_items`, `stock_movements`, `orders`, `assistance_requests`, `distributions`, `distribution_evidences`, dll.) bersumber dari kode (`src/lib/seed-data.ts`) dan disimpan sementara di `localStorage` browser dengan tombol **Reset** pada navbar.

## Cara Menjalankan Lokal

```bash
npm install
npm run dev
```

## Deploy ke Vercel Gratis

1. Push repositori ini ke GitHub/GitLab/Bitbucket.
2. Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repositori `LemariKita`.
3. Biarkan pengaturan default Next.js (`npm run build`), lalu klik **Deploy**.
4. Tidak ada Environment Variable atau database yang perlu dikonfigurasi.
=======
# Lemari-Kita
>>>>>>> a84556d9db55449d481f5879fd214aee86ccf6cc
