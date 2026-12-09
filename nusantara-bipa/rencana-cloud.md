# NusantaraBIPA — Rencana Layanan Cloud

Dokumen kerja untuk platform BIPA (Bahasa Indonesia bagi Penutur Asing): arsitektur, komponen cloud, biaya per fase, dan ekonomi unit paket USD 5.

Kurs acuan: **1 USD = Rp18.385** (9 Des 2026). Semua harga provider adalah harga publik yang berlaku saat dokumen ini disusun — verifikasi ulang sebelum beli.

---

## 1. Keputusan inti

| Keputusan | Pilihan | Alasan |
|---|---|---|
| Bentuk aplikasi | Web statis (Next.js `output: export`) + API serverless | 50.000 pengunjung/bulan tidak butuh server yang menyala 24 jam |
| Database & auth | Supabase (Postgres, ap-southeast-1) | Auth + RLS + storage dalam satu paket, region dekat Jakarta |
| Video/audio tutor | LiveKit Cloud | WebRTC terkelola; self-host butuh TURN + ops yang tidak sepadan di fase awal |
| Aset audio | Cloudflare R2 | Egress gratis — biaya terbesar CDN audio jadi nol |
| Pembayaran | Stripe (global, Adaptive Pricing) + Midtrans/Xendit (Indonesia) | Mata uang lokal 150+ negara; QRIS/e-wallet untuk pasar domestik |
| Email transaksional | Resend | 3.000 email/bulan gratis, cukup untuk verifikasi + reset |
| Observability | Sentry + UptimeRobot | Free tier memadai sampai ratusan pengguna aktif |

---

## 2. Arsitektur

```
                    ┌──────────────────────────────┐
   Browser ────────▶│ Cloudflare (DNS + CDN + WAF) │
                    └───────────┬──────────────────┘
                                │
                 ┌──────────────┴───────────────┐
                 ▼                              ▼
        ┌─────────────────┐            ┌─────────────────┐
        │ Pages: HTML/JS  │            │ R2: audio, PDF  │
        │ (statis, edge)  │            │ (egress gratis) │
        └────────┬────────┘            └─────────────────┘
                 │ fetch /api
                 ▼
        ┌─────────────────────────────────────────┐
        │ Functions (serverless, sin-1)           │
        │  /api/progress  /api/checkout           │
        │  /api/livekit-token  /api/webhook       │
        └───────┬───────────────┬─────────────────┘
                ▼               ▼
     ┌──────────────────┐  ┌──────────────────┐
     │ Supabase         │  │ LiveKit Cloud    │
     │ Postgres + Auth  │  │ room WebRTC      │
     │ + RLS + storage  │  │ (audio 1:1)      │
     └──────────────────┘  └──────────────────┘
                ▲
                │ webhook langganan
     ┌──────────┴───────────┐
     │ Stripe / Midtrans    │
     └──────────────────────┘
```

Kunci: **tidak ada sesi video yang melewati server sendiri.** Browser terhubung langsung ke LiveKit; server hanya menerbitkan token akses berumur pendek setelah cek langganan.

### Skema data minimum

```sql
profiles(id uuid pk, email, country, currency, tier, tutor_credits int, created_at)
attempts(id, user_id, section, level, item_id, correct bool, created_at)
scores(user_id, estimate int, updated_at)          -- 251..800
subscriptions(user_id, provider, status, period_end, price_usd)
sessions(id, user_id, tutor_id, starts_at, minutes, room_sid, status)
tutors(id, name, city, rate_idr, verified bool)
```

RLS: `attempts` dan `scores` hanya bisa dibaca pemiliknya; `subscriptions` ditulis **hanya** oleh webhook (service role), tidak pernah dari klien.

---

## 3. Biaya per fase

Asumsi: audio pelajaran disimpan sebagai file (bukan TTS saat runtime); sesi tutor 1:1 30 menit = **60 participant-minute** (2 peserta × 30 menit); audio 32 kbps ≈ 0,24 MB per menit per arah.

### Fase 0 — pilot (≤50 pengguna, ≤5 sesi bersamaan)

