# Seleksi Winning Product — Kelompok 5 AI

Dokumen ini menyajikan evaluasi komparatif terhadap lima produk web aktif yang berada di branch `main` repositori `Kelompok-5-AI`, yaitu `moviu/`, `sortsnap-app/`, `dedupeguard/`, `nusantara-bipa/`, dan `documind/`. (Catatan: direktori `rumahku/` masih tercantum di `README.md` root namun sudah dihapus dari branch `main`, sehingga tidak masuk dalam matriks penilaian produk aktif.)

---

## 1. Ringkasan Eksekutif

Tujuan seleksi ini adalah menentukan satu produk unggulan (*winning product*) yang paling siap dipublikasikan secara komersial, memiliki alur monetisasi yang berfungsi nyata, teruji secara teknis, dan menawarkan diferensiasi pasar yang kuat.

Berdasarkan audit kode sumber, kelengkapan pengujian, konfigurasi deployment, serta kesiapan alur pembayaran pada repositori, **Moviu (`moviu/`)** ditetapkan sebagai **Winning Product** dengan skor tertimbang tertinggi **4,83 / 5,00**. Moviu unggul karena telah live di produksi (`https://moviu-app.vercel.app`), memiliki alur monetisasi aktif melalui Lynk.id lengkap dengan kode aktivasi Pro di sisi klien, didukung 5 skrip pengujian dan validasi otomatis, memiliki 5 halaman SEO *use-case*, serta mengusung arsitektur *local-first* yang selaras dengan prinsip privasi UU PDP No. 27 Tahun 2022.

---

## 2. Metodologi & Kriteria Penilaian

Setiap produk dievaluasi pada skala **1 hingga 5** (1 = sangat terbatas/belum tersedia, 5 = matang dan siap produksi) menggunakan lima kriteria berbobot total **100%** berdasarkan bukti artefak nyata di dalam masing-masing folder proyek:

| Kode | Kriteria Penilaian | Bobot | Indikator Penilaian Berbasis Repositori |
| --- | --- | ---: | --- |
| K1 | Kesiapan Teknis & Deployment | 25% | Kelengkapan fitur inti, konfigurasi deploy (`vercel.json`/`netlify.toml`), keberadaan pengujian otomatis (`tests/`), dan status live tanpa ketergantungan backend yang belum siap. |
| K2 | Kejelasan & Kesiapan Monetisasi | 25% | Kejelasan struktur paket harga, integrasi payment gateway aktif (non-simulasi), serta mekanisme pembukaan akses berbayar bagi pembeli. |
| K3 | Pengalaman Pengguna & Mobile Readiness | 20% | Kejelasan alur penggunaan, ketersediaan data contoh/panduan, responsivitas CSS mobile, ukuran area sentuh, PWA, dan penanganan modal/error. |
| K4 | Kemudahan Pemeliharaan & Dokumentasi | 15% | Modularitas kode, minimnya ketergantungan build/CDN berisiko, kelengkapan dokumentasi teknis & bisnis, serta adanya skrip validasi. |
| K5 | Potensi Nilai Pasar & Diferensiasi | 15% | Urgensi masalah pengguna, keluasan segmen (konsumen ritel & B2B/UMKM), keunggulan privasi/offline, serta kesiapan kanal pertumbuhan organik (SEO/referral). |

Rumus skor total: `Skor Total = 0,25(K1) + 0,25(K2) + 0,20(K3) + 0,15(K4) + 0,15(K5)`.

---

## 3. Matriks Evaluasi Produk

| Peringkat | Produk (Folder) | K1 (25%) | K2 (25%) | K3 (20%) | K4 (15%) | K5 (15%) | Skor Total | Status Utama di Repositori |
| :---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | **Moviu** (`moviu/`) | 5,0 | 5,0 | 4,5 | 4,5 | 5,0 | **4,83** | Live di Vercel, Lynk.id + aktivasi Pro aktif, 5 skrip uji/validasi, 5 halaman SEO |
| 2 | **SortSnap** (`sortsnap-app/`) | 4,0 | 4,5 | 4,0 | 4,0 | 4,0 | **4,13** | Live di Vercel, Lynk.id + validasi lisensi SHA-256, tanpa `tests/` |
| 3 | **DedupeGuard** (`dedupeguard/`) | 4,0 | 3,0 | 4,0 | 4,0 | 3,5 | **3,68** | 4 berkas uji + analytics admin, checkout masih Sumopod Sandbox/demo |
| 4 | **NusantaraBIPA** (`nusantara-bipa/`) | 3,0 | 2,0 | 3,5 | 3,0 | 3,0 | **2,85** | Live GitHub Pages 1 file, tanpa `tests/`, billing masih simulasi klien |
| 5 | **DocuMind** (`documind/`) | 3,0 | 1,5 | 3,5 | 3,5 | 3,0 | **2,80** | Live React+Vite MVP, tanpa modul pembayaran dan tanpa folder `tests/` |

### Ringkasan Bukti per Produk

