import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SurveyBuilder from "@/components/SurveyBuilder";

export default function CreateSurveyPage() {
  return (
    <div className="mx-auto max-w-[1120px] px-5 py-12 sm:px-8">
      <header className="border-b border-[#E4E4E7] pb-6">
        <Link
          href="/surveys"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F5C6E] transition-colors duration-200 hover:text-[#0B4654]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Daftar Survey
        </Link>
        <p className="mt-4 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#52525B]">
          Penyusunan Instrumen
        </p>
        <h1 className="mt-1.5 text-3xl font-semibold tracking-[-0.025em] text-[#18181B]">
          Susun Survey Baru
        </h1>
        <p className="mt-1.5 text-sm text-[#52525B]">
          Rancang daftar pertanyaan, periksa tampilan responden melalui mode
          pratinjau, lalu publikasikan untuk mendapatkan URL distribusi.
        </p>
      </header>

      <div className="mt-8">
        <SurveyBuilder />
      </div>
    </div>
  );
}