| Komponen | Paket | USD/bln | Rp/bln |
|---|---|---|---|
| Cloudflare Pages | Free | 0 | 0 |
| Supabase | Free | 0 | 0 |
| R2 (≤10 GB) | Free | 0 | 0 |
| LiveKit | Build | 0 | 0 |
| Resend / Sentry / UptimeRobot | Free | 0 | 0 |
| Domain .com | ~$12/tahun | 1 | 18.385 |
| **Total** | | **≈1** | **≈18.000** |

Catatan: Supabase Free **tanpa backup harian** dan bisa di-pause saat idle. Jangan dipakai setelah ada pembayaran nyata.

### Fase 1 — 1.000 pengguna, 50.000 pengunjung/bln, ≤100 Pro

| Komponen | Paket | USD/bln | Rp/bln |
|---|---|---|---|
| Supabase | Pro | 25 | 459.625 |
| LiveKit | Ship (5.000 participant-min, 20 concurrent) | 50 | 919.250 |
| R2 | ~1 GB aset, egress 0 | 0,02 | 368 |
| Resend | Free (3.000 email) | 0 | 0 |
| Cloudflare Pages | Free | 0 | 0 |
| Domain + monitoring | — | 1 | 18.385 |
| **Total** | | **≈76** | **≈1.397.000** |

Sesi di luar kuota: 100 Pro × 1 sesi × 60 participant-min = 6.000 → 1.000 menit lebih = **$10**. Total realistis **≈$86 ≈ Rp1,58 juta/bln**.

### Fase 2 — 5.000 pengguna, 250.000 pengunjung/bln, 500 Pro

| Komponen | Paket | USD/bln | Rp/bln |
|---|---|---|---|
| Supabase | Pro + compute tambahan | 35 | 643.475 |
| LiveKit | Ship + 25.000 menit lebih (@$0,01) | ~301 | ~5.533.000 |
| R2 | ~5 GB, egress 0 | 0,08 | 1.470 |
| Resend | 50.000 email | 20 | 367.700 |
| Sentry | Team | 26 | 478.010 |
| **Total** | | **≈382** | **≈7.023.000** |

### Cek terhadap anggaran

- **Rp1,5 juta** cukup untuk Fase 0 dan Fase 1 (100 Pro). Tidak cukup untuk Fase 2.
- **Rp10 juta** belum tersentuh sampai sekitar **600–700 Pro** — dan pada titik itu pendapatan langganan (500 × $5 = Rp46 juta) sudah jauh melampaui biaya cloud.
- Biaya cloud **bukan** pengeluaran terbesar. Honor tutor manusia yang menggerus margin (lihat §4).

---

## 4. Ekonomi unit paket USD 5

Pendapatan per Pro: **$5 ≈ Rp91.925/bulan**.

| Pos | USD | Rp |
|---|---|---|
| Pendapatan | 5,00 | 91.925 |
| Biaya payment gateway (Stripe 2,9% + $0,30) | 0,45 | 8.273 |
| LiveKit 60 participant-min (di luar allowance) | 0,50 | 9.193 |
| Tutor 1×30 menit @ Rp70.000 | 3,81 | 70.000 |
| DB/storage/email (marginal) | 0,05 | 919 |
| **Margin kotor** | **0,19** | **3.540 (≈4%)** |

4% tidak layak: satu refund, satu sesi no-show, atau kurs melemah 5% langsung membuatnya negatif. Tiga jalan keluar, pilih satu:

1. **Kelas grup** (1 tutor : 6–8 murid, 60 menit). Biaya per murid Rp9–12 ribu → margin ~65–70%. Paket $5 menjanjikan "kelas grup mingguan + 1 sesi 1:1 20 menit percobaan".
2. **Kuota lebih pendek + kredit.** Pro = 1×20 menit (Rp47.000). Margin ~33%. Sesi tambahan dijual $8/30 menit (margin ~45%).
3. **Naikkan harga.** Pro $5 tetap untuk konten; 1:1 masuk paket **Pro+ $19/bulan** (4 sesi). Margin tipis kalau tutor Rp70k, jadi harus tutor Rp50k atau sesi 20 menit.

Yang **tidak** disarankan: menjanjikan 2×30 menit 1:1 tanpa batas di paket $5 — COGS-nya $7,6, sudah melebihi harga jual sebelum biaya payment gateway.

Catatan pasokan: 500 Pro × 30 menit = 250 jam/bulan ≈ 1,5 tutor penuh waktu (160 jam). Pada 2.000 Pro, butuh ±6 tutor — rekrutmen jadi risiko operasional, bukan risiko teknis.

