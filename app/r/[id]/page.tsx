import { Suspense } from "react";
import SurveyResultsView from "@/components/SurveyResultsView";

async function ResultsLoader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { id } = await params;
  const { token = "" } = await searchParams;
  return <SurveyResultsView surveyId={id} token={token} />;
}

export default function ResultsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Memuat hasil survey...
          </div>
        }
      >
        <ResultsLoader params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
