import { NextResponse } from "next/server";
import { deleteSurvey, getSurvey } from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const survey = await getSurvey(id);

  if (!survey) {
    return NextResponse.json(
      { error: "Survey tidak ditemukan." },
      { status: 404 }
    );
  }

  const { adminToken: _hidden, ...publicSurvey } = survey;
  void _hidden;

  return NextResponse.json({ survey: publicSurvey });
}

export async function DELETE(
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
      { error: "Token akses tidak valid." },
      { status: 403 }
    );
  }

  await deleteSurvey(id);
  return NextResponse.json({ ok: true });
}
