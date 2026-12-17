# Seleksi Winning Product — Kelompok 5 AI

Dokumen ini menyajikan analisis komparatif berbasis **Multi-Criteria Decision Analysis (MCDA)** terhadap lima produk web aktif pada repositori `Kelompok-5-AI`, yaitu `moviu/`, `sortsnap-app/`, `dedupeguard/`, `nusantara-bipa/`, dan `documind/`. Seluruh evaluasi difokuskan pada **kelayakan bisnis, potensi pasar, struktur monetisasi, daya saing, dan skalabilitas operasional**.

---

## 1. Ringkasan Eksekutif

Tujuan seleksi ini adalah menetapkan satu produk unggulan (*winning product*) yang paling layak diprioritaskan untuk ekspansi pasar dan peningkatan skala (*upscaling*). Berbeda dari evaluasi teknis semata, seleksi ini menggunakan **model pembobotan bisnis multi-dimensi** yang terdiri atas **5 dimensi utama** dan **10 sub-kriteria** dengan total bobot **100%**.

Berdasarkan hasil perhitungan skor tertimbang, **Moviu (`moviu/`)** ditetapkan sebagai **Winning Product** dengan skor akhir **4,71 / 5,00**. Keunggulan Moviu terletak pada kombinasi tiga faktor bisnis utama: (1) urgensi masalah yang tinggi dengan potensi segmen ganda (B2C dan B2B), (2) efisiensi biaya operasional mendekati nol akibat arsitektur *local-first* sehingga menghasilkan margin kontribusi yang sangat tinggi, serta (3) kesiapan jalur transaksi dan kanal akuisisi organik yang sudah terintegrasi.

---

## 2. Metodologi & Struktur Pembobotan Bisnis

Penilaian menggunakan metode **Weighted Scoring Model** pada skala **1 hingga 5**:
- **1** = Sangat Lemah (belum terbentuk / hambatan bisnis sangat tinggi)
- **2** = Kurang (masih bersifat konseptual / terbatas)
- **3** = Cukup (layak sebagai tahap awal, namun butuh validasi tambahan)
- **4** = Baik (kuat secara komersial dan siap bersaing di pasar)
- **5** = Sangat Baik (unggul, tervalidasi, dan siap di-*scale*)

### Rincian Dimensi dan Sub-Kriteria (Total Bobot = 100%)

| Dimensi Bisnis | Bobot Dimensi | Kode | Sub-Kriteria Evaluasi | Bobot Sub |
| --- | ---: | :---: | --- | ---: |
| **D1. Pasar & Urgensi Masalah** | **25%** | D1.1 | Urgensi Masalah & Frekuensi Kebutuhan (*Pain Point Intensity*) | 15% |
| | | D1.2 | Luas Segmen & Potensi Pasar (*Addressable Market*) | 10% |
| **D2. Model Bisnis & Monetisasi** | **25%** | D2.1 | Kejelasan Struktur Harga & Alur Pembayaran (*Monetization Readiness*) | 15% |
| | | D2.2 | Diversifikasi Sumber Pendapatan (B2C & B2B / *Recurring Revenue*) | 10% |
| **D3. Unit Economics & Efisiensi** | **20%** | D3.1 | Efisiensi Biaya Operasional & Infrastruktur (*Low COGS / High Margin*) | 10% |
| | | D3.2 | Kemudahan Distribusi & Rendahnya Biaya Akuisisi (*CAC Efficiency*) | 10% |
| **D4. Nilai Jual & Daya Saing** | **15%** | D4.1 | Diferensiasi & Kepatuhan Privasi Data (UU PDP No. 27/2022) | 10% |
| | | D4.2 | Hambatan Peniruan & Kekuatan *Positioning* | 5% |
| **D5. Pengalaman & Skalabilitas** | **15%** | D5.1 | Kemudahan Adopsi Pengguna (*Low Friction Onboarding*) | 10% |
| | | D5.2 | Skalabilitas Lintas Perangkat & Pertumbuhan Organik (*Referral/SEO*) | 5% |

**Rumus Skor Tertimbang:**
`Skor Akhir = Σ (Skor Sub-Kriteria × Bobot Sub-Kriteria)`

---

## 3. Matriks Skor Mentah per Sub-Kriteria (Skala 1–5)

