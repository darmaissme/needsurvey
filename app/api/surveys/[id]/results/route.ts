import { NextResponse } from "next/server";
import {
  buildDataDictionary,
  computeSummary,
  getResponses,
  getStorageMode,
  getSurvey,
} from "@/lib/storage";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  const survey = await getSurvey(id);
  if (!survey) {
    return NextResponse.json(
      { error: "Survey tidak ditemukan." },
      { status: 404 }
    );
  }

  if (!token || token !== survey.adminToken) {
    return NextResponse.json(
      { error: "Token akses hasil survey tidak valid atau tidak disertakan." },
      { status: 403 }
    );
  }

  const responses = await getResponses(id);
  const summary = computeSummary(survey, responses);
  const dataDictionary = buildDataDictionary(survey);
  const { adminToken: _hidden, ...publicSurvey } = survey;
  void _hidden;

  return NextResponse.json(
    {
      survey: publicSurvey,
      totalResponses: responses.length,
      summary,
      dataDictionary,
      responses,
      storageMode: getStorageMode(),
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
