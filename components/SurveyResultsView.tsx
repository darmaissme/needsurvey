"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  Printer,
  RefreshCw,
} from "lucide-react";
import type {
  DataDictionaryEntry,
  PublicSurvey,
  Question,
  QuestionSummary,
  StorageMode,
  SurveyResponse,
} from "@/lib/types";
import { QUESTION_CATALOG_MAP } from "@/lib/question-catalog";

interface ResultsPayload {
  survey: PublicSurvey;
  totalResponses: number;
  summary: QuestionSummary[];
  dataDictionary: DataDictionaryEntry[];
  responses: SurveyResponse[];
  storageMode: StorageMode;
}

interface Props {
  surveyId: string;
  token: string;
}

function formatCellValue(
  q: Question,
  val: unknown,
  matrixRow?: string
): string | number {
  if (val === undefined || val === null) return "";
  if (q.type === "matrix_scale" && matrixRow) {
    if (typeof val === "object" && !Array.isArray(val)) {
      return (val as Record<string, string>)[matrixRow] ?? "";
    }
    return "";
  }
  if (q.type === "ranking") {
    return Array.isArray(val)
      ? val.map((item, i) => `${i + 1}. ${item}`).join(" | ")
      : "";
  }
  if (Array.isArray(val)) {
    return val.join("; ");
  }
  if (typeof val === "number") {
    return val;
  }
  if (typeof val === "string") {
    return val;
  }
  return "";
}

function buildExportColumns(questions: Question[]) {
  const cols: Array<{
    header: string;
    question: Question;
    matrixRow?: string;
  }> = [];

  questions.forEach((q, idx) => {
    const code = `Q${String(idx + 1).padStart(2, "0")}`;
    if (q.type === "matrix_scale") {
      (q.rows ?? []).forEach((row, rIdx) => {
        cols.push({
          header: `${code}_R${String(rIdx + 1).padStart(2, "0")} ${q.prompt} [${row}]`,
          question: q,
          matrixRow: row,
        });
      });
    } else {
      cols.push({
        header: `${code} ${q.prompt}${q.unit ? ` (${q.unit})` : q.type === "percentage_scale" ? " (%)" : ""}`,
        question: q,
      });
    }
  });
  return cols;
}

