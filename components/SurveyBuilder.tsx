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
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { PublicSurvey, QuestionType, StorageMode } from "@/lib/types";
import { saveSurveyToHistory } from "@/lib/local-history";
import PublicSurveyForm from "@/components/PublicSurveyForm";

interface DraftQuestion {
  localId: string;
  type: QuestionType;
  prompt: string;
  description: string;
  required: boolean;
  options: string[];
  minLabel: string;
  maxLabel: string;
  step: number;
}

interface PublishedInfo {
  id: string;
  title: string;
  shareUrl: string;
  resultsUrl: string;
  storageMode: StorageMode;
}

let draftSeq = 1;

function makeDraftQuestion(
  type: QuestionType,
  fixedId?: string
): DraftQuestion {
  const localId = fixedId ?? `draft_${++draftSeq}`;
  if (type === "option_choice") {
    return {
      localId,
      type,
      prompt: "",
      description: "",
      required: true,
      options: ["Pilihan 1", "Pilihan 2"],
      minLabel: "",
      maxLabel: "",
      step: 5,
    };
  }
  if (type === "multiple_choice") {
    return {
      localId,
      type,
      prompt: "",
      description: "",
      required: true,
      options: ["Opsi A", "Opsi B", "Opsi C"],
      minLabel: "",
      maxLabel: "",
      step: 5,
    };
  }
  return {
    localId,
    type,
    prompt: "",
    description: "",
    required: true,
    options: [],
    minLabel: "0% (Sangat Rendah)",
    maxLabel: "100% (Sangat Tinggi)",
    step: 5,
  };
}

