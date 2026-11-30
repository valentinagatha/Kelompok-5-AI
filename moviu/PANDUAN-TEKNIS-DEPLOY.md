# Moviu: Panduan Teknis dan Deploy

Panduan ini merangkum arsitektur, cara menjalankan aplikasi, deploy, variabel environment, penyimpanan order, panel admin, webhook pembayaran, dan verifikasi. Untuk strategi produk, harga, dan copywriting, baca [`DOKUMENTASI-BISNIS-MARKETING.md`](DOKUMENTASI-BISNIS-MARKETING.md).

## 1. Arsitektur singkat

| Lapisan | Isi |
| --- | --- |
| Antarmuka | HTML, CSS, dan JavaScript murni, tanpa framework atau build step |
| Pengemasan ZIP | `transfer-core.js` berjalan di browser, termasuk CRC32 dan pembuatan `PETUNJUK.txt` serta `manifest.json` |
| API serverless | `api/checkout.js`, `api/payment-status.js`, `api/orders.js`, `api/admin-login.js`, `api/webhook.js` |
| Pembayaran | Sumopod Sandbox sebagai gateway, QRIS sebagai metode |
| Penyimpanan order | Supabase bila dikonfigurasi, jika tidak memori serverless, dengan fallback `localStorage` di browser |
| Akses admin | Token diverifikasi server, berlaku 12 jam, disimpan di `sessionStorage` |

Seluruh isi berkas pengguna tetap berada di browser. Server hanya mencatat metadata order dan berkomunikasi dengan gateway pembayaran.

## 2. Menjalankan secara lokal

```bash
cd moviu
python -m http.server 8000
```

Buka `http://localhost:8000`. File `index.html` juga bisa dibuka langsung dengan klik ganda. Halaman statis dan pengemasan ZIP berjalan tanpa server khusus. Endpoint `/api/*` baru aktif saat kode dijalankan pada runtime Node.js seperti Vercel atau server lokal yang mendukung fungsi serverless.

Variabel lokal dapat disalin dari `.env.example` ke `.env`. File `.env` masuk `.gitignore` dan tidak boleh dikirim ke Git.

## 3. Deploy

### 3.1 Vercel, utama

1. Import repository `Kelompok-5-AI` dan set **Root Directory** menjadi `moviu`.
2. Biarkan preset framework sebagai **Other**, karena tidak ada build step.
3. Tambahkan variabel environment sesuai bagian 4.
4. Deploy. Konfigurasi `vercel.json` mengaktifkan `cleanUrls` dan rewrite `/moviu` serta `/moviu/:path*` ke root.
5. Rute publik yang tersedia: `/`, `/layanan`, `/app`, `/legal`, `/syarat-ketentuan`, lima halaman panduan SEO, dan `/api/*`.

### 3.2 Netlify

Gunakan `netlify.toml` dengan **Base directory** `moviu` dan `publish = "."`. File ini juga menetapkan header keamanan `X-Frame-Options`, `X-Content-Type-Options`, dan `Referrer-Policy`.

### 3.3 GitHub Pages

GitHub Pages hanya melayani berkas statis. Unggah isi folder `moviu` ke branch yang dipilih, lalu buka `https://<username>.github.io/<repo>/moviu/`. Endpoint `/api/*`, checkout, webhook, dan panel admin tidak bekerja di sini. Gunakan Vercel untuk fitur tersebut.

## 4. Variabel environment

Set variabel di **Vercel Project, Settings, Environment Variables**, lalu lakukan redeploy agar fungsi `/api/*` membaca nilai terbaru.

| Variabel | Wajib | Fungsi |
| --- | --- | --- |
| `SUMOPOD_API_KEY` | Ya, untuk checkout | Kunci API Sumopod. Tanpa ini, checkout mengembalikan HTTP 503 |
| `SUMOPOD_BASE_URL` | Tidak | Base URL API, default `https://api-pay-sandbox.sumopod.com/api/v1` |
| `SUMOPOD_MODE` | Tidak | `sandbox` atau `live`, default `sandbox` |
| `SITE_URL` | Ya, untuk produksi | Origin publik pembentuk `success_return_url` dan `cancel_return_url` |
| `ADMIN_PASSWORD` | Ya, untuk produksi | Kata sandi panel admin, menggantikan fallback lokal |
| `WEBHOOK_SECRET` | Ya, di mode live | Pengaman callback, webhook live tanpa secret ditolak |
| `SUPABASE_URL` | Tidak | Alamat project Supabase untuk penyimpanan order persistent |
| `SUPABASE_SERVICE_ROLE_KEY` | Tidak | Kunci service role Supabase, jangan pernah ditaruh di sisi klien |
| `SUPABASE_ORDERS_TABLE` | Tidak | Nama tabel order, default `orders` |

