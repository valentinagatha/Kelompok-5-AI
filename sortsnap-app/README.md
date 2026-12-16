# SortSnap — Laporan Proyek & Dokumentasi Aplikasi

🔗 **Live Demo:** [https://sortsnap-web.vercel.app](https://sortsnap-web.vercel.app)  
> Penyortir foto dan dokumen lokal berbasis browser. **100% client-side, tanpa backend, tanpa upload file ke server.**

---

## 1. Ringkasan Proyek

**SortSnap** adalah aplikasi web utilitas yang dirancang untuk membantu pengguna merapikan ratusan foto, tangkapan layar, dan dokumen yang menumpuk di perangkat lokal secara otomatis dalam hitungan detik.

Aplikasi ini menyelesaikan masalah umum galeri/folder komputer yang berantakan dengan mengelompokkan file ke dalam **4 kategori otomatis**:
* **`Dokumen_&_Struk`** — dokumen kertas, struk belanja, nota transfer, dan kartu identitas.
* **`Screenshot`** — tangkapan layar dari perangkat seluler maupun desktop.
* **`Foto_Kamera`** — foto yang diambil langsung dari kamera (memiliki metadata EXIF).
* **`Lainnya`** — gambar yang tidak memenuhi kriteria ketiga kategori di atas.

Seluruh proses analisis dan pengelompokan berjalan **100% di memori browser pengguna (*client-side*)**, sehingga privasi data pribadi tetap aman dan tidak pernah diunggah ke server mana pun.

---

## 2. Arsitektur & Teknologi yang Digunakan

SortSnap dibangun sebagai **static web app murni** tanpa backend maupun database eksternal, dengan memanfaatkan pustaka (library) berbasis JavaScript yang dimuat melalui CDN:

* **Frontend & UI:** HTML5, CSS3 (`app.css`), dan **Tailwind CSS** (desain responsif, modern, dan ringan).
* **Ekstraksi Metadata:** **`exifr`** untuk membaca metadata EXIF kamera dan data GPS langsung di browser.
* **Optical Character Recognition (OCR):** **`Tesseract.js`** untuk mendeteksi teks di dalam gambar (seperti kata kunci pada struk/dokumen).
* **Pengemasan File:** **`JSZip`** untuk mengemas ulang seluruh file yang sudah dikelompokkan menjadi satu file `.zip` rapi dengan struktur folder otomatis.
* **Hosting & Deployment:** **Vercel** (terhubung ke repositori GitHub).

---

## 3. Fitur Utama

* **Import Fleksibel:** Mendukung pemilihan banyak file sekaligus, import satu folder penuh, serta fitur *drag & drop*.
* **Klasifikasi Otomatis Multi-Parameter:**
  * Pola nama file (misal: `Screenshot`, `IMG_E`, dan sejenisnya).
  * Metadata EXIF kamera & GPS.
  * Rasio aspek gambar.
  * Pembacaan teks (OCR) dengan Tesseract.js.
* **Tab Filter & Statistik:** Menampilkan ringkasan jumlah file dan memudahkan peninjauan per kategori.
* **Koreksi Manual:** Pengguna dapat memindahkan kategori file secara manual langsung dari thumbnail maupun modal preview.
* **Ekspor ZIP Instan:** Mengunduh seluruh hasil penyortiran dalam satu arsip `.zip` siap pakai.

---

## 4. Model Bisnis, Payment Gateway & Mekanisme Aktivasi

SortSnap menerapkan model **Freemium** tanpa mengharuskan pengguna membuat akun atau login (*no-login flow*).

### Perbandingan Paket
| Fitur | Gratis (Free) | Pro (Lifetime) |
| :--- | :--- | :--- |
| **Harga** | Rp 0 | **Rp 29.000** (sekali bayar seumur hidup) |
| **Batas File per Sesi** | Maksimal 25 file | **Unlimited** (tidak dibatasi) |
| **Akses Fitur** | Klasifikasi otomatis & ekspor ZIP | Seluruh fitur Free + *Custom Rules* |
| **Pemrosesan Data** | 100% lokal di browser | 100% lokal di browser |

### Alur Pembayaran (Payment Gateway) & Lisensi
Karena SortSnap tidak menggunakan backend server sendiri, integrasi pembayaran dan distribusi produk digital dilakukan melalui **Lynk.id**:

1. **Checkout Pembayaran:** Pengguna menekan tombol **Upgrade ke Pro (Rp 29.000)** pada web SortSnap, yang mengarahkan ke halaman checkout **Lynk.id**.
2. **Pemrosesan Transaksi:** Lynk.id menangani metode pembayaran lokal (QRIS, e-wallet, virtual account/transfer bank) dan mengirimkan konfirmasi pembayaran secara otomatis. Dana hasil penjualan masuk ke saldo akun Lynk.id penjual sebelum dicairkan (*withdraw*) ke rekening bank.
3. **Distribusi *License Key*:** Setelah pembayaran berhasil, pembeli menerima **Kode Lisensi (*License Key*)** melalui halaman *Thank You* / email dari Lynk.id.
4. **Aktivasi di Browser:** Pembeli memasukkan *License Key* tersebut ke modal aktivasi di web SortSnap. Validasi dilakukan secara lokal oleh skrip JavaScript (`js/config.js` & `js/license.js`), lalu status **Pro** disimpan di **`localStorage`** browser pengguna sehingga fitur premium tetap aktif di perangkat tersebut.

---

## 5. Keamanan & Catatan Privasi

* Seluruh file diproses di memori browser lokal pengguna dan **tidak pernah dikirim ke server/CDN**.
* Pustaka eksternal (Tailwind, `exifr`, `Tesseract.js`, `JSZip`) hanya diunduh sebagai kode program untuk dijalankan di sisi klien.
* Aplikasi tidak menggunakan *tracking*, *analytics* invasif, maupun penyimpanan cloud untuk file pribadi.
* Data sementara di galeri aplikasi akan terhapus otomatis ketika tab atau browser ditutup.

---

## 6. Keterbatasan Teknis

* Proses **OCR** membutuhkan waktu lebih lama saat memproses puluhan hingga ratusan gambar secara bersamaan.
* Format gambar **HEIC** mungkin tidak dapat di-preview langsung pada sebagian browser desktop yang belum mendukungnya.
* Untuk menjaga performa browser tetap responsif, disarankan memproses maksimal sekitar **~500 file** per sesi.

---

## 7. Panduan Menjalankan Secara Lokal

1. Masuk ke folder proyek:
   ```bash
   cd sortsnap-app
