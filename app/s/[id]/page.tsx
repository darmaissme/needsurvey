import { Suspense } from "react";
import type { Metadata } from "next";
import { getSurvey } from "@/lib/storage";
import PublicSurveyForm from "@/components/PublicSurveyForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const survey = await getSurvey(id);
  if (!survey) {
    return { title: "Survey Tidak Ditemukan — NeedSurvey" };
  }
  return {
    title: `${survey.title} — NeedSurvey`,
    description:
      survey.description || "Isi survey publik ini melalui tautan NeedSurvey.",
  };
}

async function PublicSurveyLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const survey = await getSurvey(id);

  if (!survey) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-lg border border-slate-200 border-t-4 border-t-[#0F172A] bg-white p-10">
          <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">
            Status Tautan
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-[#0F172A]">
            Survey Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Tautan kuesioner ini tidak valid, sudah ditutup, atau telah dihapus
            oleh penyelenggara.
          </p>
        </div>
      </div>
    );
  }

  const { adminToken: _hidden, ...publicSurvey } = survey;
  void _hidden;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PublicSurveyForm survey={publicSurvey} />
    </div>
  );
}

export default function PublicSurveyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Memuat survey...
          </div>
        </div>
      }
    >
      <PublicSurveyLoader params={params} />
    </Suspense>
  );
}
