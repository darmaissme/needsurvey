import { CheckSquare, CircleDot, Percent, Share2 } from "lucide-react";
import SurveyBuilder from "@/components/SurveyBuilder";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Hero Section */}
      <section className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
          <Share2 className="h-3.5 w-3.5" /> Bagikan via URL • Pantau Hasil Real-Time
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Buat Survey Publik dalam Hitungan Detik
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
          Mendukung tiga model pertanyaan utama: <strong>Option Choice</strong>,{" "}
          <strong>Multiple Choice</strong>, dan <strong>Skala Persen (0–100%)</strong>.
          Kirim tautan ke responden umum dan lihat ringkasan statistiknya langsung.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-xs">
            <CircleDot className="h-4 w-4 text-indigo-600" /> Option Choice
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-xs">
            <CheckSquare className="h-4 w-4 text-emerald-600" /> Multiple Choice
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-xs">
            <Percent className="h-4 w-4 text-amber-600" /> Skala Persen 0–100%
          </span>
        </div>
      </section>

      <SurveyBuilder />
    </div>
  );
}
