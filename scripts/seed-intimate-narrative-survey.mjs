#!/usr/bin/env node

/**
 * Seeds "Survei Cerita Intim Perempuan: Fantasi, Gairah, dan Keinginan Tersembunyi"
 * (4 sections, 10 Long Text questions) as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-intimate-narrative-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

export const INTIMATE_NARRATIVE_PAYLOAD = {
  title:
    "Survei Cerita Intim Perempuan: Fantasi, Gairah, dan Keinginan Tersembunyi",
  description: [
    "Pernahkah Anda memiliki fantasi seksual yang hanya tersimpan dalam pikiran? Pernahkah tiba-tiba memikirkan seks dan merasa sangat bergairah, meskipun sedang tidak melakukan apa-apa?",
    "Survei ini mengajak Anda mengeksplorasi sisi intim diri sendiri melalui cerita tentang fantasi, gairah, pengalaman, rasa penasaran, dan keinginan yang belum pernah diwujudkan. Tidak ada jawaban benar atau salah. Ceritakan dengan jujur sesuai kenyamanan Anda.",
  ].join("\n\n"),
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Fantasi dan Imajinasi" },
    { id: "sec_b", title: "Bagian B — Pikiran, Gairah, dan Kenikmatan" },
    { id: "sec_c", title: "Bagian C — Keinginan dan Eksplorasi" },
    { id: "sec_d", title: "Bagian D — Pengalaman dan Keinginan Tersembunyi" },
  ],
  questions: [
    // Bagian A — Fantasi dan Imajinasi
    {
      type: "long_text",
      sectionId: "sec_a",
      prompt:
        "Bayangkan Anda bisa menciptakan pengalaman intim dalam fantasi Anda sendiri. Adegan seksual seperti apa yang Anda bayangkan, mulai dari awal hingga momen ketika Anda merasa puas? Ceritakan bagaimana alur fantasi tersebut dan bagian apa yang paling menarik bagi Anda.",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan sesuai kenyamanan Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_a",
      prompt:
        "Adakah fantasi seksual yang pernah terlintas dalam pikiran Anda, tetapi belum pernah Anda ceritakan kepada pasangan? Apa yang membuat fantasi tersebut menarik bagi Anda?",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan sesuai kenyamanan Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_a",
      prompt:
        "Pernahkah Anda membayangkan menjadi sosok yang sangat percaya diri, berani, dan mengambil kendali dalam hubungan intim? Ceritakan seperti apa versi diri Anda dalam imajinasi tersebut.",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan sesuai kenyamanan Anda...",
    },

    // Bagian B — Pikiran, Gairah, dan Kenikmatan
    {
      type: "long_text",
      sectionId: "sec_b",
      prompt:
        "Pernahkah ketika sedang bersantai, melamun, atau tidak melakukan apa-apa, tiba-tiba pikiran tentang seks muncul dan membuat Anda merasa sangat bergairah? Apa yang biasanya terlintas dalam pikiran Anda dan apa yang kemudian Anda lakukan?",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan sesuai kenyamanan Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_b",
      prompt:
        "Hal kecil apa yang bisa membuat Anda tiba-tiba merasa tertarik atau bergairah kepada pasangan, bahkan sebelum hubungan intim dimulai?",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan sesuai kenyamanan Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_b",
      prompt:
        "Bagian tubuh, jenis sentuhan, atau bentuk perhatian seperti apa yang menurut Anda paling sering kurang dipahami oleh pasangan?",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan sesuai kenyamanan Anda...",
    },

    // Bagian C — Keinginan dan Eksplorasi
    {
      type: "long_text",
      sectionId: "sec_c",
      prompt:
        "Adakah pengalaman intim baru yang ingin Anda eksplorasi bersama pasangan, tetapi selama ini belum sempat dibicarakan? Apa yang membuat Anda tertarik mencobanya?",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan sesuai kenyamanan Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_c",
      prompt:
        "Jika Anda bisa meminta pasangan melakukan satu hal yang akan membuat hubungan intim terasa lebih menyenangkan bagi Anda, apa yang akan Anda minta? Mengapa hal tersebut penting bagi Anda?",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan sesuai kenyamanan Anda...",
    },

    // Bagian D — Pengalaman dan Keinginan Tersembunyi
    {
      type: "long_text",
      sectionId: "sec_d",
      prompt:
        "Pernahkah ada pengalaman intim yang awalnya membuat Anda malu, canggung, atau gugup, tetapi akhirnya menjadi pengalaman yang menyenangkan? Ceritakan sejauh yang Anda nyaman.",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan sesuai kenyamanan Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_d",
      prompt:
        "Adakah aktivitas atau pengalaman seksual yang sebenarnya sangat ingin Anda rasakan, tetapi sampai sekarang belum pernah Anda lakukan karena takut, malu, ragu, atau khawatir dengan reaksinya? Apa pengalaman tersebut dan apa yang membuat Anda masih penasaran sekaligus belum berani mencobanya?",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan sesuai kenyamanan Anda...",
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
    body: JSON.stringify(INTIMATE_NARRATIVE_PAYLOAD),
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
