"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckSquare,
  CircleDot,
  Copy,
  Download,
  ExternalLink,
  Percent,
  RefreshCw,
  Users,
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
        error: "Terjadi kesalahan jaringan saat mengambil hasil survey.",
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
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
        Memuat hasil survey...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">
          Tidak Dapat Membuka Hasil
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {error ?? "Pastikan Anda membuka link dashboard hasil yang benar."}
        </p>
        <Link
          href="/surveys"
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Survey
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
    <div className="space-y-8">
      {/* Top Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              href="/surveys"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Daftar Survey
            </Link>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              {data.survey.title}
            </h1>
            {data.survey.description && (
              <p className="mt-1 text-sm text-slate-600">
                {data.survey.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyPublicUrl}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> URL Disalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Salin URL Publik
                </>
              )}
            </button>
            <Link
              href={`/s/${surveyId}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Buka Survey <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={fetchResults}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" /> Unduh CSV
            </button>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Total Responden</p>
            <p className="mt-1 flex items-center gap-2 text-2xl font-bold text-slate-900">
              <Users className="h-5 w-5 text-indigo-600" />
              {data.totalResponses}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">
              Jumlah Pertanyaan
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {data.survey.questions.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Respon Terbaru</p>
            <p className="mt-1 text-base font-bold text-slate-900">
              {latestSubmission}
            </p>
          </div>
        </div>
      </div>

      {/* Per-Question Analytics */}
      <section className="space-y-5">
        <h2 className="text-lg font-bold text-slate-900">
          Ringkasan per Pertanyaan
        </h2>

        {data.summary.map((qSum, idx) => (
          <div
            key={qSum.questionId}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900">
                <span className="mr-1.5 text-indigo-600">{idx + 1}.</span>
                {qSum.prompt}
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {qSum.type === "option_choice" && (
                  <>
                    <CircleDot className="h-3.5 w-3.5 text-indigo-600" /> Option
                    Choice
                  </>
                )}
                {qSum.type === "multiple_choice" && (
                  <>
                    <CheckSquare className="h-3.5 w-3.5 text-emerald-600" />{" "}
                    Multiple Choice
                  </>
                )}
                {qSum.type === "percentage_scale" && (
                  <>
                    <Percent className="h-3.5 w-3.5 text-amber-600" /> Skala
                    Persen
                  </>
                )}
                <span className="ml-1 text-slate-400">
                  • {qSum.totalAnswered} jawaban
                </span>
              </span>
            </div>

            {/* Option Choice & Multiple Choice Bars */}
            {qSum.optionStats && (
              <div className="mt-4 space-y-3">
                {qSum.optionStats.map((opt) => (
                  <div key={opt.option}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-800">
                        {opt.option}
                      </span>
                      <span className="tabular-nums text-xs font-semibold text-slate-600">
                        {opt.count} suara ({opt.percentage}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                        style={{ width: `${Math.min(100, opt.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Percentage Scale Summary */}
            {qSum.percentageStats && (
              <div className="mt-4 space-y-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl bg-indigo-50 p-3.5 text-center">
                    <p className="text-xs font-medium text-indigo-700">
                      Rata-rata
                    </p>
                    <p className="mt-1 text-2xl font-extrabold tabular-nums text-indigo-900">
                      {qSum.percentageStats.average}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5 text-center">
                    <p className="text-xs font-medium text-slate-500">Median</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                      {qSum.percentageStats.median}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5 text-center">
                    <p className="text-xs font-medium text-slate-500">
                      Terendah
                    </p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                      {qSum.percentageStats.min}%
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5 text-center">
                    <p className="text-xs font-medium text-slate-500">
                      Tertinggi
                    </p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                      {qSum.percentageStats.max}%
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Distribusi Rentang Persentase
                  </p>
                  {qSum.percentageStats.buckets.map((b) => (
                    <div key={b.label} className="flex items-center gap-3">
                      <span className="w-24 shrink-0 text-xs font-medium tabular-nums text-slate-600">
                        {b.label}
                      </span>
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-amber-500 transition-all duration-300"
                          style={{ width: `${Math.min(100, b.percentage)}%` }}
                        />
                      </div>
                      <span className="w-20 shrink-0 text-right text-xs font-semibold tabular-nums text-slate-600">
                        {b.count} ({b.percentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </section>

      {/* Individual Responses Table */}
      <section className="space-y-3">
        <h2
          id="responses-table-caption"
          className="text-lg font-bold text-slate-900"
        >
          Detail Jawaban Responden ({data.responses.length})
        </h2>

        {data.responses.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada responden yang mengisi survey ini. Bagikan URL publik
            survey Anda untuk mulai mengumpulkan jawaban.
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
                Daftar jawaban responden untuk survey {data.survey.title}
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
                    <td data-label="Waktu Kirim">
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
      </section>
    </div>
  );
}
