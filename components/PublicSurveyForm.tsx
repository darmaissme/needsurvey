"use client";

import { useState } from "react";
import Link from "next/link";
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
      <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-slate-900">
          Terima Kasih!
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          Jawaban Anda untuk survey <strong>{survey.title}</strong> telah
          berhasil direkam.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setAttemptedSubmit(false);
              setRespondentName("");
              const reset: Record<string, AnswerValue> = {};
              for (const q of survey.questions) {
                reset[q.id] =
                  q.type === "percentage_scale"
                    ? 50
                    : q.type === "multiple_choice"
                      ? []
                      : "";
              }
              setAnswers(reset);
            }}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Isi Lagi
          </button>
          <Link
            href="/"
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Buat Survey Sendiri
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Header Card */}
      <div className="rounded-2xl border border-slate-200 border-t-4 border-t-indigo-600 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {survey.title}
        </h1>
        {survey.description && (
          <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
            {survey.description}
          </p>
        )}
        <p className="mt-4 text-xs text-slate-500">
          <span className="font-semibold text-red-600">*</span> Menandakan
          pertanyaan wajib diisi
        </p>
      </div>

      {/* Optional Respondent Name */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <label
          htmlFor="respondent-name"
          className="block text-sm font-semibold text-slate-800"
        >
          Nama / Inisial Anda (Opsional)
        </label>
        <input
          id="respondent-name"
          type="text"
          maxLength={100}
          value={respondentName}
          onChange={(e) => setRespondentName(e.target.value)}
          placeholder="Kosongkan jika ingin anonim"
          className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
            className={`rounded-2xl border bg-white p-6 shadow-xs transition-colors ${
              showInvalid
                ? "border-red-400 bg-red-50/30"
                : "border-slate-200"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <legend className="text-base font-semibold text-slate-900">
                <span className="mr-1.5 text-indigo-600">{idx + 1}.</span>
                {q.prompt}
                {q.required && <span className="ml-1 text-red-600">*</span>}
              </legend>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                {q.type === "option_choice" && (
                  <>
                    <CircleDot className="h-3 w-3 text-indigo-600" /> Pilih 1
                  </>
                )}
                {q.type === "multiple_choice" && (
                  <>
                    <CheckSquare className="h-3 w-3 text-emerald-600" /> Pilih
                    beberapa
                  </>
                )}
                {q.type === "percentage_scale" && (
                  <>
                    <Percent className="h-3 w-3 text-amber-600" /> Skala Persen
                  </>
                )}
              </span>
            </div>

            {q.description && (
              <p className="mt-1.5 text-xs text-slate-500">{q.description}</p>
            )}

            {/* Option Choice (Radio) */}
            {q.type === "option_choice" && (
              <div className="mt-4 space-y-2.5">
                {(q.options ?? []).map((opt, optIdx) => {
                  const checked = currentVal === opt;
                  const inputId = `${q.id}_opt_${optIdx}`;
                  return (
                    <label
                      key={inputId}
                      htmlFor={inputId}
                      className={`branded-choice-label flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                        checked
                          ? "border-indigo-500 bg-indigo-50/70 font-medium text-indigo-950"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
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
              <div className="mt-4 space-y-2.5">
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
                      className={`branded-choice-label flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                        checked
                          ? "border-indigo-500 bg-indigo-50/70 font-medium text-indigo-950"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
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
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
                {(() => {
                  const numVal =
                    typeof currentVal === "number" ? currentVal : 50;
                  const sliderId = `${q.id}_slider`;
                  return (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={sliderId}
                          className="text-xs font-medium text-slate-600"
                        >
                          Geser untuk memilih persentase:
                        </label>
                        <output
                          htmlFor={sliderId}
                          className="rounded-xl bg-indigo-600 px-3.5 py-1 text-lg font-bold tabular-nums text-white shadow-xs"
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

                      <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                        <span>{q.minLabel || "0%"}</span>
                        <span>{q.maxLabel || "100%"}</span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        {[0, 25, 50, 75, 100].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setPercentageAnswer(q.id, preset)}
                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                              numVal === preset
                                ? "bg-indigo-600 text-white"
                                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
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
                className="mt-3 flex items-center gap-1.5 text-xs font-medium text-red-600"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                Pertanyaan ini wajib diisi sebelum mengirim survey.
              </p>
            )}
          </fieldset>
        );
      })}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {submitting ? "Mengirim Jawaban..." : "Kirim Jawaban Survey"}
        </button>
      </div>
    </form>
  );
}