---

## 5. Kapasitas dan performa

- **50.000 pengunjung/bulan** ≈ 1.700/hari, puncak ±150 concurrent — halaman statis dari edge, tidak menyentuh compute. Supabase Free pun sanggup; batas praktisnya backup, bukan trafik.
- **Kuis** menulis 1 baris per jawaban (`attempts`), bukan menimpa satu dokumen. 1.000 pengguna × 50 jawaban/bulan = 50.000 baris/bulan, ~2 MB — Postgres menangani jutaan baris tanpa indeks khusus.
- **Skor** dihitung di server dari `attempts` (fungsi SQL), bukan disimpan sebagai angka yang bisa dimanipulasi klien.
- **LiveKit** Ship: 20 koneksi bersamaan = 10 sesi 1:1 serentak. Untuk 100 Pro dengan jadwal tersebar, cukup; naik ke Scale ($500) hanya kalau perlu >300 sesi serentak.
- **Audio** tidak di-stream ulang per pengguna dari origin: file di R2 di belakang cache Cloudflare, egress R2 nol.

---

## 6. Keamanan & kepatuhan

- **Token LiveKit** diterbitkan server, umur ≤10 menit, `room` diikat ke `session_id` — klien tidak bisa masuk room lain.
- **Webhook pembayaran** diverifikasi signature; status langganan hanya berubah dari webhook, bukan dari klien.
- **RLS aktif di semua tabel**; service role key hanya ada di environment function, tidak pernah di bundle frontend.
- **UU PDP**: data pribadi di region Singapura, kebijakan privasi + dasar pemrosesan, tombol hapus akun yang benar-benar menghapus (bukan soft delete), retensi rekaman sesi maksimal 30 hari dan hanya dengan persetujuan.
- **Rekaman sesi tutor**: default mati. Kalau dinyalakan untuk kualitas, butuh consent eksplisit dua pihak.
- **Konten anak**: kalau menyasar pelajar di bawah 18, perlu alur persetujuan orang tua — belum dirancang.

---

## 7. Roadmap 6 minggu

| Minggu | Keluaran |
|---|---|
| 1 | Repo + CI, desain sistem warna/tipografi, halaman ini di-deploy ke Pages |
| 2 | Supabase: skema, RLS, auth email + Google; migrasi soal ke DB |
| 3 | API progres & skor; kuis menulis tersimpan; dashboard progres nyata |
| 4 | Stripe Checkout + webhook; Midtrans untuk IDR; halaman tagihan |
| 5 | LiveKit: token, room 1:1, kuota kredit, jadwal tutor |
| 6 | Observability, status page, uji beban 150 concurrent, soft launch |

Yang bisa ditunda: aplikasi mobile (PWA cukup), forum komunitas, sertifikasi UKBI kerja sama resmi, AI tutor suara.

---

## 8. Yang perlu kamu putuskan

1. **Kuota 1:1 di paket $5** — grup, 20 menit, atau add-on? (mengubah margin dari 4% jadi 33–70%)
2. **Harga tutor** — Rp70.000/30 menit adalah asumsi; kalau pakai conversation partner non-sertifikat (Rp40–50 ribu) angkanya berubah.
3. **Target pasar utama** — ekspatriat di Jakarta (harga lokal, butuh Midtrans) atau pembelajar global (Stripe, PPP)? Ini menentukan urutan integrasi pembayaran.
4. **Sertifikat** — platform ini tidak menerbitkan sertifikat UKBI resmi; perlu keputusan apakah menjual "simulasi + sertifikat capaian" atau menjalin kerja sama dengan lembaga resmi.

---

### Rujukan harga

- LiveKit: Build $0 (5 concurrent, 1.000 agent-min) · Ship $50 (20 concurrent, 5.000 min lalu $0,01/min) · Scale $500
- Supabase: Free · Pro $25 (backup harian, tanpa pause) · compute tambahan dari $10
- Cloudflare R2: 10 GB gratis, $0,015/GB-bulan, egress $0
- Stripe: 2,9% + $0,30 (kartu domestik AS); kartu internasional lebih tinggi
- Midtrans: kartu 2,9% + Rp2.000; QRIS 0,7%
