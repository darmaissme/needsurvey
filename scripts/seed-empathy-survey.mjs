#!/usr/bin/env node

/**
 * Seeds "Survei Empati, Kepekaan Emosional, dan Perasaan Sedih"
 * (2 sections, 10 questions) as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-empathy-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

export const EMPATHY_SURVEY_PAYLOAD = {
  title: "Survei Empati, Kepekaan Emosional, dan Perasaan Sedih",
  description:
    "Survei ini bertujuan memahami tingkat empati, kepekaan terhadap perasaan orang lain, pengalaman merasakan kesedihan, serta cara seseorang menghadapi emosi tersebut. Jawablah sesuai perasaan dan pengalaman pribadi Anda. Tidak ada jawaban benar atau salah.",
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Empati dan Kepekaan Emosional" },
    { id: "sec_b", title: "Bagian B — Pengalaman dan Perasaan Sedih" },
  ],
  questions: [
    // Bagian A — Empati dan Kepekaan Emosional
    {
      type: "rating_scale",
      sectionId: "sec_a",
      prompt:
        "Seberapa mudah Anda memahami perasaan orang lain meskipun mereka tidak mengungkapkannya secara langsung?",
      description:
        "1 = Sangat sulit · 2 = Sulit · 3 = Cukup mudah · 4 = Mudah · 5 = Sangat mudah",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat sulit",
      maxLabel: "Sangat mudah",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Apa yang biasanya Anda rasakan ketika melihat seseorang sedang menangis atau bersedih?",
      required: true,
      allowOther: false,
      options: [
        "Ikut merasa sedih",
        "Merasa iba dan kasihan",
        "Ingin segera menghibur",
        "Merasa ingin membantu menyelesaikan masalahnya",
        "Merasa tidak nyaman melihatnya",
        "Merasa biasa saja",
        "Kesulitan memahami perasaannya",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_a",
      prompt:
        "Seberapa besar Anda dapat merasakan kesedihan orang lain seolah-olah Anda ikut mengalaminya?",
      description:
        "1 = Sama sekali tidak · 2 = Sedikit · 3 = Cukup besar · 4 = Besar · 5 = Sangat besar",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sama sekali tidak",
      maxLabel: "Sangat besar",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Apa yang biasanya Anda lakukan ketika seseorang menceritakan masalah atau kesedihannya kepada Anda?",
      required: true,
      allowOther: false,
      options: [
        "Mendengarkan dengan penuh perhatian",
        "Berusaha memahami perasaannya",
        "Memberikan dukungan emosional",
        "Memberikan saran atau solusi",
        "Menghibur agar suasana hatinya membaik",
        "Memeluk atau menunjukkan perhatian",
        "Cenderung menghindari pembicaraan tersebut",
        "Bingung harus merespons seperti apa",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_a",
      prompt:
        "Seberapa besar Anda merasa terdorong untuk membantu orang yang sedang mengalami kesulitan meskipun bukan orang dekat Anda?",
      description:
        "1 = Tidak terdorong sama sekali · 2 = Sedikit terdorong · 3 = Cukup terdorong · 4 = Terdorong · 5 = Sangat terdorong",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Tidak terdorong sama sekali",
      maxLabel: "Sangat terdorong",
    },

    // Bagian B — Pengalaman dan Perasaan Sedih
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt:
        "Seberapa sering Anda merasakan kesedihan dalam dua minggu terakhir?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak pernah",
        "Jarang",
        "Beberapa kali",
        "Sering",
        "Hampir setiap hari",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa kuat intensitas kesedihan yang biasanya Anda rasakan ketika sedang menghadapi masalah pribadi?",
      description:
        "1 = Sangat ringan · 2 = Ringan · 3 = Sedang · 4 = Berat · 5 = Sangat berat",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat ringan",
      maxLabel: "Sangat berat",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Hal apa yang paling sering membuat Anda merasa sedih?",
      required: true,
      allowOther: false,
      options: [
        "Masalah keluarga",
        "Masalah hubungan atau percintaan",
        "Merasa kesepian",
        "Kehilangan seseorang",
        "Merasa tidak dihargai",
        "Kegagalan atau tidak mencapai harapan",
        "Masalah pekerjaan atau pendidikan",
        "Melihat orang yang disayangi menderita",
        "Mengingat pengalaman masa lalu",
        "Tidak mengetahui penyebab kesedihan",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Apa yang biasanya Anda lakukan ketika sedang merasa sedih?",
      required: true,
      allowOther: false,
      options: [
        "Menangis",
        "Menyendiri untuk menenangkan diri",
        "Bercerita kepada orang terdekat",
        "Mencari seseorang untuk menemani",
        "Mendengarkan musik",
        "Tidur atau beristirahat",
        "Melakukan aktivitas yang disukai",
        "Berdoa atau melakukan kegiatan spiritual",
        "Memendam perasaan sendiri",
        "Mencari bantuan profesional",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa mudah Anda kembali merasa tenang dan bahagia setelah mengalami kesedihan?",
      description:
        "1 = Sangat sulit · 2 = Sulit · 3 = Cukup mudah · 4 = Mudah · 5 = Sangat mudah",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat sulit",
      maxLabel: "Sangat mudah",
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
    body: JSON.stringify(EMPATHY_SURVEY_PAYLOAD),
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
