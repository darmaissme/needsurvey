import { NextResponse } from "next/server";
import { addResponse, generateShortId, getSurvey } from "@/lib/storage";
import type { AnswerValue, SurveyResponse } from "@/lib/types";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const survey = await getSurvey(id);

    if (!survey) {
      return NextResponse.json(
        { error: "Survey tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = (await request.json()) as {
      respondentName?: string;
      answers?: Record<string, AnswerValue>;
    };

    const rawAnswers = body.answers ?? {};
    const sanitizedAnswers: Record<string, AnswerValue> = {};

    for (const q of survey.questions) {
      const val = rawAnswers[q.id];

      if (q.type === "option_choice") {
        if (typeof val === "string" && val.trim().length > 0) {
          if (q.options && !q.options.includes(val)) {
            return NextResponse.json(
              { error: `Pilihan untuk "${q.prompt}" tidak valid.` },
              { status: 400 }
            );
          }
          sanitizedAnswers[q.id] = val;
        } else if (q.required) {
          return NextResponse.json(
            { error: `Pertanyaan "${q.prompt}" wajib dijawab.` },
            { status: 400 }
          );
        }
      } else if (q.type === "multiple_choice") {
        const arr = Array.isArray(val)
          ? val.filter((item): item is string => typeof item === "string")
          : [];
        const validArr = q.options
          ? arr.filter((item) => q.options!.includes(item))
          : arr;
        if (validArr.length > 0) {
          sanitizedAnswers[q.id] = Array.from(new Set(validArr));
        } else if (q.required) {
          return NextResponse.json(
            { error: `Pilih minimal 1 jawaban untuk "${q.prompt}".` },
            { status: 400 }
          );
        }
      } else if (q.type === "percentage_scale") {
        if (val !== undefined && val !== null && val !== "") {
          const num = Number(val);
          if (!Number.isFinite(num) || num < 0 || num > 100) {
            return NextResponse.json(
              {
                error: `Nilai persentase untuk "${q.prompt}" harus antara 0 hingga 100.`,
              },
              { status: 400 }
            );
          }
          sanitizedAnswers[q.id] = Math.round(num);
        } else if (q.required) {
          return NextResponse.json(
            { error: `Pertanyaan "${q.prompt}" wajib diisi.` },
            { status: 400 }
          );
        }
      }
    }

    const response: SurveyResponse = {
      id: `res_${generateShortId(10)}`,
      surveyId: survey.id,
      respondentName: (body.respondentName ?? "").trim().slice(0, 100) || undefined,
      answers: sanitizedAnswers,
      submittedAt: new Date().toISOString(),
    };

    await addResponse(response);

    return NextResponse.json(
      { ok: true, responseId: response.id },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/surveys/[id]/responses error:", err);
    const detail = err instanceof Error ? err.message : "";
    return NextResponse.json(
      {
        error: detail
          ? `Gagal mengirim jawaban survey: ${detail}`
          : "Gagal mengirim jawaban survey.",
      },
      { status: 500 }
    );
  }
}
