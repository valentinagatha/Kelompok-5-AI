# Strategi Upscale Winning Product — Moviu

Dokumen ini merumuskan strategi pengembangan dan peningkatan skala (*upscaling*) untuk **Moviu (`moviu/`)** sebagai *winning product* Kelompok 5 AI dengan skor evaluasi **4,75 / 5,00** berdasarkan metode pembobotan bisnis *Multi-Criteria Decision Analysis* (MCDA). Strategi dirancang berdasarkan kondisi nyata kode sumber, arsitektur *local-first* tanpa server tetap, model monetisasi aktif melalui Lynk.id, serta temuan risiko bisnis dan teknis pada dokumen seleksi produk.

---

## 1. Tujuan & Arah Strategis

Target utama fase *upscale* adalah mentransformasi Moviu dari produk web siap transaksi menjadi layanan migrasi data perangkat yang terpercaya, aman dari penyalahgunaan lisensi, stabil pada perangkat seluler kelas menengah ke bawah, dan mampu menghasilkan pendapatan berulang melalui kanal B2B (konter dan toko ponsel).

---

## 2. Roadmap Eksekusi Bertahap

### Fase 1: Stabilisasi & Penguatan Keamanan (Minggu 1–2)
Fokus pada penyelesaian risiko teknis prioritas tinggi serta kesiapan pemantauan transaksi sebelum kampanye akuisisi diperbesar:
- **Pengamanan Aktivasi Pro:** Mengganti validasi kode *plaintext* `VALID_PRO_CODES = ["MOVIU-PRO-2026"]` di `moviu/script.js` menjadi pencocokan hash SHA-256 (mengadopsi pola `sortsnap-app/js/license.js`) agar kode aktivasi tidak mudah terbaca langsung melalui *inspect element*.
- **Pengaman Memori pada Pengemasan ZIP:** Menambahkan indikator kapasitas dan peringatan *batching* otomatis di Wizard Langkah 1 (`app.html`) ketika ukuran total berkas pengguna mendekati batas nyaman RAM peramban ponsel.
- **Sinkronisasi Rekap Transaksi:** Memanfaatkan fitur pencatatan manual pada *dashboard* admin (`admin.html`) untuk memantau performa pembayaran masuk dari Lynk.id secara berkala sekaligus menyediakan pintasan langsung ke halaman mutasi Lynk.id.
- **Pembersihan Modul Legacy:** Mengarsipkan atau menghapus berkas sisa arsitektur lama yang tidak lagi digunakan oleh alur publik (`lib/sumopod.js`, rute stub checkout lama) untuk menjaga keterbacaan kode.
- **Uji Lapangan Lintas Perangkat:** Melakukan pengujian *end-to-end* dengan berkas asli (`.jpg`, `.heic`, `.vcf`, `.ics`) di iPhone (Safari) dan Android (Chrome), mulai dari pemilihan berkas, konversi, eksekusi pembayaran Lynk.id, aktivasi kode, hingga ekstraksi ZIP.

### Fase 2: Validasi Pasar & Optimasi Konversi (Minggu 3–6)
Fokus pada penguatan aliran pengguna organik dan peningkatan tingkat konversi dari pengguna gratis ke pembeli Paket Pro (Rp49.000):
- **Optimalisasi Kanal SEO Eksisting:** Memperkuat 5 halaman *use-case* SEO serta memantau performa indeks melalui Google Search Console (`sitemap.xml` dan `robots.txt`) untuk kata kunci transaksional seperti *cara pindah data Android ke iPhone tanpa cloud* dan *transfer kontak vcf lintas HP*.
- **Pengukuran Funnel Konversi:** Memasang pelacakan peristiwa ringan (tanpa melanggar privasi berkas pengguna) untuk mengukur rasio: kunjungan halaman → mulai wizard → klik CTA Lynk.id → aktivasi kode Pro.
- **Pendorong Referral Organik:** Memaksimalkan fitur bonus `+2` kuota harian melalui tautan berbagi setelah pengguna berhasil mengekspor ZIP pertama mereka, sehingga kepuasan momen pertama mendorong akuisisi pengguna baru tanpa biaya iklan.
- **Penerapan Kode Unik per Batch:** Mulai menerapkan distribusi kode lisensi per periode atau per *batch* penjualan di fitur *Custom Message* Lynk.id untuk menekan risiko pembagian kode secara publik.

### Fase 3: Ekspansi B2B & Pertumbuhan Pendapatan Berulang (Bulan 2–3)
Fokus pada perluasan segmen ke **Paket Toko/Konter HP (Rp199.000/bulan)** untuk membangun *recurring revenue*:
- **Penjualan Langsung ke Konter HP Lokal:** Menawarkan uji coba gratis 7 hari kepada konter atau pusat servis ponsel independen yang melayani jasa pindah data pelanggan saat pembelian HP baru.
- **Positioning Kepatuhan Privasi (UU PDP No. 27/2022):** Menggunakan fakta bahwa 100% pemrosesan berlangsung di perangkat (*local-first* tanpa unggahan ke server) sebagai nilai jual utama bagi konter untuk meyakinkan pelanggan agar tidak khawatir foto/kontak pribadinya tertinggal di komputer toko.
- **Penyempurnaan Pemulihan Status Pro:** Jika volume transaksi sudah stabil, tambahkan verifikasi lisensi ringan berbasis endpoint `/api` + basis data terkelola (seperti Supabase) agar pembeli dapat memulihkan status Pro meski membersihkan cache peramban atau berganti perangkat.

---

## 3. Strategi Monetisasi & Pricing

| Segmen | Paket | Harga | Strategi Upsell & Retensi |
| --- | --- | ---: | --- |
| Pengguna Umum (Akuisisi) | Gratis | Rp0 | Dibatasi 3 proses/hari; menyediakan pengalaman penuh dengan *data contoh* dan bonus `+2` kuota melalui referral. |
| Pengguna Ganti HP (Ritel) | Pro (Sekali Bayar) | Rp49.000 | Dihadirkan tepat saat kuota habis atau ketika pengguna membutuhkan konversi HEIC serta penggabungan kontak duplikat. |
| Konter / Servis HP (B2B) | Toko / Konter | Rp199.000/bulan | Pendapatan berulang; menargetkan efisiensi waktu teknisi konter serta jaminan privasi data pelanggan tanpa risiko kebocoran di perangkat toko. |

---

## 4. Indikator Kinerja Utama (KPI)

Untuk menilai keberhasilan strategi *upscale* secara terukur pada 90 hari pertama:
- **Stabilitas Teknis:** Tingkat keberhasilan eksekusi Wizard hingga unduh ZIP ≥ 95% pada pengujian perangkat iOS dan Android tanpa *tab crash*.
- **Konversi Checkout:** Rasio klik CTA Lynk.id terhadap pengunjung halaman `app.html` ≥ 5%.
- **Aktivasi Kode:** Rasio keberhasilan aktivasi kode Pro setelah pembayaran terkonfirmasi ≥ 90% dengan keluhan teknis minimal.
- **Akuisisi Organik:** Pertumbuhan klik organik bulanan dari 5 halaman *use-case* SEO dan minimal 3–5 konter HP percontohan yang menguji Paket Toko.
