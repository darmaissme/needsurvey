"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BarChart3,
  Check,
  CheckSquare,
  CircleDot,
  Copy,
  ExternalLink,
  FileText,
  Info,
  Percent,
  Plus,
  Trash2,
} from "lucide-react";
import type { QuestionType, StorageMode } from "@/lib/types";
import { saveSurveyToHistory } from "@/lib/local-history";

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

const TYPE_META: Record<
  QuestionType,
  { label: string; badge: string; hint: string }
> = {
  option_choice: {
    label: "Option Choice",
    badge: "Pilihan Tunggal",
    hint: "Responden hanya dapat memilih satu opsi.",
  },
  multiple_choice: {
    label: "Multiple Choice",
    badge: "Pilihan Ganda",
    hint: "Responden dapat mencentang lebih dari satu opsi.",
  },
  percentage_scale: {
    label: "Skala Persen",
    badge: "0% – 100%",
    hint: "Responden menentukan nilai persentase dari 0% hingga 100%.",
  },
};

export default function SurveyBuilder() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<DraftQuestion[]>(() => [
    makeDraftQuestion("option_choice", "draft_initial_1"),
  ]);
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
    setTitle("Evaluasi Kualitas Layanan & Produk 2026");
    setDescription(
      "Mohon kesediaan Anda untuk mengisi kuesioner singkat ini guna peningkatan standar layanan kami (estimasi 1 menit)."
    );
    setQuestions([
      {
        localId: `tpl_1_${++draftSeq}`,
        type: "option_choice",
        prompt: "Seberapa sering Anda menggunakan layanan kami?",
        description: "Pilih satu jawaban yang paling sesuai.",
        required: true,
        options: [
          "Setiap hari",
          "Beberapa kali seminggu",
          "Sebulan sekali",
          "Baru pertama kali",
        ],
        minLabel: "",
        maxLabel: "",
        step: 5,
      },
      {
        localId: `tpl_2_${++draftSeq}`,
        type: "multiple_choice",
        prompt: "Aspek apa saja yang paling memenuhi ekspektasi Anda?",
        description: "Anda dapat memilih lebih dari satu opsi.",
        required: true,
        options: [
          "Kecepatan pemrosesan",
          "Kejelasan prosedur",
          "Responsivitas tim layanan",
          "Transparansi biaya",
          "Kelengkapan laporan hasil",
        ],
        minLabel: "",
        maxLabel: "",
        step: 5,
      },
      {
        localId: `tpl_3_${++draftSeq}`,
        type: "percentage_scale",
        prompt: "Berapa persen tingkat kepuasan Anda secara keseluruhan?",
        description: "Tentukan nilai pada rentang 0% hingga 100%.",
        required: true,
        options: [],
        minLabel: "0% (Tidak Puas)",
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

      saveSurveyToHistory({
        id: data.survey.id,
        adminToken: data.survey.adminToken,
        title: data.survey.title,
        createdAt: data.survey.createdAt,
      });
    } catch {
      setError("Terjadi kesalahan jaringan saat menyimpan survey.");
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

  return (
    <div className="space-y-8">
      {storageMode === "vercel-tmp" && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold">Mode penyimpanan sementara di Vercel</p>
            <p className="mt-0.5 text-amber-900">
              Hubungkan <strong>Upstash Redis</strong> di Vercel Marketplace
              agar data survey dan jawaban responden tersimpan permanen.
            </p>
          </div>
        </div>
      )}

      {published && (
        <section
          aria-live="polite"
          className="rounded-lg border border-emerald-300 bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                <Check className="h-3.5 w-3.5" /> Survey Dipublikasikan
              </span>
              <h2 className="mt-1 text-2xl font-semibold text-[#0F172A]">
                {published.title}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/surveys"
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors duration-200 hover:bg-slate-50"
              >
                Lihat Daftar Survey
              </Link>
              <button
                type="button"
                onClick={() => {
                  setPublished(null);
                  setTitle("");
                  setDescription("");
                  setQuestions([makeDraftQuestion("option_choice")]);
                }}
                className="rounded-md bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-slate-800"
              >
                Buat Survey Baru
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {/* Public Share Link */}
            <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0369A1]">
                1. URL Distribusi Responden
              </p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={published.shareUrl}
                  aria-label="URL Survey Responden"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-[#020617]"
                />
                <button
                  type="button"
                  onClick={() => copyText("pub-share", published.shareUrl)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#0369A1] px-3 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#075985]"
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
                className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#0369A1] hover:text-[#075985]"
              >
                Pratinjau halaman responden <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Admin Results Link */}
            <div className="rounded-md border border-slate-200 bg-slate-50/70 p-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0F172A]">
                2. URL Laporan Hasil (Internal)
              </p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={published.resultsUrl}
                  aria-label="URL Laporan Hasil Survey"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-[#020617]"
                />
                <button
                  type="button"
                  onClick={() => copyText("pub-results", published.resultsUrl)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-slate-800"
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
                className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] hover:text-slate-700"
              >
                Buka laporan hasil <BarChart3 className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Survey Builder Form */}
      <form
        onSubmit={handlePublish}
        className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">
          <div>
            <h2 className="text-xl font-semibold text-[#0F172A]">
              Konfigurasi Kuesioner
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Lengkapi identitas survey dan susun daftar pertanyaan di bawah.
            </p>
          </div>
          <button
            type="button"
            onClick={loadTemplate}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors duration-200 hover:bg-slate-50"
          >
            <FileText className="h-4 w-4 text-[#0369A1]" /> Muat Contoh Template
          </button>
        </div>

        {/* Title & Description */}
        <div className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="survey-title"
              className="block text-sm font-bold text-[#0F172A]"
            >
              Judul Survey <span className="text-red-700">*</span>
            </label>
            <input
              id="survey-title"
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Survey Evaluasi Kepuasan Pelanggan Q4 2026"
              aria-invalid="false"
              className="survey-input mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#020617] placeholder:text-slate-500 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/15"
            />
            <p className="field-error-msg mt-1.5 items-center gap-1 text-xs text-red-700">
              <AlertCircle className="h-3.5 w-3.5" /> Judul survey wajib diisi.
            </p>
          </div>

          <div>
            <label
              htmlFor="survey-desc"
              className="block text-sm font-bold text-[#0F172A]"
            >
              Pengantar / Instruksi Responden (Opsional)
            </label>
            <textarea
              id="survey-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan tujuan kuesioner dan estimasi waktu pengisian..."
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#020617] placeholder:text-slate-500 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/15"
            />
          </div>
        </div>

        {/* Question List */}
        <div className="mt-8 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-600">
              Daftar Pertanyaan ({questions.length})
            </h3>
          </div>

          {questions.map((q, idx) => {
            const meta = TYPE_META[q.type];
            return (
              <div
                key={q.localId}
                className="rounded-lg border border-slate-200 bg-slate-50/60 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0F172A] font-mono text-xs font-semibold text-white">
                      {idx + 1}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0F172A]">
                      {q.type === "option_choice" && (
                        <CircleDot className="h-3.5 w-3.5 text-[#0369A1]" />
                      )}
                      {q.type === "multiple_choice" && (
                        <CheckSquare className="h-3.5 w-3.5 text-[#0369A1]" />
                      )}
                      {q.type === "percentage_scale" && (
                        <Percent className="h-3.5 w-3.5 text-[#0369A1]" />
                      )}
                      {meta.label} · {meta.badge}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveQuestion(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Pindahkan pertanyaan ke atas"
                      className="rounded-md p-1.5 text-slate-600 transition-colors duration-200 hover:bg-white hover:text-[#0F172A] disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveQuestion(idx, 1)}
                      disabled={idx === questions.length - 1}
                      aria-label="Pindahkan pertanyaan ke bawah"
                      className="rounded-md p-1.5 text-slate-600 transition-colors duration-200 hover:bg-white hover:text-[#0F172A] disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeQuestion(q.localId)}
                      disabled={questions.length <= 1}
                      aria-label="Hapus pertanyaan"
                      className="rounded-md p-1.5 text-slate-600 transition-colors duration-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
                  <div>
                    <label
                      htmlFor={`q-prompt-${q.localId}`}
                      className="sr-only"
                    >
                      Teks Pertanyaan {idx + 1}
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
                      className="survey-input w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-[#020617] placeholder:text-slate-500 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/15"
                    />
                    <p className="field-error-msg mt-1 items-center gap-1 text-xs text-red-700">
                      <AlertCircle className="h-3.5 w-3.5" /> Teks pertanyaan
                      wajib diisi.
                    </p>
                  </div>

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
                    className="h-10 rounded-md border border-slate-300 bg-white px-3 text-xs font-semibold text-[#0F172A] focus:border-[#0369A1] focus:outline-none"
                  >
                    <option value="option_choice">Option Choice (Tunggal)</option>
                    <option value="multiple_choice">
                      Multiple Choice (Ganda)
                    </option>
                    <option value="percentage_scale">
                      Skala Persen (0–100%)
                    </option>
                  </select>
                </div>

                <input
                  type="text"
                  value={q.description}
                  onChange={(e) =>
                    updateQuestion(q.localId, { description: e.target.value })
                  }
                  placeholder="Keterangan tambahan (opsional)"
                  className="mt-2.5 w-full rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-700 placeholder:text-slate-500 focus:border-[#0369A1] focus:outline-none"
                />

                {/* Type-specific editor */}
                {(q.type === "option_choice" ||
                  q.type === "multiple_choice") && (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs text-slate-600">{meta.hint}</p>
                    {q.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <span className="text-slate-500">
                          {q.type === "option_choice" ? (
                            <CircleDot className="h-4 w-4" />
                          ) : (
                            <CheckSquare className="h-4 w-4" />
                          )}
                        </span>
                        <input
                          type="text"
                          required
                          value={opt}
                          onChange={(e) =>
                            updateOption(q.localId, optIdx, e.target.value)
                          }
                          placeholder={`Pilihan ${optIdx + 1}`}
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-[#020617] focus:border-[#0369A1] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeOption(q.localId, optIdx)}
                          disabled={q.options.length <= 2}
                          aria-label="Hapus pilihan"
                          className="rounded-md p-1.5 text-slate-500 transition-colors duration-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addOption(q.localId)}
                      className="mt-1 inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold text-[#0369A1] transition-colors duration-200 hover:bg-sky-50"
                    >
                      <Plus className="h-3.5 w-3.5" /> Tambah Pilihan
                    </button>
                  </div>
                )}

                {q.type === "percentage_scale" && (
                  <div className="mt-4 space-y-3 rounded-md border border-slate-200 bg-white p-4">
                    <p className="text-xs text-slate-600">{meta.hint}</p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Label 0%
                        </label>
                        <input
                          type="text"
                          value={q.minLabel}
                          onChange={(e) =>
                            updateQuestion(q.localId, {
                              minLabel: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs text-[#020617]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Label 100%
                        </label>
                        <input
                          type="text"
                          value={q.maxLabel}
                          onChange={(e) =>
                            updateQuestion(q.localId, {
                              maxLabel: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs text-[#020617]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700">
                          Interval Persen
                        </label>
                        <select
                          value={q.step}
                          onChange={(e) =>
                            updateQuestion(q.localId, {
                              step: Number(e.target.value),
                            })
                          }
                          className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs text-[#020617]"
                        >
                          <option value={1}>Kelipatan 1%</option>
                          <option value={5}>Kelipatan 5%</option>
                          <option value={10}>Kelipatan 10%</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Required toggle */}
                <div className="mt-4 flex items-center justify-end border-t border-slate-200 pt-3">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={q.required}
                      onChange={(e) =>
                        updateQuestion(q.localId, {
                          required: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-slate-400"
                    />
                    <span>Wajib diisi responden</span>
                  </label>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Question Toolbar */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
          <span className="mr-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">
            Tambah Pertanyaan:
          </span>
          <button
            type="button"
            onClick={() => addQuestion("option_choice")}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors duration-200 hover:border-[#0369A1] hover:text-[#0369A1]"
          >
            <CircleDot className="h-4 w-4 text-[#0369A1]" /> + Option Choice
          </button>
          <button
            type="button"
            onClick={() => addQuestion("multiple_choice")}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors duration-200 hover:border-[#0369A1] hover:text-[#0369A1]"
          >
            <CheckSquare className="h-4 w-4 text-[#0369A1]" /> + Multiple Choice
          </button>
          <button
            type="button"
            onClick={() => addQuestion("percentage_scale")}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition-colors duration-200 hover:border-[#0369A1] hover:text-[#0369A1]"
          >
            <Percent className="h-4 w-4 text-[#0369A1]" /> + Skala Persen
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end border-t border-slate-200 pt-5">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-md bg-[#0369A1] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#075985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1] disabled:opacity-60"
          >
            {submitting
              ? "Mempublikasikan..."
              : "Publikasikan Survey & Buat URL"}
          </button>
        </div>
      </form>
    </div>
  );
}
