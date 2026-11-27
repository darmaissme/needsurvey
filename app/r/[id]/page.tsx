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
    <div className="mx-auto max-w-[1120px] px-5 py-12 sm:px-8">
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-8 w-1/3 animate-pulse rounded-xs bg-[#E4E4E7]" />
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="h-20 animate-pulse rounded-md bg-[#F4F4F2]" />
              <div className="h-20 animate-pulse rounded-md bg-[#F4F4F2]" />
              <div className="h-20 animate-pulse rounded-md bg-[#F4F4F2]" />
            </div>
            <div className="h-56 animate-pulse rounded-md bg-[#F4F4F2]" />
          </div>
        }
      >
        <ResultsLoader params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
