import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SurveyBuilder from "@/components/SurveyBuilder";

export default function CreateSurveyPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <Link
          href="/surveys"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Daftar Survey
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Buat Survey Baru
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Susun pertanyaan dan publikasikan untuk mendapatkan URL distribusi
          responden.
        </p>
      </div>

      <SurveyBuilder />
    </div>
  );
}
