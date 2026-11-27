"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  CopyPlus,
  Eye,
  FileText,
  Info,
  Layers,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type {
  PublicSurvey,
  QuestionType,
  StorageMode,
  SurveySection,
} from "@/lib/types";
import {
  DEFAULT_LIKERT_OPTIONS,
  DEFAULT_MATRIX_COLUMNS,
  QUESTION_CATALOG,
  QUESTION_CATEGORIES,
} from "@/lib/question-catalog";
import { saveSurveyToHistory } from "@/lib/local-history";
import PublicSurveyForm from "@/components/PublicSurveyForm";

interface DraftQuestion {
  localId: string;
  type: QuestionType;
  prompt: string;
  description: string;
  required: boolean;
  sectionId?: string;
  options: string[];
  displayMode: "radio" | "dropdown";
  allowOther: boolean;
  minSelect: string;
  maxSelect: string;
  yesLabel: string;
  noLabel: string;
  allowNA: boolean;
  naLabel: string;
  minValue: string;
  maxValue: string;
  minLabel: string;
  maxLabel: string;
  step: number;
  unit: string;
  decimals: number;
  placeholder: string;
  maxLength: string;
  minDate: string;
  maxDate: string;
  rows: string[];
  columns: string[];
}

interface PublishedInfo {
  id: string;
  title: string;
  status: "draft" | "active";
  shareUrl: string;
  resultsUrl: string;
  storageMode: StorageMode;
}

let draftSeq = 1;

function makeDraftQuestion(
  type: QuestionType,
  fixedId?: string,
  sectionId?: string
): DraftQuestion {
  const localId = fixedId ?? `draft_${++draftSeq}`;
  const base: DraftQuestion = {
    localId,
    type,
    prompt: "",
    description: "",
    required: true,
    sectionId,
    options: ["Pilihan 1", "Pilihan 2"],
    displayMode: "radio",
    allowOther: false,
    minSelect: "",
    maxSelect: "",
    yesLabel: "Ya",
    noLabel: "Tidak",
    allowNA: false,
    naLabel: "Tidak Tahu / Tidak Berlaku",
    minValue: "",
    maxValue: "",
    minLabel: "",
    maxLabel: "",
    step: 5,
    unit: "",
    decimals: 0,
    placeholder: "",
    maxLength: "",
    minDate: "",
    maxDate: "",
    rows: ["Pernyataan 1", "Pernyataan 2"],
    columns: [...DEFAULT_MATRIX_COLUMNS],
  };

  if (type === "multiple_choice") {
    return { ...base, options: ["Opsi A", "Opsi B", "Opsi C"] };
  }
  if (type === "likert_scale") {
    return { ...base, options: [...DEFAULT_LIKERT_OPTIONS] };
  }
  if (type === "rating_scale") {
    return {
      ...base,
      minValue: "1",
      maxValue: "5",
      minLabel: "Sangat Rendah",
      maxLabel: "Sangat Tinggi",
    };
  }
  if (type === "percentage_scale") {
    return {
      ...base,
      minLabel: "0% (Sangat Rendah)",
      maxLabel: "100% (Sangat Tinggi)",
      step: 5,
    };
  }
  if (type === "numeric_input") {
    return { ...base, placeholder: "Masukkan angka" };
  }
  if (type === "short_text") {
    return { ...base, maxLength: "150", placeholder: "Tulis jawaban singkat..." };
  }
  if (type === "long_text") {
    return { ...base, maxLength: "1000", placeholder: "Uraikan tanggapan Anda..." };
  }
  if (type === "ranking") {
    return { ...base, options: ["Prioritas A", "Prioritas B", "Prioritas C"] };
  }
  return base;
}