export default function SurveyResultsView({ surveyId, token }: Props) {
  const [data, setData] = useState<ResultsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "summary" | "responses" | "dictionary"
  >("summary");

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
    const cols = buildExportColumns(data.survey.questions);
    const headers = [
      "ID_Respon",
      "Waktu_Kirim",
      ...(data.survey.collectRespondentName ? ["Responden"] : []),
      ...cols.map((c) => c.header),
    ];

    const escapeCell = (val: string | number) => {
      if (val === "") return '""';
      const safe = String(val).replace(/"/g, '""');
      return `"${safe}"`;
    };

    const rows = data.responses.map((r) => {
      const cells: Array<string | number> = [
        r.id,
        new Date(r.submittedAt).toISOString(),
        ...(data.survey.collectRespondentName
          ? [r.respondentName || "Anonim"]
          : []),
        ...cols.map((c) =>
          formatCellValue(c.question, r.answers[c.question.id], c.matrixRow)
        ),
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

  function exportExcel() {
    if (!data) return;
    const wb = XLSX.utils.book_new();

    // Sheet 1: Raw Respondent Data
    const cols = buildExportColumns(data.survey.questions);
    const rawHeader = [
      "ID_Respon",
      "Waktu_Kirim",
      ...(data.survey.collectRespondentName ? ["Responden"] : []),
      ...cols.map((c) => c.header),
    ];
    const rawRows = data.responses.map((r) => [
      r.id,
      new Date(r.submittedAt).toLocaleString("id-ID"),
      ...(data.survey.collectRespondentName
        ? [r.respondentName || "Anonim"]
        : []),
      ...cols.map((c) =>
        formatCellValue(c.question, r.answers[c.question.id], c.matrixRow)
      ),
    ]);
    const wsRaw = XLSX.utils.aoa_to_sheet([rawHeader, ...rawRows]);
    XLSX.utils.book_append_sheet(wb, wsRaw, "Data Responden");

    // Sheet 2: Descriptive Summary
    const summaryHeader = [
      "Kode",
      "Pertanyaan",
      "Tipe",
      "Terjawab (n)",
      "Mean",
      "Median",
      "Modus",
      "Std Dev",
      "Min",
      "Max",
      "Ringkasan Distribusi",
    ];
    const summaryRows = data.summary.map((s) => {
      const ns = s.numericStats;
      const dist = s.optionStats
        ? s.optionStats
            .map((o) => `${o.option}: ${o.count} (${o.percentage}%)`)
            .join("; ")
        : s.rankingStats
          ? s.rankingStats
              .map((r, i) => `#${i + 1} ${r.option} (avg ${r.averageRank})`)
              .join("; ")
          : s.matrixStats
            ? `${s.matrixStats.length} baris pernyataan`
            : s.textSamples
              ? `${s.totalAnswered} tanggapan teks`
              : "";
      return [
        s.variableCode,
        s.prompt,
        QUESTION_CATALOG_MAP[s.type]?.shortLabel ?? s.type,
        s.totalAnswered,
        ns ? ns.mean : "",
        ns ? ns.median : "",
        ns
          ? ns.mode.join(", ")
          : s.modeLabels && s.modeLabels.length > 0
            ? s.modeLabels.join(", ")
            : "",
        ns ? ns.stdDev : "",
        ns ? ns.min : "",
        ns ? ns.max : "",
        dist,
      ];
    });
    const wsSummary = XLSX.utils.aoa_to_sheet([summaryHeader, ...summaryRows]);
    XLSX.utils.book_append_sheet(wb, wsSummary, "Ringkasan Statistik");

    // Sheet 3: Data Dictionary
    const dictHeader = [
      "Variabel",
      "ID_Pertanyaan",
      "Tipe_Pertanyaan",
      "Tipe_Data",
      "Label_Pertanyaan",
      "Kode_Jawaban",
      "Satuan",
      "Wajib",
    ];
    const dictRows = (data.dataDictionary ?? []).map((d) => [
      d.variableName,
      d.questionId,
      d.typeLabel,
      d.dataType,
      d.label,
      d.answerCodes,
      d.unit,
      d.required ? "Ya" : "Tidak",
    ]);
    const wsDict = XLSX.utils.aoa_to_sheet([dictHeader, ...dictRows]);
    XLSX.utils.book_append_sheet(wb, wsDict, "Data Dictionary");

    XLSX.writeFile(wb, `laporan-survey-${data.survey.id}.xlsx`);
  }

  function exportPdf() {
    setActiveTab("summary");
    setTimeout(() => {
      window.print();
    }, 100);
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
          className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#0F5C6E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B4654]"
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

  const exportCols = buildExportColumns(data.survey.questions);

  return (
    <div className="space-y-10">
      {/* Clinical Report Header */}
      <header className="border-b border-[#E4E4E7] pb-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <Link
              href="/surveys"
              className="no-print inline-flex items-center gap-1 text-xs font-medium text-[#0F5C6E] hover:text-[#0B4654]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Daftar Survey
            </Link>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#52525B]">
              Laporan Hasil · Kode {data.survey.id} · Status{" "}
              {data.survey.status === "closed" ? "Ditutup" : "Aktif"}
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

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyPublicUrl}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F2]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#166534]" /> URL Disalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Salin Link
                </>
              )}
            </button>
            <Link
              href={`/s/${surveyId}`}
              target="_blank"
              className="inline-flex items-center gap-1 rounded-md border border-[#D4D4D8] bg-white px-3 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F2]"
            >
              Formulir <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={fetchResults}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F2]"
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
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F2] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
            <button
              type="button"
              onClick={exportExcel}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F2]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#0F5C6E]" /> Excel
              (.xlsx)
            </button>
            <button
              type="button"
              onClick={exportPdf}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F5C6E] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#0B4654]"
            >
              <Printer className="h-3.5 w-3.5" /> Laporan PDF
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

      {/* Report Navigation Tabs */}
      <div className="no-print flex flex-wrap items-center gap-1 border-b border-[#E4E4E7]">
        {[
          { id: "summary", label: "Ringkasan & Statistik" },
          {
            id: "responses",
            label: `Data Responden (${data.responses.length})`,
          },
          {
            id: "dictionary",
            label: `Data Dictionary (${(data.dataDictionary ?? []).length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() =>
              setActiveTab(tab.id as "summary" | "responses" | "dictionary")
            }
            className={`relative px-4 py-2.5 text-xs font-medium transition-colors duration-150 ${
              activeTab === tab.id
                ? "text-[#18181B]"
                : "text-[#52525B] hover:text-[#18181B]"
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0F5C6E]" />
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: SUMMARY & DESCRIPTIVE STATISTICS */}
      {activeTab === "summary" && (
        <section>
          <div className="divide-y divide-[#E4E4E7]">
            {data.summary.map((qSum) => {
              const catMeta = QUESTION_CATALOG_MAP[qSum.type];
              return (
                <article
                  key={qSum.questionId}
                  className="break-inside-avoid py-8 first:pt-2"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-[18px] font-medium leading-[1.45] text-[#18181B]">
                      <span className="mr-2.5 font-mono text-xs font-medium text-[#0F5C6E]">
                        {qSum.variableCode}
                      </span>
                      {qSum.prompt}
                    </h2>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#52525B]">
                      {catMeta?.shortLabel ?? qSum.type} · n={qSum.totalAnswered}
                    </span>
                  </div>

                  {qSum.type === "multiple_choice" && (
                    <p className="mt-1 text-xs text-[#52525B]">
                      Responden dapat memilih lebih dari satu opsi; persentase
                      dihitung terhadap jumlah responden yang menjawab (n=
                      {qSum.totalAnswered}).
                    </p>
                  )}

                  {qSum.modeLabels &&
                    qSum.modeLabels.length > 0 &&
                    !qSum.numericStats && (
                      <p className="mt-2 font-mono text-xs text-[#52525B]">
                        Modus:{" "}
                        <strong className="font-medium text-[#18181B]">
                          {qSum.modeLabels.join(", ")}
                        </strong>
                      </p>
                    )}

                  {/* Type-appropriate Numeric Descriptive Statistics */}
                  {qSum.numericStats && (
                    <dl className="mt-4 grid grid-cols-2 gap-4 rounded-md border border-[#E4E4E7] bg-white p-4 sm:grid-cols-6">
                      <div>
                        <dt className="font-mono text-[10px] uppercase tracking-wider text-[#0F5C6E]">
                          Mean
                        </dt>
                        <dd className="mt-1 font-mono text-lg font-medium tabular-nums text-[#18181B]">
                          {qSum.numericStats.mean}
                          {qSum.type === "percentage_scale" ? "%" : ""}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                          Median
                        </dt>
                        <dd className="mt-1 font-mono text-lg font-medium tabular-nums text-[#18181B]">
                          {qSum.numericStats.median}
                          {qSum.type === "percentage_scale" ? "%" : ""}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                          Modus
                        </dt>
                        <dd className="mt-1 font-mono text-sm font-medium tabular-nums text-[#18181B]">
                          {qSum.numericStats.mode.length > 0
                            ? qSum.numericStats.mode
                                .map((m) =>
                                  qSum.type === "percentage_scale"
                                    ? `${m}%`
                                    : String(m)
                                )
                                .join(", ")
                            : "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                          Std. Dev (SD)
                        </dt>
                        <dd className="mt-1 font-mono text-lg font-medium tabular-nums text-[#18181B]">
                          {qSum.numericStats.stdDev}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                          Minimum
                        </dt>
                        <dd className="mt-1 font-mono text-lg tabular-nums text-[#18181B]">
                          {qSum.numericStats.min}
                          {qSum.type === "percentage_scale" ? "%" : ""}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                          Maksimum
                        </dt>
                        <dd className="mt-1 font-mono text-lg tabular-nums text-[#18181B]">
                          {qSum.numericStats.max}
                          {qSum.type === "percentage_scale" ? "%" : ""}
                        </dd>
                      </div>
                    </dl>
                  )}

                  {/* Frequency Distribution Bars (Single, Multiple, Binary, Likert, Rating, Date) */}
                  {qSum.optionStats && qSum.optionStats.length > 0 && (
                    <div className="mt-5 max-w-2xl space-y-3">
                      {qSum.optionStats.map((opt) => (
                        <div key={opt.option}>
                          <div className="flex items-baseline justify-between text-sm">
                            <span className="text-[#18181B]">
                              {opt.numericValue !== undefined &&
                              qSum.type === "likert_scale" ? (
                                <span className="mr-2 font-mono text-xs text-[#71717A]">
                                  [{opt.numericValue}]
                                </span>
                              ) : null}
                              {opt.option}
                            </span>
                            <span className="font-mono text-xs tabular-nums text-[#52525B]">
                              {opt.count} ({opt.percentage}%)
                            </span>
                          </div>
                          <div className="mt-1 h-2 w-full overflow-hidden rounded-xs bg-[#F4F4F2]">
                            <div
                              className="h-full bg-[#0F5C6E]"
                              style={{
                                width: `${Math.min(100, opt.percentage)}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Percentage Scale Quintiles */}
                  {qSum.percentageStats && (
                    <div className="mt-5 max-w-2xl space-y-2">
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
                              className="h-full bg-[#18181B]"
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
                  )}

                  {/* Matrix Summary Table */}
                  {qSum.matrixStats && (
                    <div className="mt-5 overflow-x-auto rounded-md border border-[#E4E4E7] bg-white">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E4E4E7] bg-[#F4F4F2]">
                            <th className="p-3 font-medium text-[#52525B]">
                              Pernyataan
                            </th>
                            {(qSum.matrixStats[0]?.columns ?? []).map((c) => (
                              <th
                                key={c.option}
                                className="p-3 text-center font-medium text-[#52525B]"
                              >
                                {c.option}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F4F4F2]">
                          {qSum.matrixStats.map((rowStat) => (
                            <tr key={rowStat.row}>
                              <th
                                scope="row"
                                className="p-3 font-medium text-[#18181B]"
                              >
                                {rowStat.row}{" "}
                                <span className="font-mono text-[10px] text-[#71717A]">
                                  (n={rowStat.totalAnswered})
                                </span>
                              </th>
                              {rowStat.columns.map((c) => (
                                <td
                                  key={c.option}
                                  className="p-3 text-center font-mono tabular-nums text-[#27272A]"
                                >
                                  {c.count}{" "}
                                  <span className="text-[#71717A]">
                                    ({c.percentage}%)
                                  </span>
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Ranking Summary */}
                  {qSum.rankingStats && (
                    <div className="mt-5 overflow-x-auto rounded-md border border-[#E4E4E7] bg-white">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E4E4E7] bg-[#F4F4F2]">
                            <th className="p-3 font-mono text-[#52525B]">
                              Urutan
                            </th>
                            <th className="p-3 text-[#52525B]">Pilihan</th>
                            <th className="p-3 text-right font-mono text-[#52525B]">
                              Rata-rata Peringkat
                            </th>
                            <th className="p-3 text-right font-mono text-[#52525B]">
                              Peringkat #1
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F4F4F2]">
                          {qSum.rankingStats.map((rStat, rIdx) => (
                            <tr key={rStat.option}>
                              <td className="p-3 font-mono font-semibold text-[#0F5C6E]">
                                #{rIdx + 1}
                              </td>
                              <td className="p-3 font-medium text-[#18181B]">
                                {rStat.option}
                              </td>
                              <td className="p-3 text-right font-mono tabular-nums text-[#18181B]">
                                {rStat.averageRank || "—"}
                              </td>
                              <td className="p-3 text-right font-mono tabular-nums text-[#52525B]">
                                {rStat.firstPlaceCount}x
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Text Samples */}
                  {(qSum.type === "short_text" || qSum.type === "long_text") &&
                    qSum.textSamples && (
                      <div className="mt-4 space-y-2 max-w-2xl">
                        {qSum.textSamples.length === 0 ? (
                          <p className="text-xs text-[#71717A]">
                            Belum ada jawaban teks.
                          </p>
                        ) : (
                          qSum.textSamples.map((txt, tIdx) => (
                            <p
                              key={tIdx}
                              className="rounded-sm border border-[#E4E4E7] bg-white px-3.5 py-2.5 text-sm text-[#27272A]"
                            >
                              {txt}
                            </p>
                          ))
                        )}
                      </div>
                    )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: INDIVIDUAL RESPONSES TABLE */}
      {activeTab === "responses" && (
        <section>
          <h2 id="responses-table-caption" className="sr-only">
            Tabel Jawaban Responden
          </h2>
          {data.responses.length === 0 ? (
            <div className="rounded-md border border-[#E4E4E7] bg-white p-8 text-center text-sm text-[#52525B]">
              Belum ada tanggapan yang masuk.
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
                    {exportCols.map((c) => (
                      <th key={c.header} scope="col">
                        {c.header}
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
                      {exportCols.map((c) => {
                        const raw = formatCellValue(
                          c.question,
                          r.answers[c.question.id],
                          c.matrixRow
                        );
                        const display =
                          raw === ""
                            ? "—"
                            : c.question.type === "percentage_scale"
                              ? `${raw}%`
                              : String(raw);
                        return (
                          <td key={c.header} data-label={c.header}>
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
      )}

      {/* TAB 3: DATA DICTIONARY */}
      {activeTab === "dictionary" && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-[#52525B]">
            <BookOpen className="h-4 w-4 text-[#0F5C6E]" />
            <span>
              Dokumentasi variabel instrumen (otomatis disertakan pada sheet{" "}
              <code className="font-mono text-[#18181B]">Data Dictionary</code>{" "}
              saat ekspor Excel).
            </span>
          </div>

          <div className="overflow-x-auto rounded-md border border-[#E4E4E7] bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E4E4E7] bg-[#F4F4F2] font-mono text-[11px] uppercase tracking-wider text-[#52525B]">
                  <th className="p-3">Variabel</th>
                  <th className="p-3">ID Pertanyaan</th>
                  <th className="p-3">Tipe Data</th>
                  <th className="p-3">Label Pertanyaan</th>
                  <th className="p-3">Kode Jawaban</th>
                  <th className="p-3">Satuan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F4F2]">
                {(data.dataDictionary ?? []).map((entry) => (
                  <tr key={entry.variableName}>
                    <td className="p-3 font-mono font-semibold text-[#0F5C6E]">
                      {entry.variableName}
                    </td>
                    <td className="p-3 font-mono text-[#71717A]">
                      {entry.questionId}
                    </td>
                    <td className="p-3 text-[#27272A]">{entry.dataType}</td>
                    <td className="p-3 font-medium text-[#18181B]">
                      {entry.label}
                    </td>
                    <td className="p-3 text-[#52525B]">{entry.answerCodes}</td>
                    <td className="p-3 font-mono text-[#52525B]">
                      {entry.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
