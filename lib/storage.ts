import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
  QuestionSummary,
  StorageMode,
  Survey,
  SurveyResponse,
} from "./types";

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
  // Dynamic fallback for any custom prefix added in Vercel Storage
  for (const [key, val] of Object.entries(process.env)) {
    if (key.endsWith("_REST_API_URL") && val) {
      const prefix = key.slice(0, -"_REST_API_URL".length);
      const matchingToken = cleanEnvValue(process.env[`${prefix}_REST_API_TOKEN`]);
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

export async function addResponse(response: SurveyResponse): Promise<void> {
  if (getUpstashConfig()) {
    await upstashCommand([
      "RPUSH",
      `needsurvey:responses:${response.surveyId}`,
      JSON.stringify(response),
    ]);
    return;
  }
  const db = await readLocalDb();
  if (!db.responses[response.surveyId]) {
    db.responses[response.surveyId] = [];
  }
  db.responses[response.surveyId].push(response);
  await writeLocalDb(db);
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

export function computeSummary(
  survey: Survey,
  responses: SurveyResponse[]
): QuestionSummary[] {
  return survey.questions.map((q) => {
    if (q.type === "option_choice") {
      const counts = new Map<string, number>();
      for (const opt of q.options ?? []) {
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
            totalAnswered > 0 ? Math.round((count / totalAnswered) * 1000) / 10 : 0,
        })
      );
      return {
        questionId: q.id,
        type: q.type,
        prompt: q.prompt,
        totalAnswered,
        optionStats,
      };
    }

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
            if (typeof item === "string") {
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
            totalAnswered > 0 ? Math.round((count / totalAnswered) * 1000) / 10 : 0,
        })
      );
      return {
        questionId: q.id,
        type: q.type,
        prompt: q.prompt,
        totalAnswered,
        optionStats,
      };
    }

    // percentage_scale
    const values: number[] = [];
    for (const r of responses) {
      const val = r.answers[q.id];
      if (typeof val === "number" && Number.isFinite(val)) {
        values.push(val);
      }
    }
    values.sort((a, b) => a - b);
    const totalAnswered = values.length;
    const average =
      totalAnswered > 0
        ? Math.round(
            (values.reduce((sum, v) => sum + v, 0) / totalAnswered) * 10
          ) / 10
        : 0;
    const min = totalAnswered > 0 ? values[0] : 0;
    const max = totalAnswered > 0 ? values[totalAnswered - 1] : 0;
    const median =
      totalAnswered > 0
        ? totalAnswered % 2 === 1
          ? values[Math.floor(totalAnswered / 2)]
          : Math.round(
              ((values[totalAnswered / 2 - 1] + values[totalAnswered / 2]) / 2) *
                10
            ) / 10
        : 0;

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
          totalAnswered > 0 ? Math.round((count / totalAnswered) * 1000) / 10 : 0,
      };
    });

    return {
      questionId: q.id,
      type: q.type,
      prompt: q.prompt,
      totalAnswered,
      percentageStats: {
        average,
        min,
        max,
        median,
        buckets,
      },
    };
  });
}
