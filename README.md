# NeedSurvey

Aplikasi web survey publik berbasis **Next.js (App Router)** yang siap di-deploy ke **Vercel**.

## Fitur Utama

- **3 Model Pertanyaan**:
  - **Option Choice** (Pilihan Tunggal / Radio)
  - **Multiple Choice** (Pilihan Ganda / Checkbox)
  - **Skala Persen** (Slider `0% – 100%` dengan preset cepat & label kustom)
- **Publik via URL**: Setiap survey yang dipublikasikan otomatis menghasilkan link publik `/s/[id]` yang bisa langsung dibagikan ke siapa saja tanpa login.
- **Dashboard Hasil**: Link khusus pembuat `/r/[id]?token=...` menampilkan statistik lengkap (persentase pilihan, rata-rata/median/min/max skala persen, distribusi rentang, tabel jawaban responsif, dan **Unduh CSV**).
- **Siap Deploy ke Vercel**: Mendukung penyimpanan permanen menggunakan **Upstash Redis** (tersedia gratis di Vercel Marketplace) serta fallback file lokal (`.data/needsurvey-db.json`) saat dijalankan secara lokal.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Deploy ke Vercel

1. Push repository ini ke GitHub/GitLab/Bitbucket.
2. Import project di [vercel.com/new](https://vercel.com/new) dan klik **Deploy**.
3. **(Disarankan untuk produksi)** Agar data survey dan jawaban responden tersimpan permanen di serverless Vercel:
   - Buka tab **Storage** di dashboard project Vercel Anda.
   - Pilih **Upstash Redis** (Free tier) lalu hubungkan ke project.
   - Vercel akan otomatis menambahkan `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN` (atau `KV_REST_API_URL` & `KV_REST_API_TOKEN`).
   - Redeploy project Anda.