export default function SurveyBuilder() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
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

  function addQuestion(type: QuestionType) {
    setQuestions((prev) => [...prev, makeDraftQuestion(type)]);
  }

  function duplicateQuestion(index: number) {
    setQuestions((prev) => {
      const source = prev[index];
      const clone: DraftQuestion = {
        ...source,
        localId: `draft_${++draftSeq}`,
        options: [...source.options],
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

  function addOption(localId: string) {
    setQuestions((prev) =>
      prev.map((q) =>
        q.localId === localId
          ? { ...q, options: [...q.options, `Pilihan ${q.options.length + 1}`] }
          : q
      )
    );
  }

  function updateOption(localId: string, optIndex: number, value: string) {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.localId !== localId) return q;
        const nextOpts = [...q.options];
        nextOpts[optIndex] = value;
        return { ...q, options: nextOpts };
      })
    );
  }

  function removeOption(localId: string, optIndex: number) {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.localId !== localId || q.options.length <= 2) return q;
        return {
          ...q,
          options: q.options.filter((_, idx) => idx !== optIndex),
        };
      })
    );
  }

  function loadTemplate() {
    setPublished(null);
    setError(null);
    setMode("edit");
    setTitle("Evaluasi Kualitas Layanan & Pengalaman Pasien 2026");
    setDescription(
      "Mohon kesediaan Anda untuk mengisi penilaian singkat ini guna peningkatan standar mutu layanan kami. Seluruh tanggapan bersifat rahasia."
    );
    setQuestions([
      {
        localId: `tpl_1_${++draftSeq}`,
        type: "option_choice",
        prompt: "Seberapa sering Anda menggunakan layanan kami dalam 6 bulan terakhir?",
        description: "Pilih satu jawaban yang paling sesuai.",
        required: true,
        options: [
          "Lebih dari 5 kali",
          "2 hingga 5 kali",
          "1 kali",
          "Baru pertama kali",
        ],
        minLabel: "",
        maxLabel: "",
        step: 5,
      },
      {
        localId: `tpl_2_${++draftSeq}`,
        type: "multiple_choice",
        prompt: "Aspek pelayanan apa saja yang menurut Anda sudah memenuhi standar?",
        description: "Anda dapat memilih lebih dari satu aspek.",
        required: true,
        options: [
          "Ketepatan waktu pelayanan",
          "Kejelasan informasi dan prosedur",
          "Sikap dan komunikasi staf",
          "Kebersihan dan kenyamanan fasilitas",
          "Kemudahan akses hasil/laporan",
        ],
        minLabel: "",
        maxLabel: "",
        step: 5,
      },
      {
        localId: `tpl_3_${++draftSeq}`,
        type: "percentage_scale",
        prompt: "Secara keseluruhan, berapa persen tingkat kepuasan Anda terhadap layanan yang diterima?",
        description: "Tentukan nilai dari 0% hingga 100%.",
        required: true,
        options: [],
        minLabel: "0% (Sangat Tidak Puas)",
        maxLabel: "100% (Sangat Puas)",
        step: 5,
      },
    ]);
  }

  async function handlePublish(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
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
          questions: questions.map((q) => ({
            type: q.type,
            prompt: q.prompt.trim(),
            description: q.description.trim(),
            required: q.required,
            options:
              q.type === "percentage_scale"
                ? undefined
                : q.options.map((o) => o.trim()).filter(Boolean),
            minLabel: q.type === "percentage_scale" ? q.minLabel : undefined,
            maxLabel: q.type === "percentage_scale" ? q.maxLabel : undefined,
            step: q.type === "percentage_scale" ? q.step : undefined,
          })),
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        survey?: {
          id: string;
          adminToken: string;
          title: string;
          createdAt: string;
        };
        sharePath?: string;
        resultsPath?: string;
        storageMode?: StorageMode;
      };

      if (!res.ok || !data.survey || !data.sharePath || !data.resultsPath) {
        setError(data.error ?? "Gagal mempublikasikan survey.");
        return;
      }

      const origin = window.location.origin;
      const info: PublishedInfo = {
        id: data.survey.id,
        title: data.survey.title,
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
    createdAt: "",
    questions: questions.map((q) => ({
      id: q.localId,
      type: q.type,
      prompt: q.prompt.trim() || "Rumusan pertanyaan belum diisi",
      description: q.description.trim() || undefined,
      required: q.required,
      options: q.type === "percentage_scale" ? undefined : q.options,
      minLabel: q.minLabel,
      maxLabel: q.maxLabel,
      step: q.step,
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
                <Check className="h-3.5 w-3.5" /> Instrumen Dipublikasikan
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

        <div className="flex flex-wrap items-center gap-4">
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
        <form onSubmit={handlePublish} className="max-w-[780px] space-y-10">
          {/* Instrument Identity */}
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
                placeholder="Contoh: Evaluasi Kualitas Layanan & Pengalaman Pasien 2026"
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
          </section>

          {/* Question List (Hairline-separated) */}
          <section className="divide-y divide-[#E4E4E7]">
            {questions.map((q, idx) => (
              <div key={q.localId} className="py-7 first:pt-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-medium text-[#0F5C6E]">
                      PERTANYAAN {String(idx + 1).padStart(2, "0")}
                    </span>
                    <select
                      aria-label={`Tipe pertanyaan ${idx + 1}`}
                      value={q.type}
                      onChange={(e) => {
                        const nextType = e.target.value as QuestionType;
                        updateQuestion(q.localId, {
                          type: nextType,
                          options:
                            nextType === "percentage_scale"
                              ? []
                              : q.options.length >= 2
                                ? q.options
                                : ["Pilihan 1", "Pilihan 2"],
                          minLabel: q.minLabel || "0% (Sangat Rendah)",
                          maxLabel: q.maxLabel || "100% (Sangat Tinggi)",
                        });
                      }}
                      className="rounded-sm border border-[#D4D4D8] bg-white px-2.5 py-1 text-xs font-medium text-[#18181B] focus:border-[#0F5C6E] focus:outline-none"
                    >
                      <option value="option_choice">
                        Option Choice (Pilihan Tunggal)
                      </option>
                      <option value="multiple_choice">
                        Multiple Choice (Pilihan Ganda)
                      </option>
                      <option value="percentage_scale">
                        Skala Persen (0–100%)
                      </option>
                    </select>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveQuestion(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Pindahkan ke atas"
                      className="rounded-sm p-1.5 text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F2] hover:text-[#18181B] disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveQuestion(idx, 1)}
                      disabled={idx === questions.length - 1}
                      aria-label="Pindahkan ke bawah"
                      className="rounded-sm p-1.5 text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F2] hover:text-[#18181B] disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateQuestion(idx)}
                      aria-label="Duplikasi pertanyaan"
                      className="rounded-sm p-1.5 text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F2] hover:text-[#18181B]"
                    >
                      <CopyPlus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeQuestion(q.localId)}
                      disabled={questions.length <= 1}
                      aria-label="Hapus pertanyaan"
                      className="rounded-sm p-1.5 text-[#52525B] transition-colors duration-150 hover:bg-[#FEF2F2] hover:text-[#991B1B] disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3.5 space-y-2.5">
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

                {/* Options editor */}
                {(q.type === "option_choice" ||
                  q.type === "multiple_choice") && (
                  <div className="mt-4 space-y-2 pl-1">
                    {q.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <span className="w-5 font-mono text-[11px] text-[#71717A]">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <input
                          type="text"
                          required
                          value={opt}
                          onChange={(e) =>
                            updateOption(q.localId, optIdx, e.target.value)
                          }
                          placeholder={`Opsi ${optIdx + 1}`}
                          className="w-full rounded-md border border-[#D4D4D8] bg-white px-3 py-1.5 text-sm text-[#18181B] focus:border-[#0F5C6E] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeOption(q.localId, optIdx)}
                          disabled={q.options.length <= 2}
                          aria-label="Hapus opsi"
                          className="rounded-sm p-1.5 text-[#71717A] transition-colors duration-150 hover:bg-[#FEF2F2] hover:text-[#991B1B] disabled:opacity-30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addOption(q.localId)}
                      className="mt-1 inline-flex items-center gap-1 pl-7 text-xs font-medium text-[#0F5C6E] hover:text-[#0B4654]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Tambah Opsi
                    </button>
                  </div>
                )}

                {/* Percentage scale settings */}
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
                        Interval Skala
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

          {/* Add Question Bar */}
          <div className="flex flex-wrap items-center gap-2 border-y border-[#E4E4E7] py-4">
            <span className="mr-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#52525B]">
              Tambah Item:
            </span>
            <button
              type="button"
              onClick={() => addQuestion("option_choice")}
              className="rounded-md border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F5C6E] hover:text-[#0F5C6E]"
            >
              + Option Choice
            </button>
            <button
              type="button"
              onClick={() => addQuestion("multiple_choice")}
              className="rounded-md border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F5C6E] hover:text-[#0F5C6E]"
            >
              + Multiple Choice
            </button>
            <button
              type="button"
              onClick={() => addQuestion("percentage_scale")}
              className="rounded-md border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F5C6E] hover:text-[#0F5C6E]"
            >
              + Skala Persen
            </button>
          </div>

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
        </form>
      )}
    </div>
  );
}
