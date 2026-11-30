"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  Send,
} from "lucide-react";
import type { AnswerValue, PublicSurvey, Question } from "@/lib/types";

type FormAnswer = AnswerValue | null;

interface Props {
  survey: PublicSurvey;
  previewMode?: boolean;
}

function getCompletionStorageKey(surveyId: string): string {
  return `needsurvey_completed_${surveyId}`;
}

export default function PublicSurveyForm({
  survey,
  previewMode = false,
}: Props) {
  const [respondentName, setRespondentName] = useState("");
  const [otherInputs, setOtherInputs] = useState<Record<string, string>>({});
  const [otherSelected, setOtherSelected] = useState<Record<string, boolean>>(
    {}
  );
  const [answers, setAnswers] = useState<Record<string, FormAnswer>>(() => {
    const initial: Record<string, FormAnswer> = {};
    for (const q of survey.questions) {
      if (
        q.type === "percentage_scale" ||
        q.type === "rating_scale" ||
        q.type === "numeric_input"
      ) {
        initial[q.id] = null;
      } else if (q.type === "multiple_choice") {
        initial[q.id] = [];
      } else if (q.type === "matrix_scale") {
        initial[q.id] = {};
      } else if (q.type === "ranking") {
        initial[q.id] = [...(q.options ?? [])];
      } else {
        initial[q.id] = "";
      }
    }
    return initial;
  });

  const [rankingTouched, setRankingTouched] = useState<Record<string, boolean>>(
    {}
  );
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [alreadyCompleted, setAlreadyCompleted] = useState(false);
  const submissionKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (previewMode) return;
    let active = true;
    const checkCompleted = async () => {
      try {
        const done = window.localStorage.getItem(
          getCompletionStorageKey(survey.id)
        );
        if (active && done === "1") {
          setAlreadyCompleted(true);
        }
      } catch {
        // ignore storage restrictions
      }
    };
    void checkCompleted();
    return () => {
      active = false;
    };
  }, [previewMode, survey.id]);

  function setAnswer(questionId: string, value: FormAnswer) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  }

  function toggleMultipleOption(q: Question, option: string) {
    setAnswers((prev) => {
      const curr = Array.isArray(prev[q.id]) ? (prev[q.id] as string[]) : [];
      if (curr.includes(option)) {
        return { ...prev, [q.id]: curr.filter((item) => item !== option) };
      }
      if (q.maxSelect && curr.length >= q.maxSelect) {
        return prev;
      }
      return { ...prev, [q.id]: [...curr, option] };
    });
  }

  function setMatrixAnswer(questionId: string, row: string, col: string) {
    setAnswers((prev) => {
      const curr =
        prev[questionId] &&
        typeof prev[questionId] === "object" &&
        !Array.isArray(prev[questionId])
          ? (prev[questionId] as Record<string, string>)
          : {};
      return { ...prev, [questionId]: { ...curr, [row]: col } };
    });
  }

  function moveRankingItem(
    questionId: string,
    index: number,
    direction: -1 | 1
  ) {
    setRankingTouched((prev) => ({ ...prev, [questionId]: true }));
    setAnswers((prev) => {
      const list = Array.isArray(prev[questionId])
        ? [...(prev[questionId] as string[])]
        : [];
      const target = index + direction;
      if (target < 0 || target >= list.length) return prev;
      const [item] = list.splice(index, 1);
      list.splice(target, 0, item);
      return { ...prev, [questionId]: list };
    });
  }

  function getResolvedAnswer(q: Question): FormAnswer {
    const val = answers[q.id];
    if (q.type === "option_choice" && otherSelected[q.id]) {
      const custom = (otherInputs[q.id] ?? "").trim();
      return custom ? `Lainnya: ${custom}` : "";
    }
    if (q.type === "multiple_choice") {
      const base = Array.isArray(val) ? [...(val as string[])] : [];
      if (otherSelected[q.id]) {
        const custom = (otherInputs[q.id] ?? "").trim();
        if (custom) base.push(`Lainnya: ${custom}`);
      }
      return base;
    }
    return val;
  }

  function isQuestionAnswered(q: Question): boolean {
    const val = getResolvedAnswer(q);
    if (
      q.type === "option_choice" ||
      q.type === "binary_choice" ||
      q.type === "likert_scale" ||
      q.type === "short_text" ||
      q.type === "long_text" ||
      q.type === "date_input"
    ) {
      return typeof val === "string" && val.trim().length > 0;
    }
    if (q.type === "multiple_choice") {
      return Array.isArray(val) && val.length > 0;
    }
    if (
      q.type === "percentage_scale" ||
      q.type === "rating_scale" ||
      q.type === "numeric_input"
    ) {
      if (q.allowNA && val === (q.naLabel || "Belum pernah")) return true;
      return typeof val === "number" && Number.isFinite(val);
    }
    if (q.type === "matrix_scale") {
      const rows = q.rows ?? [];
      if (!val || typeof val !== "object" || Array.isArray(val)) return false;
      const rec = val as Record<string, string>;
      return rows.length > 0 && rows.every((r) => Boolean(rec[r]));
    }
    if (q.type === "ranking") {
      if (q.allowNA && val === (q.naLabel || "Belum pernah")) return true;
      return Array.isArray(val) && val.length > 0 && Boolean(rankingTouched[q.id] || !q.required);
    }
    return false;
  }

  function getQuestionValidationError(q: Question): string | null {
    const val = getResolvedAnswer(q);

    if (q.type === "multiple_choice") {
      const arr = Array.isArray(val) ? val : [];
      if (q.required && arr.length === 0) {
        return "Pilih minimal satu jawaban.";
      }
      if (arr.length > 0 && q.minSelect && arr.length < q.minSelect) {
        return `Pilih minimal ${q.minSelect} jawaban.`;
      }
      if (q.maxSelect && arr.length > q.maxSelect) {
        return `Pilih maksimal ${q.maxSelect} jawaban.`;
      }
      return null;
    }

    if (q.type === "numeric_input") {
      if (val === null || val === "") {
        return q.required ? "Pertanyaan ini wajib diisi." : null;
      }
      if (typeof val === "number") {
        if (q.minValue !== undefined && val < q.minValue) {
          return `Nilai minimal adalah ${q.minValue}${q.unit ? ` ${q.unit}` : ""}.`;
        }
        if (q.maxValue !== undefined && val > q.maxValue) {
          return `Nilai maksimal adalah ${q.maxValue}${q.unit ? ` ${q.unit}` : ""}.`;
        }
      }
      return null;
    }

    if (q.type === "matrix_scale") {
      if (q.required && !isQuestionAnswered(q)) {
        return "Mohon lengkapi penilaian untuk seluruh baris pernyataan.";
      }
      return null;
    }

    if (q.type === "ranking") {
      if (q.allowNA && val === (q.naLabel || "Belum pernah")) return null;
      if (q.required && (!Array.isArray(val) || val.length === 0 || !rankingTouched[q.id])) {
        return "Mohon konfirmasi urutan prioritas.";
      }
      return null;
    }

    if (q.required && !isQuestionAnswered(q)) {
      return "Pertanyaan wajib ini belum dilengkapi.";
    }
    return null;
  }

  const totalQuestions = survey.questions.length;
  const answeredCount = survey.questions.filter((q) =>
    isQuestionAnswered(q)
  ).length;
  const progressPct =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;
  const estimatedMinutes = Math.max(1, Math.ceil((totalQuestions * 20) / 60));

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (previewMode) return;

    setAttemptedSubmit(true);
    setError(null);

    const invalidQuestions = survey.questions.filter(
      (q) => getQuestionValidationError(q) !== null
    );
    if (invalidQuestions.length > 0) {
      setError(
        `Terdapat ${invalidQuestions.length} pertanyaan yang perlu dilengkapi atau diperiksa kembali.`
      );
      const el = document.getElementById(
        `question-item-${invalidQuestions[0].id}`
      );
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const payloadAnswers: Record<string, AnswerValue> = {};
    for (const q of survey.questions) {
      const val = getResolvedAnswer(q);
      if (
        val !== null &&
        val !== "" &&
        !(Array.isArray(val) && val.length === 0) &&
        !(
          typeof val === "object" &&
          !Array.isArray(val) &&
          Object.keys(val).length === 0
        )
      ) {
        payloadAnswers[q.id] = val;
      }
    }

    if (!submissionKeyRef.current) {
      submissionKeyRef.current =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `sub_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/surveys/${survey.id}/responses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionKey: submissionKeyRef.current,
          respondentName: survey.collectRespondentName
            ? respondentName.trim() || undefined
            : undefined,
          answers: payloadAnswers,
        }),
      });
      const data = (await res.json()) as { error?: string; ok?: boolean };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Gagal mengirim jawaban.");
        return;
      }
      try {
        window.localStorage.setItem(getCompletionStorageKey(survey.id), "1");
      } catch {
        // ignore
      }
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Terjadi gangguan koneksi saat mengirim jawaban. Silakan coba kembali.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted || alreadyCompleted) {
    return (
      <div className="mx-auto max-w-[680px] py-8">
        <div className="rounded-md border border-[#E4E4E7] bg-white px-8 py-12 text-center sm:px-12 sm:py-16">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F0FDF4] text-[#166534]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#52525B]">
            Konfirmasi Penyelesaian
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#18181B]">
            {alreadyCompleted && !submitted
              ? "Anda Telah Menyelesaikan Survey Ini"
              : "Terima Kasih atas Partisipasi Anda"}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-[#52525B]">
            {alreadyCompleted && !submitted ? (
              "Tanggapan Anda untuk instrumen ini sudah tercatat sebelumnya. Pengisian ulang tidak diperlukan."
            ) : (
              <>
                Seluruh jawaban Anda untuk{" "}
                <strong className="font-medium text-[#18181B]">
                  {survey.title}
                </strong>{" "}
                telah berhasil disimpan.
              </>
            )}
          </p>
          {survey.completionNotice && (
            <div className="mx-auto mt-6 max-w-lg rounded-md border-2 border-[#DC2626] bg-[#FEF2F2] px-5 py-4 text-left">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#DC2626]">
                {survey.completionNotice.heading}
              </p>
              {survey.completionNotice.rewardLabel && (
                <p className="mt-1 text-xl font-extrabold uppercase tracking-tight text-[#DC2626]">
                  {survey.completionNotice.rewardLabel}
                </p>
              )}
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#991B1B]">
                {survey.completionNotice.message}
              </p>
            </div>
          )}
          <p className="mt-8 border-t border-[#E4E4E7] pt-6 text-xs text-[#52525B]">
            Anda dapat menutup halaman ini sekarang.
          </p>
        </div>
      </div>
    );
  }

  const sectionMap = new Map(
    (survey.sections ?? []).map((sec) => [sec.id, sec])
  );
  const renderedSections = new Set<string>();

  return (
    <div className="relative">
      {survey.rewardNotice && (
        <section
          role="alert"
          aria-label="Reward and Honesty Notice"
          className="mb-8 rounded-md border-2 border-[#DC2626] bg-[#FEF2F2] p-5 shadow-xs sm:p-7"
        >
          <div className="flex items-start gap-3 sm:gap-4">
            <AlertTriangle
              className="mt-1 h-7 w-7 shrink-0 text-[#DC2626] sm:h-8 sm:w-8"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 space-y-2.5 text-[#DC2626]">
              <h2 className="text-2xl font-extrabold uppercase leading-tight tracking-tight text-[#DC2626] sm:text-3xl">
                {survey.rewardNotice.headline}
              </h2>
              {survey.rewardNotice.subheadline && (
                <p className="text-xl font-extrabold uppercase leading-tight tracking-tight text-[#DC2626] sm:text-2xl">
                  {survey.rewardNotice.subheadline}
                </p>
              )}
              {survey.rewardNotice.callToAction && (
                <p className="pt-1 text-base font-extrabold uppercase leading-snug text-[#DC2626] sm:text-lg">
                  {survey.rewardNotice.callToAction}
                </p>
              )}
              {survey.rewardNotice.body && (
                <p className="text-sm font-semibold leading-relaxed text-[#B91C1C] sm:text-[15px]">
                  {survey.rewardNotice.body}
                </p>
              )}
              {survey.rewardNotice.warning && (
                <p className="rounded-sm border border-[#DC2626]/40 bg-white/70 px-3.5 py-2.5 text-sm font-extrabold uppercase leading-snug text-[#DC2626] sm:text-base">
                  {survey.rewardNotice.warning}
                </p>
              )}
              {survey.rewardNotice.note && (
                <p className="text-sm font-medium leading-relaxed text-[#991B1B]">
                  {survey.rewardNotice.note}
                </p>
              )}
              {survey.rewardNotice.disclaimer && (
                <p className="border-t border-[#DC2626]/25 pt-2.5 text-xs font-medium leading-relaxed text-[#991B1B]">
                  {survey.rewardNotice.disclaimer}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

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
        {/* Document Briefing Header */}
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

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E4E4E7] pt-4 text-xs text-[#52525B]">
            <span className="font-mono">{totalQuestions} Pertanyaan</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#0F5C6E]" />
              Estimasi ~{estimatedMinutes} menit
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#0F5C6E]" />
              {survey.collectRespondentName
                ? "Kerahasiaan terjaga"
                : "Anonim · Tanpa akun atau login"}
            </span>
          </div>
        </header>

        {/* Optional Respondent Identity */}
        {survey.collectRespondentName && (
          <section className="border-b border-[#E4E4E7] py-7">
            <label
              htmlFor="respondent-name"
              className="block text-sm font-medium text-[#18181B]"
            >
              Nama atau Inisial Responden{" "}
              <span className="font-normal text-[#52525B]">(Opsional)</span>
            </label>
            <input
              id="respondent-name"
              type="text"
              maxLength={100}
              value={respondentName}
              onChange={(e) => setRespondentName(e.target.value)}
              placeholder="Kosongkan apabila ingin tetap anonim"
              className="mt-2.5 w-full max-w-md rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#0F5C6E] focus:outline-none focus:ring-2 focus:ring-[#0F5C6E]/15"
            />
          </section>
        )}

        {/* Questions */}
        <div className="divide-y divide-[#E4E4E7]">
          {survey.questions.map((q, idx) => {
            const validationErr = attemptedSubmit
              ? getQuestionValidationError(q)
              : null;
            const currentVal = answers[q.id];
            const answered = isQuestionAnswered(q);

            const sec =
              q.sectionId && !renderedSections.has(q.sectionId)
                ? sectionMap.get(q.sectionId)
                : undefined;
            if (sec) renderedSections.add(sec.id);

            return (
              <div key={q.id}>
                {sec && (
                  <div className="bg-[#F4F4F2]/70 px-4 py-4 mt-6 rounded-sm border-l-2 border-[#0F5C6E]">
                    <h2 className="text-base font-semibold text-[#18181B]">
                      {sec.title}
                    </h2>
                    {sec.description && (
                      <p className="mt-1.5 whitespace-pre-line text-sm font-medium leading-relaxed text-[#3F3F46]">
                        {sec.description}
                      </p>
                    )}
                  </div>
                )}

                <fieldset
                  id={`question-item-${q.id}`}
                  aria-invalid={validationErr ? "true" : "false"}
                  aria-describedby={validationErr ? `err-${q.id}` : undefined}
                  className={`py-8 transition-colors duration-200 ${
                    validationErr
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
                        {q.prompt}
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
                    {answered && !validationErr && (
                      <span
                        aria-label="Sudah dijawab"
                        className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F0FDF4] text-[#166534]"
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 pl-7">
                    {q.description && (
                      <p className="text-[13px] text-[#52525B]">
                        {q.description}
                      </p>
                    )}

                    {/* 01. Single Choice */}
                    {q.type === "option_choice" &&
                      (q.displayMode === "dropdown" && !q.allowOther ? (
                        <select
                          aria-label={q.prompt}
                          value={typeof currentVal === "string" ? currentVal : ""}
                          onChange={(e) => setAnswer(q.id, e.target.value)}
                          className="mt-4 w-full max-w-md rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-[15px] text-[#18181B] focus:border-[#0F5C6E] focus:outline-none"
                        >
                          <option value="">— Pilih salah satu —</option>
                          {(q.options ?? []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="mt-4 space-y-2">
                          {(q.options ?? []).map((opt, optIdx) => {
                            const checked =
                              !otherSelected[q.id] && currentVal === opt;
                            const inputId = `${q.id}_opt_${optIdx}`;
                            return (
                              <label
                                key={inputId}
                                htmlFor={inputId}
                                className={`branded-choice-label flex min-h-[44px] items-center gap-3 rounded-md border px-4 py-2.5 text-[15px] transition-colors duration-200 ${
                                  checked
                                    ? "border-[#0F5C6E] bg-[#F0F9FA] font-medium text-[#18181B]"
                                    : "border-[#E4E4E7] bg-white text-[#27272A] hover:border-[#D4D4D8]"
                                }`}
                              >
                                <input
                                  id={inputId}
                                  type="radio"
                                  name={q.id}
                                  value={opt}
                                  checked={checked}
                                  onChange={() => {
                                    setOtherSelected((p) => ({
                                      ...p,
                                      [q.id]: false,
                                    }));
                                    setAnswer(q.id, opt);
                                  }}
                                  className="branded-choice-input h-4 w-4 shrink-0"
                                />
                                <span>{opt}</span>
                              </label>
                            );
                          })}
                          {q.allowOther && (
                            <div className="space-y-2">
                              <label
                                htmlFor={`${q.id}_other`}
                                className={`branded-choice-label flex min-h-[44px] items-center gap-3 rounded-md border px-4 py-2.5 text-[15px] ${
                                  otherSelected[q.id]
                                    ? "border-[#0F5C6E] bg-[#F0F9FA] font-medium text-[#18181B]"
                                    : "border-[#E4E4E7] bg-white text-[#27272A]"
                                }`}
                              >
                                <input
                                  id={`${q.id}_other`}
                                  type="radio"
                                  name={q.id}
                                  checked={Boolean(otherSelected[q.id])}
                                  onChange={() =>
                                    setOtherSelected((p) => ({
                                      ...p,
                                      [q.id]: true,
                                    }))
                                  }
                                  className="branded-choice-input h-4 w-4 shrink-0"
                                />
                                <span>Lainnya</span>
                              </label>
                              {otherSelected[q.id] && (
                                <input
                                  type="text"
                                  maxLength={200}
                                  value={otherInputs[q.id] ?? ""}
                                  onChange={(e) =>
                                    setOtherInputs((p) => ({
                                      ...p,
                                      [q.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Sebutkan pilihan lainnya..."
                                  className="w-full rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#18181B] focus:border-[#0F5C6E] focus:outline-none"
                                />
                              )}
                            </div>
                          )}
                        </div>
                      ))}

                    {/* 02. Multiple Choice */}
                    {q.type === "multiple_choice" && (
                      <div className="mt-4 space-y-2">
                        {(q.minSelect || q.maxSelect) && (
                          <p className="font-mono text-[11px] text-[#52525B]">
                            {q.minSelect ? `Minimal ${q.minSelect}` : ""}
                            {q.minSelect && q.maxSelect ? " · " : ""}
                            {q.maxSelect ? `Maksimal ${q.maxSelect}` : ""} pilihan
                          </p>
                        )}
                        {(q.options ?? []).map((opt, optIdx) => {
                          const list = Array.isArray(currentVal)
                            ? (currentVal as string[])
                            : [];
                          const checked = list.includes(opt);
                          const inputId = `${q.id}_chk_${optIdx}`;
                          return (
                            <label
                              key={inputId}
                              htmlFor={inputId}
                              className={`branded-choice-label flex min-h-[44px] items-center gap-3 rounded-md border px-4 py-2.5 text-[15px] transition-colors duration-200 ${
                                checked
                                  ? "border-[#0F5C6E] bg-[#F0F9FA] font-medium text-[#18181B]"
                                  : "border-[#E4E4E7] bg-white text-[#27272A] hover:border-[#D4D4D8]"
                              }`}
                            >
                              <input
                                id={inputId}
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleMultipleOption(q, opt)}
                                className="branded-choice-input h-4 w-4 shrink-0"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                        {q.allowOther && (
                          <div className="space-y-2">
                            <label
                              htmlFor={`${q.id}_mc_other`}
                              className={`branded-choice-label flex min-h-[44px] items-center gap-3 rounded-md border px-4 py-2.5 text-[15px] ${
                                otherSelected[q.id]
                                  ? "border-[#0F5C6E] bg-[#F0F9FA] font-medium text-[#18181B]"
                                  : "border-[#E4E4E7] bg-white text-[#27272A]"
                              }`}
                            >
                              <input
                                id={`${q.id}_mc_other`}
                                type="checkbox"
                                checked={Boolean(otherSelected[q.id])}
                                onChange={(e) =>
                                  setOtherSelected((p) => ({
                                    ...p,
                                    [q.id]: e.target.checked,
                                  }))
                                }
                                className="branded-choice-input h-4 w-4 shrink-0"
                              />
                              <span>Lainnya</span>
                            </label>
                            {otherSelected[q.id] && (
                              <input
                                type="text"
                                maxLength={200}
                                value={otherInputs[q.id] ?? ""}
                                onChange={(e) =>
                                  setOtherInputs((p) => ({
                                    ...p,
                                    [q.id]: e.target.value,
                                  }))
                                }
                                placeholder="Sebutkan lainnya..."
                                className="w-full rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2 text-sm text-[#18181B] focus:border-[#0F5C6E] focus:outline-none"
                              />
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* 03. Binary Choice */}
                    {q.type === "binary_choice" && (
                      <div className="mt-4 grid grid-cols-2 gap-3 max-w-md">
                        {[q.yesLabel || "Ya", q.noLabel || "Tidak"].map(
                          (opt, i) => {
                            const checked = currentVal === opt;
                            const inputId = `${q.id}_bin_${i}`;
                            return (
                              <label
                                key={inputId}
                                htmlFor={inputId}
                                className={`branded-choice-label flex min-h-[46px] items-center justify-center gap-2.5 rounded-md border px-4 py-2.5 text-[15px] font-medium transition-colors duration-200 ${
                                  checked
                                    ? "border-[#0F5C6E] bg-[#F0F9FA] text-[#18181B]"
                                    : "border-[#E4E4E7] bg-white text-[#27272A] hover:border-[#D4D4D8]"
                                }`}
                              >
                                <input
                                  id={inputId}
                                  type="radio"
                                  name={q.id}
                                  value={opt}
                                  checked={checked}
                                  onChange={() => setAnswer(q.id, opt)}
                                  className="branded-choice-input h-4 w-4 shrink-0"
                                />
                                <span>{opt}</span>
                              </label>
                            );
                          }
                        )}
                      </div>
                    )}

                    {/* 04. Likert Scale */}
                    {q.type === "likert_scale" && (
                      <div className="mt-4 space-y-2">
                        {[
                          ...(q.options ?? []),
                          ...(q.allowNA
                            ? [q.naLabel || "Tidak Tahu / Tidak Berlaku"]
                            : []),
                        ].map((opt, optIdx) => {
                          const isNA =
                            q.allowNA && optIdx === (q.options ?? []).length;
                          const checked = currentVal === opt;
                          const inputId = `${q.id}_lik_${optIdx}`;
                          return (
                            <label
                              key={inputId}
                              htmlFor={inputId}
                              className={`branded-choice-label flex min-h-[44px] items-center justify-between gap-3 rounded-md border px-4 py-2.5 text-[15px] transition-colors duration-200 ${
                                checked
                                  ? "border-[#0F5C6E] bg-[#F0F9FA] font-medium text-[#18181B]"
                                  : isNA
                                    ? "border-dashed border-[#D4D4D8] bg-[#FAFAF9] text-[#52525B]"
                                    : "border-[#E4E4E7] bg-white text-[#27272A] hover:border-[#D4D4D8]"
                              }`}
                            >
                              <span className="flex items-center gap-3">
                                <input
                                  id={inputId}
                                  type="radio"
                                  name={q.id}
                                  value={opt}
                                  checked={checked}
                                  onChange={() => setAnswer(q.id, opt)}
                                  className="branded-choice-input h-4 w-4 shrink-0"
                                />
                                <span>{opt}</span>
                              </span>
                              {!isNA && (
                                <span className="font-mono text-xs text-[#71717A]">
                                  {optIdx + 1}
                                </span>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    )}

                    {/* 05. Rating Scale */}
                    {q.type === "rating_scale" && (() => {
                      const minV = q.minValue ?? 1;
                      const maxV = q.maxValue ?? 5;
                      const naLabel = q.naLabel || "Belum pernah";
                      const isNA = q.allowNA && currentVal === naLabel;
                      const steps = Array.from(
                        { length: maxV - minV + 1 },
                        (_, i) => minV + i
                      );
                      return (
                        <div className="mt-4 space-y-3">
                          <div className="flex flex-wrap gap-2">
                            {steps.map((num) => {
                              const selected = currentVal === num;
                              return (
                                <button
                                  key={num}
                                  type="button"
                                  onClick={() => setAnswer(q.id, num)}
                                  aria-pressed={selected}
                                  className={`min-h-[44px] min-w-[44px] rounded-md border px-3 font-mono text-sm font-medium transition-colors duration-150 ${
                                    selected
                                      ? "border-[#0F5C6E] bg-[#0F5C6E] text-white"
                                      : "border-[#D4D4D8] bg-white text-[#18181B] hover:border-[#0F5C6E]"
                                  }`}
                                >
                                  {num}
                                </button>
                              );
                            })}
                          </div>
                          {(q.minLabel || q.maxLabel) && (
                            <div className="flex items-center justify-between text-xs text-[#52525B]">
                              <span>
                                {minV} — {q.minLabel}
                              </span>
                              <span>
                                {maxV} — {q.maxLabel}
                              </span>
                            </div>
                          )}
                          {q.allowNA && (
                            <button
                              type="button"
                              onClick={() =>
                                setAnswer(q.id, isNA ? null : naLabel)
                              }
                              aria-pressed={isNA}
                              className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors duration-150 ${
                                isNA
                                  ? "border-[#0F5C6E] bg-[#F0F9FA] text-[#0F5C6E]"
                                  : "border-dashed border-[#D4D4D8] bg-[#FAFAF9] text-[#52525B] hover:border-[#0F5C6E]"
                              }`}
                            >
                              {naLabel}
                            </button>
                          )}
                        </div>
                      );
                    })()}

                    {/* 06. Percentage Scale */}
                    {q.type === "percentage_scale" && (
                      <div className="mt-4 rounded-md border border-[#E4E4E7] bg-white p-5">
                        {(() => {
                          const naLabel = q.naLabel || "Belum pernah";
                          const isNA = q.allowNA && currentVal === naLabel;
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
                                  {isNA
                                    ? `Dipilih: ${naLabel}`
                                    : isRated
                                      ? "Nilai persentase terpilih"
                                      : "Geser pengukur atau pilih persentase di bawah"}
                                </label>
                                <output
                                  htmlFor={sliderId}
                                  className={`rounded-sm px-2.5 py-1 font-mono text-sm font-medium tabular-nums ${
                                    isRated || isNA
                                      ? "bg-[#0F5C6E] text-white"
                                      : "bg-[#F4F4F2] text-[#52525B]"
                                  }`}
                                >
                                  {isNA
                                    ? naLabel
                                    : isRated
                                      ? `${sliderVal}%`
                                      : "Belum dinilai"}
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
                                    isNA
                                      ? naLabel
                                      : isRated
                                        ? `${sliderVal} persen`
                                        : "Belum dinilai"
                                  }
                                  onChange={(e) =>
                                    setAnswer(q.id, Number(e.target.value))
                                  }
                                  onPointerDown={() => {
                                    if (!isRated) setAnswer(q.id, sliderVal);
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
                                    onClick={() => setAnswer(q.id, preset)}
                                    className={`rounded-sm px-2.5 py-1 font-mono text-xs font-medium transition-colors duration-200 ${
                                      isRated && sliderVal === preset
                                        ? "bg-[#0F5C6E] text-white"
                                        : "border border-[#E4E4E7] bg-[#FAFAF9] text-[#52525B] hover:border-[#D4D4D8] hover:text-[#18181B]"
                                    }`}
                                  >
                                    {preset}%
                                  </button>
                                ))}
                                {q.allowNA && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setAnswer(q.id, isNA ? null : naLabel)
                                    }
                                    className={`ml-auto rounded-sm px-2.5 py-1 text-xs font-medium transition-colors duration-200 ${
                                      isNA
                                        ? "bg-[#0F5C6E] text-white"
                                        : "border border-dashed border-[#D4D4D8] bg-[#FAFAF9] text-[#52525B] hover:border-[#0F5C6E]"
                                    }`}
                                  >
                                    {naLabel}
                                  </button>
                                )}
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    )}

                    {/* 07. Numeric Input */}
                    {q.type === "numeric_input" && (
                      <div className="mt-4 flex items-center gap-2.5 max-w-xs">
                        <input
                          type="number"
                          aria-label={q.prompt}
                          min={q.minValue}
                          max={q.maxValue}
                          step={
                            q.decimals === 2
                              ? "0.01"
                              : q.decimals === 1
                                ? "0.1"
                                : "1"
                          }
                          value={
                            typeof currentVal === "number" ? currentVal : ""
                          }
                          onChange={(e) => {
                            const raw = e.target.value;
                            setAnswer(q.id, raw === "" ? null : Number(raw));
                          }}
                          placeholder={q.placeholder || "Masukkan angka"}
                          className="w-full rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2.5 font-mono text-sm text-[#18181B] placeholder:font-sans placeholder:text-[#71717A] focus:border-[#0F5C6E] focus:outline-none"
                        />
                        {q.unit && (
                          <span className="font-mono text-xs text-[#52525B]">
                            {q.unit}
                          </span>
                        )}
                      </div>
                    )}

                    {/* 08. Short Text */}
                    {q.type === "short_text" && (
                      <div className="mt-4">
                        <input
                          type="text"
                          aria-label={q.prompt}
                          maxLength={q.maxLength ?? 150}
                          value={typeof currentVal === "string" ? currentVal : ""}
                          onChange={(e) => setAnswer(q.id, e.target.value)}
                          placeholder={q.placeholder || "Tulis jawaban singkat..."}
                          className="w-full rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#0F5C6E] focus:outline-none"
                        />
                      </div>
                    )}

                    {/* 09. Long Text */}
                    {q.type === "long_text" && (
                      <div className="mt-4">
                        <textarea
                          rows={4}
                          aria-label={q.prompt}
                          maxLength={q.maxLength ?? 1000}
                          value={typeof currentVal === "string" ? currentVal : ""}
                          onChange={(e) => setAnswer(q.id, e.target.value)}
                          placeholder={q.placeholder || "Uraikan tanggapan Anda..."}
                          className="w-full rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#0F5C6E] focus:outline-none"
                        />
                        <p className="mt-1 text-right font-mono text-[11px] text-[#71717A]">
                          {typeof currentVal === "string"
                            ? currentVal.length
                            : 0}{" "}
                          / {q.maxLength ?? 1000}
                        </p>
                      </div>
                    )}

                    {/* 10. Date Input */}
                    {q.type === "date_input" && (
                      <div className="mt-4 max-w-xs">
                        <input
                          type="date"
                          aria-label={q.prompt}
                          min={q.minDate}
                          max={q.maxDate}
                          value={typeof currentVal === "string" ? currentVal : ""}
                          onChange={(e) => setAnswer(q.id, e.target.value)}
                          className="w-full rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2.5 font-mono text-sm text-[#18181B] focus:border-[#0F5C6E] focus:outline-none"
                        />
                      </div>
                    )}

                    {/* 11. Matrix / Grid Scale */}
                    {q.type === "matrix_scale" && (
                      <div className="mt-4 overflow-x-auto rounded-md border border-[#E4E4E7] bg-white">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead>
                            <tr className="border-b border-[#E4E4E7] bg-[#F4F4F2]">
                              <th className="p-3 font-medium text-[#52525B]">
                                Pernyataan
                              </th>
                              {(q.columns ?? []).map((col) => (
                                <th
                                  key={col}
                                  className="p-3 text-center font-medium text-[#52525B]"
                                >
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#F4F4F2]">
                            {(q.rows ?? []).map((row, rIdx) => {
                              const rec =
                                currentVal &&
                                typeof currentVal === "object" &&
                                !Array.isArray(currentVal)
                                  ? (currentVal as Record<string, string>)
                                  : {};
                              return (
                                <tr key={row}>
                                  <th
                                    scope="row"
                                    className="p-3 font-medium text-[#18181B]"
                                  >
                                    {row}
                                  </th>
                                  {(q.columns ?? []).map((col, cIdx) => {
                                    const checked = rec[row] === col;
                                    const cellId = `${q.id}_m_${rIdx}_${cIdx}`;
                                    return (
                                      <td
                                        key={cellId}
                                        className="p-3 text-center"
                                      >
                                        <input
                                          id={cellId}
                                          type="radio"
                                          name={`${q.id}_row_${rIdx}`}
                                          aria-label={`${row}: ${col}`}
                                          checked={checked}
                                          onChange={() =>
                                            setMatrixAnswer(q.id, row, col)
                                          }
                                          className="h-4 w-4"
                                        />
                                      </td>
                                    );
                                  })}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* 12. Ranking */}
                    {q.type === "ranking" && (() => {
                      const naLabel = q.naLabel || "Belum pernah";
                      const isNA = q.allowNA && currentVal === naLabel;
                      const list = Array.isArray(currentVal)
                        ? (currentVal as string[])
                        : [...(q.options ?? [])];
                      return (
                        <div className="mt-4 space-y-2">
                          <p className="text-xs text-[#52525B]">
                            Gunakan panah untuk mengurutkan dari prioritas
                            tertinggi (#1) ke terendah.
                          </p>
                          <div className={isNA ? "space-y-2 opacity-45 pointer-events-none" : "space-y-2"}>
                            {list.map((item, rIdx, arr) => (
                              <div
                                key={item}
                                className="flex items-center justify-between gap-3 rounded-md border border-[#E4E4E7] bg-white px-4 py-2.5"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-[#F4F4F2] font-mono text-xs font-semibold text-[#0F5C6E]">
                                    {rIdx + 1}
                                  </span>
                                  <span className="text-[15px] text-[#18181B]">
                                    {item}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => moveRankingItem(q.id, rIdx, -1)}
                                    disabled={rIdx === 0}
                                    aria-label={`Naikkan peringkat ${item}`}
                                    className="rounded-sm border border-[#E4E4E7] p-1.5 text-[#52525B] hover:bg-[#F4F4F2] disabled:opacity-30"
                                  >
                                    <ArrowUp className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => moveRankingItem(q.id, rIdx, 1)}
                                    disabled={rIdx === arr.length - 1}
                                    aria-label={`Turunkan peringkat ${item}`}
                                    className="rounded-sm border border-[#E4E4E7] p-1.5 text-[#52525B] hover:bg-[#F4F4F2] disabled:opacity-30"
                                  >
                                    <ArrowDown className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            {!isNA && !rankingTouched[q.id] && (
                              <button
                                type="button"
                                onClick={() =>
                                  setRankingTouched((p) => ({
                                    ...p,
                                    [q.id]: true,
                                  }))
                                }
                                className="text-xs font-medium text-[#0F5C6E] hover:underline"
                              >
                                Konfirmasi urutan di atas
                              </button>
                            )}
                            {q.allowNA && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (isNA) {
                                    setAnswer(q.id, [...(q.options ?? [])]);
                                  } else {
                                    setAnswer(q.id, naLabel);
                                  }
                                }}
                                aria-pressed={isNA}
                                className={`rounded-md border px-3.5 py-2 text-xs font-medium transition-colors duration-150 ${
                                  isNA
                                    ? "border-[#0F5C6E] bg-[#F0F9FA] text-[#0F5C6E]"
                                    : "border-dashed border-[#D4D4D8] bg-[#FAFAF9] text-[#52525B] hover:border-[#0F5C6E]"
                                }`}
                              >
                                {naLabel} (pilihan eksklusif, tidak ikut diurutkan)
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    {validationErr && (
                      <p
                        id={`err-${q.id}`}
                        className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#991B1B]"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        {validationErr}
                      </p>
                    )}
                  </div>
                </fieldset>
              </div>
            );
          })}
        </div>

        {survey.completionNotice && (
          <section className="mt-8 rounded-md border-2 border-[#DC2626] bg-[#FEF2F2] p-5 sm:p-6">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#DC2626]">
              {survey.completionNotice.heading}
            </p>
            {survey.completionNotice.rewardLabel && (
              <p className="mt-1 text-xl font-extrabold uppercase tracking-tight text-[#DC2626] sm:text-2xl">
                {survey.completionNotice.rewardLabel}
              </p>
            )}
            <p className="mt-2 whitespace-pre-line text-sm font-medium leading-relaxed text-[#991B1B]">
              {survey.completionNotice.message}
            </p>
          </section>
        )}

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
