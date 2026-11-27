"use client";

import { useState } from "react";
import { AlertCircle, Check, CheckCircle2, Clock, Lock, Send } from "lucide-react";
import type { AnswerValue, PublicSurvey } from "@/lib/types";

type FormAnswer = AnswerValue | null;

interface Props {
  survey: PublicSurvey;
  previewMode?: boolean;
}

export default function PublicSurveyForm({
  survey,
  previewMode = false,
}: Props) {
  const [respondentName, setRespondentName] = useState("");
  const [answers, setAnswers] = useState<Record<string, FormAnswer>>(() => {
    const initial: Record<string, FormAnswer> = {};
    for (const q of survey.questions) {
      if (q.type === "percentage_scale") {
        // Null prevents default 50% response bias in clinical assessments
        initial[q.id] = null;
      } else if (q.type === "multiple_choice") {
        initial[q.id] = [];
      } else {
        initial[q.id] = "";
      }
    }
    return initial;
  });

  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  function setOptionAnswer(questionId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  function toggleMultipleAnswer(questionId: string, option: string) {
    setAnswers((prev) => {
      const curr = Array.isArray(prev[questionId])
        ? (prev[questionId] as string[])
        : [];
      const next = curr.includes(option)
        ? curr.filter((item) => item !== option)
        : [...curr, option];
      return { ...prev, [questionId]: next };
    });
  }

  function setPercentageAnswer(questionId: string, value: number) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  function isQuestionAnswered(questionId: string): boolean {
    const q = survey.questions.find((item) => item.id === questionId);
    if (!q) return false;
    const val = answers[questionId];
    if (q.type === "option_choice") return typeof val === "string" && val.length > 0;
    if (q.type === "multiple_choice") return Array.isArray(val) && val.length > 0;
    if (q.type === "percentage_scale") return typeof val === "number";
    return false;
  }

  function isQuestionMissing(questionId: string): boolean {
    const q = survey.questions.find((item) => item.id === questionId);
    if (!q || !q.required) return false;
    return !isQuestionAnswered(questionId);
  }

  const totalQuestions = survey.questions.length;
  const answeredCount = survey.questions.filter((q) =>
    isQuestionAnswered(q.id)
  ).length;
  const progressPct =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;
  const estimatedMinutes = Math.max(1, Math.ceil((totalQuestions * 20) / 60));

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (previewMode) return;

    setAttemptedSubmit(true);
    setError(null);

    const missingList = survey.questions.filter((q) => isQuestionMissing(q.id));
    if (missingList.length > 0) {
      setError(
        `Masih terdapat ${missingList.length} pertanyaan wajib yang belum dilengkapi. Mohon periksa bagian yang ditandai.`
      );
      const el = document.getElementById(`question-item-${missingList[0].id}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const payloadAnswers: Record<string, AnswerValue> = {};
    for (const q of survey.questions) {
      const val = answers[q.id];
      if (val !== null && val !== "" && !(Array.isArray(val) && val.length === 0)) {
        payloadAnswers[q.id] = val;
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/surveys/${survey.id}/responses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          respondentName: respondentName.trim() || undefined,
          answers: payloadAnswers,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        ok?: boolean;
        responseId?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Gagal mengirim jawaban.");
        return;
      }
      setSubmittedId(data.responseId ?? "TERCATAT");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Terjadi gangguan koneksi saat mengirim jawaban. Silakan coba kembali.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId) {
    return (
      <div className="mx-auto max-w-[680px] py-8">
        <div className="rounded-md border border-[#E4E4E7] bg-white px-8 py-12 text-center sm:px-12 sm:py-16">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F0FDF4] text-[#166534]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#52525B]">
            Konfirmasi Pencatatan
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#18181B]">
            Terima Kasih atas Partisipasi Anda
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-[#52525B]">
            Seluruh jawaban Anda untuk{" "}
            <strong className="font-medium text-[#18181B]">
              {survey.title}
            </strong>{" "}
            telah tercatat dengan aman.
          </p>
          <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-sm bg-[#F4F4F2] px-3 py-1.5 font-mono text-[11px] text-[#52525B]">
            <span>Kode Referensi:</span>
            <span className="font-medium text-[#18181B]">{submittedId}</span>
          </div>
          <p className="mt-8 border-t border-[#E4E4E7] pt-6 text-xs text-[#52525B]">
            Anda dapat menutup halaman ini sekarang.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Sticky Minimal Clinical Progress Strip */}
      {!previewMode && (
        <div className="sticky top-0 z-20 -mx-5 mb-8 border-b border-[#E4E4E7] bg-[#FAFAF9]/95 px-5 py-2.5 backdrop-blur sm:-mx-6 sm:px-6">
          <div className="flex items-center justify-between text-xs text-[#52525B]">
            <span className="font-mono text-[11px] uppercase tracking-wider">
              Progres Pengisian
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[#18181B]">
              {answeredCount} / {totalQuestions} terjawab ({progressPct}%)
            </span>
          </div>
          <div className="mt-1.5 h-[3px] w-full overflow-hidden rounded-full bg-[#E4E4E7]">
            <div
              className="h-full bg-[#0F5C6E] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Clinical Document Briefing Header */}
        <header className="border-b border-[#E4E4E7] pb-8">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#0F5C6E]">
            Kuesioner Penilaian
          </p>
          <h1 className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-[#18181B] sm:text-[32px] sm:leading-[1.2]">
            {survey.title || "Judul Survey"}
          </h1>
          {survey.description && (
            <p className="mt-3 whitespace-pre-line text-[15px] leading-[1.65] text-[#52525B]">
              {survey.description}
            </p>
          )}

          {/* Briefing Metadata Row */}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E4E4E7] pt-4 text-xs text-[#52525B]">
            <span className="inline-flex items-center gap-1.5 font-mono">
              {totalQuestions} Pertanyaan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#0F5C6E]" />
              Estimasi ~{estimatedMinutes} menit
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#0F5C6E]" />
              Kerahasiaan terjaga · Dapat diisi anonim
            </span>
          </div>
        </header>

        {/* Optional Respondent Identity */}
        <section className="border-b border-[#E4E4E7] py-7">
          <label
            htmlFor="respondent-name"
            className="block text-sm font-medium text-[#18181B]"
          >
            Nama atau Inisial Responden{" "}
            <span className="font-normal text-[#52525B]">(Opsional)</span>
          </label>
          <p className="mt-1 text-xs text-[#52525B]">
            Kosongkan kolom ini apabila Anda memilih berpartisipasi secara
            anonim.
          </p>
          <input
            id="respondent-name"
            type="text"
            maxLength={100}
            value={respondentName}
            onChange={(e) => setRespondentName(e.target.value)}
            placeholder="Contoh: A. Pratama"
            className="mt-3 w-full max-w-md rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#0F5C6E] focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]/15"
          />
        </section>

        {/* Questions List (Hairline-separated, No Heavy Card Boxes) */}
        <div className="divide-y divide-[#E4E4E7]">
          {survey.questions.map((q, idx) => {
            const showInvalid = attemptedSubmit && isQuestionMissing(q.id);
            const currentVal = answers[q.id];
            const answered = isQuestionAnswered(q.id);

            return (
              <fieldset
                key={q.id}
                id={`question-item-${q.id}`}
                aria-invalid={showInvalid ? "true" : "false"}
                aria-describedby={showInvalid ? `err-${q.id}` : undefined}
                className={`py-8 transition-colors duration-200 ${
                  showInvalid
                    ? "-mx-4 rounded-md bg-[#FEF2F2]/70 px-4"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-medium text-[#0F5C6E]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <legend className="text-[18px] font-medium leading-[1.5] text-[#18181B]">
                      {q.prompt || "Teks pertanyaan"}
                      {q.required && (
                        <span
                          aria-label="wajib diisi"
                          className="ml-1 text-[#991B1B]"
                        >
                          *
                        </span>
                      )}
                    </legend>
                  </div>

                  {answered && !showInvalid && (
                    <span
                      aria-label="Sudah dijawab"
                      className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F0FDF4] text-[#166534]"
                    >
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>

                <div className="mt-1.5 pl-7">
                  <p className="text-[13px] text-[#52525B]">
                    {q.description ||
                      (q.type === "option_choice"
                        ? "Pilih satu jawaban yang paling sesuai."
                        : q.type === "multiple_choice"
                          ? "Anda dapat memilih lebih dari satu jawaban."
                          : "Tentukan penilaian Anda pada skala 0% hingga 100%.")}
                  </p>

                  {/* Option Choice (Radio) */}
                  {q.type === "option_choice" && (
                    <div className="mt-4 space-y-2">
                      {(q.options ?? []).map((opt, optIdx) => {
                        const checked = currentVal === opt;
                        const inputId = `${q.id}_opt_${optIdx}`;
                        return (
                          <label
                            key={inputId}
                            htmlFor={inputId}
                            className={`branded-choice-label flex min-h-[44px] items-center gap-3 rounded-md border px-4 py-2.5 text-[15px] transition-colors duration-200 ${
                              checked
                                ? "border-[#0F5C6E] bg-[#F0F9FA] font-medium text-[#18181B]"
                                : "border-[#E4E4E7] bg-white text-[#27272A] hover:border-[#D4D4D8] hover:bg-[#F4F4F2]/60"
                            }`}
                          >
                            <input
                              id={inputId}
                              type="radio"
                              name={q.id}
                              value={opt}
                              checked={checked}
                              onChange={() => setOptionAnswer(q.id, opt)}
                              className="branded-choice-input h-4 w-4 shrink-0"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {/* Multiple Choice (Checkbox) */}
                  {q.type === "multiple_choice" && (
                    <div className="mt-4 space-y-2">
                      {(q.options ?? []).map((opt, optIdx) => {
                        const selectedList = Array.isArray(currentVal)
                          ? currentVal
                          : [];
                        const checked = selectedList.includes(opt);
                        const inputId = `${q.id}_chk_${optIdx}`;
                        return (
                          <label
                            key={inputId}
                            htmlFor={inputId}
                            className={`branded-choice-label flex min-h-[44px] items-center gap-3 rounded-md border px-4 py-2.5 text-[15px] transition-colors duration-200 ${
                              checked
                                ? "border-[#0F5C6E] bg-[#F0F9FA] font-medium text-[#18181B]"
                                : "border-[#E4E4E7] bg-white text-[#27272A] hover:border-[#D4D4D8] hover:bg-[#F4F4F2]/60"
                            }`}
                          >
                            <input
                              id={inputId}
                              type="checkbox"
                              name={q.id}
                              value={opt}
                              checked={checked}
                              onChange={() => toggleMultipleAnswer(q.id, opt)}
                              className="branded-choice-input h-4 w-4 shrink-0"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {/* Percentage Scale (0% - 100% — Bias-Free Unselected Initial State) */}
                  {q.type === "percentage_scale" && (
                    <div className="mt-4 rounded-md border border-[#E4E4E7] bg-white p-5">
                      {(() => {
                        const isRated = typeof currentVal === "number";
                        const sliderVal = isRated ? currentVal : 50;
                        const sliderId = `${q.id}_slider`;
                        return (
                          <>
                            <div className="flex items-center justify-between gap-2">
                              <label
                                htmlFor={sliderId}
                                className="text-xs font-medium text-[#52525B]"
                              >
                                {isRated
                                  ? "Nilai persentase terpilih"
                                  : "Geser pengukur atau pilih persentase di bawah"}
                              </label>
                              <output
                                htmlFor={sliderId}
                                className={`rounded-sm px-2.5 py-1 font-mono text-sm font-medium tabular-nums ${
                                  isRated
                                    ? "bg-[#0F5C6E] text-white"
                                    : "bg-[#F4F4F2] text-[#52525B]"
                                }`}
                              >
                                {isRated ? `${sliderVal}%` : "Belum dinilai"}
                              </output>
                            </div>

                            <div className="mt-3">
                              <input
                                id={sliderId}
                                type="range"
                                min={0}
                                max={100}
                                step={q.step ?? 5}
                                value={sliderVal}
                                aria-valuetext={
                                  isRated
                                    ? `${sliderVal} persen`
                                    : "Belum dinilai"
                                }
                                onChange={(e) =>
                                  setPercentageAnswer(
                                    q.id,
                                    Number(e.target.value)
                                  )
                                }
                                onPointerDown={() => {
                                  if (!isRated) {
                                    setPercentageAnswer(q.id, sliderVal);
                                  }
                                }}
                                style={
                                  {
                                    "--attr-min": 0,
                                    "--attr-max": 100,
                                    "--control-value": sliderVal,
                                  } as React.CSSProperties
                                }
                                className={`survey-slider ${
                                  isRated ? "" : "survey-slider-untouched"
                                }`}
                              />
                            </div>

                            <div className="mt-1 flex items-center justify-between text-xs text-[#52525B]">
                              <span>{q.minLabel || "0%"}</span>
                              <span>{q.maxLabel || "100%"}</span>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#F4F4F2] pt-3">
                              {[0, 25, 50, 75, 100].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() =>
                                    setPercentageAnswer(q.id, preset)
                                  }
                                  className={`rounded-sm px-2.5 py-1 font-mono text-xs font-medium transition-colors duration-200 ${
                                    isRated && sliderVal === preset
                                      ? "bg-[#0F5C6E] text-white"
                                      : "border border-[#E4E4E7] bg-[#FAFAF9] text-[#52525B] hover:border-[#D4D4D8] hover:text-[#18181B]"
                                  }`}
                                >
                                  {preset}%
                                </button>
                              ))}
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  )}

                  {showInvalid && (
                    <p
                      id={`err-${q.id}`}
                      className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#991B1B]"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      Mohon lengkapi pertanyaan wajib ini sebelum mengirim.
                    </p>
                  )}
                </div>
              </fieldset>
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3.5 text-sm text-[#991B1B]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4E7] pt-6">
          <p className="text-xs text-[#52525B]">
            Pastikan seluruh pertanyaan bertanda{" "}
            <span className="font-semibold text-[#991B1B]">*</span> telah terisi.
          </p>
          <button
            type="submit"
            disabled={submitting || previewMode}
            className="inline-flex items-center gap-2 rounded-md bg-[#0F5C6E] px-6 py-3 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#0B4654] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C6E] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {previewMode
              ? "Mode Pratinjau (Tidak Mengirim)"
              : submitting
                ? "Menyimpan Jawaban..."
                : "Kirim Jawaban"}
          </button>
        </div>
      </form>
    </div>
  );
}
