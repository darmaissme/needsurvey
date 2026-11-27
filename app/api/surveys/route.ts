import { NextResponse } from "next/server";
import {
  generateShortId,
  generateToken,
  getResponseCount,
  getStorageMode,
  getSurvey,
  listAllSurveys,
  saveSurvey,
} from "@/lib/storage";
import type { Question, QuestionType, Survey } from "@/lib/types";

const VALID_TYPES = new Set<QuestionType>([
  "option_choice",
  "multiple_choice",
  "percentage_scale",
]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const idsParam = searchParams.get("ids");
  const listAll = searchParams.get("all") === "1";
  const storageMode = getStorageMode();

  if (listAll) {
    const surveys = await listAllSurveys();
    return NextResponse.json(
      { storageMode, surveys },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  if (!idsParam) {
    return NextResponse.json(
      { storageMode, surveys: [] },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }

  const ids = idsParam
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50);

  const items = await Promise.all(
    ids.map(async (id) => {
      const survey = await getSurvey(id);
      if (!survey) return null;
      const responseCount = await getResponseCount(id);
      return {
        id: survey.id,
        title: survey.title,
        description: survey.description,
        questionCount: survey.questions.length,
        responseCount,
        createdAt: survey.createdAt,
      };
    })
  );

  return NextResponse.json(
    {
      storageMode,
      surveys: items.filter(Boolean),
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      questions?: Partial<Question>[];
    };

    const title = (body.title ?? "").trim();
    const description = (body.description ?? "").trim();

    if (!title || title.length > 200) {
      return NextResponse.json(
        { error: "Judul survey wajib diisi (maksimal 200 karakter)." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.questions) || body.questions.length === 0) {
      return NextResponse.json(
        { error: "Minimal harus ada 1 pertanyaan di dalam survey." },
        { status: 400 }
      );
    }

    if (body.questions.length > 50) {
      return NextResponse.json(
        { error: "Maksimal 50 pertanyaan per survey." },
        { status: 400 }
      );
    }

    const sanitizedQuestions: Question[] = [];
    for (let i = 0; i < body.questions.length; i++) {
      const raw = body.questions[i];
      const type = raw.type as QuestionType;
      const prompt = (raw.prompt ?? "").trim();

      if (!VALID_TYPES.has(type)) {
        return NextResponse.json(
          { error: `Tipe pertanyaan #${i + 1} tidak valid.` },
          { status: 400 }
        );
      }

      if (!prompt) {
        return NextResponse.json(
          { error: `Teks pertanyaan #${i + 1} wajib diisi.` },
          { status: 400 }
        );
      }

      if (type === "option_choice" || type === "multiple_choice") {
        const options = (raw.options ?? [])
          .map((o) => String(o).trim())
          .filter(Boolean);
        if (options.length < 2) {
          return NextResponse.json(
            {
              error: `Pertanyaan #${i + 1} harus memiliki minimal 2 pilihan jawaban.`,
            },
            { status: 400 }
          );
        }
        sanitizedQuestions.push({
          id: `q_${i + 1}_${generateShortId(4)}`,
          type,
          prompt,
          description: (raw.description ?? "").trim() || undefined,
          required: Boolean(raw.required),
          options,
        });
      } else {
        const step = Number(raw.step);
        sanitizedQuestions.push({
          id: `q_${i + 1}_${generateShortId(4)}`,
          type,
          prompt,
          description: (raw.description ?? "").trim() || undefined,
          required: Boolean(raw.required),
          minLabel: (raw.minLabel ?? "").trim() || "0% (Sangat Rendah)",
          maxLabel: (raw.maxLabel ?? "").trim() || "100% (Sangat Tinggi)",
          step: [1, 5, 10].includes(step) ? step : 5,
        });
      }
    }

    const survey: Survey = {
      id: generateShortId(8),
      adminToken: generateToken(),
      title,
      description,
      questions: sanitizedQuestions,
      createdAt: new Date().toISOString(),
    };

    await saveSurvey(survey);

    return NextResponse.json(
      {
        survey,
        sharePath: `/s/${survey.id}`,
        resultsPath: `/r/${survey.id}?token=${survey.adminToken}`,
        storageMode: getStorageMode(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/surveys error:", err);
    const detail = err instanceof Error ? err.message : "";
    return NextResponse.json(
      {
        error: detail
          ? `Gagal membuat survey: ${detail}`
          : "Gagal membuat survey. Periksa format data Anda.",
      },
      { status: 500 }
    );
  }
}
