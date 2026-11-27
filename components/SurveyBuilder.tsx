"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Check,
  CheckSquare,
  CircleDot,
  Copy,
  ExternalLink,
  Percent,
  Plus,
  Sparkles,
  Trash2,
  AlertCircle,
  Info,
} from "lucide-react";
import type { QuestionType, SavedSurveyRef, StorageMode } from "@/lib/types";
import {
  loadSavedSurveys,
  removeSurveyFromHistory,
  saveSurveyToHistory,
} from "@/lib/local-history";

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

interface LiveSurveyMeta {
  id: string;
  title: string;
  questionCount: number;
  responseCount: number;
  createdAt: string;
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
    badge: "Pilihan Tunggal (1 jawaban)",
    hint: "Responden hanya dapat memilih satu opsi.",
  },
  multiple_choice: {
    label: "Multiple Choice",
    badge: "Pilihan Ganda (Banyak jawaban)",
    hint: "Responden dapat mencentang lebih dari satu opsi.",
  },
  percentage_scale: {
    label: "Skala Persen",
    badge: "Skala 0% – 100%",
    hint: "Responden menggeser slider persentase dari 0% sampai 100%.",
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

  const [savedSurveys, setSavedSurveys] = useState<SavedSurveyRef[]>([]);
  const [liveMeta, setLiveMeta] = useState<Record<string, LiveSurveyMeta>>({});
  const [storageMode, setStorageMode] = useState<StorageMode | null>(null);

  useEffect(() => {
    let active = true;
    async function hydrateHistory() {
      const history = loadSavedSurveys();
      const idsQuery = history.map((s) => s.id).join(",");
      try {
        const res = await fetch(
          `/api/surveys${idsQuery ? `?ids=${encodeURIComponent(idsQuery)}` : ""}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as {
          storageMode?: StorageMode;
          surveys?: LiveSurveyMeta[];
        };
        if (!active) return;
        setSavedSurveys(history);
        if (data.storageMode) setStorageMode(data.storageMode);
        if (Array.isArray(data.surveys)) {
          const map: Record<string, LiveSurveyMeta> = {};
          for (const item of data.surveys) {
            map[item.id] = item;
          }
          setLiveMeta(map);
        }
      } catch {
        if (active) setSavedSurveys(history);
      }
    }
    void hydrateHistory();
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
    setTitle("Survey Kepuasan Layanan & Produk 2026");
    setDescription(
      "Bantu kami meningkatkan kualitas layanan dengan mengisi survey singkat ini (estimasi 1 menit)."
    );
    setQuestions([
      {
        localId: `tpl_1_${Date.now()}`,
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
        localId: `tpl_2_${Date.now()}`,
        type: "multiple_choice",
        prompt: "Fitur apa saja yang paling membantu Anda?",
        description: "Anda boleh memilih lebih dari satu opsi.",
        required: true,
        options: [
          "Kecepatan akses",
          "Tampilan mudah dipahami",
          "Dukungan pelanggan responsif",
          "Harga kompetitif",
          "Laporan hasil lengkap",
        ],
        minLabel: "",
        maxLabel: "",
        step: 5,
      },
      {
        localId: `tpl_3_${Date.now()}`,
        type: "percentage_scale",
        prompt: "Berapa persen tingkat kepuasan Anda secara keseluruhan?",
        description: "Geser slider dari 0% hingga 100%.",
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
        survey?: { id: string; adminToken: string; title: string; createdAt: string };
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

      const updatedHistory = saveSurveyToHistory({
        id: data.survey.id,
        adminToken: data.survey.adminToken,
        title: data.survey.title,
        createdAt: data.survey.createdAt,
      });
      setSavedSurveys(updatedHistory);
      setLiveMeta((prev) => ({
        ...prev,
        [data.survey!.id]: {
          id: data.survey!.id,
          title: data.survey!.title,
          questionCount: questions.length,
          responseCount: 0,
          createdAt: data.survey!.createdAt,
        },
      }));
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
      // Fallback ignored
    }
  }

  function handleRemoveFromHistory(id: string) {
    setSavedSurveys(removeSurveyFromHistory(id));
  }

  return (
    <div className="space-y-10">
      {storageMode === "vercel-tmp" && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">Mode penyimpanan sementara di Vercel</p>
            <p className="mt-0.5 text-amber-800">
              Agar data survey &amp; jawaban tersimpan permanen di produksi Vercel,
              hubungkan <strong>Upstash Redis</strong> (gratis) di Vercel
              Marketplace lalu tambahkan environment variable{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
                UPSTASH_REDIS_REST_URL
              </code>{" "}
              dan{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
                UPSTASH_REDIS_REST_TOKEN
              </code>
              .
            </p>
          </div>
        </div>
      )}

      {published && (
        <section
          aria-live="polite"
          className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 p-6 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                <Check className="h-3.5 w-3.5" /> Survey Berhasil Dipublikasikan
              </span>
              <h2 className="mt-2 text-xl font-bold text-slate-900">
                {published.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setPublished(null);
                setTitle("");
                setDescription("");
                setQuestions([makeDraftQuestion("option_choice")]);
              }}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Buat Survey Baru
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {/* Public Share Link */}
            <div className="rounded-xl border border-emerald-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                1. Link Survey Publik (Bagikan ke Responden)
              </p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={published.shareUrl}
                  aria-label="URL Survey Publik"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800"
                />
                <button
                  type="button"
                  onClick={() => copyText("pub-share", published.shareUrl)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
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
                className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800"
              >
                Buka halaman survey publik <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Admin Results Link */}
            <div className="rounded-xl border border-emerald-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                2. Link Dashboard Hasil (Khusus Anda)
              </p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={published.resultsUrl}
                  aria-label="URL Dashboard Hasil Survey"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800"
                />
                <button
                  type="button"
                  onClick={() => copyText("pub-results", published.resultsUrl)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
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
                className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-900"
              >
                Lihat hasil survey sekarang <BarChart3 className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Survey Builder Form */}
      <form
        onSubmit={handlePublish}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Editor Survey Baru
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Susun pertanyaan dengan tipe Option Choice, Multiple Choice, dan
              Skala Persen.
            </p>
          </div>
          <button
            type="button"
            onClick={loadTemplate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
          >
            <Sparkles className="h-4 w-4" /> Muat Contoh Survey
          </button>
        </div>

        {/* Title & Description */}
        <div className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="survey-title"
              className="block text-sm font-semibold text-slate-800"
            >
              Judul Survey <span className="text-red-600">*</span>
            </label>
            <input
              id="survey-title"
              type="text"
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Survey Kepuasan Pelanggan Q4"
              aria-invalid="false"
              className="survey-input mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <p className="field-error-msg mt-1 items-center gap-1 text-xs text-red-600">
              <AlertCircle className="h-3.5 w-3.5" /> Judul survey wajib diisi.
            </p>
          </div>

          <div>
            <label
              htmlFor="survey-desc"
              className="block text-sm font-semibold text-slate-800"
            >
              Deskripsi / Pengantar (Opsional)
            </label>
            <textarea
              id="survey-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan tujuan survey ini kepada responden..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        {/* Question List */}
        <div className="mt-8 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Daftar Pertanyaan ({questions.length})
            </h3>
          </div>

          {questions.map((q, idx) => {
            const meta = TYPE_META[q.type];
            return (
              <div
                key={q.localId}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 transition-colors hover:border-slate-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 border border-slate-200">
                      {q.type === "option_choice" && (
                        <CircleDot className="h-3.5 w-3.5 text-indigo-600" />
                      )}
                      {q.type === "multiple_choice" && (
                        <CheckSquare className="h-3.5 w-3.5 text-emerald-600" />
                      )}
                      {q.type === "percentage_scale" && (
                        <Percent className="h-3.5 w-3.5 text-amber-600" />
                      )}
                      {meta.label} — {meta.badge}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveQuestion(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Pindahkan pertanyaan ke atas"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-slate-900 disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveQuestion(idx, 1)}
                      disabled={idx === questions.length - 1}
                      aria-label="Pindahkan pertanyaan ke bawah"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-slate-900 disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeQuestion(q.localId)}
                      disabled={questions.length <= 1}
                      aria-label="Hapus pertanyaan"
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 disabled:opacity-30"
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
                      placeholder={`Tulis pertanyaan #${idx + 1}...`}
                      aria-invalid="false"
                      className="survey-input w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                    <p className="field-error-msg mt-1 items-center gap-1 text-xs text-red-600">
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
                        minLabel:
                          q.minLabel || "0% (Sangat Rendah)",
                        maxLabel:
                          q.maxLabel || "100% (Sangat Tinggi)",
                      });
                    }}
                    className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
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
                  className="mt-2.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-700 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                />

                {/* Type-specific editor */}
                {(q.type === "option_choice" ||
                  q.type === "multiple_choice") && (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs font-medium text-slate-500">
                      {meta.hint}
                    </p>
                    {q.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <span className="text-slate-400">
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
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeOption(q.localId, optIdx)}
                          disabled={q.options.length <= 2}
                          aria-label="Hapus pilihan"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addOption(q.localId)}
                      className="mt-1 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                    >
                      <Plus className="h-3.5 w-3.5" /> Tambah Pilihan
                    </button>
                  </div>
                )}

                {q.type === "percentage_scale" && (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                    <p className="text-xs font-medium text-slate-500">
                      {meta.hint}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600">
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
                          className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600">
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
                          className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600">
                          Interval Persen
                        </label>
                        <select
                          value={q.step}
                          onChange={(e) =>
                            updateQuestion(q.localId, {
                              step: Number(e.target.value),
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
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
                <div className="mt-4 flex items-center justify-end border-t border-slate-200/70 pt-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={q.required}
                      onChange={(e) =>
                        updateQuestion(q.localId, {
                          required: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <span>Wajib diisi responden</span>
                  </label>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Question Toolbar */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <span className="mr-1 text-xs font-semibold text-slate-600">
            Tambah Pertanyaan:
          </span>
          <button
            type="button"
            onClick={() => addQuestion("option_choice")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-xs hover:border-indigo-300 hover:text-indigo-700"
          >
            <CircleDot className="h-4 w-4 text-indigo-600" /> + Option Choice
          </button>
          <button
            type="button"
            onClick={() => addQuestion("multiple_choice")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-xs hover:border-emerald-300 hover:text-emerald-700"
          >
            <CheckSquare className="h-4 w-4 text-emerald-600" /> + Multiple Choice
          </button>
          <button
            type="button"
            onClick={() => addQuestion("percentage_scale")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-xs hover:border-amber-300 hover:text-amber-700"
          >
            <Percent className="h-4 w-4 text-amber-600" /> + Skala Persen
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
          >
            {submitting
              ? "Mempublikasikan..."
              : "Publikasikan Survey & Buat URL"}
          </button>
        </div>
      </form>

      {/* My Surveys History */}
      <section id="survey-saya" className="scroll-mt-24">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Survey Saya</h2>
            <p className="text-sm text-slate-500">
              Riwayat survey yang Anda buat di browser ini beserta link hasil.
            </p>
          </div>
        </div>

        {savedSurveys.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada survey yang dibuat. Buat survey pertama Anda di atas untuk
            mendapatkan URL publik dan dashboard hasil.
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {savedSurveys.map((item) => {
              const live = liveMeta[item.id];
              const origin =
                typeof window !== "undefined" ? window.location.origin : "";
              const shareUrl = `${origin}/s/${item.id}`;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-slate-900 line-clamp-2">
                        {live?.title ?? item.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleRemoveFromHistory(item.id)}
                        aria-label="Hapus dari daftar riwayat"
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                        {live ? `${live.responseCount} responden` : "Memuat..."}
                      </span>
                      {live && <span>• {live.questionCount} pertanyaan</span>}
                      <span>
                        •{" "}
                        {new Date(item.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => copyText(`hist-${item.id}`, shareUrl)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      {copiedKey === `hist-${item.id}` ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />{" "}
                          Disalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Salin URL Publik
                        </>
                      )}
                    </button>
                    <Link
                      href={`/s/${item.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Buka <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/r/${item.id}?token=${item.adminToken}`}
                      className="ml-auto inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <BarChart3 className="h-3.5 w-3.5" /> Lihat Hasil
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