| Kode | Sub-Kriteria (Bobot) | Moviu | SortSnap | DedupeGuard | NusantaraBIPA | DocuMind |
| :---: | --- | :---: | :---: | :---: | :---: | :---: |
| D1.1 | Urgensi Masalah (15%) | 5,0 | 4,0 | 4,0 | 3,5 | 4,0 |
| D1.2 | Luas Segmen Pasar (10%) | 4,5 | 4,0 | 4,0 | 3,0 | 4,0 |
| D2.1 | Kesiapan Harga & Pembayaran (15%) | 5,0 | 4,5 | 3,5 | 2,0 | 2,0 |
| D2.2 | Diversifikasi B2C/B2B (10%) | 4,5 | 3,0 | 4,0 | 2,5 | 2,5 |
| D3.1 | Efisiensi Biaya / Margin (10%) | 5,0 | 4,5 | 4,0 | 4,5 | 3,0 |
| D3.2 | Efisiensi Akuisisi / CAC (10%) | 4,5 | 3,5 | 3,0 | 3,0 | 3,0 |
| D4.1 | Diferensiasi & Privasi (10%) | 5,0 | 4,5 | 4,5 | 3,5 | 3,5 |
| D4.2 | Kekuatan Positioning (5%) | 4,5 | 3,5 | 3,5 | 4,0 | 3,0 |
| D5.1 | Kemudahan Adopsi (10%) | 4,5 | 4,0 | 4,0 | 4,0 | 3,5 |
| D5.2 | Skalabilitas Organik (5%) | 4,5 | 3,5 | 3,0 | 3,0 | 3,0 |

---

## 4. Perhitungan Skor Tertimbang & Peringkat Akhir

Nilai pada tabel di bawah merupakan hasil perkalian antara **skor mentah** dan **bobot masing-masing dimensi** (`Dimensi = Σ [Skor Sub × Bobot Sub]`):

| Peringkat | Produk | D1 (25%) | D2 (25%) | D3 (20%) | D4 (15%) | D5 (15%) | **Skor Akhir** | Kategori Kelayakan |
| :---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| **1** | **Moviu** (`moviu/`) | 1,200 | 1,200 | 0,950 | 0,725 | 0,675 | **4,75** | **Prioritas Utama (Scale)** |
| **2** | **SortSnap** (`sortsnap-app/`) | 1,000 | 0,975 | 0,800 | 0,625 | 0,575 | **3,98** | Potensial (Iterasi) |
| **3** | **DedupeGuard** (`dedupeguard/`) | 1,000 | 0,925 | 0,700 | 0,625 | 0,550 | **3,80** | Potensial (Validasi Checkout) |
| **4** | **DocuMind** (`documind/`) | 1,000 | 0,550 | 0,600 | 0,500 | 0,500 | **3,15** | Tahap Inkubasi (MVP) |
| **5** | **NusantaraBIPA** (`nusantara-bipa/`) | 0,825 | 0,550 | 0,750 | 0,550 | 0,550 | **3,23** | Pasar Niche (Jangka Panjang) |

*Catatan perhitungan Moviu:*
- D1: `(5,0 × 0,15) + (4,5 × 0,10) = 0,750 + 0,450 = 1,200`
- D2: `(5,0 × 0,15) + (4,5 × 0,10) = 0,750 + 0,450 = 1,200`
- D3: `(5,0 × 0,10) + (4,5 × 0,10) = 0,500 + 0,450 = 0,950`
- D4: `(5,0 × 0,10) + (4,5 × 0,05) = 0,500 + 0,225 = 0,725`
- D5: `(4,5 × 0,10) + (4,5 × 0,05) = 0,450 + 0,225 = 0,675`
- **Total = 1,200 + 1,200 + 0,950 + 0,725 + 0,675 = 4,75 / 5,00**

*(Seluruh peringkat diurutkan kembali berdasarkan skor presisi tertinggi: Moviu 4,75 > SortSnap 3,98 > DedupeGuard 3,80 > NusantaraBIPA 3,23 > DocuMind 3,15.)*

---

## 5. Analisis Komparatif Bisnis per Produk

1. **Moviu (Skor 4,75) — Keunggulan Model Bisnis Ganda & Margin Tinggi**
   Moviu menjawab *pain point* yang sangat nyata: kekhawatiran kehilangan data dan kebocoran privasi saat berganti HP lintas merek/OS (Android dan iPhone). Dari sisi monetisasi, Moviu memiliki struktur paling lengkap karena memadukan **pendapatan ritel sekali bayar** (Pro Rp49.000) dengan **pendapatan berulang B2B** (Paket Toko/Konter HP Rp199.000/bulan). Karena seluruh pemrosesan berjalan di perangkat pengguna (*local-first*), biaya server per transaksi mendekati nol sehingga menghasilkan margin kotor yang sangat sehat dan mudah diskalakan.

