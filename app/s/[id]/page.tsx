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
    return { title: "Instrumen Tidak Ditemukan — NeedSurvey" };
  }
  return {
    title: `${survey.title} — NeedSurvey`,
    description:
      survey.description || "Formulir kuesioner resmi NeedSurvey.",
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
      <div className="mx-auto max-w-[680px] px-5 py-16 text-center sm:px-6">
        <div className="rounded-md border border-[#E4E4E7] bg-white p-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#52525B]">
            Status Tautan
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-[#18181B]">
            Instrumen Survey Tidak Ditemukan
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#52525B]">
            Tautan kuesioner ini tidak valid, sudah ditutup, atau telah dihapus
            oleh penyelenggara.
          </p>
        </div>
      </div>
    );
  }

  if (survey.status === "closed") {
    return (
      <div className="mx-auto max-w-[680px] px-5 py-16 text-center sm:px-6">
        <div className="rounded-md border border-[#E4E4E7] bg-white p-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#52525B]">
            Status Instrumen
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-[#18181B]">
            Pengumpulan Tanggapan Telah Ditutup
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#52525B]">
            Kuesioner <strong className="text-[#18181B]">{survey.title}</strong>{" "}
            sudah tidak menerima tanggapan baru. Terima kasih atas perhatian
            Anda.
          </p>
        </div>
      </div>
    );
  }

  const { adminToken: _hidden, ...publicSurvey } = survey;
  void _hidden;

  return (
    <div className="mx-auto max-w-[680px] px-5 py-8 sm:px-6 sm:py-10">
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
        <div className="mx-auto max-w-[680px] space-y-6 px-5 py-10 sm:px-6">
          <div className="h-7 w-2/3 animate-pulse rounded-sm bg-[#E4E4E7]" />
          <div className="h-4 w-full animate-pulse rounded-sm bg-[#F4F4F2]" />
          <div className="h-32 w-full animate-pulse rounded-md bg-[#F4F4F2]" />
          <div className="h-32 w-full animate-pulse rounded-md bg-[#F4F4F2]" />
        </div>
      }
    >
      <PublicSurveyLoader params={params} />
    </Suspense>
  );
}
