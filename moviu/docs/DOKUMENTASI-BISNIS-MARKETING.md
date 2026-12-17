# Moviu: Dokumentasi Bisnis dan Marketing

Dokumen ini menyatukan catatan strategi produk, model harga, launch kit copywriting, dan daftar halaman SEO Moviu. Detail deploy, variabel environment, panel admin, dan webhook ada di [`PANDUAN-TEKNIS-DEPLOY.md`](PANDUAN-TEKNIS-DEPLOY.md). Ringkasan proyek ada di [`README.md`](../README.md).

## 1. Ringkasan produk

| Item | Isi |
| --- | --- |
| Nama | Moviu |
| Tagline | Ganti HP, data penting tetap ikut tanpa cloud berbayar |
| Kategori | Utilities, Productivity, Privacy Tools, File Transfer |
| Demo | https://moviu-app.vercel.app |
| Link referral | https://moviu-app.vercel.app?ref=share |
| Platform | Browser modern di Android dan iOS, dapat dipasang sebagai PWA |
| Status pembayaran | Pembayaran diproses melalui Lynk.id (QRIS, e-wallet, transfer bank) |

Moviu mengemas foto, video, kontak `.vcf`, kalender `.ics`, dan dokumen menjadi satu berkas ZIP langsung di browser. Isi berkas tidak dikirim ke server Moviu. Setiap paket berisi folder `Foto`, `Video`, `Kontak`, `Kalender`, `Dokumen`, berkas `PETUNJUK.txt`, dan `manifest.json`. Paket ZIP bisa dikirim lewat kabel, Quick Share, AirDrop, Wi-Fi Direct, atau flashdisk OTG.

## 2. Masalah dan posisi produk

| Masalah pengguna | Penanganan Moviu |
| --- | --- |
| Google Drive dan iCloud tidak saling terhubung saat ganti HP | Wizard menerima berkas ekspor dari sistem apa pun |
| Khawatir dokumen pribadi berada di server pihak ketiga | Pemrosesan 100 persen di browser, tanpa kredensial cloud |
| Format kontak dan kalender tidak kompatibel | Kontak `.vcf` dan kalender `.ics` masuk folder rapi siap impor |
| Langganan cloud terasa mahal untuk kebutuhan sekali pindah | Gratis Rp0, Pro Rp49.000 dibayar sekali |

Catatan ini sejalan dengan daftar masalah pada [`../../tugas 16 november`](../../tugas%2016%20november) dan [`../README.md`](../README.md), khususnya nomor 5, 6, 8, 18, 30, dan 35.

## 3. Model harga

| Paket | Harga | Isi |
| --- | --- | --- |
| Dasar, Gratis | Rp0 | 3 proses per hari, maksimal 10 berkas per proses, 25 MB per berkas, 100 MB total per proses, bagikan link sekali per hari untuk tambah 2 kuota |
| Lengkap, Pro | Rp49.000 dibayar sekali | Proses tanpa batas harian, kontak duplikat digabung otomatis, foto HEIC dari iPhone diubah ke JPG otomatis, simulasi banyak perangkat, aktif setelah pembayaran dikonfirmasi |
| Toko, Konter HP | Rp199.000 per bulan | Lisensi komersial untuk teknisi konter handphone |

Pesan penting untuk tim penjualan: pembayaran Paket Pro diproses melalui Lynk.id dan diaktifkan menggunakan kode aktivasi Pro di halaman aplikasi.

## 4. Alur produk

1. Pilih HP asal dan HP tujuan, Android atau iPhone.
2. Tambahkan foto, video, kontak `.vcf`, kalender `.ics`, dan dokumen dari perangkat sendiri.
3. Centang kategori yang ingin dibawa dan periksa ringkasan.
4. Biarkan Moviu mengemas berkas di browser tanpa unggahan isi berkas.
5. Unduh satu ZIP, lalu pindahkan ke HP baru dengan metode pilihan Anda.

Tombol `Gunakan Data Contoh` tersedia untuk mencoba pengemasan tanpa berkas ekspor. Mode simulasi Pro menampilkan alur beberapa merek HP dengan jeda koneksi di 60 persen dan pemulihan progres tanpa mengulang dari awal.

## 5. Copywriting siap pakai

Semua teks di bawah mengacu pada fitur yang benar-benar ada di `moviu/`.

### 5.1 Thread X / Twitter

