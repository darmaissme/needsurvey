import SurveyListDashboard from "@/components/SurveyListDashboard";

export default function SurveysListPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Daftar Survey
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelola semua survey yang sudah dibuat, salin tautan distribusi
          responden, dan buka laporan hasil.
        </p>
      </div>

      <SurveyListDashboard />
    </div>
  );
}
