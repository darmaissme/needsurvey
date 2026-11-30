#!/usr/bin/env node

/**
 * Seeds "Survei Pengalaman, Kebiasaan, dan Kondisi Perempuan Saat Menstruasi"
 * (10 Binary Choice Benar/Salah questions) as DRAFT via POST /api/surveys.
 *
 * Usage:
 *   node scripts/seed-menstruation-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

export const MENSTRUATION_SURVEY_PAYLOAD = {
  title: "Survei Pengalaman, Kebiasaan, dan Kondisi Perempuan Saat Menstruasi",
  description: [
    "Survei ini bertujuan mengetahui pengalaman perempuan selama menstruasi, termasuk perubahan fisik, kondisi emosional, hasrat seksual, kebiasaan, dan pengaruh haid terhadap aktivitas sehari-hari.",
    "Petunjuk: Pilih Benar apabila pernyataan sesuai dengan pengalaman Anda, dan Salah apabila tidak sesuai.",
  ].join("\n\n"),
  status: "draft",
  collectRespondentName: false,
  questions: [
    {
      type: "binary_choice",
      prompt:
        "Saya biasanya mengalami nyeri atau kram perut ketika sedang menstruasi.",
      required: true,
      yesLabel: "Benar",
      noLabel: "Salah",
    },
    {
      type: "binary_choice",
      prompt:
        "Menstruasi sering membuat suasana hati saya berubah, seperti lebih sensitif, mudah marah, atau mudah sedih.",
      required: true,
      yesLabel: "Benar",
      noLabel: "Salah",
    },
    {
      type: "binary_choice",
      prompt:
        "Saya sering mengalami perubahan kondisi payudara, seperti terasa nyeri atau lebih sensitif menjelang menstruasi.",
      required: true,
      yesLabel: "Benar",
      noLabel: "Salah",
    },
    {
      type: "binary_choice",
      prompt:
        "Saya pernah mengalami kelelahan atau merasa kurang bertenaga selama menstruasi.",
      required: true,
      yesLabel: "Benar",
      noLabel: "Salah",
    },
    {
      type: "binary_choice",
      prompt:
        "Saya mengalami perubahan nafsu makan atau keinginan mengonsumsi makanan tertentu menjelang atau selama menstruasi.",
      required: true,
      yesLabel: "Benar",
      noLabel: "Salah",
    },
    {
      type: "binary_choice",
      prompt:
        "Menstruasi terkadang mengganggu konsentrasi, pekerjaan, kegiatan belajar, atau aktivitas sehari-hari saya.",
      required: true,
      yesLabel: "Benar",
      noLabel: "Salah",
    },
    {
      type: "binary_choice",
      prompt:
        "Saya pernah mengalami perubahan kondisi kulit, seperti muncul jerawat atau kulit menjadi lebih berminyak menjelang menstruasi.",
      required: true,
      yesLabel: "Benar",
      noLabel: "Salah",
    },
    {
      type: "binary_choice",
      prompt:
        "Saya biasanya merasakan tanda-tanda tertentu beberapa hari sebelum menstruasi dimulai.",
      required: true,
      yesLabel: "Benar",
      noLabel: "Salah",
    },
    {
      type: "binary_choice",
      prompt:
        "Saat menstruasi, hasrat seksual saya cenderung meningkat dan saya lebih mudah terangsang.",
      required: true,
      yesLabel: "Benar",
      noLabel: "Salah",
    },
    {
      type: "binary_choice",
      prompt:
        "Saya merasa menstruasi memberikan pengaruh terhadap kenyamanan dan kondisi emosional saya dalam menjalani aktivitas sehari-hari.",
      required: true,
      yesLabel: "Benar",
      noLabel: "Salah",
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
    body: JSON.stringify(MENSTRUATION_SURVEY_PAYLOAD),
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