```text
1/6
Ganti HP itu ribet bukan karena HP barunya, tapi karena foto, kontak, dan kalender tertinggal di ekosistem lama. Google Drive dan iCloud juga tidak saling terhubung.

Kami bikin Moviu. Berkas penting dikemas jadi satu ZIP rapi, langsung di browser. Tanpa unggah isi berkas ke server.

2/6
Alurnya 5 langkah:
- pilih HP asal dan HP tujuan, Android atau iPhone
- tambahkan foto, video, kontak .vcf, kalender .ics, dan dokumen
- centang kategori yang mau dibawa
- tunggu proses pengemasan di browser
- unduh satu paket ZIP

Berkas asli di HP lama tetap aman.

3/6
Yang bikin beda: pemrosesannya lokal.

Foto, kontak, dan dokumen dibaca di memori browser perangkat Anda. Moviu tidak punya server penyimpanan berkas, tidak minta password cloud, dan tidak mengunggah isi berkas saat checkout.

4/6
Isi paket ZIP-nya rapi:
- folder Foto, Video, Kontak, Kalender, Dokumen
- PETUNJUK.txt untuk langkah impor di HP baru
- manifest.json berisi daftar isi paket

Tinggal kirim ZIP lewat kabel, Quick Share, AirDrop, Wi-Fi Direct, atau flashdisk OTG.

5/6
Belum punya berkas ekspor? Ada tombol Gunakan Data Contoh untuk mencoba pengemasan ZIP dalam hitungan detik.

Ada juga mode simulasi Pro untuk melihat alur banyak merek HP, lengkap dengan jeda koneksi di 60 persen dan lanjut lagi tanpa mulai dari nol.

6/6
Gratis 3 proses per hari, maksimal 10 berkas per proses. Bagikan link sekali per hari untuk tambah 2 kuota.

Paket Pro Rp49.000 dibayar sekali: proses tanpa batas harian, kontak duplikat digabung otomatis, dan foto HEIC dari iPhone diubah ke JPG otomatis. Checkout saat ini masih Sandbox.

Coba: https://moviu-app.vercel.app?ref=share
```

Versi singkat satu tweet:

```text
Pindah data ganti HP tanpa upload ke cloud. Moviu mengemas foto, kontak .vcf, kalender .ics, dan dokumen jadi satu ZIP langsung di browser, lengkap dengan PETUNJUK.txt dan manifest.json. Gratis 3 proses per hari. Coba: https://moviu-app.vercel.app?ref=share
```

### 5.2 Pesan grup WhatsApp

Versi singkat:

```text
Halo semua, buat yang lagi ganti HP atau sering bantu pindah data, coba Moviu: https://moviu-app.vercel.app?ref=share

Foto, kontak, kalender, dan dokumen dikemas jadi satu ZIP langsung di browser, tanpa upload isi berkas ke server. Gratis 3 proses per hari. Kalau pakai link ini, saya dapat tambah 2 kuota gratis hari ini. Terima kasih ya.
```

Versi lebih lengkap:

```text
Teman-teman, mau share tools kecil yang kami buat: Moviu.

Link: https://moviu-app.vercel.app?ref=share

Fungsinya: menyiapkan paket pindah data saat ganti HP, misalnya Android ke iPhone atau iPhone ke Android. Pilih HP asal dan tujuan, tambahkan foto/video, kontak .vcf, kalender .ics, dan dokumen, lalu unduh satu ZIP yang sudah berisi folder rapi, PETUNJUK.txt, dan manifest.json.

Kenapa menarik:
- isi berkas diproses di browser, tidak diunggah ke server
- tidak perlu langganan cloud hanya untuk sekali pindah
- ada data contoh sekali klik kalau belum sempat ekspor berkas
- gratis 3 proses per hari, bagikan link ini sekali per hari dapat tambah 2 kuota
- Pro Rp49.000 dibayar sekali untuk proses tanpa batas harian dan konversi HEIC ke JPG, checkout masih mode Sandbox

Kalau Anda membantu teman atau keluarga ganti HP, silakan coba dan kasih masukan. Makasih!
```

### 5.3 Skrip TikTok atau Reels 30 detik

```text
[0 sampai 3 detik]
Tampilan: HP lama di kiri, HP baru di kanan, tanda tanya di tengah.
Teks di layar: Ganti HP, data tertinggal?
Narasi: Ganti HP itu seru, sampai foto dan kontaknya ketinggalan.

[3 sampai 8 detik]
Tampilan: layar wizard Moviu, pilihan HP asal dan tujuan.
Teks di layar: Pilih HP asal dan tujuan
Narasi: Buka Moviu, pilih HP lama dan HP baru. Android ke iPhone boleh, iPhone ke Android juga.

[8 sampai 14 detik]
Tampilan: kursor memilih berkas .vcf, .ics, foto, dan dokumen.
Teks di layar: Foto + kontak + kalender + dokumen
Narasi: Tambahkan foto, kontak .vcf, kalender .ics, dan dokumen. Semuanya dipilih dari perangkat sendiri.

[14 sampai 19 detik]
Tampilan: animasi folder masuk ke ZIP, lalu tulisan LOCAL-FIRST.
Teks di layar: Diproses di browser, bukan server
Narasi: Moviu mengemasnya jadi satu ZIP di browser. Isi berkas tidak diunggah ke server.

[19 sampai 24 detik]
Tampilan: ZIP selesai, PETUNJUK.txt dan manifest.json ikut terlihat.
Teks di layar: 1 ZIP + PETUNJUK.txt
Narasi: Dalam ZIP ada folder rapi, PETUNJUK.txt, dan manifest.json. Tinggal kirim lewat kabel, AirDrop, atau Quick Share.

[24 sampai 30 detik]
Tampilan: tombol Coba Gratis Dulu dan teks 3 proses per hari.
Teks di layar: Gratis 3 proses per hari, moviu-app.vercel.app
Narasi: Coba gratis 3 proses sehari. Linknya di bio. Moviu, ganti HP, data tetap ikut.
```