function toOptionalNum(s: string): number | undefined {
  if (!s.trim()) return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

export default function SurveyBuilder() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [collectRespondentName, setCollectRespondentName] = useState(false);
  const [sections, setSections] = useState<SurveySection[]>([]);
  const [questions, setQuestions] = useState<DraftQuestion[]>(() => [
    makeDraftQuestion("option_choice", "draft_initial_1"),
  ]);
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [published, setPublished] = useState<PublishedInfo | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [storageMode, setStorageMode] = useState<StorageMode | null>(null);

  useEffect(() => {
    let active = true;
    async function checkStorage() {
      try {
        const res = await fetch("/api/surveys", { cache: "no-store" });
        const data = (await res.json()) as { storageMode?: StorageMode };
        if (active && data.storageMode) setStorageMode(data.storageMode);
      } catch {
        // ignore
      }
    }
    void checkStorage();
    return () => {
      active = false;
    };
  }, []);

  function addSection() {
    const id = `sec_draft_${++draftSeq}`;
    setSections((prev) => [
      ...prev,
      { id, title: `Bagian ${prev.length + 1}`, description: "" },
    ]);
  }

  function updateSection(id: string, patch: Partial<SurveySection>) {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  }

  function removeSection(id: string) {
    setSections((prev) => prev.filter((s) => s.id !== id));
    setQuestions((prev) =>
      prev.map((q) => (q.sectionId === id ? { ...q, sectionId: undefined } : q))
    );
  }

  function addQuestion(type: QuestionType) {
    const defaultSection = sections.length > 0 ? sections[sections.length - 1].id : undefined;
    setQuestions((prev) => [...prev, makeDraftQuestion(type, undefined, defaultSection)]);
  }

  function duplicateQuestion(index: number) {
    setQuestions((prev) => {
      const source = prev[index];
      const clone: DraftQuestion = {
        ...source,
        localId: `draft_${++draftSeq}`,
        options: [...source.options],
        rows: [...source.rows],
        columns: [...source.columns],
      };
      const copy = [...prev];
      copy.splice(index + 1, 0, clone);
      return copy;
    });
  }

  function updateQuestion(localId: string, patch: Partial<DraftQuestion>) {
    setQuestions((prev) =>
      prev.map((q) => (q.localId === localId ? { ...q, ...patch } : q))
    );
  }

  function switchQuestionType(localId: string, nextType: QuestionType) {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.localId !== localId) return q;
        const fresh = makeDraftQuestion(nextType, q.localId, q.sectionId);
        return {
          ...fresh,
          prompt: q.prompt,
          description: q.description,
          required: q.required,
        };
      })
    );
  }

  function removeQuestion(localId: string) {
    setQuestions((prev) => prev.filter((q) => q.localId !== localId));
  }

  function moveQuestion(index: number, direction: -1 | 1) {
    setQuestions((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }

  function updateArrayItem(
    localId: string,
    field: "options" | "rows" | "columns",
    idx: number,
    value: string
  ) {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.localId !== localId) return q;
        const copy = [...q[field]];
        copy[idx] = value;
        return { ...q, [field]: copy };
      })
    );
  }

  function addArrayItem(
    localId: string,
    field: "options" | "rows" | "columns",
    prefix: string
  ) {
    setQuestions((prev) =>
      prev.map((q) =>
        q.localId === localId
          ? { ...q, [field]: [...q[field], `${prefix} ${q[field].length + 1}`] }
          : q
      )
    );
  }

  function removeArrayItem(
    localId: string,
    field: "options" | "rows" | "columns",
    idx: number,
    minLen: number
  ) {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.localId !== localId || q[field].length <= minLen) return q;
        return { ...q, [field]: q[field].filter((_, i) => i !== idx) };
      })
    );
  }

  function loadTemplate() {
    setPublished(null);
    setError(null);
    setMode("edit");
    const sec1 = `sec_tpl_${++draftSeq}`;
    const sec2 = `sec_tpl_${++draftSeq}`;
    setSections([
      {
        id: sec1,
        title: "Bagian 1 — Profil & Pengalaman Layanan",
        description: "Informasi dasar kunjungan dan persepsi layanan.",
      },
      {
        id: sec2,
        title: "Bagian 2 — Penilaian Skala & Evaluasi",
        description: "Penilaian kuantitatif dan prioritas peningkatan mutu.",
      },
    ]);
    setTitle("Evaluasi Mutu Layanan Klinis 2026");
    setDescription(
      "Mohon kesediaan Anda mengisi kuesioner ini. Seluruh tanggapan bersifat anonim dan digunakan untuk evaluasi mutu layanan."
    );
    setQuestions([
      {
        ...makeDraftQuestion("option_choice", `tpl_${++draftSeq}`, sec1),
        prompt: "Frekuensi kunjungan Anda dalam 6 bulan terakhir?",
        options: ["Lebih dari 5 kali", "2–5 kali", "1 kali", "Baru pertama kali"],
      },
      {
        ...makeDraftQuestion("binary_choice", `tpl_${++draftSeq}`, sec1),
        prompt: "Apakah informasi prosedur dijelaskan dengan jelas sebelum tindakan?",
        yesLabel: "Ya",
        noLabel: "Tidak",
      },
      {
        ...makeDraftQuestion("multiple_choice", `tpl_${++draftSeq}`, sec1),
        prompt: "Aspek pelayanan apa saja yang menurut Anda sudah baik?",
        options: [
          "Ketepatan waktu",
          "Komunikasi tenaga medis",
          "Kebersihan ruang",
          "Kejelasan administrasi",
        ],
        allowOther: true,
      },
      {
        ...makeDraftQuestion("likert_scale", `tpl_${++draftSeq}`, sec2),
        prompt: "Staf merespons pertanyaan saya dengan sopan dan informatif.",
        allowNA: true,
      },
      {
        ...makeDraftQuestion("percentage_scale", `tpl_${++draftSeq}`, sec2),
        prompt: "Berapa persen tingkat kepuasan Anda secara keseluruhan?",
        minLabel: "0% (Sangat Tidak Puas)",
        maxLabel: "100% (Sangat Puas)",
      },
      {
        ...makeDraftQuestion("numeric_input", `tpl_${++draftSeq}`, sec2),
        prompt: "Berapa lama waktu tunggu Anda sebelum dilayani?",
        unit: "menit",
        minValue: "0",
        maxValue: "300",
        required: false,
      },
    ]);
  }

  function serializeQuestion(q: DraftQuestion) {
    return {
      type: q.type,
      prompt: q.prompt.trim(),
      description: q.description.trim() || undefined,
      required: q.required,
      sectionId: q.sectionId,
      options:
        q.type === "option_choice" ||
        q.type === "multiple_choice" ||
        q.type === "likert_scale" ||
        q.type === "ranking"
          ? q.options.map((o) => o.trim()).filter(Boolean)
          : undefined,
      displayMode: q.type === "option_choice" ? q.displayMode : undefined,
      allowOther:
        q.type === "option_choice" || q.type === "multiple_choice"
          ? q.allowOther
          : undefined,
      minSelect:
        q.type === "multiple_choice" ? toOptionalNum(q.minSelect) : undefined,
      maxSelect:
        q.type === "multiple_choice" ? toOptionalNum(q.maxSelect) : undefined,
      yesLabel: q.type === "binary_choice" ? q.yesLabel : undefined,
      noLabel: q.type === "binary_choice" ? q.noLabel : undefined,
      allowNA: q.type === "likert_scale" ? q.allowNA : undefined,
      naLabel: q.type === "likert_scale" && q.allowNA ? q.naLabel : undefined,
      minValue:
        q.type === "rating_scale" || q.type === "numeric_input"
          ? toOptionalNum(q.minValue)
          : undefined,
      maxValue:
        q.type === "rating_scale" || q.type === "numeric_input"
          ? toOptionalNum(q.maxValue)
          : undefined,
      minLabel:
        q.type === "rating_scale" || q.type === "percentage_scale"
          ? q.minLabel
          : undefined,
      maxLabel:
        q.type === "rating_scale" || q.type === "percentage_scale"
          ? q.maxLabel
          : undefined,
      step: q.type === "percentage_scale" ? q.step : undefined,
      unit: q.type === "numeric_input" ? q.unit : undefined,
      decimals: q.type === "numeric_input" ? q.decimals : undefined,
      placeholder:
        q.type === "numeric_input" ||
        q.type === "short_text" ||
        q.type === "long_text"
          ? q.placeholder
          : undefined,
      maxLength:
        q.type === "short_text" || q.type === "long_text"
          ? toOptionalNum(q.maxLength)
          : undefined,
      minDate: q.type === "date_input" ? q.minDate || undefined : undefined,
      maxDate: q.type === "date_input" ? q.maxDate || undefined : undefined,
      rows:
        q.type === "matrix_scale"
          ? q.rows.map((r) => r.trim()).filter(Boolean)
          : undefined,
      columns:
        q.type === "matrix_scale"
          ? q.columns.map((c) => c.trim()).filter(Boolean)
          : undefined,
    };
  }

  async function submitSurvey(targetStatus: "draft" | "active") {
    setError(null);

    if (!title.trim()) {
      setError("Judul survey wajib diisi.");
      return;
    }
    if (questions.length === 0) {
      setError("Tambahkan minimal 1 pertanyaan.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/surveys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          status: targetStatus,
          collectRespondentName,
          sections: sections.filter((s) => s.title.trim().length > 0),
          questions: questions.map(serializeQuestion),
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        survey?: {
          id: string;
          adminToken: string;
          title: string;
          status?: "draft" | "active";
          createdAt: string;
        };
        sharePath?: string;
        resultsPath?: string;
        storageMode?: StorageMode;
      };

      if (!res.ok || !data.survey || !data.sharePath || !data.resultsPath) {
        setError(data.error ?? "Gagal menyimpan survey.");
        return;
      }

      const origin = window.location.origin;
      const savedStatus = data.survey.status === "draft" ? "draft" : "active";
      const info: PublishedInfo = {
        id: data.survey.id,
        title: data.survey.title,
        status: savedStatus,
        shareUrl: `${origin}${data.sharePath}`,
        resultsUrl: `${origin}${data.resultsPath}`,
        storageMode: data.storageMode ?? "local-file",
      };

      setPublished(info);
      setStorageMode(info.storageMode);
      setMode("edit");

      saveSurveyToHistory({
        id: data.survey.id,
        adminToken: data.survey.adminToken,
        title: data.survey.title,
        createdAt: data.survey.createdAt,
      });
    } catch {
      setError("Terjadi gangguan jaringan saat menyimpan survey.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePublish(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await submitSurvey("active");
  }

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2000);
    } catch {
      // ignore
    }
  }

  const estimatedMinutes = Math.max(1, Math.ceil((questions.length * 20) / 60));

  const previewSurvey: PublicSurvey = {
    id: "preview",
    title: title.trim() || "Judul Instrumen (Pratinjau)",
    description: description.trim(),
    collectRespondentName,
    sections: sections.length > 0 ? sections : undefined,
    createdAt: "",
    questions: questions.map((q) => ({
      id: q.localId,
      ...serializeQuestion(q),
      prompt: q.prompt.trim() || "Rumusan pertanyaan belum diisi",
    })),
  };

  return (
    <div className="space-y-8">
      {storageMode === "vercel-tmp" && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-md border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm text-[#92400E]"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Mode penyimpanan sementara:</strong> Hubungkan Upstash Redis
            di Vercel Storage agar data survey tersimpan permanen.
          </p>
        </div>
      )}

      {published && (
        <section
          aria-live="polite"
          className="rounded-md border border-[#BBF7D0] bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-[#166534]">
                <Check className="h-3.5 w-3.5" />{" "}
                {published.status === "draft"
                  ? "Disimpan sebagai Draft"
                  : "Instrumen Dipublikasikan"}
              </span>
              <h2 className="mt-1 text-xl font-semibold text-[#18181B]">
                {published.title}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/surveys"
                className="rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2 text-xs font-medium text-[#18181B] transition-colors duration-200 hover:bg-[#F4F4F2]"
              >
                Daftar Survey
              </Link>
              <button
                type="button"
                onClick={() => {
                  setPublished(null);
                  setTitle("");
                  setDescription("");
                  setSections([]);
                  setQuestions([makeDraftQuestion("option_choice")]);
                }}
                className="rounded-md bg-[#18181B] px-3.5 py-2 text-xs font-medium text-white transition-colors duration-200 hover:bg-[#27272A]"
              >
                Susun Baru
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#0F5C6E]">
                1. Tautan Distribusi Responden
              </p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={published.shareUrl}
                  aria-label="URL Survey Responden"
                  className="w-full rounded-md border border-[#D4D4D8] bg-[#FAFAF9] px-3 py-2 font-mono text-xs text-[#18181B]"
                />
                <button
                  type="button"
                  onClick={() => copyText("pub-share", published.shareUrl)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#0F5C6E] px-3 py-2 text-xs font-medium text-white transition-colors duration-200 hover:bg-[#0B4654]"
                >
                  {copiedKey === "pub-share" ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Salin
                    </>
                  )}
                </button>
              </div>
              <Link
                href={`/s/${published.id}`}
                target="_blank"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#0F5C6E] hover:text-[#0B4654]"
              >
                Buka formulir responden <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
                2. Tautan Laporan Hasil (Internal)
              </p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={published.resultsUrl}
                  aria-label="URL Laporan Hasil"
                  className="w-full rounded-md border border-[#D4D4D8] bg-[#FAFAF9] px-3 py-2 font-mono text-xs text-[#18181B]"
                />
                <button
                  type="button"
                  onClick={() => copyText("pub-results", published.resultsUrl)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#18181B] px-3 py-2 text-xs font-medium text-white transition-colors duration-200 hover:bg-[#27272A]"
                >
                  {copiedKey === "pub-results" ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Salin
                    </>
                  )}
                </button>
              </div>
              <Link
                href={published.resultsUrl.replace(window.location.origin, "")}
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#18181B] hover:text-[#52525B]"
              >
                Buka laporan hasil <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Mode Switcher & Metadata Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] pb-4">
        <div className="inline-flex rounded-md border border-[#D4D4D8] bg-white p-0.5">
          <button
            type="button"
            onClick={() => setMode("edit")}
            className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
              mode === "edit"
                ? "bg-[#18181B] text-white"
                : "text-[#52525B] hover:text-[#18181B]"
            }`}
          >
            <Pencil className="h-3.5 w-3.5" /> Editor
          </button>
          <button
            type="button"
            onClick={() => setMode("preview")}
            className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
              mode === "preview"
                ? "bg-[#18181B] text-white"
                : "text-[#52525B] hover:text-[#18181B]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" /> Pratinjau Responden
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-[#52525B]">
            {questions.length} item · estimasi ~{estimatedMinutes} menit
          </span>
          <button
            type="button"
            onClick={loadTemplate}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-200 hover:bg-[#F4F4F2]"
          >
            <FileText className="h-3.5 w-3.5 text-[#0F5C6E]" /> Muat Contoh
            Template
          </button>
        </div>
      </div>

      {mode === "preview" ? (
        <div className="mx-auto max-w-[680px] rounded-md border border-[#E4E4E7] bg-[#FAFAF9] p-6 sm:p-10">
          <p className="mb-6 rounded-sm bg-[#F0F9FA] px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-[#0F5C6E]">
            Pratinjau Tampilan Responden — Kembali ke tab Editor untuk
            mempublikasikan
          </p>
          <PublicSurveyForm survey={previewSurvey} previewMode />
        </div>
      ) : (
        <form onSubmit={handlePublish} className="max-w-[820px] space-y-10">
          {/* 1. Instrument Identity */}
          <section className="space-y-5 border-b border-[#E4E4E7] pb-8">
            <div>
              <label
                htmlFor="survey-title"
                className="block text-sm font-medium text-[#18181B]"
              >
                Judul Instrumen <span className="text-[#991B1B]">*</span>
              </label>
              <input
                id="survey-title"
                type="text"
                required
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Evaluasi Mutu Layanan Klinis 2026"
                aria-invalid="false"
                className="survey-input mt-1.5 w-full rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#0F5C6E] focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]/15"
              />
              <p className="field-error-msg mt-1.5 items-center gap-1 text-xs text-[#991B1B]">
                <AlertCircle className="h-3.5 w-3.5" /> Judul instrumen wajib
                diisi.
              </p>
            </div>

            <div>
              <label
                htmlFor="survey-desc"
                className="block text-sm font-medium text-[#18181B]"
              >
                Pengantar &amp; Instruksi Responden{" "}
                <span className="font-normal text-[#52525B]">(Opsional)</span>
              </label>
              <textarea
                id="survey-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Sampaikan tujuan penilaian, jaminan kerahasiaan, dan petunjuk singkat pengisian..."
                className="mt-1.5 w-full rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#0F5C6E] focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]/15"
              />
            </div>

            <div className="pt-1">
              <label className="inline-flex items-center gap-2.5 text-xs text-[#52525B]">
                <input
                  type="checkbox"
                  checked={collectRespondentName}
                  onChange={(e) => setCollectRespondentName(e.target.checked)}
                  className="h-4 w-4 rounded-xs border-[#D4D4D8]"
                />
                <span>
                  Sertakan kolom Nama / Inisial Responden (opsional; nonaktif
                  secara default untuk anonimitas penuh)
                </span>
              </label>
            </div>
          </section>

          {/* 2. Optional Sections */}
          <section className="space-y-4 border-b border-[#E4E4E7] pb-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[#18181B]">
                  <Layers className="h-4 w-4 text-[#0F5C6E]" /> Bagian / Seksi
                  Survey{" "}
                  <span className="font-normal text-[#52525B]">(Opsional)</span>
                </h2>
                <p className="mt-0.5 text-xs text-[#52525B]">
                  Kelompokkan pertanyaan ke dalam beberapa bagian agar
                  kuesioner panjang lebih terstruktur.
                </p>
              </div>
              <button
                type="button"
                onClick={addSection}
                className="inline-flex items-center gap-1 rounded-md border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:bg-[#F4F4F2]"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah Bagian
              </button>
            </div>

            {sections.length > 0 && (
              <div className="space-y-2.5">
                {sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className="grid gap-2 rounded-md border border-[#E4E4E7] bg-white p-3.5 sm:grid-cols-[1fr_1fr_auto]"
                  >
                    <input
                      type="text"
                      value={sec.title}
                      onChange={(e) =>
                        updateSection(sec.id, { title: e.target.value })
                      }
                      placeholder={`Judul Bagian ${idx + 1}`}
                      className="rounded-sm border border-[#D4D4D8] px-3 py-1.5 text-xs font-medium text-[#18181B] focus:border-[#0F5C6E] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={sec.description ?? ""}
                      onChange={(e) =>
                        updateSection(sec.id, { description: e.target.value })
                      }
                      placeholder="Deskripsi singkat bagian (opsional)"
                      className="rounded-sm border border-[#E4E4E7] px-3 py-1.5 text-xs text-[#52525B] focus:border-[#0F5C6E] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeSection(sec.id)}
                      aria-label="Hapus bagian"
                      className="rounded-sm p-1.5 text-[#71717A] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. Question List */}
          <section className="divide-y divide-[#E4E4E7]">
            {questions.map((q, idx) => (
              <div key={q.localId} className="py-7 first:pt-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-medium text-[#0F5C6E]">
                      Q{String(idx + 1).padStart(2, "0")}
                    </span>
                    <select
                      aria-label={`Tipe pertanyaan ${idx + 1}`}
                      value={q.type}
                      onChange={(e) =>
                        switchQuestionType(
                          q.localId,
                          e.target.value as QuestionType
                        )
                      }
                      className="rounded-sm border border-[#D4D4D8] bg-white px-2.5 py-1 text-xs font-medium text-[#18181B] focus:border-[#0F5C6E] focus:outline-none"
                    >
                      {QUESTION_CATEGORIES.map((cat) => (
                        <optgroup key={cat.id} label={cat.label}>
                          {QUESTION_CATALOG.filter(
                            (item) => item.category === cat.id
                          ).map((item) => (
                            <option key={item.type} value={item.type}>
                              {item.code}. {item.label}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>

                    {sections.length > 0 && (
                      <select
                        aria-label={`Bagian untuk pertanyaan ${idx + 1}`}
                        value={q.sectionId ?? ""}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            sectionId: e.target.value || undefined,
                          })
                        }
                        className="rounded-sm border border-[#E4E4E7] bg-[#FAFAF9] px-2.5 py-1 text-xs text-[#52525B] focus:border-[#0F5C6E] focus:outline-none"
                      >
                        <option value="">Tanpa Bagian</option>
                        {sections.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveQuestion(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Pindahkan ke atas"
                      className="rounded-sm p-1.5 text-[#52525B] hover:bg-[#F4F4F2] hover:text-[#18181B] disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveQuestion(idx, 1)}
                      disabled={idx === questions.length - 1}
                      aria-label="Pindahkan ke bawah"
                      className="rounded-sm p-1.5 text-[#52525B] hover:bg-[#F4F4F2] hover:text-[#18181B] disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateQuestion(idx)}
                      aria-label="Duplikasi pertanyaan"
                      className="rounded-sm p-1.5 text-[#52525B] hover:bg-[#F4F4F2] hover:text-[#18181B]"
                    >
                      <CopyPlus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeQuestion(q.localId)}
                      disabled={questions.length <= 1}
                      aria-label="Hapus pertanyaan"
                      className="rounded-sm p-1.5 text-[#52525B] hover:bg-[#FEF2F2] hover:text-[#991B1B] disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Prompt & Description */}
                <div className="mt-3.5 space-y-2">
                  <div>
                    <label
                      htmlFor={`q-prompt-${q.localId}`}
                      className="sr-only"
                    >
                      Rumusan Pertanyaan {idx + 1}
                    </label>
                    <input
                      id={`q-prompt-${q.localId}`}
                      type="text"
                      required
                      value={q.prompt}
                      onChange={(e) =>
                        updateQuestion(q.localId, { prompt: e.target.value })
                      }
                      placeholder={`Tulis rumusan pertanyaan #${idx + 1}...`}
                      aria-invalid="false"
                      className="survey-input w-full rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-[15px] font-medium text-[#18181B] placeholder:font-normal placeholder:text-[#71717A] focus:border-[#0F5C6E] focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]/15"
                    />
                    <p className="field-error-msg mt-1 items-center gap-1 text-xs text-[#991B1B]">
                      <AlertCircle className="h-3.5 w-3.5" /> Rumusan pertanyaan
                      wajib diisi.
                    </p>
                  </div>

                  <input
                    type="text"
                    value={q.description}
                    onChange={(e) =>
                      updateQuestion(q.localId, { description: e.target.value })
                    }
                    placeholder="Petunjuk pengisian tambahan (opsional)"
                    className="w-full rounded-md border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs text-[#52525B] placeholder:text-[#71717A] focus:border-[#0F5C6E] focus:outline-none"
                  />
                </div>

                {/* === TYPE-SPECIFIC SETTINGS (ONLY RELEVANT FIELDS SHOWN) === */}

                {/* 01. Single Choice & 02. Multiple Choice & 04. Likert & 12. Ranking */}
                {(q.type === "option_choice" ||
                  q.type === "multiple_choice" ||
                  q.type === "likert_scale" ||
                  q.type === "ranking") && (
                  <div className="mt-4 space-y-2 pl-1">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                      {q.type === "likert_scale"
                        ? "Kategori Skala Berurutan (Nilai 1 s.d. N)"
                        : q.type === "ranking"
                          ? "Daftar Item yang Akan Diurutkan Responden"
                          : "Daftar Pilihan Jawaban"}
                    </p>
                    {q.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <span className="w-6 font-mono text-[11px] text-[#71717A]">
                          {q.type === "likert_scale" || q.type === "ranking"
                            ? `${optIdx + 1}.`
                            : `${String.fromCharCode(65 + optIdx)}.`}
                        </span>
                        <input
                          type="text"
                          required
                          value={opt}
                          onChange={(e) =>
                            updateArrayItem(
                              q.localId,
                              "options",
                              optIdx,
                              e.target.value
                            )
                          }
                          placeholder={`Pilihan ${optIdx + 1}`}
                          className="w-full rounded-md border border-[#D4D4D8] bg-white px-3 py-1.5 text-sm text-[#18181B] focus:border-[#0F5C6E] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            removeArrayItem(q.localId, "options", optIdx, 2)
                          }
                          disabled={q.options.length <= 2}
                          aria-label="Hapus opsi"
                          className="rounded-sm p-1.5 text-[#71717A] hover:bg-[#FEF2F2] hover:text-[#991B1B] disabled:opacity-30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        addArrayItem(q.localId, "options", "Pilihan")
                      }
                      className="mt-1 inline-flex items-center gap-1 pl-8 text-xs font-medium text-[#0F5C6E] hover:text-[#0B4654]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Tambah Pilihan
                    </button>

                    {/* Single Choice extras */}
                    {q.type === "option_choice" && (
                      <div className="mt-3 flex flex-wrap items-center gap-5 rounded-md border border-[#E4E4E7] bg-white px-4 py-3 text-xs">
                        <label className="inline-flex items-center gap-2 text-[#52525B]">
                          <span>Tampilan:</span>
                          <select
                            value={q.displayMode}
                            onChange={(e) =>
                              updateQuestion(q.localId, {
                                displayMode: e.target.value as
                                  | "radio"
                                  | "dropdown",
                              })
                            }
                            className="rounded-sm border border-[#D4D4D8] px-2 py-1 text-xs text-[#18181B]"
                          >
                            <option value="radio">Radio Button</option>
                            <option value="dropdown">Dropdown</option>
                          </select>
                        </label>
                        <label className="inline-flex items-center gap-2 text-[#52525B]">
                          <input
                            type="checkbox"
                            checked={q.allowOther}
                            onChange={(e) =>
                              updateQuestion(q.localId, {
                                allowOther: e.target.checked,
                              })
                            }
                            className="h-3.5 w-3.5"
                          />
                          <span>Sertakan opsi &ldquo;Lainnya&rdquo;</span>
                        </label>
                      </div>
                    )}

                    {/* Multiple Choice extras */}
                    {q.type === "multiple_choice" && (
                      <div className="mt-3 flex flex-wrap items-center gap-4 rounded-md border border-[#E4E4E7] bg-white px-4 py-3 text-xs">
                        <label className="inline-flex items-center gap-2 text-[#52525B]">
                          <span>Min. pilih:</span>
                          <input
                            type="number"
                            min={1}
                            value={q.minSelect}
                            onChange={(e) =>
                              updateQuestion(q.localId, {
                                minSelect: e.target.value,
                              })
                            }
                            placeholder="—"
                            className="w-16 rounded-sm border border-[#D4D4D8] px-2 py-1 text-xs text-[#18181B]"
                          />
                        </label>
                        <label className="inline-flex items-center gap-2 text-[#52525B]">
                          <span>Maks. pilih:</span>
                          <input
                            type="number"
                            min={1}
                            value={q.maxSelect}
                            onChange={(e) =>
                              updateQuestion(q.localId, {
                                maxSelect: e.target.value,
                              })
                            }
                            placeholder="—"
                            className="w-16 rounded-sm border border-[#D4D4D8] px-2 py-1 text-xs text-[#18181B]"
                          />
                        </label>
                        <label className="inline-flex items-center gap-2 text-[#52525B]">
                          <input
                            type="checkbox"
                            checked={q.allowOther}
                            onChange={(e) =>
                              updateQuestion(q.localId, {
                                allowOther: e.target.checked,
                              })
                            }
                            className="h-3.5 w-3.5"
                          />
                          <span>Sertakan opsi &ldquo;Lainnya&rdquo;</span>
                        </label>
                      </div>
                    )}

                    {/* Likert N/A extra */}
                    {q.type === "likert_scale" && (
                      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-md border border-[#E4E4E7] bg-white px-4 py-3 text-xs">
                        <label className="inline-flex items-center gap-2 text-[#52525B]">
                          <input
                            type="checkbox"
                            checked={q.allowNA}
                            onChange={(e) =>
                              updateQuestion(q.localId, {
                                allowNA: e.target.checked,
                              })
                            }
                            className="h-3.5 w-3.5"
                          />
                          <span>Sertakan opsi Tidak Tahu / Tidak Berlaku</span>
                        </label>
                        {q.allowNA && (
                          <input
                            type="text"
                            value={q.naLabel}
                            onChange={(e) =>
                              updateQuestion(q.localId, {
                                naLabel: e.target.value,
                              })
                            }
                            className="rounded-sm border border-[#D4D4D8] px-2.5 py-1 text-xs text-[#18181B]"
                          />
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 03. Binary Choice */}
                {q.type === "binary_choice" && (
                  <div className="mt-4 grid gap-3 rounded-md border border-[#E4E4E7] bg-white p-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Label Pilihan 1
                      </label>
                      <input
                        type="text"
                        value={q.yesLabel}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            yesLabel: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Label Pilihan 2
                      </label>
                      <input
                        type="text"
                        value={q.noLabel}
                        onChange={(e) =>
                          updateQuestion(q.localId, { noLabel: e.target.value })
                        }
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                  </div>
                )}

                {/* 05. Rating Scale */}
                {q.type === "rating_scale" && (
                  <div className="mt-4 grid gap-3 rounded-md border border-[#E4E4E7] bg-white p-4 sm:grid-cols-4">
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Nilai Minimum
                      </label>
                      <input
                        type="number"
                        value={q.minValue}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            minValue: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Nilai Maksimum
                      </label>
                      <input
                        type="number"
                        value={q.maxValue}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            maxValue: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Label Minimum
                      </label>
                      <input
                        type="text"
                        value={q.minLabel}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            minLabel: e.target.value,
                          })
                        }
                        placeholder="Contoh: Sangat Buruk"
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Label Maksimum
                      </label>
                      <input
                        type="text"
                        value={q.maxLabel}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            maxLabel: e.target.value,
                          })
                        }
                        placeholder="Contoh: Sangat Baik"
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                  </div>
                )}

                {/* 06. Percentage Scale */}
                {q.type === "percentage_scale" && (
                  <div className="mt-4 grid gap-3 rounded-md border border-[#E4E4E7] bg-white p-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Label Batas 0%
                      </label>
                      <input
                        type="text"
                        value={q.minLabel}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            minLabel: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Label Batas 100%
                      </label>
                      <input
                        type="text"
                        value={q.maxLabel}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            maxLabel: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Presisi / Interval
                      </label>
                      <select
                        value={q.step}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            step: Number(e.target.value),
                          })
                        }
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      >
                        <option value={1}>Kelipatan 1%</option>
                        <option value={5}>Kelipatan 5%</option>
                        <option value={10}>Kelipatan 10%</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* 07. Numeric Input */}
                {q.type === "numeric_input" && (
                  <div className="mt-4 grid gap-3 rounded-md border border-[#E4E4E7] bg-white p-4 sm:grid-cols-4">
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Satuan (Opsional)
                      </label>
                      <input
                        type="text"
                        value={q.unit}
                        onChange={(e) =>
                          updateQuestion(q.localId, { unit: e.target.value })
                        }
                        placeholder="tahun / kg / cm"
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Min. Nilai
                      </label>
                      <input
                        type="number"
                        value={q.minValue}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            minValue: e.target.value,
                          })
                        }
                        placeholder="—"
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Maks. Nilai
                      </label>
                      <input
                        type="number"
                        value={q.maxValue}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            maxValue: e.target.value,
                          })
                        }
                        placeholder="—"
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Angka Desimal
                      </label>
                      <select
                        value={q.decimals}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            decimals: Number(e.target.value),
                          })
                        }
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      >
                        <option value={0}>Bilangan bulat (0)</option>
                        <option value={1}>1 desimal (0.1)</option>
                        <option value={2}>2 desimal (0.01)</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* 08. Short Text & 09. Long Text */}
                {(q.type === "short_text" || q.type === "long_text") && (
                  <div className="mt-4 grid gap-3 rounded-md border border-[#E4E4E7] bg-white p-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Teks Placeholder
                      </label>
                      <input
                        type="text"
                        value={q.placeholder}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            placeholder: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Batas Maksimal Karakter
                      </label>
                      <input
                        type="number"
                        min={10}
                        max={5000}
                        value={q.maxLength}
                        onChange={(e) =>
                          updateQuestion(q.localId, {
                            maxLength: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                  </div>
                )}

                {/* 10. Date Input */}
                {q.type === "date_input" && (
                  <div className="mt-4 grid gap-3 rounded-md border border-[#E4E4E7] bg-white p-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Tanggal Minimum (Opsional)
                      </label>
                      <input
                        type="date"
                        value={q.minDate}
                        onChange={(e) =>
                          updateQuestion(q.localId, { minDate: e.target.value })
                        }
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#52525B]">
                        Tanggal Maksimum (Opsional)
                      </label>
                      <input
                        type="date"
                        value={q.maxDate}
                        onChange={(e) =>
                          updateQuestion(q.localId, { maxDate: e.target.value })
                        }
                        className="mt-1 w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                      />
                    </div>
                  </div>
                )}

                {/* 11. Matrix / Grid Scale */}
                {q.type === "matrix_scale" && (
                  <div className="mt-4 grid gap-4 rounded-md border border-[#E4E4E7] bg-white p-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                        Baris Pernyataan
                      </p>
                      {q.rows.map((row, rIdx) => (
                        <div key={rIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            required
                            value={row}
                            onChange={(e) =>
                              updateArrayItem(
                                q.localId,
                                "rows",
                                rIdx,
                                e.target.value
                              )
                            }
                            placeholder={`Pernyataan ${rIdx + 1}`}
                            className="w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              removeArrayItem(q.localId, "rows", rIdx, 1)
                            }
                            disabled={q.rows.length <= 1}
                            aria-label="Hapus baris"
                            className="rounded-sm p-1 text-[#71717A] hover:text-[#991B1B] disabled:opacity-30"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          addArrayItem(q.localId, "rows", "Pernyataan")
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#0F5C6E]"
                      >
                        <Plus className="h-3.5 w-3.5" /> Tambah Baris
                      </button>
                    </div>

                    <div className="space-y-2">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#52525B]">
                        Kolom Skala Jawaban
                      </p>
                      {q.columns.map((col, cIdx) => (
                        <div key={cIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            required
                            value={col}
                            onChange={(e) =>
                              updateArrayItem(
                                q.localId,
                                "columns",
                                cIdx,
                                e.target.value
                              )
                            }
                            placeholder={`Kolom ${cIdx + 1}`}
                            className="w-full rounded-sm border border-[#D4D4D8] px-2.5 py-1.5 text-xs text-[#18181B]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              removeArrayItem(q.localId, "columns", cIdx, 2)
                            }
                            disabled={q.columns.length <= 2}
                            aria-label="Hapus kolom"
                            className="rounded-sm p-1 text-[#71717A] hover:text-[#991B1B] disabled:opacity-30"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          addArrayItem(q.localId, "columns", "Skala")
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#0F5C6E]"
                      >
                        <Plus className="h-3.5 w-3.5" /> Tambah Kolom
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-end">
                  <label className="inline-flex items-center gap-2 text-xs text-[#52525B]">
                    <input
                      type="checkbox"
                      checked={q.required}
                      onChange={(e) =>
                        updateQuestion(q.localId, {
                          required: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded-xs border-[#D4D4D8]"
                    />
                    <span>Wajib diisi responden</span>
                  </label>
                </div>
              </div>
            ))}
          </section>

          {/* 4. Categorized 12-Model Question Picker */}
          <section className="space-y-4 border-y border-[#E4E4E7] py-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#52525B]">
              Tambah Pertanyaan (12 Model Standar)
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {QUESTION_CATEGORIES.map((cat) => (
                <div key={cat.id} className="space-y-2">
                  <p className="text-xs font-semibold text-[#18181B]">
                    {cat.label}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUESTION_CATALOG.filter((c) => c.category === cat.id).map(
                      (item) => (
                        <button
                          key={item.type}
                          type="button"
                          onClick={() => addQuestion(item.type)}
                          title={item.description}
                          className="rounded-sm border border-[#D4D4D8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F5C6E] hover:text-[#0F5C6E]"
                        >
                          + {item.shortLabel}
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMode("preview")}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-4 py-2.5 text-xs font-medium text-[#18181B] transition-colors duration-200 hover:bg-[#F4F4F2]"
            >
              <Eye className="h-3.5 w-3.5" /> Pratinjau Responden
            </button>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void submitSurvey("draft")}
                className="inline-flex items-center gap-2 rounded-md border border-[#D4D4D8] bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors duration-200 hover:bg-[#F4F4F2] disabled:opacity-60"
              >
                {submitting ? "Menyimpan..." : "Simpan sebagai Draft"}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-md bg-[#0F5C6E] px-6 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#0B4654] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C6E] disabled:opacity-60"
              >
                {submitting
                  ? "Mempublikasikan..."
                  : "Publikasikan Survey & Buat URL"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
