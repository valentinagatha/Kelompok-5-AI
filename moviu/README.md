# Moviu: Ganti HP, Data Penting Tetap Ikut

> Web app local-first untuk memindahkan foto, kontak `.vcf`, kalender `.ics`, dan dokumen saat ganti HP lintas merek dan sistem operasi. Semua berkas diproses di browser, tanpa unggah isi berkas ke server.

- **Status:** Live di production dan dapat diakses publik
- **URL produksi:** https://moviu-app.vercel.app
- **Paket Pro:** Rp49.000, dibayar sekali, tanpa langganan bulanan
- **Lisensi:** MIT

Moviu dibuat sebagai jawaban atas masalah cloud yang dirangkum di [`../tugas 16 november`](../tugas%2016%20november). Pengguna sering kesulitan memindahkan data karena Google Drive dan iCloud tidak saling terhubung, khawatir dokumen pribadi berada di server pihak ketiga, menemui format berkas yang tidak kompatibel, dan harus membayar langganan untuk kebutuhan yang terjadi satu kali.

## Status live dan akses publik

Moviu sudah berjalan di production melalui Vercel. Buka https://moviu-app.vercel.app di browser HP atau laptop untuk memakai aplikasi. Tidak perlu instalasi atau menjalankan server sendiri.

Rute yang aktif di production:

| Rute | Fungsi |
| --- | --- |
| `/` | Landing page utama |
| `/app.html` | Wizard aplikasi 5 langkah, tersedia juga sebagai `/app` |
| `/layanan` | Cara kerja, panduan ekspor, dan harga |
| `/legal`, `/syarat-ketentuan` | Informasi legal dan kebijakan privasi |
| `/pindah-data-android-ke-iphone`, `/pindah-data-iphone-ke-android`, `/pindah-kontak-vcf`, `/pindah-data-konter-hp`, `/pindah-data-tanpa-upload` | Halaman use-case SEO |
| `/payment-success.html` | Konfirmasi hasil pembayaran |
| `/admin.html` | Dashboard pengelolaan order untuk pengelola, tidak ditautkan di navbar publik |

### Auto-deployment

Setiap perubahan pada folder `moviu/` yang di-merge ke branch `main` otomatis ter-deploy ke Vercel dan langsung tersedia di https://moviu-app.vercel.app. Proses ini berjalan tanpa deploy manual. Root Directory Vercel diset ke `moviu`, dengan `cleanUrls` dan rewrite `/moviu` di `vercel.json`.

## Masalah dan solusi

| Masalah | Penanganan Moviu |
| --- | --- |
| Beda sistem operasi dan merek HP | Wizard menerima berkas ekspor dari Android dan iPhone, lalu menyiapkan satu paket ZIP |
| Privasi data | Pemrosesan 100 persen di browser, tanpa kredensial cloud dan tanpa unggahan isi berkas |
| Kompatibilitas format | Kontak `.vcf`, kalender `.ics`, foto, video, dan dokumen masuk folder yang rapi |
| Biaya langganan cloud | Gratis Rp0 untuk mencoba, Pro Rp49.000 dibayar sekali |

## Fitur

- **Wizard 5 langkah:** pilih perangkat asal dan tujuan, tambahkan berkas, pilih kategori, proses, lalu unduh ZIP.
- **Berkas sendiri dan data contoh:** drag and drop berkas asli, atau klik `Gunakan Data Contoh` untuk mencoba pengemasan dalam hitungan detik.
- **Simulasi Pro:** alur beberapa merek HP dengan jeda koneksi di 60 persen dan pemulihan progres tanpa mengulang dari awal.
- **ZIP siap pindah:** folder `Foto`, `Video`, `Kontak`, `Kalender`, `Dokumen`, ditambah `PETUNJUK.txt` dan `manifest.json`.
- **Local-first dan PWA:** tetap bisa dipakai offline setelah halaman dimuat dan dapat dipasang di layar utama HP.
- **Panduan ekspor:** instruksi kontak `.vcf` dari Google Contacts dan iPhone, cadangan WhatsApp, serta persiapan kartu SIM dan m-banking.

## Paket harga

| | Gratis | Pro | Toko, Konter HP |
| --- | --- | --- | --- |
| Harga | Rp0 | Rp49.000, dibayar sekali | Rp199.000 per bulan |
| Proses | 3 per hari, tambah 2 lewat referral | Tanpa batas harian | Lisensi komersial |
| Batas | 10 berkas, 25 MB per berkas, 100 MB total | Menyesuaikan kebutuhan | Menyesuaikan kebutuhan |
| Kontak duplikat | Dipilih manual | Digabung otomatis | Digabung otomatis |
| Foto HEIC | Tanpa konversi | Dikonversi ke JPG | Dikonversi ke JPG |
| Aktivasi | Langsung | Melalui kode aktivasi setelah pembelian di Lynk.id | Melalui kode aktivasi setelah pembelian di Lynk.id |

Pembayaran Paket Pro diproses melalui **Lynk.id** (QRIS, e-wallet, transfer bank). Setelah pembelian selesai, masukkan kode aktivasi Pro di `/app.html` untuk membuka seluruh fitur Pro tanpa batas kuota harian.

## Akses Langsung (Production)

Buka https://moviu-app.vercel.app di browser HP atau laptop. Tidak perlu instalasi, build, atau server lokal. Seluruh pengemasan berkas berjalan di browser.

## Pengembangan Lokal (Opsional untuk Developer)

Proyek ini memakai HTML, CSS, dan JavaScript murni tanpa build step. Untuk mencoba perubahan:

