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
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      {/* Clinical Minimal Single-Column Hero */}
      <section className="border-b border-slate-200 pb-14 text-center">
        <div className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-widest text-slate-700">
          <ShieldCheck className="h-3.5 w-3.5 text-[#0369A1]" />
          Portal Riset &amp; Instrumen Survey
        </div>

        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-[#0F172A] sm:text-5xl sm:leading-[1.15]">
          Instrumen Survey Terstruktur untuk Pengumpulan Data yang Presisi
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600">
          Rancang kuesioner resmi perusahaan, sebarkan melalui tautan khusus
          responden tanpa registrasi, dan tinjau hasil statistik serta ekspor
          data mentah secara langsung.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/create"
            className="inline-flex items-center gap-2 rounded-md bg-[#0369A1] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#075985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
          >
            Buat Survey Baru <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/surveys"
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] transition-colors duration-200 hover:bg-slate-50"
          >
            <ClipboardList className="h-4 w-4 text-slate-700" />
            Lihat Daftar Survey
          </Link>
        </div>
      </section>

      {/* Three Clinical Question Models */}
      <section className="py-14">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-[#0369A1]">
              Metodologi Instrumen
            </p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl">
              Tiga Model Pertanyaan Standar
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-600">
            Format terstandarisasi untuk riset pasar, audit layanan, dan
            evaluasi kepuasan berbasis persentase.
          </p>
        </div>

        <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 md:grid-cols-3">
          <div className="bg-white p-7">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium text-slate-500">
                01
              </span>
              <CircleDot className="h-5 w-5 text-[#0369A1]" />
            </div>
            <h3 className="mt-5 text-xl font-semibold text-[#0F172A]">
              Option Choice
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Pilihan tunggal untuk pertanyaan deterministik dengan kalkulasi
              proporsi responden secara otomatis.
            </p>
          </div>

          <div className="bg-white p-7">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium text-slate-500">
                02
              </span>
              <CheckSquare className="h-5 w-5 text-[#0369A1]" />
            </div>
            <h3 className="mt-5 text-xl font-semibold text-[#0F172A]">
              Multiple Choice
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Pilihan ganda untuk mengidentifikasi beberapa faktor, preferensi,
              atau indikator dalam satu pertanyaan.
            </p>
          </div>

          <div className="bg-white p-7">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium text-slate-500">
                03
              </span>
              <Percent className="h-5 w-5 text-[#0369A1]" />
            </div>
            <h3 className="mt-5 text-xl font-semibold text-[#0F172A]">
              Skala Persen (0–100%)
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Pengukuran kuantitatif dengan ringkasan rata-rata, median, nilai
              minimum, maksimum, dan distribusi interval.
            </p>
          </div>
        </div>
      </section>

      {/* Operational Protocol */}
      <section className="rounded-lg border border-slate-200 bg-white p-8 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-[#0369A1]">
              Protokol Operasional
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[#0F172A]">
              Alur Distribusi &amp; Pelaporan
            </h2>
          </div>
          <Link
            href="/surveys"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] transition-colors duration-200 hover:text-[#075985]"
          >
            Buka Daftar Survey <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 font-mono text-xs font-semibold text-[#0F172A]">
              1
            </span>
            <h3 className="mt-3 text-lg font-semibold text-[#0F172A]">
              Penyusunan Instrumen
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Susun judul, pengantar, serta daftar pertanyaan di halaman{" "}
              <strong className="text-[#0F172A]">Buat Survey</strong>.
            </p>
          </div>

          <div>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 font-mono text-xs font-semibold text-[#0F172A]">
              2
            </span>
            <h3 className="mt-3 flex items-center gap-1.5 text-lg font-semibold text-[#0F172A]">
              <Share2 className="h-4 w-4 text-[#0369A1]" /> Distribusi Tautan
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Kirimkan URL responden yang bersih tanpa menu internal sehingga
              responden fokus mengisi kuesioner.
            </p>
          </div>

          <div>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 font-mono text-xs font-semibold text-[#0F172A]">
              3
            </span>
            <h3 className="mt-3 flex items-center gap-1.5 text-lg font-semibold text-[#0F172A]">
              <BarChart3 className="h-4 w-4 text-[#0369A1]" /> Analisis &amp;{" "}
              <Download className="h-3.5 w-3.5 text-[#0369A1]" /> CSV
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Pantau statistik secara real-time di halaman{" "}
              <strong className="text-[#0F172A]">Hasil Survey</strong> dan unduh
              data responden dalam format CSV.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
