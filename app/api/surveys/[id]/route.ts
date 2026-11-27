import { NextResponse } from "next/server";
import { deleteSurvey, getSurvey, updateSurveyStatus } from "@/lib/storage";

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

  if (survey.status === "draft") {
    return NextResponse.json(
      { error: "Survey ini masih berstatus Draft dan belum diterbitkan." },
      { status: 403 }
    );
  }

  if (survey.status === "closed") {
    return NextResponse.json(
      { error: "Survey ini telah ditutup dan tidak lagi menerima tanggapan." },
      { status: 410 }
    );
  }

  const { adminToken: _hidden, ...publicSurvey } = survey;
  void _hidden;

  return NextResponse.json(
    { survey: publicSurvey },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function PATCH(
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

  const body = (await request.json()) as { status?: string };
  if (
    body.status !== "draft" &&
    body.status !== "active" &&
    body.status !== "closed"
  ) {
    return NextResponse.json(
      { error: "Status survey harus 'draft', 'active', atau 'closed'." },
      { status: 400 }
    );
  }

  const updated = await updateSurveyStatus(id, body.status);
  return NextResponse.json({ ok: true, status: updated?.status ?? body.status });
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
