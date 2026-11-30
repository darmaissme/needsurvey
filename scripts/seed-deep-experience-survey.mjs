#!/usr/bin/env node

/**
 * Seeds "Survei Mendalam Pengalaman, Gairah, dan Sensasi Seksual Anal pada Perempuan"
 * (2 sections, 20 questions) as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-deep-experience-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

export const DEEP_EXPERIENCE_PAYLOAD = {
  title:
    "Survei Mendalam Pengalaman, Gairah, dan Sensasi Seksual Anal pada Perempuan",
  description: [
    "Survei ini ditujukan kepada perempuan dewasa yang memiliki pengalaman melakukan aktivitas seksual anal. Tujuannya adalah memahami latar belakang pengalaman, frekuensi, karakteristik hubungan, sensasi fisik, gairah, kenyamanan, dan pengalaman emosional.",
    "Survei tidak meminta nama atau identitas pribadi. Seluruh pertanyaan bersifat sukarela. Jawablah berdasarkan pengalaman pribadi Anda.",
  ].join("\n\n"),
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Profil Anonim dan Riwayat Pengalaman" },
    { id: "sec_b", title: "Bagian B — Pengalaman, Gairah, dan Sensasi" },
  ],
  questions: [
    // Bagian A — Profil Anonim dan Riwayat Pengalaman
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt: "Berapa usia Anda saat ini?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "18–20 tahun",
        "21–25 tahun",
        "26–30 tahun",
        "31–35 tahun",
        "36–40 tahun",
        "41–45 tahun",
        "Di atas 45 tahun",
      ],
    },
    {
      type: "short_text",
      sectionId: "sec_a",
      prompt: "Di mana domisili Anda saat ini?",
      description:
        "Tuliskan kota/kabupaten dan provinsi saja. Jangan mencantumkan alamat lengkap.",
      required: true,
      maxLength: 150,
      placeholder: "Contoh: Bandung, Jawa Barat",
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Apa hubungan Anda dengan pasangan yang paling sering melakukan aktivitas seksual anal bersama Anda?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Suami",
        "Pacar",
        "Pasangan tetap tetapi belum menikah",
        "Teman dekat dengan hubungan intim",
        "Pasangan kasual",
        "Mantan pasangan",
        "Lebih dari satu jenis pasangan",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Berapa lama Anda telah menjalani hubungan dengan pasangan tersebut?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Kurang dari 3 bulan",
        "3–6 bulan",
        "6–12 bulan",
        "1–3 tahun",
        "3–5 tahun",
        "Lebih dari 5 tahun",
        "Tidak memiliki pasangan tetap",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Sudah berapa lama Anda memiliki pengalaman melakukan aktivitas seksual anal?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Kurang dari 3 bulan",
        "3–6 bulan",
        "6–12 bulan",
        "1–2 tahun",
        "2–5 tahun",
        "Lebih dari 5 tahun",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Berapa kali Anda melakukan aktivitas seksual anal dalam 3 bulan terakhir?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak melakukan dalam 3 bulan terakhir",
        "1 kali",
        "2–3 kali",
        "4–6 kali",
        "7–12 kali",
        "13–24 kali",
        "Lebih dari 24 kali",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Berapa jumlah pasangan berbeda yang pernah melakukan aktivitas seksual anal bersama Anda dalam 3 bulan terakhir?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "1 orang",
        "2 orang",
        "3 orang",
        "4 orang atau lebih",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Seberapa sering Anda dan pasangan menggunakan pelumas saat melakukan aktivitas seksual anal?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: ["Selalu", "Sering", "Kadang-kadang", "Jarang", "Tidak pernah"],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Seberapa sering Anda menggunakan kondom atau penghalang pelindung saat melakukan aktivitas seksual anal?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Selalu",
        "Sering",
        "Kadang-kadang",
        "Jarang",
        "Tidak pernah",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Apakah Anda pernah mengalami keluhan fisik setelah melakukan aktivitas seksual anal?",
      required: true,
      allowOther: false,
      options: [
        "Nyeri atau rasa sakit",
        "Iritasi atau rasa perih",
        "Perdarahan",
        "Rasa tidak nyaman yang berlangsung setelah aktivitas",
        "Tidak mengalami keluhan",
        "Keluhan lainnya",
        "Tidak ingin menjawab",
      ],
    },

    // Bagian B — Pengalaman, Gairah, dan Sensasi
    {
      type: "long_text",
      sectionId: "sec_b",
      prompt:
        "Jika mengingat pengalaman pertama Anda melakukan aktivitas seksual anal, bagaimana perbedaannya dengan pengalaman Anda sekarang? Apa yang paling banyak berubah dari segi sensasi, kenyamanan, dan perasaan Anda?",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan pengalaman Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_b",
      prompt:
        "Bagaimana Anda menggambarkan sensasi fisik yang biasanya Anda rasakan selama aktivitas seksual anal? Sensasi apa yang paling khas dan mudah Anda ingat?",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan pengalaman Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_b",
      prompt:
        "Apakah Anda merasakan sensasi yang berbeda-beda selama aktivitas seksual anal? Ceritakan sensasi yang menurut Anda paling unik, asing, atau sulit dijelaskan dengan kata-kata.",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan pengalaman Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_b",
      prompt:
        "Bagaimana biasanya gairah seksual Anda muncul dan berkembang selama melakukan aktivitas seksual anal? Hal apa yang membuat Anda semakin terangsang atau membuat gairah tersebut meningkat?",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan pengalaman Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_b",
      prompt:
        "Pada momen atau kondisi seperti apa aktivitas seksual anal terasa paling nikmat bagi Anda? Ceritakan situasi yang paling memengaruhi tingkat kenikmatan tersebut.",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan pengalaman Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_b",
      prompt:
        "Apa yang biasanya Anda rasakan secara emosional ketika melakukan aktivitas seksual anal bersama pasangan? Ceritakan perubahan perasaan seperti rasa percaya diri, kedekatan, kegembiraan, ketenangan, atau perasaan lainnya.",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan pengalaman Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_b",
      prompt:
        "Bagaimana perubahan sensasi yang Anda rasakan dari awal, selama berlangsungnya aktivitas, hingga setelah aktivitas seksual anal selesai? Bagian pengalaman mana yang paling berkesan bagi Anda?",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan pengalaman Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_b",
      prompt:
        "Bagaimana Anda membedakan sensasi yang terasa menyenangkan dengan sensasi yang mulai terasa tidak nyaman atau menyakitkan selama aktivitas seksual anal? Bagaimana biasanya Anda merespons perubahan tersebut?",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan pengalaman Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_b",
      prompt:
        "Faktor apa yang paling menentukan kualitas pengalaman seksual anal Anda? Ceritakan pengaruh kesiapan fisik, kondisi emosional, komunikasi, kepercayaan, suasana, dan kenyamanan bersama pasangan.",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan pengalaman Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_b",
      prompt:
        "Berdasarkan pengalaman Anda selama ini, apa yang membuat aktivitas seksual anal tetap menarik atau menyenangkan untuk dilakukan kembali? Apakah ada perubahan preferensi, sensasi, atau kebutuhan yang Anda sadari seiring bertambahnya pengalaman?",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan pengalaman Anda...",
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
    body: JSON.stringify(DEEP_EXPERIENCE_PAYLOAD),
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
