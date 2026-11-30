#!/usr/bin/env node

/**
 * Seeds "Survei Kondisi Rambut dan Masalah Kesehatan Rambut"
 * (3 sections, 10 questions) as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-hair-health-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

export const HAIR_HEALTH_SURVEY_PAYLOAD = {
  title: "Survei Kondisi Rambut dan Masalah Kesehatan Rambut",
  description:
    "Survei ini bertujuan mengetahui kondisi rambut, kesehatan kulit kepala, masalah rambut yang sering dialami, serta kebiasaan perawatan rambut. Jawablah berdasarkan kondisi rambut Anda saat ini dan pengalaman pribadi.",
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Kondisi dan Karakteristik Rambut" },
    { id: "sec_b", title: "Bagian B — Masalah Rambut dan Kulit Kepala" },
    { id: "sec_c", title: "Bagian C — Kebiasaan Perawatan Rambut" },
  ],
  questions: [
    // Bagian A — Kondisi dan Karakteristik Rambut
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt: "Bagaimana bentuk rambut Anda?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Lurus",
        "Bergelombang",
        "Keriting",
        "Sangat keriting",
        "Tidak yakin",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt: "Bagaimana kondisi rambut Anda saat ini?",
      required: true,
      allowOther: false,
      options: [
        "Normal dan sehat",
        "Kering",
        "Berminyak",
        "Kombinasi (akar berminyak, ujung kering)",
        "Mudah kusut",
        "Mudah patah",
        "Tipis atau kurang bervolume",
        "Tebal",
        "Diwarnai atau mengalami proses kimia",
        "Rusak",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt: "Bagaimana kondisi kulit kepala Anda saat ini?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Normal",
        "Berminyak",
        "Kering",
        "Sensitif",
        "Mudah gatal",
        "Sering mengalami ketombe",
        "Kombinasi",
        "Tidak yakin",
      ],
    },

    // Bagian B — Masalah Rambut dan Kulit Kepala
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Masalah rambut apa saja yang sedang Anda alami?",
      required: true,
      allowOther: false,
      options: [
        "Rambut rontok",
        "Rambut menipis",
        "Rambut patah atau bercabang",
        "Rambut kering",
        "Rambut terlalu berminyak",
        "Rambut kusam",
        "Rambut sulit diatur",
        "Rambut mudah kusut",
        "Pertumbuhan rambut terasa lambat",
        "Tidak mengalami masalah rambut",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt: "Seberapa sering Anda mengalami kerontokan rambut?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak pernah atau hampir tidak pernah",
        "Jarang",
        "Kadang-kadang",
        "Sering",
        "Sangat sering",
        "Tidak dapat menilai",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Masalah kulit kepala apa yang pernah atau sedang Anda alami?",
      required: true,
      allowOther: false,
      options: [
        "Ketombe kering",
        "Ketombe berminyak",
        "Kulit kepala gatal",
        "Kulit kepala kemerahan",
        "Kulit kepala terasa kering",
        "Kulit kepala sangat berminyak",
        "Kulit kepala terasa perih atau sensitif",
        "Benjolan atau jerawat di kulit kepala",
        "Tidak mengalami masalah kulit kepala",
        "Masalah lainnya",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa parah masalah rambut yang paling mengganggu Anda saat ini?",
      description:
        "1 = Sangat ringan · 2 = Ringan · 3 = Sedang · 4 = Berat · 5 = Sangat berat",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat ringan",
      maxLabel: "Sangat berat",
    },

    // Bagian C — Kebiasaan Perawatan Rambut
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt: "Seberapa sering Anda mencuci rambut dalam satu minggu?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Setiap hari",
        "5–6 kali seminggu",
        "3–4 kali seminggu",
        "1–2 kali seminggu",
        "Kurang dari sekali seminggu",
        "Tidak memiliki jadwal tetap",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt: "Produk atau perawatan apa yang rutin Anda gunakan untuk rambut?",
      required: true,
      allowOther: false,
      options: [
        "Sampo",
        "Kondisioner",
        "Hair mask",
        "Hair oil atau minyak rambut",
        "Hair serum",
        "Hair tonic",
        "Vitamin rambut",
        "Produk anti-ketombe",
        "Produk perawatan rambut rontok",
        "Tidak menggunakan produk khusus",
      ],
    },
    {
      type: "ranking",
      sectionId: "sec_c",
      prompt: "Apa hasil perbaikan rambut yang paling Anda inginkan?",
      description:
        "Urutkan dari prioritas tertinggi (tempatkan 5 prioritas teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Mengurangi kerontokan",
        "Membuat rambut lebih tebal",
        "Mempercepat pertumbuhan rambut",
        "Mengurangi ketombe",
        "Mengatasi kulit kepala gatal",
        "Mengurangi minyak berlebih",
        "Mengatasi rambut kering",
        "Mengurangi rambut bercabang dan patah",
        "Membuat rambut lebih lembut dan berkilau",
        "Membuat rambut lebih mudah diatur",
        "Menjaga kesehatan kulit kepala",
      ],
    },
  ],
};

async function main() {
  let cookieHeader = "";
  try {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: adminUsername,
        password: adminPassword,
      }),
    });
    const setCookie = loginRes.headers.get("set-cookie");
    if (setCookie) {
      cookieHeader = setCookie.split(";")[0];
    }
  } catch {
    // ignore
  }

  const res = await fetch(`${baseUrl}/api/surveys`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    body: JSON.stringify(HAIR_HEALTH_SURVEY_PAYLOAD),
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("Gagal membuat survey:", data);
    process.exit(1);
  }
  console.log(
    JSON.stringify(
      {
        id: data.survey.id,
        title: data.survey.title,
        status: data.survey.status,
        sections: data.survey.sections?.length ?? 0,
        questions: data.survey.questions.length,
        previewUrl: `${baseUrl}/s/${data.survey.id}?preview=1&token=${data.survey.adminToken}`,
        publicUrl: `${baseUrl}${data.sharePath}`,
        resultsUrl: `${baseUrl}${data.resultsPath}`,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
