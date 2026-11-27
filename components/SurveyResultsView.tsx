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
      <div className="rounded-lg border border-slate-200 bg-white p-12 text-center text-sm text-slate-600">
        Memuat laporan hasil survey...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-lg border border-red-200 bg-white p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-red-700" />
        <h1 className="mt-3 text-2xl font-semibold text-[#0F172A]">
          Tidak Dapat Membuka Laporan
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {error ?? "Pastikan Anda membuka link laporan hasil yang benar."}
        </p>
        <Link
          href="/surveys"
          className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#0369A1] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#075985]"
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
      {/* Header & Controls */}
      <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              href="/surveys"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0369A1] transition-colors duration-200 hover:text-[#075985]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Daftar Survey
            </Link>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-widest text-slate-500">
              Laporan Hasil · ID {data.survey.id}
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#0F172A]">
              {data.survey.title}
            </h1>
            {data.survey.description && (
              <p className="mt-1.5 text-sm text-slate-600">
                {data.survey.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyPublicUrl}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors duration-200 hover:bg-slate-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" /> URL Disalin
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
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors duration-200 hover:bg-slate-50"
            >
              Formulir <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={fetchResults}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors duration-200 hover:bg-slate-50"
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
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0369A1] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#075985] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" /> Unduh CSV
            </button>
          </div>
        </div>

        {/* Clinical KPI Strip */}
        <div className="mt-6 grid gap-px overflow-hidden rounded-md border border-slate-200 bg-slate-200 sm:grid-cols-3">
          <div className="bg-slate-50/70 p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-600">
              Total Responden
            </p>
            <p className="mt-1.5 flex items-center gap-2 font-mono text-2xl font-medium tabular-nums text-[#0F172A]">
              <Users className="h-5 w-5 text-[#0369A1]" />
              {data.totalResponses}
            </p>
          </div>
          <div className="bg-slate-50/70 p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-600">
              Jumlah Pertanyaan
            </p>
            <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-[#0F172A]">
              {data.survey.questions.length}
            </p>
          </div>
          <div className="bg-slate-50/70 p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-600">
              Respon Terbaru
            </p>
            <p className="mt-2 font-mono text-sm font-medium text-[#0F172A]">
              {latestSubmission}
            </p>
          </div>
        </div>
      </div>

      {/* Per-Question Analytics */}
      <section className="space-y-5">
        <h2 className="text-2xl font-semibold text-[#0F172A]">
          Ringkasan Statistik per Pertanyaan
        </h2>

        {data.summary.map((qSum, idx) => (
          <div
            key={qSum.questionId}
            className="rounded-lg border border-slate-200 bg-white p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-4">
              <h3 className="text-xl font-semibold text-[#0F172A]">
                <span className="mr-2 font-mono text-sm font-medium text-[#0369A1]">
                  {String(idx + 1).padStart(2, "0")}.
                </span>
                {qSum.prompt}
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700">
                {qSum.type === "option_choice" && (
                  <>
                    <CircleDot className="h-3.5 w-3.5 text-[#0369A1]" /> Option
                    Choice
                  </>
                )}
                {qSum.type === "multiple_choice" && (
                  <>
                    <CheckSquare className="h-3.5 w-3.5 text-[#0369A1]" />{" "}
                    Multiple Choice
                  </>
                )}
                {qSum.type === "percentage_scale" && (
                  <>
                    <Percent className="h-3.5 w-3.5 text-[#0369A1]" /> Skala
                    Persen
                  </>
                )}
                <span className="text-slate-500">
                  · n={qSum.totalAnswered}
                </span>
              </span>
            </div>

            {/* Option Choice & Multiple Choice Bars */}
            {qSum.optionStats && (
              <div className="mt-5 space-y-3.5">
                {qSum.optionStats.map((opt) => (
                  <div key={opt.option}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-[#0F172A]">
                        {opt.option}
                      </span>
                      <span className="font-mono text-xs font-medium tabular-nums text-slate-700">
                        {opt.count} ({opt.percentage}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-xs bg-slate-100">
                      <div
                        className="h-full bg-[#0369A1] transition-all duration-300"
                        style={{ width: `${Math.min(100, opt.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Percentage Scale Summary */}
            {qSum.percentageStats && (
              <div className="mt-5 space-y-5">
                <div className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-slate-200 bg-slate-200 sm:grid-cols-4">
                  <div className="bg-sky-50/70 p-4 text-center">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#0369A1]">
                      Rata-rata
                    </p>
                    <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
                      {qSum.percentageStats.average}%
                    </p>
                  </div>
                  <div className="bg-white p-4 text-center">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-600">
                      Median
                    </p>
                    <p className="mt-1 font-mono text-xl font-medium tabular-nums text-[#0F172A]">
                      {qSum.percentageStats.median}%
                    </p>
                  </div>
                  <div className="bg-white p-4 text-center">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-600">
                      Minimum
                    </p>
                    <p className="mt-1 font-mono text-xl font-medium tabular-nums text-[#0F172A]">
                      {qSum.percentageStats.min}%
                    </p>
                  </div>
                  <div className="bg-white p-4 text-center">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-600">
                      Maksimum
                    </p>
                    <p className="mt-1 font-mono text-xl font-medium tabular-nums text-[#0F172A]">
                      {qSum.percentageStats.max}%
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                    Distribusi Interval Persentase
                  </p>
                  {qSum.percentageStats.buckets.map((b) => (
                    <div key={b.label} className="flex items-center gap-3">
                      <span className="w-24 shrink-0 font-mono text-xs text-slate-700">
                        {b.label}
                      </span>
                      <div className="h-2.5 flex-1 overflow-hidden rounded-xs bg-slate-100">
                        <div
                          className="h-full bg-[#0F172A] transition-all duration-300"
                          style={{ width: `${Math.min(100, b.percentage)}%` }}
                        />
                      </div>
                      <span className="w-24 shrink-0 text-right font-mono text-xs tabular-nums text-slate-700">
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
          className="text-2xl font-semibold text-[#0F172A]"
        >
          Tabel Data Responden ({data.responses.length})
        </h2>

        {data.responses.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            Belum ada responden yang mengisi kuesioner ini. Bagikan tautan
            responden untuk mulai mengumpulkan data.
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
      </section>
    </div>
  );
}
