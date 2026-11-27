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
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ preview?: string; token?: string }>;
}) {
  const { id } = await params;
  const { preview, token } = await searchParams;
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

  const isAdminPreview =
    preview === "1" && Boolean(token) && token === survey.adminToken;

  if (survey.status === "draft" && !isAdminPreview) {
    return (
      <div className="mx-auto max-w-[680px] px-5 py-16 text-center sm:px-6">
        <div className="rounded-md border border-[#E4E4E7] bg-white p-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#92400E]">
            Status Instrumen · Draft
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-[#18181B]">
            Survey Belum Diterbitkan
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#52525B]">
            Kuesioner <strong className="text-[#18181B]">{survey.title}</strong>{" "}
            masih dalam tahap peninjauan internal dan belum dibuka untuk
            pengisian responden.
          </p>
        </div>
      </div>
    );
  }

  if (survey.status === "closed" && !isAdminPreview) {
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
      {isAdminPreview && (
        <div className="mb-6 rounded-sm border border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-[#92400E]">
          Mode Pratinjau Admin · Status Survey:{" "}
          {(survey.status ?? "active").toUpperCase()} (Tidak Merekam Jawaban)
        </div>
      )}
      <PublicSurveyForm survey={publicSurvey} previewMode={isAdminPreview} />
    </div>
  );
}

export default function PublicSurveyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ preview?: string; token?: string }>;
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
      <PublicSurveyLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}