1. **Moviu (`moviu/`) — Skor 4,83**
   - **Teknis & Deploy:** HTML/CSS/JS murni tanpa build step, live di `https://moviu-app.vercel.app`, memiliki `vercel.json`, `netlify.toml`, engine ZIP mandiri (`transfer-core.js`), serta 5 berkas verifikasi (`tests/transfer-core.test.cjs`, `tests/simulation.test.cjs`, `tests/orders.test.cjs`, `tests/validate-dom.cjs`, `tests/verify-copy-structure.cjs`).
   - **Monetisasi:** Freemium (3 proses/hari, tambah 2 via referral), Paket Pro Rp49.000 sekali bayar, dan Paket Toko/Konter HP Rp199.000/bulan. Checkout terhubung terpusat ke Lynk.id (`checkout.js`) dan aktivasi Pro via kode (`MOVIU-PRO-2026` di `script.js` dengan `moviu_is_pro` di `localStorage`).
   - **UX, Pemeliharaan & Pasar:** Wizard 5 langkah + data contoh, PWA (`manifest.webmanifest`), CSS mobile (`max-width: 768px` dan `640px`, tombol `min-height: 44px`), dokumentasi lengkap (`README.md`, `docs/PANDUAN-TEKNIS-DEPLOY.md`, `docs/DOKUMENTASI-BISNIS-MARKETING.md`), 5 halaman use-case SEO, `sitemap.xml`, `robots.txt`, serta `legal.html` dan `syarat-ketentuan.html`.

2. **SortSnap (`sortsnap-app/`) — Skor 4,13**
   - **Teknis & Deploy:** Live di `https://sortsnap-web.vercel.app`, 100% *client-side* dengan modul terpisah (`js/classifier.js`, `js/ocrEngine.js`, `js/exifParser.js`, `js/zipExporter.js`, `js/customRules.js`), tetapi belum memiliki folder `tests/` maupun `package.json`, serta bergantung pada CDN eksternal (`Tailwind`, `exifr`, `Tesseract.js`, `JSZip`).
   - **Monetisasi:** Sudah aktif menggunakan Lynk.id (`js/config.js`, Rp29.000 sekali bayar vs batas 25 file gratis) dan validasi kode lisensi SHA-256 (`js/license.js`).
   - **UX & Pasar:** Tanpa login, mendukung *drag & drop*, preview, koreksi manual, dan custom rules. Namun `css/app.css` hanya 43 baris tanpa penyetelan khusus area sentuh mobile, dan README mencatat keterbatasan performa OCR saat memproses ratusan file serta keterbatasan preview HEIC di desktop.

3. **DedupeGuard (`dedupeguard/`) — Skor 3,68**
   - **Teknis & Deploy:** Hashing SHA-256 lokal + IndexedDB, memiliki `vercel.json`, `package.json`, dashboard `/analytics` dengan proteksi `/admin`, serta 4 berkas pengujian (`plans.test.cjs`, `admin-auth.test.cjs`, `checkout-api.test.cjs`, `validate-dom.cjs`). Asisten AI memakai Ollama lokal (`llama3.2:1b`) dengan fallback offline. URL produksi di `dedupeguard/README.md` masih berstatus placeholder.
   - **Monetisasi:** Paket Gratis (25 file), Pro Rp49.000/bulan, dan Tim Rp149.000/bulan dengan perhitungan promo + PPN 11% (`plans.js`), tetapi integrasi `/api/checkout` masih bergantung pada Sumopod Sandbox (`SUMOPOD_API_KEY`); tanpa kunci tersebut sistem jatuh ke mode demo dengan kartu uji.

4. **NusantaraBIPA (`nusantara-bipa/`) — Skor 2,85**
   - **Teknis & Deploy:** Live di `https://shalinakhr.github.io/nusantara-bipa/` sebagai satu file HTML statis dengan Web Speech API `id-ID` dan media query responsif, namun tanpa automated testing dan tanpa backend (`rencana-cloud.md` masih berupa rancangan arsitektur).
   - **Monetisasi & Batasan:** Mendukung tampilan 12 mata uang, tetapi `nusantara-bipa/README.md` menyatakan eksplisit bahwa langganan dan pembayaran masih simulasi di sisi klien (belum terhubung Stripe/Midtrans), progres hanya di `localStorage`, dan tidak menerbitkan sertifikat UKBI resmi.

5. **DocuMind (`documind/`) — Skor 2,80**
   - **Teknis & Deploy:** Aplikasi React 19 + Vite, live di `https://kelompok-5-2b4eyatft-pastibisa1.vercel.app/` dengan ESLint dan IndexedDB (`src/lib/storage.js`) serta konfigurasi opsional Supabase, tetapi belum memiliki folder `tests/`.
   - **Monetisasi & Batasan:** Tidak terdapat modul harga, checkout, ataupun payment gateway pada kode. Bagian *Current Limitations* di `documind/README.md` menyatakan bahwa kategorisasi dan ringkasan berbasis AI belum terintegrasi penuh dengan model AI, ekstraksi PDF/DOCX masih terbatas, dan sinkronisasi cloud lintas perangkat belum selesai.