Nilai `SUMOPOD_API_KEY`, `ADMIN_PASSWORD`, `WEBHOOK_SECRET`, dan `SUPABASE_SERVICE_ROLE_KEY` adalah rahasia. Simpan hanya di environment server dan jangan tulis nilainya di dokumentasi publik.

## 5. Penyimpanan order

Jika `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` tersedia, order ditulis ke tabel `SUPABASE_ORDERS_TABLE`. Skema minimal:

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

Tanpa Supabase, endpoint memakai penyimpanan memory serverless yang hanya cocok untuk pengujian. Jika endpoint tidak aktif, browser menyimpan order di `localStorage` dengan kunci `moviu_orders`, lalu panel admin menyinkronkannya ke server saat dibuka.

## 6. Panel admin

Alamat: `/admin.html`. Halaman ini sengaja tidak ditautkan di navbar atau footer publik dan dikecualikan oleh `robots.txt`.

| Aspek | Detail |
| --- | --- |
| Login | `POST /api/admin-login`, kata sandi diverifikasi server |
| Fallback lokal | `moviu-admin-2026`, hanya untuk pengembangan dan harus diganti di produksi |
| Token | Berlaku 12 jam, disimpan di `sessionStorage` browser |
| Fitur | KPI pendapatan `PAID`, total order, order sukses, order `PENDING`, pencarian ID atau email atau nama, filter status, tandai lunas manual, export CSV |

## 7. Checkout dan webhook

| Endpoint | Peran |
| --- | --- |
| `POST /api/checkout` | Membuat order `PENDING` dan meminta link pembayaran ke Sumopod |
| `GET /api/payment-status` | Memeriksa status pembayaran melalui Sumopod |
| `POST /api/webhook` | Menerima callback status pembayaran |
| `GET`, `POST`, `PATCH /api/orders` | Membaca, membuat, dan memperbarui order untuk aplikasi dan admin |

Status `paid`, `success`, `completed`, `succeeded`, dan `settled` menjadi `PAID`. Status gagal menjadi `FAILED`. Jika payload webhook tidak memuat status, endpoint melakukan verifikasi ke layanan Sumopod. Mode `live` menolak webhook tanpa `WEBHOOK_SECRET`.

Paket yang tersedia: `pro` sebesar Rp49.000 dan `shop` sebesar Rp199.000 per bulan. Keduanya saat ini diproses dengan `SUMOPOD_MODE=sandbox`.

## 8. Verifikasi tanpa dev server

Jalankan dari dalam folder `moviu/`:

```bash
node --check script.js
node --check transfer-core.js
node --check checkout.js
node --check orders-client.js
node --check payment-success.js
node --test tests/transfer-core.test.cjs tests/simulation.test.cjs tests/orders.test.cjs
node tests/validate-dom.cjs
node tests/verify-copy-structure.cjs
```

Perintah di atas memeriksa sintaks JavaScript, logika pengemasan dan simulasi, pencatatan order, keberadaan elemen DOM, serta konsistensi teks dan JSON-LD pada halaman publik. Tidak ada dev server yang perlu dijalankan.

## 9. Catatan keamanan

- `robots.txt` melarang crawler mengakses `/api/`, `/admin.html`, `/payment-success.html`, dan `/legacy/`.
- Halaman `legal.html` dan `syarat-ketentuan.html` tetap tersedia sebagai halaman publik.
- Seluruh halaman use-case SEO tetap tersedia dan tidak dihapus saat dokumentasi internal digabung.
- Gunakan HTTPS untuk semua deploy dan simpan kunci API hanya di environment server.
