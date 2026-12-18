# Kelompok 5 AI

Koleksi proyek prototipe dan solusi inovasi digital berbasis AI serta web oleh **Kelompok 5 AI**. Repositori ini berfokus pada penyelesaian permasalahan pengelolaan data, privasi digital, ketergantungan cloud, dan produktivitas pengguna lintas perangkat.

---

## Daftar Proyek Web Aktif

| Proyek | Deskripsi | Status & Tautan |
| --- | --- | --- |
| **[Moviu](moviu/)** | Layanan *local-first* untuk memindahkan data (foto, kontak `.vcf`, kalender `.ics`, dokumen) saat ganti HP lintas merek dan sistem operasi (Android ↔ iPhone) tanpa cloud. 100% privat di peramban. | Live di Vercel — *Winning Product* ([Lihat Seleksi](winning-product-selection/)) |
| **[SortSnap](sortsnap-app/)** | Aplikasi web penyortir dan pengelompok foto pintar secara otomatis langsung di sisi klien. | Live di Vercel |
| **[DedupeGuard](dedupeguard/)** | Aplikasi web untuk mendeteksi file duplikat secara otomatis menggunakan algoritma SHA-256, menghitung potensi ruang penyimpanan yang dapat dihemat, dan menyimpan riwayat pemindaian secara lokal. | Repositori terpisah ([GitHub](https://github.com/lusiaauliad/dedupeguard)) |
| **[NusantaraBIPA](nusantara-bipa/)** | Aplikasi web pembelajaran Bahasa Indonesia bagi Penutur Asing (BIPA) berbasis browser dengan dukungan Web Speech API dan tampilan responsif. | Live di GitHub Pages |
| **[DocuMind](documind/)** | *AI-Powered Cloud File Organizer* untuk membantu pengguna mengelola, mengelompokkan, dan menemukan dokumen melalui pencarian serta kategorisasi otomatis. | Live di Vercel (MVP) |
| **[Digital Survival Kit](digital-survival-kit/)** | Situs bisnis edukasi digital: guidebook PDF 7 modul untuk mahasiswa menghadapi era AI (adaptasi software, belajar, integritas riset, keamanan data, energi, literasi pasar, kontinuitas cloud) + 8 alat kerja dan simulasi checkout. | Live di GitHub Pages ([Buka Situs](https://valentinagatha.github.io/Kelompok-5-AI/digital-survival-kit/)) |

---

## Masalah yang Ditemukan

### A. Aksesibilitas, Sinkronisasi & Kompatibilitas Perangkat
1. Memerlukan internet yang stabil untuk bisa mengakses data-data di cloud sehingga tidak *accessible* kapan saja dan di mana saja.
2. Sering kali lupa mematikan setting sinkronisasi cloud ketika ingin menghapus data dari satu perangkat sehingga data di cloud ikut terhapus.
3. Format file yang di-upload di satu perangkat tidak mendukung di perangkat lain.
4. Bingung bagaimana cara transfer data-data di cloud ketika beli HP dengan merek yang berbeda.
5. Proses upload file berukuran besar membutuhkan waktu lama sehingga menghambat pekerjaan.
6. Kesulitan memindahkan banyak file dari satu layanan cloud ke layanan cloud lainnya.
7. Kesulitan membuka file ketika layanan cloud sedang mengalami gangguan atau tidak bisa digunakan sementara waktu.
8. Perubahan dokumen yang dilakukan di satu perangkat terkadang tidak langsung muncul di perangkat lainnya.

### B. Duplikasi, Penyimpanan & Pengorganisasian File
9. Sering kali mengunggah file yang sama berkali-kali sehingga *cloud storage* penuh.
10. *Auto backup* membuat berbagai jenis foto tercampur (misal: foto pemandangan dengan foto berkas formal) sehingga tidak langsung tersaring.
11. Penyimpanan perangkat masih penuh padahal sudah mengaktifkan cloud.
12. Bingung cara membedakan berbagai macam cloud (Google Drive, Google Photos, dan lain-lain).
13. Sering kesulitan menemukan file tertentu karena terlalu banyak dokumen yang tersimpan tanpa pengelompokan yang jelas.
14. File yang sudah dihapus masih bisa ditemukan di folder sampah sehingga bingung apakah data tersebut benar-benar sudah terhapus.
15. Tidak mengetahui file mana yang paling banyak menggunakan kapasitas penyimpanan cloud.
16. Kesulitan memisahkan dokumen pribadi dan dokumen pekerjaan ketika keduanya disimpan dalam satu akun cloud.
17. Membutuhkan waktu lama untuk memulihkan data ketika file penting tidak sengaja terhapus.
18. Kesulitan mengelola banyak akun cloud karena setiap layanan memiliki pengaturan yang berbeda.
19. Tidak mengetahui apakah file penting yang disimpan di cloud sudah memiliki salinan cadangan.

### C. Keamanan Data, Privasi & Kontrol Akses
20. *Sharing* cloud membuat file-file kita masuk ke perangkat orang lain.
21. Terkadang tidak mengetahui bahwa file yang dibagikan kepada orang lain masih bisa diakses meskipun sudah tidak diperlukan.
22. Kesulitan mengakses akun cloud ketika lupa kata sandi atau kehilangan akses ke nomor telepon untuk verifikasi.
23. Sering salah memberikan izin akses sehingga orang lain bisa mengedit file yang seharusnya hanya boleh dilihat.
24. Kesulitan mengetahui siapa yang terakhir mengubah dokumen ketika file digunakan bersama oleh beberapa orang.
25. Merasa khawatir menyimpan dokumen penting di cloud karena tidak mengetahui bagaimana keamanan data tersebut.
26. Sering lupa mengubah izin akses dokumen ketika sudah tidak bekerja sama dengan orang yang sebelumnya diberikan akses.
27. Sering kesulitan membuka tautan file yang dibagikan orang lain karena harus menggunakan akun tertentu.
28. Kesulitan mengatur masa berlaku akses file yang dibagikan sehingga dokumen masih bisa dibuka dalam waktu yang tidak diinginkan.
29. Banyak karyawan yang menyimpan data perusahaan/pekerjaan di cloud pribadinya (ada potensi data tersebar), dan tim IT tidak mengetahui.
30. Pada bisnis kecil, akun utama cloud biasanya hanya dipegang satu orang sehingga perusahaan punya ketergantungan ke orang tersebut.
31. Kebocoran kode PHP memicu peringatan global dan membuat pemerintah serta perusahaan besar menonaktifkan sejumlah situs web.
32. Keamanan data dan hak kekayaan intelektual di cloud.
33. Kerentanan keamanan pada sistem cloud akibat kebocoran kode.

### D. Biaya, Ketergantungan Vendor & Infrastruktur Cloud
34. Sering kali lupa mematikan fitur langganan ketika sudah tidak membutuhkan *storage* cloud lagi.
35. Biaya penggunaan *cloud storage* semakin mahal ketika membutuhkan kapasitas penyimpanan yang lebih besar.
36. Banyak website punya ketergantungan ke penyedia seperti AWS, jadi ketika penyedia *down*/bermasalah, semua ikut terdampak.
37. Banyak *resource* yang tidak dipakai (awalnya untuk *testing*) lupa dimatikan sehingga tetap memakan biaya setiap bulan.
38. Penyedia untuk server, penyimpanan, basis data, dan lain-lain kebanyakan berasal dari AS dan memakai dolar sehingga kurang cocok untuk UMKM jika ingin digunakan.
39. Penyedia sering menjanjikan *uptime* 99%, tetapi kenyataannya sistem masih bisa *down* sekitar 8,7 jam per tahun, dan ketika melanggar kompensasinya hanya sekadar kredit.
40. Ketergantungan terhadap layanan cloud berbayar.
41. Pusat data AI mengonsumsi listrik dalam jumlah besar sehingga meningkatkan kebutuhan energi dan biaya operasional.
42. Gangguan Google Cloud menyebabkan puluhan situs web dan aplikasi mengalami masalah layanan.
43. Konsumsi energi *cloud computing* yang semakin tinggi.
44. Ketidakstabilan investasi dan biaya layanan cloud.
45. Gangguan layanan cloud yang berdampak pada berbagai platform.

### E. Dinamika Industri & Dampak AI
46. Risiko penggunaan AI dalam cloud untuk kegiatan pendidikan.
47. Seorang insinyur menggunakan Claude untuk membuat versi gratis Photoshop, Word, Figma, dan AutoCAD dalam dua minggu, tetapi Adobe berpotensi memperoleh keuntungan dari perkembangan AI.
48. Remaja Kanada yang rutin menggunakan AI untuk tugas sekolah tertinggal dua tahun dibandingkan yang tidak menggunakannya, sementara penelitian lain menunjukkan AI dapat meningkatkan pembelajaran hingga dua kali lipat.
49. OpenAI mengklaim berhasil menyelesaikan masalah matematika Navier-Stokes senilai satu juta dolar, tetapi muncul tuduhan bahwa penelitian tersebut menyalin karya pihak lain.
50. Saham teknologi dan obligasi AI mengalami penurunan tajam yang memicu kekhawatiran terhadap investasi AI.
