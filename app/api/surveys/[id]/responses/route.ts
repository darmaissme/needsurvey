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

    if (survey.status === "draft") {
      return NextResponse.json(
        {
          error:
            "Survey ini masih berstatus Draft dan belum diterbitkan untuk responden.",
        },
        { status: 403 }
      );
    }

    if (survey.status === "closed") {
      return NextResponse.json(
        {
          error:
            "Pengumpulan tanggapan untuk survey ini telah ditutup oleh penyelenggara.",
        },
        { status: 403 }
      );
    }

    const body = (await request.json()) as {
      respondentName?: string;
      submissionKey?: string;
      answers?: Record<string, AnswerValue>;
    };

    const rawAnswers = body.answers ?? {};
    const sanitizedAnswers: Record<string, AnswerValue> = {};

    for (const q of survey.questions) {
      const val = rawAnswers[q.id];

      if (q.type === "option_choice") {
        if (typeof val === "string" && val.trim().length > 0) {
          const trimmed = val.trim();
          const inOptions = !q.options || q.options.includes(trimmed);
          if (!inOptions && !q.allowOther) {
            return NextResponse.json(
              { error: `Pilihan untuk "${q.prompt}" tidak valid.` },
              { status: 400 }
            );
          }
          sanitizedAnswers[q.id] = trimmed.slice(0, 200);
        } else if (q.required) {
          return NextResponse.json(
            { error: `Pertanyaan "${q.prompt}" wajib dijawab.` },
            { status: 400 }
          );
        }
      } else if (q.type === "multiple_choice") {
        const arr = Array.isArray(val)
          ? val
              .filter((item): item is string => typeof item === "string")
              .map((s) => s.trim())
              .filter(Boolean)
          : [];
        const validArr = q.allowOther
          ? arr.map((s) => s.slice(0, 200))
          : q.options
            ? arr.filter((item) => q.options!.includes(item))
            : arr;
        const unique = Array.from(new Set(validArr));

        if (unique.length > 0) {
          if (q.minSelect && unique.length < q.minSelect) {
            return NextResponse.json(
              {
                error: `Pilih minimal ${q.minSelect} opsi untuk "${q.prompt}".`,
              },
              { status: 400 }
            );
          }
          if (q.maxSelect && unique.length > q.maxSelect) {
            return NextResponse.json(
              {
                error: `Pilih maksimal ${q.maxSelect} opsi untuk "${q.prompt}".`,
              },
              { status: 400 }
            );
          }
          sanitizedAnswers[q.id] = unique;
        } else if (q.required) {
          return NextResponse.json(
            { error: `Pilih minimal 1 jawaban untuk "${q.prompt}".` },
            { status: 400 }
          );
        }
      } else if (q.type === "binary_choice") {
        const validPair = [q.yesLabel || "Ya", q.noLabel || "Tidak"];
        if (typeof val === "string" && val.trim().length > 0) {
          if (!validPair.includes(val)) {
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
      } else if (q.type === "likert_scale") {
        const allowed = [...(q.options ?? [])];
        if (q.allowNA) {
          allowed.push(q.naLabel || "Tidak Tahu / Tidak Berlaku");
        }
        if (typeof val === "string" && val.trim().length > 0) {
          if (allowed.length > 0 && !allowed.includes(val)) {
            return NextResponse.json(
              { error: `Kategori skala untuk "${q.prompt}" tidak valid.` },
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
      } else if (q.type === "rating_scale") {
        const minV = q.minValue ?? 1;
        const maxV = q.maxValue ?? 5;
        const naLabel = q.naLabel || "Belum pernah";
        if (q.allowNA && val === naLabel) {
          sanitizedAnswers[q.id] = naLabel;
        } else if (val !== undefined && val !== null && val !== "") {
          const num = Number(val);
          if (!Number.isInteger(num) || num < minV || num > maxV) {
            return NextResponse.json(
              {
                error: `Nilai untuk "${q.prompt}" harus antara ${minV} hingga ${maxV}.`,
              },
              { status: 400 }
            );
          }
          sanitizedAnswers[q.id] = num;
        } else if (q.required) {
          return NextResponse.json(
            { error: `Pertanyaan "${q.prompt}" wajib diisi.` },
            { status: 400 }
          );
        }
      } else if (q.type === "percentage_scale") {
        const naLabel = q.naLabel || "Belum pernah";
        if (q.allowNA && val === naLabel) {
          sanitizedAnswers[q.id] = naLabel;
        } else if (val !== undefined && val !== null && val !== "") {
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
      } else if (q.type === "numeric_input") {
        if (val !== undefined && val !== null && val !== "") {
          const num = Number(val);
          if (!Number.isFinite(num)) {
            return NextResponse.json(
              { error: `Nilai untuk "${q.prompt}" harus berupa angka valid.` },
              { status: 400 }
            );
          }
          if (q.minValue !== undefined && num < q.minValue) {
            return NextResponse.json(
              {
                error: `Nilai untuk "${q.prompt}" minimal ${q.minValue}.`,
              },
              { status: 400 }
            );
          }
          if (q.maxValue !== undefined && num > q.maxValue) {
            return NextResponse.json(
              {
                error: `Nilai untuk "${q.prompt}" maksimal ${q.maxValue}.`,
              },
              { status: 400 }
            );
          }
          const factor = 10 ** (q.decimals ?? 0);
          sanitizedAnswers[q.id] = Math.round(num * factor) / factor;
        } else if (q.required) {
          return NextResponse.json(
            { error: `Pertanyaan "${q.prompt}" wajib diisi.` },
            { status: 400 }
          );
        }
      } else if (q.type === "short_text" || q.type === "long_text") {
        const limit = q.maxLength ?? (q.type === "short_text" ? 150 : 1000);
        if (typeof val === "string" && val.trim().length > 0) {
          sanitizedAnswers[q.id] = val.trim().slice(0, limit);
        } else if (q.required) {
          return NextResponse.json(
            { error: `Pertanyaan "${q.prompt}" wajib diisi.` },
            { status: 400 }
          );
        }
      } else if (q.type === "date_input") {
        if (typeof val === "string" && val.trim().length > 0) {
          const iso = val.trim();
          if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
            return NextResponse.json(
              { error: `Format tanggal untuk "${q.prompt}" tidak valid.` },
              { status: 400 }
            );
          }
          if (q.minDate && iso < q.minDate) {
            return NextResponse.json(
              {
                error: `Tanggal untuk "${q.prompt}" tidak boleh sebelum ${q.minDate}.`,
              },
              { status: 400 }
            );
          }
          if (q.maxDate && iso > q.maxDate) {
            return NextResponse.json(
              {
                error: `Tanggal untuk "${q.prompt}" tidak boleh sesudah ${q.maxDate}.`,
              },
              { status: 400 }
            );
          }
          sanitizedAnswers[q.id] = iso;
        } else if (q.required) {
          return NextResponse.json(
            { error: `Pertanyaan "${q.prompt}" wajib diisi.` },
            { status: 400 }
          );
        }
      } else if (q.type === "matrix_scale") {
        const rows = q.rows ?? [];
        const cols = q.columns ?? [];
        const record: Record<string, string> = {};
        if (val && typeof val === "object" && !Array.isArray(val)) {
          for (const row of rows) {
            const chosen = (val as Record<string, unknown>)[row];
            if (typeof chosen === "string" && cols.includes(chosen)) {
              record[row] = chosen;
            }
          }
        }
        if (q.required && Object.keys(record).length < rows.length) {
          return NextResponse.json(
            {
              error: `Seluruh baris pada "${q.prompt}" wajib dinilai.`,
            },
            { status: 400 }
          );
        }
        if (Object.keys(record).length > 0) {
          sanitizedAnswers[q.id] = record;
        }
      } else if (q.type === "ranking") {
        const opts = q.options ?? [];
        const naLabel = q.naLabel || "Belum pernah";
        if (q.allowNA && val === naLabel) {
          sanitizedAnswers[q.id] = naLabel;
        } else {
          const arr = Array.isArray(val)
            ? val.filter((item): item is string => typeof item === "string")
            : [];
          const unique = Array.from(new Set(arr)).filter((o) =>
            opts.includes(o)
          );
          if (unique.length > 0) {
            if (unique.length !== opts.length) {
              return NextResponse.json(
                {
                  error: `Urutan peringkat untuk "${q.prompt}" harus mencakup seluruh pilihan tanpa duplikasi.`,
                },
                { status: 400 }
              );
            }
            sanitizedAnswers[q.id] = unique;
          } else if (q.required) {
            return NextResponse.json(
              { error: `Pertanyaan "${q.prompt}" wajib diurutkan.` },
              { status: 400 }
            );
          }
        }
      }
    }

    const rawKey =
      typeof body.submissionKey === "string"
        ? body.submissionKey.trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64)
        : undefined;

    const response: SurveyResponse = {
      id: `res_${generateShortId(10)}`,
      surveyId: survey.id,
      submissionKey: rawKey || undefined,
      respondentName: survey.collectRespondentName
        ? (body.respondentName ?? "").trim().slice(0, 100) || undefined
        : undefined,
      answers: sanitizedAnswers,
      submittedAt: new Date().toISOString(),
    };

    const { duplicate } = await addResponse(response);

    if (duplicate) {
      return NextResponse.json(
        { ok: true, duplicate: true },
        { status: 200 }
      );
    }

    // Never expose internal response IDs to respondents
    return NextResponse.json({ ok: true }, { status: 201 });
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
