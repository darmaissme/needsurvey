import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
  DataDictionaryEntry,
  MatrixRowStat,
  NumericStats,
  QuestionSummary,
  RankingOptionStat,
  StorageMode,
  Survey,
  SurveyResponse,
} from "./types";
import { QUESTION_CATALOG_MAP } from "./question-catalog";

interface LocalDb {
  surveys: Record<string, Survey>;
  responses: Record<string, SurveyResponse[]>;
}

function cleanEnvValue(value: string | undefined): string {
  if (!value) return "";
  return value.trim().replace(/^["']+|["']+$/g, "").trim();
}

function getUpstashConfig(): { url: string; token: string } | null {
  const url = cleanEnvValue(
    process.env.UPSTASH_REDIS_REST_URL ||
      process.env.KV_REST_API_URL ||
      process.env.STORAGE_REST_API_URL ||
      process.env.STORAGE_KV_REST_API_URL
  );
  const token = cleanEnvValue(
    process.env.UPSTASH_REDIS_REST_TOKEN ||
      process.env.KV_REST_API_TOKEN ||
      process.env.STORAGE_REST_API_TOKEN ||
      process.env.STORAGE_KV_REST_API_TOKEN
  );
  if (url && token) {
    return { url: url.replace(/\/$/, ""), token };
  }
  for (const [key, val] of Object.entries(process.env)) {
    if (key.endsWith("_REST_API_URL") && val) {
      const prefix = key.slice(0, -"_REST_API_URL".length);
      const matchingToken = cleanEnvValue(
        process.env[`${prefix}_REST_API_TOKEN`]
      );
      const cleanedUrl = cleanEnvValue(val);
      if (cleanedUrl && matchingToken) {
        return { url: cleanedUrl.replace(/\/$/, ""), token: matchingToken };
      }
    }
  }
  return null;
}

export function getStorageMode(): StorageMode {
  if (getUpstashConfig()) return "upstash";
  if (process.env.VERCEL) return "vercel-tmp";
  return "local-file";
}

function getLocalDbPath(): string {
  if (process.env.VERCEL) {
    return "/tmp/needsurvey-db.json";
  }
  return path.join(process.cwd(), ".data", "needsurvey-db.json");
}

async function upstashCommand<T = unknown>(
  args: (string | number)[]
): Promise<T> {
  const cfg = getUpstashConfig();
  if (!cfg) {
    throw new Error("Upstash Redis is not configured");
  }
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Upstash error (${res.status}): ${text}`);
  }
  const data = (await res.json()) as { result: T; error?: string };
  if (data.error) {
    throw new Error(`Upstash command error: ${data.error}`);
  }
  return data.result;
}

async function readLocalDb(): Promise<LocalDb> {
  const dbPath = getLocalDbPath();
  try {
    const raw = await fs.readFile(dbPath, "utf-8");
    const parsed = JSON.parse(raw) as Partial<LocalDb>;
    return {
      surveys: parsed.surveys ?? {},
      responses: parsed.responses ?? {},
    };
  } catch {
    return { surveys: {}, responses: {} };
  }
}

async function writeLocalDb(db: LocalDb): Promise<void> {
  const dbPath = getLocalDbPath();
  await fs.mkdir(path.dirname(dbPath), { recursive: true });
  await fs.writeFile(dbPath, JSON.stringify(db, null, 2), "utf-8");
}

export function generateShortId(length = 8): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export function generateToken(): string {
  return crypto.randomBytes(16).toString("hex");
}

export async function saveSurvey(survey: Survey): Promise<void> {
  if (getUpstashConfig()) {
    await upstashCommand([
      "SET",
      `needsurvey:survey:${survey.id}`,
      JSON.stringify(survey),
    ]);
    await upstashCommand(["LPUSH", "needsurvey:index", survey.id]);
    return;
  }
  const db = await readLocalDb();
  db.surveys[survey.id] = survey;
  if (!db.responses[survey.id]) {
    db.responses[survey.id] = [];
  }
  await writeLocalDb(db);
}

export async function getSurvey(id: string): Promise<Survey | null> {
  if (getUpstashConfig()) {
    const raw = await upstashCommand<string | null>([
      "GET",
      `needsurvey:survey:${id}`,
    ]);
    if (!raw) return null;
    return JSON.parse(raw) as Survey;
  }
  const db = await readLocalDb();
  return db.surveys[id] ?? null;
}

export async function addResponse(
  response: SurveyResponse
): Promise<{ duplicate: boolean }> {
  if (getUpstashConfig()) {
    if (response.submissionKey) {
      const dedupeKey = `needsurvey:sub:${response.surveyId}:${response.submissionKey}`;
      const acquired = await upstashCommand<string | null>([
        "SET",
        dedupeKey,
        "1",
        "NX",
        "EX",
        86400,
      ]);
      if (acquired !== "OK") {
        return { duplicate: true };
      }
    }
    await upstashCommand([
      "RPUSH",
      `needsurvey:responses:${response.surveyId}`,
      JSON.stringify(response),
    ]);
    return { duplicate: false };
  }
  const db = await readLocalDb();
  if (!db.responses[response.surveyId]) {
    db.responses[response.surveyId] = [];
  }
  if (
    response.submissionKey &&
    db.responses[response.surveyId].some(
      (r) => r.submissionKey === response.submissionKey
    )
  ) {
    return { duplicate: true };
  }
  db.responses[response.surveyId].push(response);
  await writeLocalDb(db);
  return { duplicate: false };
}

export async function updateSurveyStatus(
  id: string,
  status: "draft" | "active" | "closed"
): Promise<Survey | null> {
  const existing = await getSurvey(id);
  if (!existing) return null;
  const updated: Survey = { ...existing, status };
  if (getUpstashConfig()) {
    await upstashCommand([
      "SET",
      `needsurvey:survey:${id}`,
      JSON.stringify(updated),
    ]);
    return updated;
  }
  const db = await readLocalDb();
  db.surveys[id] = updated;
  await writeLocalDb(db);
  return updated;
}

export async function getResponses(
  surveyId: string
): Promise<SurveyResponse[]> {
  if (getUpstashConfig()) {
    const rawList = await upstashCommand<string[]>([
      "LRANGE",
      `needsurvey:responses:${surveyId}`,
      0,
      -1,
    ]);
    return (rawList ?? []).map((item) => JSON.parse(item) as SurveyResponse);
  }
  const db = await readLocalDb();
  return db.responses[surveyId] ?? [];
}

export async function getResponseCount(surveyId: string): Promise<number> {
  if (getUpstashConfig()) {
    const count = await upstashCommand<number>([
      "LLEN",
      `needsurvey:responses:${surveyId}`,
    ]);
    return count ?? 0;
  }
  const db = await readLocalDb();
  return (db.responses[surveyId] ?? []).length;
}

export async function listAllSurveys(): Promise<
  Array<{
    id: string;
    adminToken: string;
    title: string;
    description: string;
    status: "draft" | "active" | "closed";
    questionCount: number;
    responseCount: number;
    createdAt: string;
  }>
> {
  if (getUpstashConfig()) {
    const ids = await upstashCommand<string[]>([
      "LRANGE",
      "needsurvey:index",
      0,
      99,
    ]);
    const uniqueIds = Array.from(new Set(ids ?? []));
    const items = await Promise.all(
      uniqueIds.map(async (id) => {
        const survey = await getSurvey(id);
        if (!survey) return null;
        const responseCount = await getResponseCount(id);
        return {
          id: survey.id,
          adminToken: survey.adminToken,
          title: survey.title,
          description: survey.description,
          status: survey.status ?? "active",
          questionCount: survey.questions.length,
          responseCount,
          createdAt: survey.createdAt,
        };
      })
    );
    return items.filter((item): item is NonNullable<typeof item> => item !== null);
  }

  const db = await readLocalDb();
  return Object.values(db.surveys)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((survey) => ({
      id: survey.id,
      adminToken: survey.adminToken,
      title: survey.title,
      description: survey.description,
      status: survey.status ?? "active",
      questionCount: survey.questions.length,
      responseCount: (db.responses[survey.id] ?? []).length,
      createdAt: survey.createdAt,
    }));
}

export async function deleteSurvey(id: string): Promise<boolean> {
  if (getUpstashConfig()) {
    await upstashCommand(["DEL", `needsurvey:survey:${id}`]);
    await upstashCommand(["DEL", `needsurvey:responses:${id}`]);
    await upstashCommand(["LREM", "needsurvey:index", 0, id]);
    return true;
  }
  const db = await readLocalDb();
  if (!db.surveys[id]) return false;
  delete db.surveys[id];
  delete db.responses[id];
  await writeLocalDb(db);
  return true;
}

// =========================================================
// Type-Appropriate Statistical Computations
// =========================================================

function roundTo(n: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(n * factor) / factor;
}

function computeNumericStats(
  rawValues: number[],
  unit?: string
): NumericStats {
  const values = [...rawValues].sort((a, b) => a - b);
  const n = values.length;
  if (n === 0) {
    return { mean: 0, median: 0, mode: [], stdDev: 0, min: 0, max: 0, unit };
  }

  const sum = values.reduce((acc, v) => acc + v, 0);
  const mean = sum / n;
  const median =
    n % 2 === 1
      ? values[Math.floor(n / 2)]
      : (values[n / 2 - 1] + values[n / 2]) / 2;

  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const v of values) {
    const next = (freq.get(v) ?? 0) + 1;
    freq.set(v, next);
    if (next > maxFreq) maxFreq = next;
  }
  const mode =
    maxFreq > 1
      ? Array.from(freq.entries())
          .filter(([, c]) => c === maxFreq)
          .map(([v]) => v)
      : [values[0]];

  const variance =
    n > 1
      ? values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1)
      : 0;
  const stdDev = Math.sqrt(variance);

  return {
    mean: roundTo(mean, 2),
    median: roundTo(median, 2),
    mode: mode.slice(0, 3),
    stdDev: roundTo(stdDev, 2),
    min: values[0],
    max: values[n - 1],
    unit,
  };
}

function computeCategoricalMode(
  stats: Array<{ option: string; count: number }>
): string[] {
  const maxCount = Math.max(0, ...stats.map((s) => s.count));
  if (maxCount === 0) return [];
  return stats
    .filter((s) => s.count === maxCount)
    .map((s) => s.option)
    .slice(0, 3);
}

export function computeSummary(
  survey: Survey,
  responses: SurveyResponse[]
): QuestionSummary[] {
  return survey.questions.map((q, index) => {
    const variableCode = `Q${String(index + 1).padStart(2, "0")}`;

    // 01. Single Choice & 03. Binary Choice (Nominal)
    if (q.type === "option_choice" || q.type === "binary_choice") {
      const baseOptions =
        q.type === "binary_choice"
          ? [q.yesLabel || "Ya", q.noLabel || "Tidak"]
          : q.options ?? [];
      const counts = new Map<string, number>();
      for (const opt of baseOptions) {
        counts.set(opt, 0);
      }
      let totalAnswered = 0;
      for (const r of responses) {
        const val = r.answers[q.id];
        if (typeof val === "string" && val.length > 0) {
          totalAnswered++;
          counts.set(val, (counts.get(val) ?? 0) + 1);
        }
      }
      const optionStats = Array.from(counts.entries()).map(
        ([option, count]) => ({
          option,
          count,
          percentage:
            totalAnswered > 0 ? roundTo((count / totalAnswered) * 100, 1) : 0,
        })
      );
      return {
        questionId: q.id,
        variableCode,
        type: q.type,
        prompt: q.prompt,
        totalAnswered,
        modeLabels: computeCategoricalMode(optionStats),
        optionStats,
      };
    }

    // 02. Multiple Choice (Nominal Multi-Select)
    if (q.type === "multiple_choice") {
      const counts = new Map<string, number>();
      for (const opt of q.options ?? []) {
        counts.set(opt, 0);
      }
      let totalAnswered = 0;
      for (const r of responses) {
        const val = r.answers[q.id];
        if (Array.isArray(val) && val.length > 0) {
          totalAnswered++;
          for (const item of val) {
            if (typeof item === "string" && item.length > 0) {
              counts.set(item, (counts.get(item) ?? 0) + 1);
            }
          }
        }
      }
      const optionStats = Array.from(counts.entries()).map(
        ([option, count]) => ({
          option,
          count,
          percentage:
            totalAnswered > 0 ? roundTo((count / totalAnswered) * 100, 1) : 0,
        })
      );
      return {
        questionId: q.id,
        variableCode,
        type: q.type,
        prompt: q.prompt,
        totalAnswered,
        modeLabels: computeCategoricalMode(optionStats),
        optionStats,
      };
    }

    // 04. Likert Scale (Ordinal with numeric score 1..N + optional N/A excluded from numeric stats)
    if (q.type === "likert_scale") {
      const scaleOptions = q.options ?? [];
      const naLabel = q.naLabel || "Tidak Tahu / Tidak Berlaku";
      const counts = new Map<string, number>();
      const valueMap = new Map<string, number>();
      scaleOptions.forEach((opt, i) => {
        counts.set(opt, 0);
        valueMap.set(opt, i + 1);
      });
      if (q.allowNA) {
        counts.set(naLabel, 0);
      }

      let totalAnswered = 0;
      const numericValues: number[] = [];
      for (const r of responses) {
        const val = r.answers[q.id];
        if (typeof val === "string" && val.length > 0) {
          totalAnswered++;
          counts.set(val, (counts.get(val) ?? 0) + 1);
          const num = valueMap.get(val);
          if (num !== undefined) {
            numericValues.push(num);
          }
        }
      }

      const optionStats = Array.from(counts.entries()).map(
        ([option, count]) => ({
          option,
          count,
          numericValue: valueMap.get(option),
          percentage:
            totalAnswered > 0 ? roundTo((count / totalAnswered) * 100, 1) : 0,
        })
      );

      return {
        questionId: q.id,
        variableCode,
        type: q.type,
        prompt: q.prompt,
        totalAnswered,
        modeLabels: computeCategoricalMode(optionStats),
        optionStats,
        numericStats:
          numericValues.length > 0
            ? computeNumericStats(numericValues, `skala 1–${scaleOptions.length}`)
            : undefined,
      };
    }

    // 05. Rating Scale (Interval Integer)
    if (q.type === "rating_scale") {
      const minV = q.minValue ?? 1;
      const maxV = q.maxValue ?? 5;
      const counts = new Map<number, number>();
      for (let v = minV; v <= maxV; v++) {
        counts.set(v, 0);
      }
      const values: number[] = [];
      for (const r of responses) {
        const val = r.answers[q.id];
        if (typeof val === "number" && Number.isFinite(val)) {
          values.push(val);
          counts.set(val, (counts.get(val) ?? 0) + 1);
        }
      }
      const totalAnswered = values.length;
      const optionStats = Array.from(counts.entries()).map(([v, count]) => ({
        option: String(v),
        numericValue: v,
        count,
        percentage:
          totalAnswered > 0 ? roundTo((count / totalAnswered) * 100, 1) : 0,
      }));
      return {
        questionId: q.id,
        variableCode,
        type: q.type,
        prompt: q.prompt,
        totalAnswered,
        optionStats,
        numericStats:
          totalAnswered > 0
            ? computeNumericStats(values, `skala ${minV}–${maxV}`)
            : undefined,
      };
    }

    // 06. Percentage Scale (Preserved 0-100% + Quintiles + SD/Mode)
    if (q.type === "percentage_scale") {
      const values: number[] = [];
      for (const r of responses) {
        const val = r.answers[q.id];
        if (typeof val === "number" && Number.isFinite(val)) {
          values.push(val);
        }
      }
      const totalAnswered = values.length;
      const stats = computeNumericStats(values, "%");
      const bucketDefs: { label: string; range: [number, number] }[] = [
        { label: "0% – 20%", range: [0, 20] },
        { label: "21% – 40%", range: [21, 40] },
        { label: "41% – 60%", range: [41, 60] },
        { label: "61% – 80%", range: [61, 80] },
        { label: "81% – 100%", range: [81, 100] },
      ];
      const buckets = bucketDefs.map((b) => {
        const count = values.filter(
          (v) => v >= b.range[0] && v <= b.range[1]
        ).length;
        return {
          ...b,
          count,
          percentage:
            totalAnswered > 0 ? roundTo((count / totalAnswered) * 100, 1) : 0,
        };
      });

      return {
        questionId: q.id,
        variableCode,
        type: q.type,
        prompt: q.prompt,
        totalAnswered,
        numericStats: totalAnswered > 0 ? stats : undefined,
        percentageStats: {
          average: roundTo(stats.mean, 1),
          min: stats.min,
          max: stats.max,
          median: roundTo(stats.median, 1),
          mode: stats.mode,
          stdDev: roundTo(stats.stdDev, 1),
          buckets,
        },
      };
    }

    // 07. Numeric Input (Continuous / Discrete Numeric)
    if (q.type === "numeric_input") {
      const values: number[] = [];
      for (const r of responses) {
        const val = r.answers[q.id];
        if (typeof val === "number" && Number.isFinite(val)) {
          values.push(val);
        }
      }
      const totalAnswered = values.length;
      return {
        questionId: q.id,
        variableCode,
        type: q.type,
        prompt: q.prompt,
        totalAnswered,
        numericStats:
          totalAnswered > 0
            ? computeNumericStats(values, q.unit)
            : undefined,
      };
    }

    // 11. Matrix / Grid Scale (Per-row frequency & percentage across columns)
    if (q.type === "matrix_scale") {
      const rows = q.rows ?? [];
      const columns = q.columns ?? [];
      let totalAnswered = 0;
      for (const r of responses) {
        const val = r.answers[q.id];
        if (
          val &&
          typeof val === "object" &&
          !Array.isArray(val) &&
          Object.keys(val).length > 0
        ) {
          totalAnswered++;
        }
      }
      const matrixStats: MatrixRowStat[] = rows.map((row) => {
        const colCounts = new Map<string, number>();
        for (const col of columns) colCounts.set(col, 0);
        let rowAnswered = 0;
        for (const r of responses) {
          const val = r.answers[q.id];
          if (val && typeof val === "object" && !Array.isArray(val)) {
            const chosen = (val as Record<string, string>)[row];
            if (typeof chosen === "string" && chosen.length > 0) {
              rowAnswered++;
              colCounts.set(chosen, (colCounts.get(chosen) ?? 0) + 1);
            }
          }
        }
        return {
          row,
          totalAnswered: rowAnswered,
          columns: Array.from(colCounts.entries()).map(([option, count]) => ({
            option,
            count,
            percentage:
              rowAnswered > 0 ? roundTo((count / rowAnswered) * 100, 1) : 0,
          })),
        };
      });

      return {
        questionId: q.id,
        variableCode,
        type: q.type,
        prompt: q.prompt,
        totalAnswered,
        matrixStats,
      };
    }

    // 12. Ranking (Average rank & rank distribution)
    if (q.type === "ranking") {
      const options = q.options ?? [];
      const rankTotals = new Map<string, number>();
      const rankCountsMap = new Map<string, number[]>();
      const firstPlace = new Map<string, number>();
      const itemResponses = new Map<string, number>();

      for (const opt of options) {
        rankTotals.set(opt, 0);
        rankCountsMap.set(opt, Array(options.length).fill(0));
        firstPlace.set(opt, 0);
        itemResponses.set(opt, 0);
      }

      let totalAnswered = 0;
      for (const r of responses) {
        const val = r.answers[q.id];
        if (Array.isArray(val) && val.length > 0) {
          totalAnswered++;
          val.forEach((opt, posIdx) => {
            if (typeof opt === "string" && rankTotals.has(opt)) {
              const rank = posIdx + 1;
              rankTotals.set(opt, (rankTotals.get(opt) ?? 0) + rank);
              itemResponses.set(opt, (itemResponses.get(opt) ?? 0) + 1);
              if (rank === 1) {
                firstPlace.set(opt, (firstPlace.get(opt) ?? 0) + 1);
              }
              const arr = rankCountsMap.get(opt);
              if (arr && posIdx < arr.length) arr[posIdx] += 1;
            }
          });
        }
      }

      const rankingStats: RankingOptionStat[] = options
        .map((option) => {
          const totalRanked = itemResponses.get(option) ?? 0;
          const averageRank =
            totalRanked > 0
              ? roundTo((rankTotals.get(option) ?? 0) / totalRanked, 2)
              : 0;
          return {
            option,
            averageRank,
            firstPlaceCount: firstPlace.get(option) ?? 0,
            totalRanked,
            rankCounts: rankCountsMap.get(option) ?? [],
          };
        })
        .sort((a, b) =>
          a.averageRank === 0
            ? 1
            : b.averageRank === 0
              ? -1
              : a.averageRank - b.averageRank
        );

      return {
        questionId: q.id,
        variableCode,
        type: q.type,
        prompt: q.prompt,
        totalAnswered,
        rankingStats,
      };
    }

    // 08. Short Text, 09. Long Text, 10. Date Input (Qualitative / Date — NO mean/SD)
    const samples: string[] = [];
    const dateCounts = new Map<string, number>();
    for (const r of responses) {
      const val = r.answers[q.id];
      if (typeof val === "string" && val.trim().length > 0) {
        samples.push(val.trim());
        if (q.type === "date_input") {
          dateCounts.set(val.trim(), (dateCounts.get(val.trim()) ?? 0) + 1);
        }
      }
    }
    const totalAnswered = samples.length;
    const optionStats =
      q.type === "date_input"
        ? Array.from(dateCounts.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([option, count]) => ({
              option,
              count,
              percentage:
                totalAnswered > 0 ? roundTo((count / totalAnswered) * 100, 1) : 0,
            }))
        : undefined;

    return {
      questionId: q.id,
      variableCode,
      type: q.type,
      prompt: q.prompt,
      totalAnswered,
      optionStats,
      textSamples: samples.slice(-20).reverse(),
    };
  });
}

export function buildDataDictionary(survey: Survey): DataDictionaryEntry[] {
  const entries: DataDictionaryEntry[] = [];

  survey.questions.forEach((q, idx) => {
    const code = `Q${String(idx + 1).padStart(2, "0")}`;
    const meta = QUESTION_CATALOG_MAP[q.type];

    if (q.type === "matrix_scale") {
      const cols = (q.columns ?? []).map((c, i) => `${i + 1}=${c}`).join("; ");
      (q.rows ?? []).forEach((row, rIdx) => {
        entries.push({
          variableName: `${code}_R${String(rIdx + 1).padStart(2, "0")}`,
          questionId: q.id,
          type: q.type,
          typeLabel: meta?.shortLabel ?? q.type,
          dataType: meta?.dataType ?? "String",
          label: `${q.prompt} — [${row}]`,
          answerCodes: cols,
          unit: "—",
          required: q.required,
        });
      });
      return;
    }

    let answerCodes = "Teks bebas";
    let unit = q.unit || "—";

    if (q.type === "option_choice" || q.type === "multiple_choice") {
      const opts = (q.options ?? []).map((o, i) => `${i + 1}=${o}`).join("; ");
      answerCodes = q.allowOther ? `${opts}; Lainnya (teks)` : opts;
    } else if (q.type === "binary_choice") {
      answerCodes = `1=${q.yesLabel || "Ya"}; 2=${q.noLabel || "Tidak"}`;
    } else if (q.type === "likert_scale") {
      const opts = (q.options ?? []).map((o, i) => `${i + 1}=${o}`).join("; ");
      answerCodes = q.allowNA
        ? `${opts}; NA=${q.naLabel || "Tidak Tahu / Tidak Berlaku"}`
        : opts;
    } else if (q.type === "rating_scale") {
      answerCodes = `${q.minValue ?? 1} (${q.minLabel || "Min"}) – ${q.maxValue ?? 5} (${q.maxLabel || "Max"})`;
    } else if (q.type === "percentage_scale") {
      answerCodes = `0–100 (kelipatan ${q.step ?? 5}%)`;
      unit = "%";
    } else if (q.type === "numeric_input") {
      const range =
        q.minValue !== undefined || q.maxValue !== undefined
          ? `Rentang ${q.minValue ?? "-∞"} s.d. ${q.maxValue ?? "∞"}`
          : "Angka bebas";
      answerCodes = `${range}${q.decimals ? ` (${q.decimals} desimal)` : ""}`;
    } else if (q.type === "date_input") {
      answerCodes = "Format ISO YYYY-MM-DD";
    } else if (q.type === "ranking") {
      answerCodes = `Urutan prioritas 1–${(q.options ?? []).length}: ${(q.options ?? []).join(" | ")}`;
    } else if (q.type === "short_text" || q.type === "long_text") {
      answerCodes = `Teks (maks. ${q.maxLength ?? (q.type === "short_text" ? 150 : 1000)} karakter)`;
    }

    entries.push({
      variableName: code,
      questionId: q.id,
      type: q.type,
      typeLabel: meta?.shortLabel ?? q.type,
      dataType: meta?.dataType ?? "String",
      label: q.prompt,
      answerCodes,
      unit,
      required: q.required,
    });
  });

  return entries;
}
