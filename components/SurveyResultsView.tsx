"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  RefreshCw,
} from "lucide-react";
import type {
  PublicSurvey,
  QuestionSummary,
  StorageMode,
  SurveyResponse,
} from "@/lib/types";

interface ResultsPayload {
  survey: PublicSurvey;
  totalResponses: number;
  summary: QuestionSummary[];
  responses: SurveyResponse[];
  storageMode: StorageMode;
}

interface Props {
  surveyId: string;
  token: string;
}

export default function SurveyResultsView({ surveyId, token }: Props) {
  const [data, setData] = useState<ResultsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadResults = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/surveys/${encodeURIComponent(surveyId)}/results?token=${encodeURIComponent(token)}`,
        { cache: "no-store" }
      );
      const json = (await res.json()) as ResultsPayload & { error?: string };
      if (!res.ok) {
        return { error: json.error ?? "Gagal memuat hasil survey.", data: null };
      }
      return { error: null, data: json };
    } catch {
      return {
        error: "Terjadi gangguan jaringan saat mengambil laporan hasil.",
        data: null,
      };
    }
  }, [surveyId, token]);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await loadResults();
    setError(result.error);
    setData(result.data);
    setLoading(false);
  }, [loadResults]);

  useEffect(() => {
    let active = true;
    void loadResults().then((result) => {
      if (!active) return;
      setError(result.error);
      setData(result.data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [loadResults]);

  async function copyPublicUrl() {
    const url = `${window.location.origin}/s/${surveyId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  function exportCsv() {
    if (!data) return;
    const headers = [
      "ID Respon",
      "Waktu Kirim",
      "Responden",
      ...data.survey.questions.map((q) => q.prompt),
    ];

    const escapeCell = (val: string) => {
      const safe = val.replace(/"/g, '""');
      return `"${safe}"`;
    };

    const rows = data.responses.map((r) => {
      const cells = [
        r.id,
        new Date(r.submittedAt).toLocaleString("id-ID"),
        r.respondentName || "Anonim",
        ...data.survey.questions.map((q) => {
          const ans = r.answers[q.id];
          if (Array.isArray(ans)) return ans.join("; ");
          if (typeof ans === "number") return `${ans}%`;
          if (typeof ans === "string") return ans;
          return "-";
        }),
      ];
      return cells.map(escapeCell).join(",");
    });

    const csv = "\uFEFF" + [headers.map(escapeCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hasil-survey-${data.survey.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading && !data) {
    return (
      <div className="space-y-8">
        <div className="space-y-3 border-b border-[#E4E4E7] pb-6">
          <div className="h-4 w-36 animate-pulse rounded-xs bg-[#E4E4E7]" />
          <div className="h-8 w-2/3 animate-pulse rounded-xs bg-[#E4E4E7]" />
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          <div className="h-16 animate-pulse rounded-sm bg-[#F4F4F2]" />
          <div className="h-16 animate-pulse rounded-sm bg-[#F4F4F2]" />
          <div className="h-16 animate-pulse rounded-sm bg-[#F4F4F2]" />
        </div>
        <div className="h-52 animate-pulse rounded-md bg-[#F4F4F2]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-md border border-[#FECACA] bg-white p-8 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-[#991B1B]" />
        <h1 className="mt-3 text-xl font-semibold text-[#18181B]">
          Laporan Tidak Dapat Dibuka
        </h1>
        <p className="mt-2 text-sm text-[#52525B]">
          {error ?? "Pastikan Anda membuka tautan laporan hasil yang valid."}
        </p>
        <Link
          href="/surveys"
          className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#0F5C6E] px-4 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#0B4654]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Daftar Survey
        </Link>
      </div>
    );
  }

  const latestSubmission =
    data.responses.length > 0
      ? new Date(
          data.responses[data.responses.length - 1].submittedAt
        ).toLocaleString("id-ID", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "Belum ada";

  return (
    <div className="space-y-12">
      {/* Clinical Report Header */}
      <header className="border-b border-[#E4E4E7] pb-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <Link
              href="/surveys"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F5C6E] transition-colors duration-200 hover:text-[#0B4654]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Daftar Survey
            </Link>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#52525B]">
              Laporan Hasil · Kode {data.survey.id}
            </p>
            <h1 className="mt-1.5 text-3xl font-semibold tracking-[-0.025em] text-[#18181B]">
              {data.survey.title}
            </h1>
            {data.survey.description && (
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                {data.survey.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyPublicUrl}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3 py-2 text-xs font-medium text-[#18181B] transition-colors duration-200 hover:bg-[#F4F4F2]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#166534]" /> URL Disalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Salin Link Responden
                </>
              )}
            </button>
            <Link
              href={`/s/${surveyId}`}
              target="_blank"
              className="inline-flex items-center gap-1 rounded-md border border-[#D4D4D8] bg-white px-3 py-2 text-xs font-medium text-[#18181B] transition-colors duration-200 hover:bg-[#F4F4F2]"
            >
              Formulir <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={fetchResults}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3 py-2 text-xs font-medium text-[#18181B] transition-colors duration-200 hover:bg-[#F4F4F2]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={exportCsv}
              disabled={data.responses.length === 0}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F5C6E] px-3.5 py-2 text-xs font-medium text-white transition-colors duration-200 hover:bg-[#0B4654] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" /> Unduh CSV
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <dl className="mt-8 grid gap-6 border-t border-[#E4E4E7] pt-6 sm:grid-cols-3">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
              Total Responden (N)
            </dt>
            <dd className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#18181B]">
              {data.totalResponses}
            </dd>
          </div>
          <div className="sm:border-l sm:border-[#E4E4E7] sm:pl-6">
            <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
              Jumlah Pertanyaan
            </dt>
            <dd className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#18181B]">
              {data.survey.questions.length}
            </dd>
          </div>
          <div className="sm:border-l sm:border-[#E4E4E7] sm:pl-6">
            <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
              Tanggapan Terakhir
            </dt>
            <dd className="mt-2 font-mono text-sm font-medium text-[#18181B]">
              {latestSubmission}
            </dd>
          </div>
        </dl>
      </header>

      {/* Per-Question Statistical Summary (Hairline-divided Editorial Sections) */}
      <section>
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0F5C6E]">
          01 · Analisis Deskriptif
        </p>
        <h2 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#18181B]">
          Ringkasan per Pertanyaan
        </h2>

        <div className="mt-6 divide-y divide-[#E4E4E7] border-t border-[#E4E4E7]">
          {data.summary.map((qSum, idx) => (
            <div key={qSum.questionId} className="py-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[18px] font-medium leading-[1.45] text-[#18181B]">
                  <span className="mr-2.5 font-mono text-xs font-medium text-[#0F5C6E]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {qSum.prompt}
                </h3>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#52525B]">
                  {qSum.type === "option_choice"
                    ? "Option Choice"
                    : qSum.type === "multiple_choice"
                      ? "Multiple Choice"
                      : "Skala Persen"}{" "}
                  · n={qSum.totalAnswered}
                </span>
              </div>

              {qSum.type === "multiple_choice" && (
                <p className="mt-1 text-xs text-[#52525B]">
                  Responden dapat memilih lebih dari satu opsi; persentase
                  dihitung terhadap jumlah responden yang menjawab (n=
                  {qSum.totalAnswered}).
                </p>
              )}

              {/* Option Choice & Multiple Choice Bars */}
              {qSum.optionStats && (
                <div className="mt-5 max-w-2xl space-y-3.5">
                  {qSum.optionStats.map((opt) => (
                    <div key={opt.option}>
                      <div className="flex items-baseline justify-between text-sm">
                        <span className="text-[#18181B]">{opt.option}</span>
                        <span className="font-mono text-xs tabular-nums text-[#52525B]">
                          {opt.count} ({opt.percentage}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-xs bg-[#F4F4F2]">
                        <div
                          className="h-full bg-[#0F5C6E] transition-all duration-300"
                          style={{
                            width: `${Math.min(100, opt.percentage)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Percentage Scale Summary */}
              {qSum.percentageStats && (
                <div className="mt-5 grid gap-8 lg:grid-cols-12">
                  <dl className="grid grid-cols-2 gap-4 rounded-md border border-[#E4E4E7] bg-white p-5 lg:col-span-5">
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-[#0F5C6E]">
                        Rata-rata (Mean)
                      </dt>
                      <dd className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#18181B]">
                        {qSum.percentageStats.average}%
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                        Median
                      </dt>
                      <dd className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#18181B]">
                        {qSum.percentageStats.median}%
                      </dd>
                    </div>
                    <div className="border-t border-[#F4F4F2] pt-3">
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                        Minimum
                      </dt>
                      <dd className="mt-1 font-mono text-lg tabular-nums text-[#18181B]">
                        {qSum.percentageStats.min}%
                      </dd>
                    </div>
                    <div className="border-t border-[#F4F4F2] pt-3">
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                        Maksimum
                      </dt>
                      <dd className="mt-1 font-mono text-lg tabular-nums text-[#18181B]">
                        {qSum.percentageStats.max}%
                      </dd>
                    </div>
                  </dl>

                  <div className="space-y-2.5 lg:col-span-7">
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                      Distribusi Kuintil Persentase
                    </p>
                    {qSum.percentageStats.buckets.map((b) => (
                      <div key={b.label} className="flex items-center gap-3">
                        <span className="w-24 shrink-0 font-mono text-xs text-[#52525B]">
                          {b.label}
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-xs bg-[#F4F4F2]">
                          <div
                            className="h-full bg-[#18181B] transition-all duration-300"
                            style={{
                              width: `${Math.min(100, b.percentage)}%`,
                            }}
                          />
                        </div>
                        <span className="w-24 shrink-0 text-right font-mono text-xs tabular-nums text-[#52525B]">
                          {b.count} ({b.percentage}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Individual Responses Data Table */}
      <section className="border-t border-[#E4E4E7] pt-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0F5C6E]">
          02 · Data Mentah
        </p>
        <h2
          id="responses-table-caption"
          className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#18181B]"
        >
          Tabel Jawaban Responden ({data.responses.length})
        </h2>

        <div className="mt-5">
          {data.responses.length === 0 ? (
            <div className="rounded-md border border-[#E4E4E7] bg-white p-8 text-center text-sm text-[#52525B]">
              Belum ada tanggapan yang masuk. Bagikan tautan responden untuk
              mulai mengumpulkan data.
            </div>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="responses-table-caption"
              className="table-wrapper"
            >
              <table className="responsive-results-table">
                <caption className="sr-only">
                  Daftar jawaban responden untuk {data.survey.title}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Responden</th>
                    <th scope="col">Waktu Kirim</th>
                    {data.survey.questions.map((q, idx) => (
                      <th key={q.id} scope="col">
                        #{idx + 1} {q.prompt}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.responses.map((r) => (
                    <tr key={r.id}>
                      <th scope="row">{r.respondentName || "Anonim"}</th>
                      <td data-label="Waktu Kirim" className="font-mono text-xs">
                        {new Date(r.submittedAt).toLocaleString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      {data.survey.questions.map((q, idx) => {
                        const val = r.answers[q.id];
                        let display = "—";
                        if (Array.isArray(val)) {
                          display = val.length > 0 ? val.join(", ") : "—";
                        } else if (typeof val === "number") {
                          display = `${val}%`;
                        } else if (typeof val === "string" && val) {
                          display = val;
                        }
                        return (
                          <td
                            key={q.id}
                            data-label={`#${idx + 1} ${q.prompt}`}
                          >
                            {display}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
