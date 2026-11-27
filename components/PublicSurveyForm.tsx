"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  CircleDot,
  Percent,
  Send,
} from "lucide-react";
import type { AnswerValue, PublicSurvey } from "@/lib/types";

interface Props {
  survey: PublicSurvey;
}

export default function PublicSurveyForm({ survey }: Props) {
  const [respondentName, setRespondentName] = useState("");
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>(() => {
    const initial: Record<string, AnswerValue> = {};
    for (const q of survey.questions) {
      if (q.type === "percentage_scale") {
        initial[q.id] = 50;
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
  const [submitted, setSubmitted] = useState(false);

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

  function isQuestionMissing(questionId: string): boolean {
    const q = survey.questions.find((item) => item.id === questionId);
    if (!q || !q.required) return false;
    const val = answers[questionId];
    if (q.type === "option_choice") return typeof val !== "string" || !val;
    if (q.type === "multiple_choice") return !Array.isArray(val) || val.length === 0;
    if (q.type === "percentage_scale") return typeof val !== "number";
    return false;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAttemptedSubmit(true);
    setError(null);

    const firstMissing = survey.questions.find((q) => isQuestionMissing(q.id));
    if (firstMissing) {
      setError(`Mohon lengkapi pertanyaan wajib: "${firstMissing.prompt}"`);
      const el = document.getElementById(`question-card-${firstMissing.id}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/surveys/${survey.id}/responses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          respondentName: respondentName.trim() || undefined,
          answers,
        }),
      });
      const data = (await res.json()) as { error?: string; ok?: boolean };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Gagal mengirim jawaban.");
        return;
      }
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-lg border border-slate-200 border-t-4 border-t-[#0F172A] bg-white p-10 text-center sm:p-14">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <p className="mt-5 font-mono text-[11px] uppercase tracking-widest text-slate-600">
          Konfirmasi Pengiriman
        </p>
        <h2 className="mt-1.5 text-3xl font-semibold text-[#0F172A]">
          Terima Kasih
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
          Jawaban Anda untuk kuesioner{" "}
          <strong className="text-[#0F172A]">{survey.title}</strong> telah
          berhasil direkam. Partisipasi Anda sangat berarti bagi riset kami.
        </p>
        <p className="mt-6 border-t border-slate-200 pt-5 text-xs text-slate-500">
          Anda dapat menutup halaman ini sekarang.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Clinical Header Card */}
      <div className="rounded-lg border border-slate-200 border-t-4 border-t-[#0F172A] bg-white p-6 sm:p-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-[#0369A1]">
          Kuesioner Resmi
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#0F172A]">
          {survey.title}
        </h1>
        {survey.description && (
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
            {survey.description}
          </p>
        )}
        <p className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-600">
          <span className="font-semibold text-red-700">*</span> Menandakan
          pertanyaan wajib diisi
        </p>
      </div>

      {/* Optional Respondent Name */}
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <label
          htmlFor="respondent-name"
          className="block text-sm font-bold text-[#0F172A]"
        >
          Nama / Inisial Responden (Opsional)
        </label>
        <input
          id="respondent-name"
          type="text"
          maxLength={100}
          value={respondentName}
          onChange={(e) => setRespondentName(e.target.value)}
          placeholder="Kosongkan apabila ingin mengisi secara anonim"
          className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#020617] placeholder:text-slate-500 focus:border-[#0369A1] focus:outline-none focus:ring-2 focus:ring-[#0369A1]/15"
        />
      </div>

      {/* Questions */}
      {survey.questions.map((q, idx) => {
        const showInvalid = attemptedSubmit && isQuestionMissing(q.id);
        const currentVal = answers[q.id];

        return (
          <fieldset
            key={q.id}
            id={`question-card-${q.id}`}
            aria-invalid={showInvalid ? "true" : "false"}
            aria-describedby={showInvalid ? `err-${q.id}` : undefined}
            className={`rounded-lg border bg-white p-6 transition-colors duration-200 ${
              showInvalid
                ? "border-red-400 bg-red-50/30"
                : "border-slate-200"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <legend className="font-formal text-xl font-semibold leading-snug text-[#0F172A]">
                <span className="mr-2 font-mono text-sm font-medium text-[#0369A1]">
                  {String(idx + 1).padStart(2, "0")}.
                </span>
                {q.prompt}
                {q.required && <span className="ml-1 text-red-700">*</span>}
              </legend>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-slate-600">
                {q.type === "option_choice" && (
                  <>
                    <CircleDot className="h-3 w-3 text-[#0369A1]" /> Pilih 1
                  </>
                )}
                {q.type === "multiple_choice" && (
                  <>
                    <CheckSquare className="h-3 w-3 text-[#0369A1]" /> Pilih
                    beberapa
                  </>
                )}
                {q.type === "percentage_scale" && (
                  <>
                    <Percent className="h-3 w-3 text-[#0369A1]" /> Skala Persen
                  </>
                )}
              </span>
            </div>

            {q.description && (
              <p className="mt-1.5 text-xs text-slate-600">{q.description}</p>
            )}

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
                      className={`branded-choice-label flex items-center gap-3 rounded-md border px-4 py-3 text-sm transition-colors duration-200 ${
                        checked
                          ? "border-[#0369A1] bg-sky-50/60 font-semibold text-[#0F172A]"
                          : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50"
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
                      className={`branded-choice-label flex items-center gap-3 rounded-md border px-4 py-3 text-sm transition-colors duration-200 ${
                        checked
                          ? "border-[#0369A1] bg-sky-50/60 font-semibold text-[#0F172A]"
                          : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50"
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

            {/* Percentage Scale (0% - 100% Slider) */}
            {q.type === "percentage_scale" && (
              <div className="mt-5 rounded-md border border-slate-200 bg-slate-50/80 p-5">
                {(() => {
                  const numVal =
                    typeof currentVal === "number" ? currentVal : 50;
                  const sliderId = `${q.id}_slider`;
                  return (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={sliderId}
                          className="text-xs font-semibold text-slate-700"
                        >
                          Tentukan persentase penilaian:
                        </label>
                        <output
                          htmlFor={sliderId}
                          className="rounded-md bg-[#0F172A] px-3 py-1 font-mono text-base font-medium tabular-nums text-white"
                        >
                          {numVal}%
                        </output>
                      </div>

                      <div className="mt-3">
                        <input
                          id={sliderId}
                          type="range"
                          min={0}
                          max={100}
                          step={q.step ?? 5}
                          value={numVal}
                          aria-valuetext={`${numVal} persen`}
                          onChange={(e) =>
                            setPercentageAnswer(q.id, Number(e.target.value))
                          }
                          style={
                            {
                              "--attr-min": 0,
                              "--attr-max": 100,
                              "--control-value": numVal,
                            } as React.CSSProperties
                          }
                          className="survey-slider"
                        />
                      </div>

                      <div className="mt-1 flex items-center justify-between text-xs text-slate-600">
                        <span>{q.minLabel || "0%"}</span>
                        <span>{q.maxLabel || "100%"}</span>
                      </div>

                      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                        {[0, 25, 50, 75, 100].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setPercentageAnswer(q.id, preset)}
                            className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium transition-colors duration-200 ${
                              numVal === preset
                                ? "bg-[#0369A1] text-white"
                                : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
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
                className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                Pertanyaan ini wajib diisi sebelum mengirim kuesioner.
              </p>
            )}
          </fieldset>
        );
      })}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center justify-end pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-md bg-[#0369A1] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#075985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1] disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {submitting ? "Mengirim Jawaban..." : "Kirim Jawaban"}
        </button>
      </div>
    </form>
  );
}
