import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SurveyBuilder from "@/components/SurveyBuilder";

export default function CreateSurveyPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 border-b border-slate-200 pb-6">
        <Link
          href="/surveys"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0369A1] transition-colors duration-200 hover:text-[#075985]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Daftar Survey
        </Link>
        <p className="mt-4 font-mono text-[11px] font-medium uppercase tracking-widest text-slate-600">
          Penyusunan Instrumen
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#0F172A]">
          Buat Survey Baru
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Susun pertanyaan secara sistematis lalu publikasikan untuk mendapatkan
          URL distribusi responden.
        </p>
      </div>

      <SurveyBuilder />
    </div>
  );
}