---

## 4. Analisis Keunggulan & Risiko Winning Product (Moviu)

### Keunggulan Utama Moviu

1. **Siap Transaksi Nyata Tanpa Hambatan Server Gateway:** Pembayaran sudah terhubung langsung ke Lynk.id (QRIS, e-wallet, transfer bank) tanpa memerlukan pemeliharaan kunci rahasia `SUMOPOD_API_KEY` atau biaya server tetap untuk memproses checkout awal.
2. **Keandalan Teknis & Kualitas Kode Terverifikasi:** Menjadi produk dengan cakupan pengujian paling lengkap di repositori (unit test ZIP, simulasi putus-sambung 60%, order logger, validasi ID DOM, serta pengecekan struktur copy dan JSON-LD).
3. **Arsitektur Tanpa Build Step & Privasi Tinggi:** Berkas HTML/CSS/JS murni berjalan langsung di browser tanpa kompilasi dan tanpa unggahan file pengguna ke server, menekan biaya hosting sekaligus memenuhi kepatuhan privasi UU PDP No. 27/2022.
4. **Daya Jangkau Pasar Ganda (B2C + B2B) & Mesin Akuisisi Bawaan:** Selain membidik pengguna umum yang berganti HP (Pro Rp49.000 sekali bayar), Moviu memiliki proposisi lisensi konter HP (Rp199.000/bulan), 5 halaman artikel SEO teroptimasi, dan mekanisme referral `+2` kuota harian.

### Risiko Utama & Rencana Mitigasi

| Risiko Teridentifikasi dari Kode | Dampak | Mitigasi Konkret |
| --- | --- | --- |
| **Kode aktivasi Pro statis di sisi klien:** Konstanta `VALID_PRO_CODES = ["MOVIU-PRO-2026"]` tertulis langsung di `moviu/script.js` dan status disimpan di `localStorage` (`moviu_is_pro`). | Kode berpotensi dibagikan tanpa pembelian, dan status Pro hilang jika cache/data peramban pengguna dihapus atau berganti perangkat. | Terapkan pencocokan berbasis hash SHA-256 pada sisi klien (seperti pola di `sortsnap-app/js/license.js`) dan siapkan daftar kode unik per batch penjualan atau verifikasi ringan via endpoint `/api` + Supabase. |
| **Beban RAM peramban saat mengemas ZIP besar:** Seluruh proses pengemasan ZIP (`transfer-core.js`) berjalan di memori peramban. | Pemilihan foto/video berukuran ratusan MB hingga GB sekaligus berisiko menyebabkan tab browser melambat atau *crash* di HP spesifikasi menengah/bawah. | Tambahkan peringatan estimasi ukuran aman per batch di Wizard Langkah 1 dan panduan memisahkan proses foto/video besar menjadi beberapa ZIP. |
| **Sisa file arsitektur lama di folder `moviu/`:** File seperti `lib/sumopod.js` (stub nonaktif), `api/orders.js`, dan `admin.html` masih ada meski alur checkout publik telah pindah ke Lynk.id. | Menambah kompleksitas saat developer baru melakukan audit atau pemeliharaan repositori. | Arsipkan atau hapus berkas backend checkout/status yang tidak lagi dipakai setelah memastikan tidak ada rute publik yang bergantung padanya. |
| **Kompatibilitas konversi HEIC dan ekspor lintas perangkat:** Fitur Pro mengklaim konversi foto HEIC dan penggabungan kontak duplikat. | Perbedaan perilaku Safari iOS dan Chrome Android dapat memengaruhi hasil pada variasi format berkas pengguna nyata. | Lakukan uji lapangan menggunakan berkas `.heic` dan `.vcf` asli dari perangkat iOS dan Android sebelum kampanye promosi skala besar. |

---

## 5. Rekomendasi Tindak Lanjut

1. **Perkuat Keamanan Distribusi Kode Aktivasi Pro:** Pindahkan validasi kode plaintext `MOVIU-PRO-2026` menjadi pencocokan hash SHA-256 (atau kode unik per periode di Lynk.id) agar tidak mudah terbaca langsung dari `script.js`.
2. **Uji Lapangan End-to-End di Perangkat Nyata:** Uji alur lengkap dari landing page, checkout Lynk.id, input kode aktivasi, pengemasan berkas asli (`.jpg`, `.heic`, `.vcf`, `.ics`), hingga ekstraksi ZIP pada iPhone (Safari) dan Android (Chrome).
3. **Tambah Pengaman Batas Memori Mobile pada Pengemasan ZIP:** Berikan indikator peringatan ukuran berkas di `app.html` ketika total berkas yang dipilih pengguna Pro mendekati batas nyaman memori browser ponsel.
4. **Rapikan Sisa Modul Legacy & Aktifkan Pemantauan Konversi:** Bersihkan berkas stub pembayaran lama yang tidak terpakai dan pantau metrik kunjungan halaman SEO, klik CTA Lynk.id, serta tingkat aktivasi kode Pro untuk mengevaluasi konversi pasca-peluncuran.