Tips produksi: rekam layar aplikasi yang asli agar tidak perlu aset tambahan. Tampilkan proses unduh ZIP supaya penonton melihat hasil nyata, bukan mockup.

### 5.4 Deskripsi submisi direktori produk

```text
Nama produk: Moviu
Tagline: Ganti HP, data penting tetap ikut tanpa cloud berbayar.
Kategori: Utilities, Productivity, Privacy Tools, File Transfer
URL: https://moviu-app.vercel.app

Deskripsi singkat:
Moviu adalah aplikasi web local-first untuk menyiapkan paket pindah data saat ganti HP lintas sistem, termasuk Android ke iPhone dan iPhone ke Android. Pengguna memilih foto, video, kontak .vcf, kalender .ics, dan dokumen. Moviu menyusunnya menjadi satu berkas ZIP berisi folder terstruktur, PETUNJUK.txt, dan manifest.json. Seluruh isi berkas diproses di memori browser pengguna dan tidak diunggah ke server Moviu.

Deskripsi panjang:
Berganti HP sering membuat kontak, foto, kalender, dan dokumen tertinggal karena Google Drive dan iCloud tidak saling terhubung. Moviu menyederhanakan proses ini lewat wizard 5 langkah: pilih perangkat asal dan tujuan, tambahkan berkas dari perangkat, tinjau ringkasan, pilih kategori, lalu unduh paket ZIP.

Aplikasi ini menyediakan tombol Gunakan Data Contoh untuk mencoba pengemasan ZIP tanpa berkas sendiri, serta mode simulasi Pro untuk melihat alur beberapa merek HP dengan simulasi koneksi terputus di 60 persen dan pemulihan progres tanpa mengulang dari awal. Moviu dapat dipasang sebagai PWA dari layar utama HP dan alur pengemasan tetap bisa berjalan offline setelah halaman dimuat.

Fitur utama:
- pengemasan ZIP lokal di browser dengan folder Foto, Video, Kontak, Kalender, dan Dokumen
- PETUNJUK.txt dan manifest.json di dalam setiap paket
- pilihan perangkat Samsung, Xiaomi, OPPO/vivo, Google Pixel, dan iPhone
- mode berkas sendiri dengan drag and drop, data contoh sekali klik, dan simulasi demo Pro
- tanpa unggahan isi berkas ke server dan tanpa kredensial cloud
- kuota gratis 3 proses per hari, bagikan link sekali per hari untuk tambah 2 kuota
- Pro Rp49.000 dibayar sekali untuk proses tanpa batas harian, penggabungan kontak duplikat, dan konversi HEIC ke JPG
- lisensi Toko atau Konter HP Rp199.000 per bulan
- pendekatan local-first yang selaras dengan UU Pelindungan Data Pribadi No. 27/2022

Platform: browser Chrome, Safari, Edge, Firefox, Android, iOS, PWA
Model harga: Freemium. Dasar Rp0, Pro Rp49.000 sekali bayar, Toko Rp199.000 per bulan.
Status pembayaran: checkout berjalan dalam mode Sandbox untuk simulasi transaksi.

Tautan tambahan:
- https://moviu-app.vercel.app/pindah-data-android-ke-iphone
- https://moviu-app.vercel.app/pindah-data-iphone-ke-android
- https://moviu-app.vercel.app/pindah-kontak-vcf
- https://moviu-app.vercel.app/pindah-data-konter-hp
- https://moviu-app.vercel.app/pindah-data-tanpa-upload
```

## 6. Halaman SEO pendukung

| Halaman | Target long-tail |
| --- | --- |
| `pindah-data-android-ke-iphone.html` | cara pindah data Android ke iPhone tanpa iCloud berbayar |
| `pindah-data-iphone-ke-android.html` | cara pindah data iPhone ke Android tanpa Mac |
| `pindah-kontak-vcf.html` | cara pindah kontak .vcf antar HP |
| `pindah-data-konter-hp.html` | solusi jasa pindah data konter HP |
| `pindah-data-tanpa-upload.html` | pindah data HP tanpa upload ke cloud |

Setiap halaman memuat meta tags, canonical, Open Graph, Twitter Card, FAQ Schema JSON-LD, tautan internal ke halaman terkait, serta tombol CTA ke aplikasi dan checkout. Halaman `legal.html`, `syarat-ketentuan.html`, dan seluruh halaman use-case SEO tetap dipertahankan sebagai bagian dari situs publik.

## 7. Checklist sebelum menyebar

- [ ] Pastikan tautan demo dan tautan referral dapat dibuka.
- [ ] Pastikan status Sandbox masih dicantumkan pada materi komersial.
- [ ] Pastikan klaim fitur sesuai dengan antarmuka aplikasi terbaru.
- [ ] Pastikan tidak ada tautan ke dokumen markdown internal di materi publik.
