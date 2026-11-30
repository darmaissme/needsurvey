#!/usr/bin/env node

/**
 * Seeds "Survei Preferensi dan Pengalaman Mengisi Kuesioner"
 * (2 sections, 10 questions) as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-questionnaire-preferences-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

export const QUESTIONNAIRE_PREFERENCES_PAYLOAD = {
  title: "Survei Preferensi dan Pengalaman Mengisi Kuesioner",
  description: [
    "Survei ini bertujuan mengetahui jenis survei yang sering ditemukan dan disukai responden, topik yang menarik, pengalaman selama mengisi survei, serta minat terhadap survei bertema seksual.",
    "Hasil survei akan digunakan untuk mengembangkan kuesioner yang lebih menarik, informatif, menyenangkan, dan sesuai dengan minat responden.",
  ].join("\n\n"),
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Pengalaman dan Preferensi Survei" },
    { id: "sec_b", title: "Bagian B — Preferensi Survei Seksual" },
  ],
  questions: [
    // Bagian A — Pengalaman dan Preferensi Survei
    {
      type: "long_text",
      sectionId: "sec_a",
      prompt:
        "Jenis survei apa yang paling sering Anda temukan atau ikuti? Bagaimana pendapat Anda tentang survei tersebut, apakah Anda menyukainya dan apa alasannya?",
      description:
        "Sebutkan tema surveinya dan ceritakan pendapat Anda. Apakah survei tersebut menarik, seru, menambah pengetahuan, memberikan wawasan baru, atau justru membosankan?",
      required: true,
      maxLength: 2500,
      placeholder:
        'Contoh: "Saya cukup sering menemukan survei tentang masturbasi. Saya sangat suka mengikutinya karena bisa menambah literasi dan pengetahuan tentang seksualitas. Selain itu, pertanyaannya menarik, membuat penasaran, dan seru untuk dijawab."',
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Apakah Anda merasa tertarik dan menikmati survei-survei yang biasanya Anda terima?",
      required: true,
      allowOther: false,
      options: [
        "Sangat tertarik dan sangat menikmati",
        "Tertarik dan cukup menikmati",
        "Biasa saja",
        "Kurang tertarik dan kurang menikmati",
        "Tidak tertarik karena terasa membosankan",
        "Tergantung topik surveinya",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt: "Topik survei apa yang paling Anda sukai untuk diikuti?",
      required: true,
      allowOther: false,
      options: [
        "Kesehatan dan kondisi tubuh",
        "Psikologi dan kepribadian",
        "Kehidupan sosial dan hubungan",
        "Kebiasaan sehari-hari",
        "Makanan dan minuman",
        "Kecantikan dan perawatan tubuh",
        "Olahraga dan kebugaran",
        "Pengalaman dan gaya hidup",
        "Seksualitas dan hubungan intim",
        "Keuangan dan pekerjaan",
        "Topik lainnya",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt: "Bentuk pertanyaan seperti apa yang paling Anda sukai?",
      required: true,
      allowOther: false,
      options: [
        "Pilihan satu jawaban (Single Choice)",
        "Pilihan beberapa jawaban (Multiple Choice)",
        "Rating atau penilaian 1–5",
        "Mengurutkan 5 pilihan favorit (Ranking)",
        "Pernyataan Benar atau Salah",
        "Pertanyaan essay atau cerita pengalaman",
        "Kombinasi berbagai model pertanyaan",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Berapa jumlah pertanyaan yang menurut Anda paling nyaman untuk satu survei?",
      required: true,
      allowOther: false,
      options: [
        "5 pertanyaan",
        "10 pertanyaan",
        "15 pertanyaan",
        "20 pertanyaan",
        "25 pertanyaan",
        "30 pertanyaan",
        "Lebih dari 30 pertanyaan jika topiknya menarik",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Apa yang membuat Anda tertarik untuk menyelesaikan sebuah survei sampai pertanyaan terakhir?",
      required: true,
      allowOther: false,
      options: [
        "Topiknya menarik dan membuat penasaran",
        "Pertanyaannya mudah dipahami",
        "Berkaitan dengan pengalaman pribadi",
        "Bisa mengetahui lebih banyak tentang diri sendiri",
        "Pilihan jawabannya beragam",
        "Surveinya anonim",
        "Tidak membutuhkan waktu terlalu lama",
        "Hasil surveinya menarik untuk diketahui",
        "Pertanyaannya berbeda dari survei biasanya",
      ],
    },

    // Bagian B — Preferensi Survei Seksual
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Tema survei seksual apa yang paling menarik bagi Anda untuk diikuti?",
      required: true,
      allowOther: false,
      options: [
        "Fantasi dan imajinasi seksual",
        "Gairah dan hasrat seksual",
        "Orgasme dan kepuasan seksual",
        "Preferensi posisi dan gaya hubungan intim",
        "Pengalaman seks oral",
        "Pengalaman seks vaginal",
        "Pengalaman seks anal",
        "Sensasi dan respons tubuh saat berhubungan",
        "Masturbasi dan eksplorasi seksual pribadi",
        "Komunikasi dan keinginan seksual dengan pasangan",
        "Psikologi dan emosi dalam hubungan seksual",
        "Pengalaman seksual pertama",
        "Kebiasaan dan frekuensi hubungan seksual",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Pertanyaan seksual seperti apa yang paling menarik bagi Anda untuk dijawab?",
      required: true,
      allowOther: false,
      options: [
        "Pertanyaan tentang pengalaman pribadi",
        "Pertanyaan tentang fantasi seksual",
        "Pertanyaan tentang sensasi fisik",
        "Pertanyaan tentang tingkat gairah",
        "Pertanyaan tentang orgasme",
        "Pertanyaan tentang aktivitas yang disukai",
        "Pertanyaan tentang hal yang ingin dicoba",
        "Pertanyaan tentang perasaan sebelum, selama, dan setelah seks",
        "Pertanyaan tentang komunikasi dengan pasangan",
        "Pertanyaan tentang pengalaman yang belum pernah diceritakan",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Seberapa jauh Anda nyaman menjawab pertanyaan tentang kehidupan seksual pribadi dalam survei anonim?",
      required: true,
      allowOther: false,
      options: [
        "Nyaman menjawab pertanyaan umum tentang seks",
        "Nyaman membicarakan pengalaman seksual pribadi",
        "Nyaman membicarakan fantasi seksual",
        "Nyaman membicarakan sensasi dan orgasme",
        "Nyaman membicarakan preferensi aktivitas seksual secara spesifik",
        "Nyaman menjawab pertanyaan yang sangat pribadi selama anonim",
        "Hanya nyaman menjawab pertanyaan tertentu",
        "Lebih suka menghindari pertanyaan seksual",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Apa yang paling Anda harapkan dari survei bertema seksualitas?",
      required: true,
      allowOther: false,
      options: [
        "Pertanyaan yang lebih mendalam dan eksploratif",
        "Pertanyaan yang berhubungan dengan pengalaman nyata",
        "Pertanyaan yang membantu mengenali preferensi seksual sendiri",
        "Pertanyaan yang membahas sensasi dan kenikmatan",
        "Pertanyaan tentang psikologi dan gairah seksual",
        "Pertanyaan tentang hubungan dengan pasangan",
        "Pertanyaan yang tidak menghakimi jawaban responden",
        "Kerahasiaan dan anonimitas yang terjaga",
        "Hasil survei yang menarik untuk dipelajari",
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
    body: JSON.stringify(QUESTIONNAIRE_PREFERENCES_PAYLOAD),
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
