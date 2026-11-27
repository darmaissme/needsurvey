import SurveyListDashboard from "@/components/SurveyListDashboard";

export default function SurveysListPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 border-b border-slate-200 pb-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-[#0369A1]">
          Repositori Kuesioner
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#0F172A]">
          Daftar Survey
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Kelola seluruh instrumen survey yang telah dipublikasikan, salin
          tautan distribusi responden, dan tinjau laporan hasil.
        </p>
      </div>

      <SurveyListDashboard />
    </div>
  );
}
