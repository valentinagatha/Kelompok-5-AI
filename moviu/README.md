# Moviu — Ganti HP, Data Penting Tetap Ikut

Web application *local-first* untuk memindahkan data penting saat berganti HP lintas merek dan sistem operasi (**Android ↔ iPhone / iOS**). 

Moviu mengatasi permasalahan umum *cloud lock-in*, format file yang tidak kompatibel, kekhawatiran privasi data di server pihak ketiga, dan ketergantungan kuota internet saat bermigrasi perangkat.

---

## 🌟 Masalah yang Diselesaikan

Berdasarkan analisis masalah penyimpanan cloud pada proyek Kelompok 5 AI:
1. **Beda Sistem Operasi (Masalah #8):** Pengguna bingung cara memindahkan foto, kontak, dan kalender saat berganti HP dari Android ke iPhone atau sebaliknya karena ekosistem cloud terpisah (Google Drive vs iCloud).
2. **Privasi & Keamanan (Masalah #18 & #35):** Banyak pengguna khawatir mengunggah dokumen pribadi atau sensitif ke server cloud. Moviu memproses 100% berkas di dalam browser perangkat tanpa perantara server.
3. **Kompatibilitas Format (Masalah #5):** Format kontak (vCard `.vcf`), kalender (`.ics`), dan media dirapikan ke dalam folder terstruktur sehingga langsung dapat diimpor di HP baru.
4. **Biaya & Langganan Berulang (Masalah #6 & #30):** Menghilangkan keharusan membeli langganan kapasitas cloud hanya untuk sekali pindah data HP.

---

## 🚀 Fitur Utama

- **Dual-Mode Fleksibel:**
  - **Mode File Sendiri (Nyata):** Pengguna dapat memilih atau melakukan *drag-and-drop* file foto, video, kontak (`.vcf`), kalender (`.ics`), dan dokumen. Engine *in-memory* Moviu menyusunnya menjadi file ZIP standar yang valid beserta `PETUNJUK.txt` dan `manifest.json`.
  - **Fitur Data Contoh (1-Click Sample):** Pengguna yang sedang mengecek demo tanpa file ekspor di perangkat dapat langsung mengklik *✨ Gunakan Data Contoh* untuk menguji pengemasan ZIP nyata dalam 1 detik.
  - **Mode Simulasi Cepat (Pro):** Simulasi alur deteksi cloud antar model HP (Samsung, iPhone, Xiaomi, Pixel, OPPO/vivo) dengan jeda koneksi putus di 60% dan pemulihan progres tanpa mengulang dari nol.
- **Panduan Ekspor Langkah-demi-Langkah:**
  - Instruksi visual cepat cara ekspor kontak `.vcf` di Google Contacts (Android).
  - Instruksi ekspor vCard di aplikasi Kontak iPhone (iOS).
  - Tips cadangan chat WhatsApp dan persiapan kartu SIM / m-banking.
- **Model Bisnis & Penetapan Harga Transparan:**
  - **Paket Dasar (Gratis / Rp0):** Pengemasan berkas lokal mandiri dengan kuota 3 proses/hari, maks 10 berkas per proses, 25 MB per berkas, dan 100 MB total per proses.
  - **Paket Lengkap (Pro / Rp49.000):** Pemeriksaan duplikasi kontak dan konversi format.
  - **Paket Toko / Konter HP (Rp199.000/bulan):** Lisensi komersial untuk teknisi konter handphone.
- **Local-First & Privasi Penuh:**
  - Berkas tidak pernah diunggah ke internet (*zero network transmission*).
  - Dapat beroperasi 100% offline setelah halaman dimuat.
- **Responsif & PWA-Ready:**
  - Tampilan modern, mobile-friendly (Android & iOS).
  - Dilengkapi `manifest.webmanifest` dan inline SVG favicon (bebas galat 404).

---

## 📁 Struktur File & Halaman

```
moviu/
├── index.html                  # Landing Page utama yang menjelaskan Moviu secara umum
├── layanan.html                # Gabungan Cara Kerja, Panduan Ekspor (Android/iOS/WA), & Pilihan Harga
├── syarat-ketentuan.html       # Halaman Syarat & Ketentuan serta Kebijakan Privasi (Kepatuhan UU PDP 2022)
├── legal.html                  # Halaman legal tambahan
├── app.html                    # Halaman aplikasi interaktif mandiri (Wizard 5 Langkah)
├── admin.html                  # Halaman administrasi
├── payment-success.html        # Halaman hasil pembayaran
├── payment-success.js          # Logika pengecekan status pembayaran
├── checkout.js                 # Logika checkout Sumopod + input data pembeli + pencatatan order
├── orders-client.js            # Helper localStorage/fallback & sinkronisasi order di browser
├── style.css                   # Gaya modern, responsif, komponen legal, dan ramah aksesibilitas
├── script.js                   # Logika interaktif antarmuka wizard, stepper, drag-drop, dan recovery
├── transfer-core.js            # Engine kemas ZIP lokal (CRC32, binary header, state machine)
├── manifest.webmanifest        # Konfigurasi PWA untuk instalasi di layar utama HP
├── og-image.png                # Gambar Open Graph
├── prompt.txt                  # Prompt prototipe awal (arsip dokumen)
├── vercel.json                 # Konfigurasi deployment Vercel (Root Directory = moviu)
├── netlify.toml                # Konfigurasi deployment Netlify (publish = ".")
├── api/
│   ├── checkout.js             # Endpoint /api/checkout (mencatat order PENDING)
│   ├── payment-status.js       # Endpoint /api/payment-status (update PAID terverifikasi)
│   ├── orders.js               # Endpoint /api/orders (GET/POST/PATCH + sinkronisasi lokal)
│   ├── admin-login.js          # Endpoint /api/admin-login (verifikasi password admin)
│   └── webhook.js              # Endpoint /api/webhook (callback status Sumopod)
├── lib/
│   ├── sumopod.js              # Integrasi API Sumopod dan env
│   ├── orders.js               # Penyimpanan order (Supabase / memory) + token admin
│   └── http.js                 # Helper request body, auth token, dan respons JSON
├── tests/
│   ├── transfer-core.test.cjs  # Pengujian unit klasifikasi, ringkasan, dan integritas ZIP
│   ├── simulation.test.cjs     # Pengujian mesin status simulasi & pemulihan 60%
│   └── validate-dom.cjs        # Pengujian keberadaan halaman dan elemen DOM interaktif
├── legacy/                     # Prototipe satu halaman sebelum struktur multi-halaman
└── README.md                   # Dokumentasi lengkap proyek Moviu
```

---

## 🛠️ Cara Menjalankan Secara Lokal

Moviu dibuat murni menggunakan HTML5, CSS3, dan Vanilla JavaScript tanpa dependensi eksternal yang berat.

1. Buka folder `moviu/` di file explorer.
2. Klik ganda file `index.html` untuk langsung membukanya di peramban favoritmu (Chrome, Safari, Edge, Firefox).
3. Atau jalankan *local server* sederhana dari dalam folder `moviu/` (opsional):
   ```bash
   cd moviu
   python -m http.server 8000
   # Buka http://localhost:8000/ di browser
   ```

---

## 🧪 Menjalankan Pengujian (Unit Tests)

Proyek dilengkapi dengan *test suite* otomatis berbasis *native Node.js test runner*:

```bash
# Dari dalam folder moviu/
cd moviu

# Menjalankan seluruh pengujian unit
node --test tests/transfer-core.test.cjs tests/simulation.test.cjs

# Menjalankan validasi elemen DOM
node tests/validate-dom.cjs
```

Semua pengujian berjalan 100% sukses tanpa dependensi eksternal.

---

## 🌐 Panduan Deployment ke Publik (GitHub Pages)

Karena Moviu menggunakan path aset relatif (`./style.css`, `./script.js`, dll.), Moviu langsung siap di-deploy ke:

1. **GitHub Pages:**
   - Masuk ke tab **Settings** di repositori GitHub ➔ **Pages**.
   - Pilih *Source*: `Deploy from a branch` (misalnya `main` branch, folder `/ (root)`).
   - Akses publik langsung tersedia di:
     `https://<username>.github.io/Kelompok-5-AI/moviu/`
2. **Vercel / Netlify / Cloudflare Pages:**
   - Di Vercel, set **Root Directory** ke `moviu`. Seluruh aset, halaman, dan fungsi diakses dari akar domain: `/`, `/layanan`, `/app`, `/api/checkout`, dan `/api/payment-status`.
   - Di Netlify, gunakan `moviu/netlify.toml` sebagai konfigurasi situs dengan **Base directory** `moviu` dan `publish = "."`.

---

## 🔐 Admin Dashboard & Order Logger

Halaman admin tersedia di `/admin.html` dan **sengaja tidak ditautkan** di navbar/footer publik.

### Login admin

- Password diverifikasi server melalui `POST /api/admin-login` memakai `process.env.ADMIN_PASSWORD`.
- Fallback sementara jika env belum diset: `moviu-admin-2026`.
- Token admin berlaku 12 jam dan disimpan di `sessionStorage` browser.

**Cara set `ADMIN_PASSWORD` di Vercel:**

1. Buka project Moviu di dashboard Vercel.
2. Masuk ke **Settings → Environment Variables**.
3. Tambahkan variable baru dengan nama `ADMIN_PASSWORD` dan isi password kuat.
4. Centang environment yang dipakai (**Production**, **Preview**, **Development**), lalu simpan.
5. Lakukan **Redeploy** agar fungsi `/api/*` membaca nilai terbaru.

### Penyimpanan order

- Setiap klik tombol pembelian (Pro Rp49.000 / Toko Rp199.000) meminta nama, email, dan WhatsApp opsional, lalu membuat order `PENDING` sebelum checkout Sumopod.
- Jika `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` tersedia, order disimpan ke tabel `SUPABASE_ORDERS_TABLE` (default: `orders`). Bentuk tabel minimal:

  ```sql
  create table orders (
    order_id text primary key,
    created_at timestamptz not null default now(),
    buyer_name text,
    buyer_email text,
    buyer_phone text,
    plan_id text,
    package_name text,
    amount numeric default 0,
    mode text default 'sandbox',
    status text default 'PENDING',
    payment_id text,
    payment_link_url text,
    paid_at timestamptz,
    source text,
    updated_at timestamptz default now()
  );
  ```

- Tanpa Supabase, endpoint memakai penyimpanan memory serverless (untuk pengujian). Jika endpoint tidak aktif, browser menyimpan order di `localStorage` (`moviu_orders`) lalu admin mensinkronkan data lokal tersebut ke server saat dibuka.

### Webhook / callback pembayaran

- Endpoint: `POST /api/webhook`.
- Sumopod dapat mengirim payload dengan `order_id`/`payment_id` dan `status`; status `paid/success/completed` otomatis menjadi `PAID`, status gagal menjadi `FAILED`.
- Jika payload tidak memuat status, endpoint akan memverifikasi ke `/api/payment-status` Sumopod.
- Set `WEBHOOK_SECRET` untuk membatasi akses. Mode `live` menolak webhook tanpa secret.
- Halaman konfirmasi pembayaran juga memanggil webhook saat simulasi sandbox dikonfirmasi atau saat status gateway terverifikasi.

Fitur dashboard: KPI pendapatan `PAID`, total order, order sukses, order `PENDING`, pencarian ID/email/nama, filter status, tombol **Tandai Lunas** untuk approval manual, dan **Export CSV**.

---

## 👥 Pengembang

Dibuat sebagai bagian dari proyek inovasi digital **Kelompok 5 AI**.
Lisensi: MIT.
