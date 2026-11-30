#!/usr/bin/env node

/**
 * Seeds "Survei Preferensi, Fantasi, dan Sensasi Seksual Dewasa"
 * (4 sections, 20 questions) as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-preferences-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

const MATRIX_COLS_1_TO_5 = ["1", "2", "3", "4", "5"];

export const PREFERENCES_SURVEY_PAYLOAD = {
  title: "Survei Preferensi, Fantasi, dan Sensasi Seksual Dewasa",
  description:
    "Survei ini bertujuan mengetahui fantasi, preferensi, ketertarikan, sensasi, dan pengalaman seksual orang dewasa dalam hubungan heteroseksual. Survei ditujukan bagi responden berusia minimal 18 tahun. Jawaban bersifat pribadi dan sukarela. Responden dapat menjawab berdasarkan pengalaman maupun fantasi yang belum pernah diwujudkan.",
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Fantasi dan Preferensi" },
    { id: "sec_b", title: "Bagian B — Bagian Tubuh dan Sensasi" },
    { id: "sec_c", title: "Bagian C — Eksplorasi dan Rasa Penasaran" },
    { id: "sec_d", title: "Bagian D — Respons dan Pengalaman" },
  ],
  questions: [
    // Bagian A — Fantasi dan Preferensi
    {
      type: "ranking",
      sectionId: "sec_a",
      prompt: "Apa 5 fantasi seksual yang paling menarik bagi Anda?",
      description:
        "Urutkan dari yang paling menarik (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Membayangkan hubungan seksual dengan orang lain selain pasangan",
        "Membayangkan diri sendiri menjadi aktor dalam film dewasa",
        "Membayangkan hubungan seksual bertiga (threesome)",
        "Membayangkan hubungan seksual dengan orang yang dikagumi",
        "Membayangkan melakukan aktivitas seksual dengan lebih dari satu orang dewasa",
        "Membayangkan roleplay dengan karakter atau identitas berbeda",
        "Membayangkan menyaksikan pasangan melakukan aktivitas seksual dengan orang dewasa lain",
        "Membayangkan disaksikan orang lain saat melakukan aktivitas seksual dengan persetujuan bersama",
        "Membayangkan fantasi seksual yang belum pernah dialami",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_a",
      prompt:
        "Seberapa menarik bagi Anda membayangkan hubungan seksual dengan orang lain selain pasangan?",
      description:
        "1 = Sama sekali tidak menarik · 2 = Kurang menarik · 3 = Cukup menarik · 4 = Menarik · 5 = Sangat menarik",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sama sekali tidak menarik",
      maxLabel: "Sangat menarik",
    },
    {
      type: "rating_scale",
      sectionId: "sec_a",
      prompt:
        "Seberapa menarik bagi Anda membayangkan diri sendiri menjadi salah satu aktor dalam film dewasa?",
      description:
        "1 = Sama sekali tidak menarik · 2 = Kurang menarik · 3 = Cukup menarik · 4 = Menarik · 5 = Sangat menarik",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sama sekali tidak menarik",
      maxLabel: "Sangat menarik",
    },
    {
      type: "ranking",
      sectionId: "sec_a",
      prompt: "Apa 5 gaya atau posisi seksual favorit Anda?",
      description:
        "Urutkan dari yang paling disukai (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Missionary",
        "Woman on top",
        "Reverse cowgirl",
        "Doggy style",
        "Spooning",
        "Side-by-side",
        "Standing position",
        "Sitting position",
        "Face-to-face",
        "Posisi lainnya",
      ],
    },
    {
      type: "matrix_scale",
      sectionId: "sec_a",
      prompt: "Apa yang Anda rasakan ketika melihat pria mengalami ejakulasi?",
      description: "Berikan rating 1–5 untuk setiap perasaan.",
      required: true,
      columns: MATRIX_COLS_1_TO_5,
      rows: [
        "Merasa terangsang",
        "Merasa senang",
        "Merasa puas",
        "Merasa intim dengan pasangan",
        "Merasa ikut menikmati momen tersebut",
        "Merasa lebih dekat secara emosional",
        "Merasa penasaran",
        "Merasa biasa saja",
        "Merasa kurang nyaman",
      ],
    },

    // Bagian B — Bagian Tubuh dan Sensasi
    {
      type: "ranking",
      sectionId: "sec_b",
      prompt: "Apa 5 bagian tubuh yang paling mudah membuat Anda terangsang?",
      description:
        "Urutkan dari yang paling sensitif (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Klitoris",
        "Bibir vagina (labia)",
        "Area lubang vagina",
        "Anus dan area sekitarnya",
        "Payudara",
        "Puting",
        "Leher",
        "Telinga",
        "Bibir",
        "Perut",
        "Pinggang",
        "Punggung",
        "Bokong",
        "Paha bagian dalam",
        "Area genital lainnya",
      ],
    },
    {
      type: "ranking",
      sectionId: "sec_b",
      prompt: "Apa 5 momen favorit Anda selama aktivitas seksual?",
      description:
        "Urutkan dari yang paling disukai (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Saat mulai berciuman",
        "Saat melakukan foreplay",
        "Saat menerima sentuhan intim",
        "Saat memberikan sentuhan intim",
        "Saat melakukan seks oral",
        "Saat penetrasi dimulai",
        "Saat menemukan ritme yang nyaman",
        "Saat pasangan mencapai orgasme",
        "Saat diri sendiri mencapai orgasme",
        "Saat berpelukan setelah berhubungan",
      ],
    },
    {
      type: "matrix_scale",
      sectionId: "sec_b",
      prompt:
        "Bagaimana perasaan Anda ketika memberikan seks oral kepada pasangan?",
      description: "Berikan rating setiap pernyataan dari 1 sampai 5.",
      required: true,
      columns: MATRIX_COLS_1_TO_5,
      rows: [
        "Merasa senang",
        "Merasa terangsang",
        "Merasa intim dengan pasangan",
        "Merasa percaya diri",
        "Merasa penasaran",
        "Merasa nyaman",
      ],
    },
    {
      type: "matrix_scale",
      sectionId: "sec_b",
      prompt:
        "Bagaimana perasaan Anda ketika menerima seks oral dari pasangan?",
      description: "Berikan rating setiap pernyataan dari 1 sampai 5.",
      required: true,
      columns: MATRIX_COLS_1_TO_5,
      rows: [
        "Merasa senang",
        "Merasa sangat terangsang",
        "Merasa dimanjakan",
        "Merasa intim dengan pasangan",
        "Merasa rileks",
        "Merasa percaya diri",
      ],
    },
    {
      type: "matrix_scale",
      sectionId: "sec_b",
      prompt:
        "Sensasi apa yang paling Anda sukai saat melakukan aktivitas seksual anal?",
      description: "Berikan rating setiap pernyataan dari 1 sampai 5.",
      required: true,
      columns: MATRIX_COLS_1_TO_5,
      rows: [
        "Sensasi tekanan",
        "Sensasi penuh",
        "Sensasi yang berbeda dari aktivitas seksual lainnya",
        "Sensasi kedekatan dengan pasangan",
        "Rasa penasaran dan eksplorasi",
        "Kenikmatan secara keseluruhan",
      ],
    },
    {
      type: "matrix_scale",
      sectionId: "sec_b",
      prompt: "Bagaimana perasaan Anda saat mengalami penetrasi vaginal?",
      description: "Berikan rating setiap pernyataan dari 1 sampai 5.",
      required: true,
      columns: MATRIX_COLS_1_TO_5,
      rows: [
        "Merasa nyaman",
        "Merasa terangsang",
        "Merasa intim",
        "Merasa dekat secara emosional",
        "Merasa puas",
        "Merasa rileks",
      ],
    },
    {
      type: "ranking",
      sectionId: "sec_b",
      prompt:
        "Apa 5 hal yang paling Anda sukai saat berciuman dengan pasangan?",
      description:
        "Urutkan dari yang paling disukai (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Ciuman lembut",
        "Ciuman intens",
        "Ciuman panjang",
        "Ciuman spontan",
        "Ciuman sambil berpelukan",
        "Ciuman pada leher",
        "Ciuman saat foreplay",
        "Ciuman sambil saling menatap",
      ],
    },
    {
      type: "ranking",
      sectionId: "sec_b",
      prompt:
        "Apa 5 hal yang paling Anda sukai ketika pasangan memberikan stimulasi pada payudara?",
      description:
        "Urutkan dari yang paling disukai (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Sentuhan lembut",
        "Belaian",
        "Ciuman",
        "Pijatan",
        "Stimulasi puting",
        "Perhatian pada kedua payudara",
        "Sentuhan sambil berciuman",
        "Stimulasi sebagai bagian dari foreplay",
      ],
    },

    // Bagian C — Eksplorasi dan Rasa Penasaran
    {
      type: "ranking",
      sectionId: "sec_c",
      prompt:
        "Apa 5 hal yang paling ingin Anda lakukan bersama pasangan saat berhubungan seksual?",
      description:
        "Urutkan dari yang paling diinginkan (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Mencoba posisi baru",
        "Melakukan foreplay lebih lama",
        "Saling memberikan seks oral",
        "Mengeksplorasi aktivitas seksual anal",
        "Mencoba roleplay",
        "Menggunakan sex toys",
        "Mencoba variasi stimulasi tubuh",
        "Saling memberikan pijatan sensual",
        "Mengeksplorasi fantasi seksual bersama",
      ],
    },
    {
      type: "ranking",
      sectionId: "sec_c",
      prompt:
        "Area tubuh mana yang ingin Anda eksplorasi lebih jauh bersama pasangan?",
      description:
        "Urutkan dari prioritas tertinggi (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Klitoris",
        "Bibir vagina",
        "Area lubang vagina",
        "Anus dan area sekitarnya",
        "Payudara dan puting",
        "Leher",
        "Telinga",
        "Bokong",
        "Paha bagian dalam",
        "Seluruh area tubuh yang sensitif",
      ],
    },
    {
      type: "ranking",
      sectionId: "sec_c",
      prompt:
        "Apa 5 jenis adegan seksual dalam film atau media dewasa yang paling ingin Anda tiru bersama pasangan?",
      description:
        "Urutkan dari yang paling menarik (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Adegan foreplay yang panjang",
        "Adegan seks oral",
        "Adegan seks anal",
        "Adegan berbagai posisi seksual",
        "Adegan stimulasi payudara",
        "Adegan roleplay",
        "Adegan dominasi dan submissive berdasarkan kesepakatan",
        "Adegan penggunaan sex toys",
        "Adegan hubungan intim dengan banyak variasi",
      ],
    },
    {
      type: "ranking",
      sectionId: "sec_c",
      prompt:
        "Apa 5 aktivitas seksual yang membuat Anda penasaran tetapi masih ragu untuk mencobanya?",
      description: "Urutkan 5 aktivitas dari yang paling membuat penasaran.",
      required: true,
      options: [
        "Ejakulasi di dalam mulut",
        "Ejakulasi di wajah",
        "Rimming (stimulasi oral pada area anus)",
        "Squirting ke arah wajah pasangan",
        "Hubungan seksual bertiga (threesome)",
      ],
    },

    // Bagian D — Respons dan Pengalaman
    {
      type: "matrix_scale",
      sectionId: "sec_d",
      prompt: "Bagaimana perasaan Anda ketika mencapai orgasme?",
      description: "Berikan rating setiap pernyataan dari 1 sampai 5.",
      required: true,
      columns: MATRIX_COLS_1_TO_5,
      rows: [
        "Merasa sangat puas",
        "Merasa rileks",
        "Merasa bahagia",
        "Merasa lebih dekat dengan pasangan",
        "Merasa lega",
        "Merasa mengantuk atau tenang",
      ],
    },
    {
      type: "matrix_scale",
      sectionId: "sec_d",
      prompt: "Bagaimana perasaan Anda ketika mengalami squirting?",
      description: "Berikan rating setiap pernyataan dari 1 sampai 5.",
      required: true,
      columns: MATRIX_COLS_1_TO_5,
      rows: [
        "Merasa senang",
        "Merasa puas",
        "Merasa terkejut",
        "Merasa percaya diri",
        "Merasa penasaran",
        "Merasa rileks",
      ],
    },
    {
      type: "matrix_scale",
      sectionId: "sec_d",
      prompt:
        "Bagaimana perasaan Anda ketika pasangan mengalami ejakulasi saat berhubungan seksual?",
      description: "Berikan rating setiap pernyataan dari 1 sampai 5.",
      required: true,
      columns: MATRIX_COLS_1_TO_5,
      rows: [
        "Merasa senang",
        "Merasa puas",
        "Merasa intim dengan pasangan",
        "Merasa pasangan menikmati hubungan intim",
        "Merasa lebih dekat secara emosional",
        "Merasa menjadi bagian dari pengalaman bersama",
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
    // ignore if auth endpoint not deployed yet
  }

  const res = await fetch(`${baseUrl}/api/surveys`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    body: JSON.stringify(PREFERENCES_SURVEY_PAYLOAD),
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
