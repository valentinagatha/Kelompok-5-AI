# NusantaraBIPA — platform belajar bahasa Indonesia untuk penutur asing

Landing page + modul latihan interaktif berbasis kurikulum UKBI (5 seksi, 7 predikat resmi), dengan paket freemium dan billing multi-mata uang.

**Live:** https://shalinakhr.github.io/nusantara-bipa/ — buka di HP atau laptop, tanpa install dan tanpa backend.

## Isi folder

| File | Keterangan |
|---|---|
| `index.html` | Seluruh situs dalam satu file (HTML + CSS + JS, tanpa build step) |
| `rencana-cloud.md` | Arsitektur cloud, biaya per fase dalam rupiah, ekonomi unit paket USD 5 |
| `preview-desktop.png` | Tangkapan layar tampilan desktop |

## Yang berjalan di halaman ini

- **5 seksi UKBI**: Mendengarkan (audio dialog bahasa Indonesia + kuis), Merespons Kaidah (EYD V), Membaca (teks + kamus kosakata), Menulis (evaluator kaidah & kesantunan), Berbicara (kartu pelafalan + ruang tutor).
- **7 predikat resmi** 251–800 dengan deskripsi kemahiran, skor bergerak tiap jawaban benar, dan simulator skor.
- **Freemium**: jenjang Dasar gratis; jenjang Madya/Unggul dan sesi tutor 1-on-1 terkunci sampai langganan.
- **12 mata uang** (USD, EUR, GBP, JPY, KRW, AUD, SGD, IDR, INR, MYR, PHP, THB) + siklus bulanan/tahunan.
- Audio memakai Web Speech API `id-ID` bawaan peramban, jadi tidak ada file suara yang perlu diunduh.

## Menjalankan lokal

```bash
cd nusantara-bipa
python3 -m http.server 8000
# buka http://localhost:8000
```

Membuka `index.html` langsung lewat double-click juga bisa.

## Batasan yang perlu diketahui

- Langganan dan pembayaran masih **simulasi** di sisi klien; belum terhubung Stripe/Midtrans.
- Progres belajar disimpan di `localStorage`, belum ada akun pengguna.
- Situs ini **tidak** menerbitkan sertifikat UKBI resmi; skor yang ditampilkan adalah estimasi latihan.

Rencana produksi (Supabase, LiveKit, R2, Stripe) beserta angka biayanya ada di [`rencana-cloud.md`](rencana-cloud.md).

## Deploy

Situs statis murni, bisa ditaruh di mana saja:

- **GitHub Pages**: Settings → Pages → Source: `main` / `/` → `https://<user>.github.io/nusantara-bipa/`
- **Cloudflare Pages / Netlify / Vercel**: upload folder ini, tanpa build command, output directory `.`