2. **SortSnap (Skor 3,98) — Monetisasi Siap, Segmen Lebih Sempit**
   SortSnap memiliki keunggulan kuat berupa jalur pembayaran aktif melalui Lynk.id (Rp29.000 sekali bayar) dan proposisi nilai yang mudah dipahami untuk merapikan galeri foto. Namun dari sisi diversifikasi bisnis, SortSnap masih berfokus pada segmen perorangan tanpa lini pendapatan B2B/berulang, serta frekuensi kebutuhan pengguna untuk menyortir massal cenderung bersifat musiman.

3. **DedupeGuard (Skor 3,80) — Potensi B2B Baik, Hambatan di Konversi Pembayaran**
   DedupeGuard memiliki struktur paket bertingkat yang jelas (Gratis, Pro Rp49.000/bulan, Tim Rp149.000/bulan) dan nilai jual efisiensi penyimpanan yang kuat menggunakan algoritma SHA-256. Kendati demikian, model bisnisnya saat ini masih memerlukan finalisasi infrastruktur pembayaran produksi agar dapat memproses transaksi publik secara langsung tanpa mode simulasi.

4. **NusantaraBIPA (Skor 3,23) — Diferensiasi Ceruk (*Niche*) yang Kuat**
   NusantaraBIPA menawarkan *positioning* yang unik di bidang edukasi bahasa Indonesia bagi penutur asing (BIPA) dengan efisiensi hosting tinggi. Namun, ukuran pasar (*addressable market*) lebih terbatas dibanding produk utilitas digital umum, serta mekanisme monetisasi lintas negara masih memerlukan integrasi pembayaran internasional sebelum dapat menghasilkan pendapatan nyata.

5. **DocuMind (Skor 3,15) — Prospek Produktivitas Jangka Panjang**
   DocuMind menyasar kebutuhan manajemen dokumen kerja yang luas dan relevan dengan tren AI. Meski demikian, dari kacamata bisnis jangka pendek, DocuMind belum memiliki struktur harga, skema monetisasi, maupun estimasi margin biaya API/cloud apabila fitur AI dijalankan pada skala pengguna yang besar.

---

## 6. Risiko Bisnis Utama & Strategi Mitigasi (Moviu)

| Risiko Bisnis | Dampak Potensial | Mitigasi Strategis |
| --- | --- | --- |
| **Perilaku Pembelian Sekali Pakai (*One-Time Need*)** | Pengguna ritel umumnya hanya membutuhkan migrasi data saat berganti HP, sehingga potensi *repeat order* B2C rendah. | Mengimbangi lini B2C dengan ekspansi **Paket Toko/Konter HP (Rp199.000/bulan)** yang memiliki kebutuhan transaksi harian secara berulang. |
| **Risiko Pembagian Kode Aktivasi Pro** | Kode lisensi statis berpotensi dibagikan ulang antar pengguna sehingga menekan konversi pembayaran. | Mengimplementasikan pencocokan hash SHA-256 dan kode aktivasi per *batch* penjualan melalui fitur pengiriman otomatis Lynk.id. |
| **Kompetisi dengan Solusi Bawaan Vendor** | Apple dan Google menyediakan fitur migrasi bawaan gratis untuk ekosistem masing-masing. | Memfokuskan *positioning* Moviu pada **kecepatan lintas merek tanpa cloud, fleksibilitas berkas (.vcf/.ics/foto), dan kepatuhan privasi UU PDP** untuk kebutuhan konter maupun pengguna non-teknis. |

---

## 7. Rekomendasi Prioritas Tindak Lanjut

1. **Optimalisasi Kanal B2C (Fase 1):** Memperkuat halaman *use-case* SEO dan skema referral `+2` kuota harian untuk menjaga efisiensi biaya akuisisi pelanggan (*CAC*).
2. **Validasi Kemitraan Konter HP / B2B (Fase 2):** Menawarkan uji coba Paket Toko kepada konter servis ponsel lokal untuk mengubah sifat pendapatan dari *one-time* menjadi *recurring revenue*.
3. **Penguatan Proteksi Lisensi (Fase 3):** Memigrasikan kode aktivasi *plaintext* ke sistem verifikasi yang lebih aman untuk melindungi potensi pendapatan seiring meningkatnya jumlah pengguna.
