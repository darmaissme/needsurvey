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
import {
  DEFAULT_LIKERT_OPTIONS,
  DEFAULT_MATRIX_COLUMNS,
  VALID_QUESTION_TYPES,
} from "@/lib/question-catalog";
import type {
  Question,
  QuestionType,
  Survey,
  SurveyCompletionNotice,
  SurveyRewardNotice,
  SurveySection,
} from "@/lib/types";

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
        status: survey.status ?? "active",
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

function parseOptionalNumber(val: unknown): number | undefined {
  if (val === undefined || val === null || val === "") return undefined;
  const n = Number(val);
  return Number.isFinite(n) ? n : undefined;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      rewardNotice?: Partial<SurveyRewardNotice>;
      completionNotice?: Partial<SurveyCompletionNotice>;
      status?: "draft" | "active";
      collectRespondentName?: boolean;
      sections?: Partial<SurveySection>[];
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

    if (body.questions.length > 80) {
      return NextResponse.json(
        { error: "Maksimal 80 pertanyaan per survey." },
        { status: 400 }
      );
    }

    // Sanitize optional sections
    const sectionIdMap = new Map<string, string>();
    const sanitizedSections: SurveySection[] = [];
    if (Array.isArray(body.sections)) {
      body.sections.slice(0, 20).forEach((sec, idx) => {
        const secTitle = (sec.title ?? "").trim();
        if (!secTitle) return;
        const cleanId = `sec_${idx + 1}_${generateShortId(4)}`;
        if (sec.id) sectionIdMap.set(String(sec.id), cleanId);
        sanitizedSections.push({
          id: cleanId,
          title: secTitle.slice(0, 160),
          description: (sec.description ?? "").trim().slice(0, 400) || undefined,
        });
      });
    }

    const sanitizedQuestions: Question[] = [];
    for (let i = 0; i < body.questions.length; i++) {
      const raw = body.questions[i];
      const type = raw.type as QuestionType;
      const prompt = (raw.prompt ?? "").trim();

      if (!VALID_QUESTION_TYPES.has(type)) {
        return NextResponse.json(
          { error: `Tipe pertanyaan #${i + 1} tidak valid.` },
          { status: 400 }
        );
      }

      if (!prompt) {
        return NextResponse.json(
          { error: `Rumusan pertanyaan #${i + 1} wajib diisi.` },
          { status: 400 }
        );
      }

      const base: Question = {
        id: `q_${i + 1}_${generateShortId(4)}`,
        type,
        prompt,
        description: (raw.description ?? "").trim() || undefined,
        required: Boolean(raw.required),
        sectionId: raw.sectionId ? sectionIdMap.get(raw.sectionId) : undefined,
      };

      if (type === "option_choice") {
        const options = (raw.options ?? [])
          .map((o) => String(o).trim())
          .filter(Boolean);
        if (options.length < 2) {
          return NextResponse.json(
            { error: `Pertanyaan #${i + 1} memerlukan minimal 2 pilihan.` },
            { status: 400 }
          );
        }
        sanitizedQuestions.push({
          ...base,
          options,
          displayMode: raw.displayMode === "dropdown" ? "dropdown" : "radio",
          allowOther: Boolean(raw.allowOther),
        });
      } else if (type === "multiple_choice") {
        const options = (raw.options ?? [])
          .map((o) => String(o).trim())
          .filter(Boolean);
        if (options.length < 2) {
          return NextResponse.json(
            { error: `Pertanyaan #${i + 1} memerlukan minimal 2 pilihan.` },
            { status: 400 }
          );
        }
        const minSelect = parseOptionalNumber(raw.minSelect);
        const maxSelect = parseOptionalNumber(raw.maxSelect);
        if (
          minSelect !== undefined &&
          maxSelect !== undefined &&
          minSelect > maxSelect
        ) {
          return NextResponse.json(
            {
              error: `Pertanyaan #${i + 1}: batas pilihan minimum tidak boleh melebihi maksimum.`,
            },
            { status: 400 }
          );
        }
        sanitizedQuestions.push({
          ...base,
          options,
          allowOther: Boolean(raw.allowOther),
          minSelect: minSelect !== undefined && minSelect >= 1 ? Math.floor(minSelect) : undefined,
          maxSelect: maxSelect !== undefined && maxSelect >= 1 ? Math.floor(maxSelect) : undefined,
        });
      } else if (type === "binary_choice") {
        sanitizedQuestions.push({
          ...base,
          yesLabel: (raw.yesLabel ?? "").trim() || "Ya",
          noLabel: (raw.noLabel ?? "").trim() || "Tidak",
        });
      } else if (type === "likert_scale") {
        const options = (raw.options ?? [])
          .map((o) => String(o).trim())
          .filter(Boolean);
        const finalOpts = options.length >= 2 ? options : DEFAULT_LIKERT_OPTIONS;
        sanitizedQuestions.push({
          ...base,
          options: finalOpts,
          allowNA: Boolean(raw.allowNA),
          naLabel:
            (raw.naLabel ?? "").trim() || "Tidak Tahu / Tidak Berlaku",
        });
      } else if (type === "rating_scale") {
        const minValue = Math.floor(parseOptionalNumber(raw.minValue) ?? 1);
        const maxValue = Math.floor(parseOptionalNumber(raw.maxValue) ?? 5);
        if (maxValue <= minValue || maxValue - minValue > 20) {
          return NextResponse.json(
            {
              error: `Pertanyaan #${i + 1}: rentang skala penilaian tidak valid (maksimal selisih 20).`,
            },
            { status: 400 }
          );
        }
        sanitizedQuestions.push({
          ...base,
          minValue,
          maxValue,
          minLabel: (raw.minLabel ?? "").trim() || undefined,
          maxLabel: (raw.maxLabel ?? "").trim() || undefined,
          allowNA: Boolean(raw.allowNA),
          naLabel: raw.allowNA
            ? (raw.naLabel ?? "").trim() || "Belum pernah"
            : undefined,
        });
      } else if (type === "percentage_scale") {
        const step = Number(raw.step);
        sanitizedQuestions.push({
          ...base,
          minLabel: (raw.minLabel ?? "").trim() || "0% (Sangat Rendah)",
          maxLabel: (raw.maxLabel ?? "").trim() || "100% (Sangat Tinggi)",
          step: [1, 5, 10].includes(step) ? step : 5,
          allowNA: Boolean(raw.allowNA),
          naLabel: raw.allowNA
            ? (raw.naLabel ?? "").trim() || "Belum pernah"
            : undefined,
        });
      } else if (type === "numeric_input") {
        const minValue = parseOptionalNumber(raw.minValue);
        const maxValue = parseOptionalNumber(raw.maxValue);
        if (
          minValue !== undefined &&
          maxValue !== undefined &&
          minValue > maxValue
        ) {
          return NextResponse.json(
            {
              error: `Pertanyaan #${i + 1}: nilai minimum tidak boleh melebihi maksimum.`,
            },
            { status: 400 }
          );
        }
        const decimals = parseOptionalNumber(raw.decimals);
        sanitizedQuestions.push({
          ...base,
          minValue,
          maxValue,
          unit: (raw.unit ?? "").trim().slice(0, 30) || undefined,
          decimals:
            decimals !== undefined && [0, 1, 2].includes(decimals)
              ? decimals
              : 0,
          placeholder: (raw.placeholder ?? "").trim().slice(0, 100) || undefined,
        });
      } else if (type === "short_text" || type === "long_text") {
        const defaultMax = type === "short_text" ? 150 : 1000;
        const maxLength = parseOptionalNumber(raw.maxLength);
        sanitizedQuestions.push({
          ...base,
          placeholder: (raw.placeholder ?? "").trim().slice(0, 120) || undefined,
          maxLength:
            maxLength !== undefined && maxLength >= 10 && maxLength <= 5000
              ? Math.floor(maxLength)
              : defaultMax,
        });
      } else if (type === "date_input") {
        sanitizedQuestions.push({
          ...base,
          minDate: (raw.minDate ?? "").trim() || undefined,
          maxDate: (raw.maxDate ?? "").trim() || undefined,
        });
      } else if (type === "matrix_scale") {
        const rows = (raw.rows ?? [])
          .map((r) => String(r).trim())
          .filter(Boolean);
        const columns = (raw.columns ?? [])
          .map((c) => String(c).trim())
          .filter(Boolean);
        if (rows.length < 1) {
          return NextResponse.json(
            {
              error: `Pertanyaan #${i + 1} (Matriks) memerlukan minimal 1 baris pernyataan.`,
            },
            { status: 400 }
          );
        }
        sanitizedQuestions.push({
          ...base,
          rows,
          columns: columns.length >= 2 ? columns : DEFAULT_MATRIX_COLUMNS,
        });
      } else if (type === "ranking") {
        const options = (raw.options ?? [])
          .map((o) => String(o).trim())
          .filter(Boolean);
        if (options.length < 2) {
          return NextResponse.json(
            {
              error: `Pertanyaan #${i + 1} (Pemeringkatan) memerlukan minimal 2 pilihan.`,
            },
            { status: 400 }
          );
        }
        sanitizedQuestions.push({
          ...base,
          options,
          allowNA: Boolean(raw.allowNA),
          naLabel: raw.allowNA
            ? (raw.naLabel ?? "").trim() || "Belum pernah"
            : undefined,
        });
      }
    }

    let sanitizedRewardNotice: SurveyRewardNotice | undefined;
    if (body.rewardNotice && typeof body.rewardNotice === "object") {
      const headline = (body.rewardNotice.headline ?? "").trim().slice(0, 200);
      if (headline) {
        sanitizedRewardNotice = {
          headline,
          subheadline:
            (body.rewardNotice.subheadline ?? "").trim().slice(0, 200) ||
            undefined,
          callToAction:
            (body.rewardNotice.callToAction ?? "").trim().slice(0, 300) ||
            undefined,
          body:
            (body.rewardNotice.body ?? "").trim().slice(0, 600) || undefined,
          warning:
            (body.rewardNotice.warning ?? "").trim().slice(0, 300) || undefined,
          note:
            (body.rewardNotice.note ?? "").trim().slice(0, 600) || undefined,
          disclaimer:
            (body.rewardNotice.disclaimer ?? "").trim().slice(0, 600) ||
            undefined,
        };
      }
    }

    let sanitizedCompletionNotice: SurveyCompletionNotice | undefined;
    if (body.completionNotice && typeof body.completionNotice === "object") {
      const heading = (body.completionNotice.heading ?? "").trim().slice(0, 200);
      const message = (body.completionNotice.message ?? "").trim().slice(0, 1200);
      if (heading && message) {
        sanitizedCompletionNotice = {
          heading,
          rewardLabel:
            (body.completionNotice.rewardLabel ?? "").trim().slice(0, 200) ||
            undefined,
          message,
        };
      }
    }

    const survey: Survey = {
      id: generateShortId(8),
      adminToken: generateToken(),
      title,
      description,
      rewardNotice: sanitizedRewardNotice,
      completionNotice: sanitizedCompletionNotice,
      sections: sanitizedSections.length > 0 ? sanitizedSections : undefined,
      questions: sanitizedQuestions,
      status: body.status === "draft" ? "draft" : "active",
      collectRespondentName: Boolean(body.collectRespondentName),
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