```bash
cd moviu
python -m http.server 8000
```

Buka `http://localhost:8000`, atau klik ganda `index.html`. Endpoint `/api/*` untuk checkout, order, webhook, dan admin memerlukan runtime Node.js serta variabel environment. Salin `.env.example` menjadi `.env` untuk nilai lokal. File `.env` tidak masuk Git.

## Environment Variables di Vercel

Variabel berikut dikonfigurasi di Vercel Project Settings. Nilai lokal di `.env` dipakai hanya untuk pengembangan dan audit kode. Jangan menyimpan kunci produksi di repository.

| Variabel | Fungsi |
| --- | --- |
| `SITE_URL` | Origin publik aplikasi |
| `ADMIN_PASSWORD` | Kata sandi panel admin, ganti dari nilai default lokal |
| `WEBHOOK_SECRET` | Pengaman endpoint webhook internal (opsional) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ORDERS_TABLE` | Penyimpanan order persistent, opsional |

Pembayaran Paket Pro tidak membutuhkan kunci API gateway di server karena seluruh transaksi diarahkan ke **Lynk.id**. Penjelasan lengkap ada di [`docs/PANDUAN-TEKNIS-DEPLOY.md`](docs/PANDUAN-TEKNIS-DEPLOY.md).

## Referensi deploy lain

- **Netlify, opsional:** gunakan `netlify.toml` dengan base directory `moviu` dan `publish = "."`.
- **GitHub Pages, opsional:** cukup untuk halaman statis, tanpa endpoint `/api/*`.

## Pengujian

```bash
cd moviu
node --check script.js
node --test tests/transfer-core.test.cjs tests/simulation.test.cjs tests/orders.test.cjs
node tests/validate-dom.cjs
node tests/verify-copy-structure.cjs
```

## Struktur Folder Proyek

```
moviu/
├── index.html                       # Landing page utama
├── layanan.html                     # Cara kerja, panduan ekspor, dan harga
├── app.html                         # Wizard aplikasi 5 langkah
├── legal.html                       # Halaman legal publik
├── syarat-ketentuan.html            # Syarat, ketentuan, dan kebijakan privasi
├── payment-success.html             # Halaman konfirmasi pembayaran
├── admin.html                       # Dashboard pengelolaan order, tidak ditautkan di navbar publik
├── pindah-data-android-ke-iphone.html   # Halaman SEO Android ke iPhone
├── pindah-data-iphone-ke-android.html   # Halaman SEO iPhone ke Android
├── pindah-kontak-vcf.html           # Halaman SEO kontak vCard
├── pindah-data-konter-hp.html       # Halaman SEO konter HP
├── pindah-data-tanpa-upload.html    # Halaman SEO pindah data tanpa upload
├── style.css                        # Gaya responsif dan komponen UI
├── script.js                        # Logika wizard, kuota, referral, dan checkout sisi klien
├── transfer-core.js                 # Engine kemas ZIP di browser
├── checkout.js                      # Pengaturan tautan checkout Lynk.id sisi klien
├── orders-client.js                 # Sinkronisasi order localStorage dan server
├── payment-success.js               # Status aktivasi Pro pada halaman konfirmasi
├── manifest.webmanifest             # Konfigurasi PWA
├── og-image.png                     # Gambar Open Graph
├── robots.txt                       # Aturan crawler
├── sitemap.xml                      # Daftar URL publik
├── vercel.json                      # Konfigurasi Vercel
├── netlify.toml                     # Konfigurasi Netlify
├── .env.example                     # Contoh variabel environment
├── README.md                        # Ringkasan proyek
├── docs/                            # Dokumentasi internal dan pendukung
│   ├── DOKUMENTASI-BISNIS-MARKETING.md  # Strategi, harga, copywriting, dan SEO
│   ├── PANDUAN-TEKNIS-DEPLOY.md     # Deploy, environment, admin, dan webhook
│   └── prompt.txt                   # Arsip prompt prototipe awal
├── api/
│   ├── checkout.js                  # POST /api/checkout
│   ├── payment-status.js            # GET /api/payment-status
│   ├── orders.js                    # GET, POST, PATCH /api/orders
│   ├── admin-login.js               # POST /api/admin-login
│   └── webhook.js                   # POST /api/webhook
├── lib/
│   ├── sumopod.js                   # Stub legacy (nonaktif, bermigrasi ke Lynk.id)
│   ├── orders.js                    # Penyimpanan order dan token admin
│   └── http.js                      # Helper request dan respons JSON
├── tests/
│   ├── transfer-core.test.cjs
│   ├── simulation.test.cjs
│   ├── orders.test.cjs
│   ├── validate-dom.cjs
│   └── verify-copy-structure.cjs
└── legacy/                          # Prototipe satu halaman sebelum multi-halaman
```

Halaman use-case SEO tetap tersedia sebagai bagian dari situs publik dan tidak dihapus saat dokumentasi internal digabung.

## Dokumentasi lanjutan

| Dokumen | Isi |
| --- | --- |
| [`DOKUMENTASI-BISNIS-MARKETING.md`](docs/DOKUMENTASI-BISNIS-MARKETING.md) | Strategi produk, model harga, copywriting launch kit, dan halaman SEO |
| [`PANDUAN-TEKNIS-DEPLOY.md`](docs/PANDUAN-TEKNIS-DEPLOY.md) | Deploy, environment variable, Supabase, admin, webhook, dan verifikasi |

## Lisensi

MIT. Dibuat oleh Kelompok 5 AI.
