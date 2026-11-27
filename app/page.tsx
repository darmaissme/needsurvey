import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckSquare,
  CircleDot,
  ClipboardList,
  Download,
  Percent,
  Share2,
  ShieldCheck,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm sm:px-12 sm:py-16">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
          <ShieldCheck className="h-3.5 w-3.5" /> Portal Manajemen Riset &amp; Survey
        </div>

        <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Kelola &amp; Sebarkan Survey Perusahaan dalam Satu Tempat
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Rancang kuesioner terstruktur, bagikan tautan khusus responden tanpa
          login, dan pantau ringkasan statistik serta ekspor data hasil secara
          real-time.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/create"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
          >
            Buat Survey Baru <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/surveys"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
          >
            <ClipboardList className="h-4 w-4 text-indigo-600" />
            Lihat Daftar Survey
          </Link>
        </div>
      </section>

      {/* Supported Question Models */}
      <section className="mt-14">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Tiga Model Pertanyaan Utama
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Dirancang untuk kebutuhan riset pasar, evaluasi kepuasan, dan
            pengukuran skala persentase yang akurat.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <CircleDot className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              Option Choice
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Pilihan tunggal (radio) untuk pertanyaan yang membutuhkan satu
              jawaban pasti dengan perhitungan proporsi suara otomatis.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckSquare className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              Multiple Choice
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Pilihan ganda (checkbox) agar responden dapat memilih beberapa
              faktor, preferensi, atau kategori sekaligus.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Percent className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              Skala Persen (0–100%)
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Slider persentase interaktif lengkap dengan statistik rata-rata,
              median, nilai minimum, maksimum, dan distribusi rentang.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mt-14 rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Alur Kerja Distribusi Survey
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Tiga langkah sederhana dari penyusunan kuesioner hingga laporan
              hasil.
            </p>
          </div>
          <Link
            href="/surveys"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
          >
            Buka Daftar Survey <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-6 md:grid-cols-3">
          <div className="flex gap-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
              1
            </span>
            <div>
              <h3 className="font-semibold text-slate-900">Susun Kuesioner</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Buat survey di halaman <strong>Buat Survey</strong> dengan
                kombinasi Option Choice, Multiple Choice, dan Skala Persen.
              </p>
            </div>
          </div>

          <div className="flex gap-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
              2
            </span>
            <div>
              <h3 className="flex items-center gap-1.5 font-semibold text-slate-900">
                <Share2 className="h-4 w-4 text-indigo-600" /> Sebarkan URL
                Responden
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Salin tautan publik dari daftar survey dan kirimkan ke responden
                melalui WhatsApp, email, atau media lainnya.
              </p>
            </div>
          </div>

          <div className="flex gap-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
              3
            </span>
            <div>
              <h3 className="flex items-center gap-1.5 font-semibold text-slate-900">
                <BarChart3 className="h-4 w-4 text-indigo-600" /> Pantau Hasil
                &amp; <Download className="h-3.5 w-3.5 text-indigo-600" /> CSV
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Lihat grafik ringkasan, detail per responden, dan unduh file CSV
                langsung dari halaman <strong>Hasil Survey</strong>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
