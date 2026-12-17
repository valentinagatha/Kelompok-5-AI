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
- **Optimalisasi Kanal SEO Eksisting:** Memperkuat 5 halaman *use-case* SEO serta memantau performa indeks melalui Google Search Console (`sitemap.xml` dan `robots.txt`) untuk kata kunci transaksional seperti *cara pindah data
