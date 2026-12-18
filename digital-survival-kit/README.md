# Digital Survival Kit — Website

Situs statis untuk bisnis edukasi digital **Digital Survival Kit** (guidebook PDF 7 modul untuk mahasiswa, Rp29.000).

**Pembayaran:** https://lynk.id/digadvance (Lynk.id @digadvance)

**Live:** https://shalinakhr.github.io/digital-survival-kit/ — tampilan putih dengan aksen biru & oranye, responsif desktop/mobile.

## Struktur

```
digital-survival-kit/
├── index.html          Beranda: hero, 7 masalah/modul, struktur produk, cek kesiapan, alat kerja, harga
├── modul.html          Detail 7 modul (masalah, solusi, yang dilatih, alat)
├── harga.html          Harga, tombol bayar Lynk.id, klaim produk, FAQ
└── assets/
    ├── css/style.css   Token (:root) + semua komponen + media queries
    └── js/
        ├── data.js     Semua konten: modul, struktur, alat, FAQ, daftar halaman
        └── main.js     Render header/nav/footer bersama + interaksi
```

## Menjalankan lokal

```bash
cd digital-survival-kit
python3 -m http.server 8765
# buka http://localhost:8765
```

Bisa juga dibuka langsung dari `index.html` (tanpa server), karena tidak ada module/fetch.

## Perilaku demo (belum terhubung backend)

- **Cek kesiapan digital** (beranda): 7 checkbox, skor + prioritas modul, tersimpan di `localStorage` key `dsk_readiness_v1`.
- **Checkout** (harga): validasi nama/email, pilih metode (QRIS / Transfer Bank / E-Wallet), membuat kode pesanan simulasi `DSK-YYMMDD-XXXX`, tersimpan di `localStorage` key `dsk_orders_v1`. Tidak ada pembayaran atau pengiriman file sungguhan.
- **Navigasi mobile**: tombol hamburger 44px, menu dropdown dari header.
- Header/nav/footer di-render oleh `assets/js/main.js` dari array `DSK.pages`; halaman menandai dirinya dengan `<body data-page="...">`.

## Konten

Semua teks modul, struktur, alat kerja, dan FAQ ada di `assets/js/data.js` — ubah di satu tempat untuk memperbarui beranda dan halaman modul sekaligus.

Klaim produk sengaja dibatasi pada edukasi dan peningkatan kesiapan digital, sesuai catatan di prompt bisnis: tidak memperbaiki kebocoran kode, tidak mengurangi konsumsi energi data center, tidak memulihkan server cloud.

## Yang belum ada (butuh keputusan/aset)

- Payment gateway nyata (Midtrans/Xendit/dll.) dan pengiriman file PDF otomatis.
- Halaman kebijakan privasi / syarat & ketentuan.
- Kontak & tautan media sosial asli (saat ini placeholder `halo@digitalsurvivalkit.id`).
- File PDF guidebook-nya sendiri.
- Domain & hosting (bisa langsung deploy ke GitHub Pages, Netlify, atau Vercel sebagai situs statis).
