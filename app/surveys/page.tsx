import SurveyListDashboard from "@/components/SurveyListDashboard";

export default function SurveysListPage() {
  return (
    <div className="mx-auto max-w-[1120px] px-5 py-12 sm:px-8">
      <header className="border-b border-[#E4E4E7] pb-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#0F5C6E]">
          Repositori Instrumen
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#18181B]">
          Daftar Survey
        </h1>
        <p className="mt-1.5 text-sm text-[#52525B]">
          Kelola instrumen yang telah dipublikasikan, salin tautan distribusi
          responden, dan tinjau laporan hasil.
        </p>
      </header>

      <div className="mt-8">
        <SurveyListDashboard />
      </div>
    </div>
  );
}
