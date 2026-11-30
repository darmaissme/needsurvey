#!/usr/bin/env node

/**
 * Seeds "Survei Riwayat dan Gejala Alergi terhadap Binatang pada Orang Dewasa"
 * (3 sections, 10 questions) as DRAFT via POST /api/surveys.
 *
 * Usage:
 *   node scripts/seed-animal-allergy-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");

export const ANIMAL_ALLERGY_PAYLOAD = {
  title:
    "Survei Riwayat dan Gejala Alergi terhadap Binatang pada Orang Dewasa",
  description: [
    "Survei ini bertujuan memperoleh gambaran mengenai riwayat, gejala, frekuensi, serta faktor paparan yang berkaitan dengan dugaan alergi terhadap binatang.",
    "Aspek yang dieksplorasi meliputi jenis binatang yang memicu reaksi, gejala yang dialami, waktu munculnya gejala, frekuensi paparan, serta penanganan yang dilakukan oleh responden.",
    "Survei ditujukan bagi individu berusia 18 tahun ke atas. Partisipasi bersifat sukarela. Jawaban diberikan berdasarkan pengalaman pribadi. Survei ini bukan alat diagnosis alergi dan tidak menggantikan pemeriksaan tenaga medis.",
  ].join("\n\n"),
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "BAGIAN A — RIWAYAT ALERGI" },
    { id: "sec_b", title: "BAGIAN B — GEJALA DAN FREKUENSI" },
    { id: "sec_c", title: "BAGIAN C — PAPARAN DAN PENANGANAN" },
  ],
  questions: [
    // BAGIAN A — RIWAYAT ALERGI
    {
      type: "date_input",
      sectionId: "sec_a",
      prompt: "Berapa tanggal lahir Anda?",
      required: true,
      maxDate: "2026-12-31",
    },
    {
      // 3 pilihan (Ya, Tidak, Tidak yakin) -> Single Choice agar seluruh 3 opsi terjaga
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Apakah Anda pernah mengalami reaksi alergi atau gejala tertentu setelah terpapar binatang?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: ["Ya", "Tidak", "Tidak yakin"],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Binatang apa yang pernah memicu reaksi atau gejala pada diri Anda?",
      required: true,
      allowOther: true,
      options: [
        "Kucing",
        "Anjing",
        "Kelinci",
        "Hamster",
        "Marmut",
        "Burung",
        "Ayam",
        "Bebek",
        "Kuda",
        "Sapi",
        "Kambing",
        "Tikus",
        "Serangga",
        "Tidak pernah mengalami reaksi",
      ],
    },
    {
      // 3 pilihan (Ya, Tidak, Tidak tahu) -> Single Choice agar seluruh 3 opsi terjaga
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Apakah Anda pernah didiagnosis alergi terhadap binatang oleh dokter?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: ["Ya", "Tidak", "Tidak tahu"],
    },

    // BAGIAN B — GEJALA DAN FREKUENSI
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Gejala apa yang biasanya Anda alami setelah terpapar binatang?",
      required: true,
      allowOther: false,
      options: [
        "Bersin",
        "Hidung berair",
        "Hidung tersumbat",
        "Mata gatal",
        "Mata berair",
        "Kulit gatal",
        "Ruam atau kemerahan pada kulit",
        "Bentol atau biduran",
        "Batuk",
        "Sesak napas",
        "Mengi atau napas berbunyi",
        "Pembengkakan",
        "Tidak mengalami gejala",
        "Tidak yakin",
      ],
    },
    {
      type: "likert_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa sering gejala tersebut muncul setelah terpapar binatang?",
      required: true,
      allowNA: true,
      naLabel: "Tidak yakin",
      options: ["Tidak pernah", "Jarang", "Kadang-kadang", "Sering", "Selalu"],
    },
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt: "Seberapa berat gejala yang biasanya Anda alami?",
      description:
        "1 — Sangat ringan · 2 — Ringan · 3 — Sedang · 4 — Berat · 5 — Sangat berat",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat ringan",
      maxLabel: "Sangat berat",
      allowNA: true,
      naLabel: "Tidak mengalami gejala / Tidak yakin",
    },

    // BAGIAN C — PAPARAN DAN PENANGANAN
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt: "Dalam situasi apa gejala biasanya muncul?",
      required: true,
      allowOther: false,
      options: [
        "Saat menyentuh binatang",
        "Saat berada dekat binatang",
        "Saat berada di rumah yang memiliki binatang",
        "Saat membersihkan kandang",
        "Saat terkena bulu atau serpihan kulit binatang",
        "Saat berada di tempat yang terdapat kotoran binatang",
        "Setelah berada di lingkungan tertentu",
        "Tidak mengetahui pemicunya",
        "Tidak mengalami gejala",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt:
        "Apa yang biasanya Anda lakukan ketika mengalami gejala setelah terpapar binatang?",
      required: true,
      allowOther: false,
      options: [
        "Menjauh dari binatang",
        "Mencuci tangan atau membersihkan tubuh",
        "Mengganti pakaian",
        "Menggunakan obat alergi",
        "Berkonsultasi dengan dokter",
        "Menghindari kontak dengan binatang tersebut",
        "Tidak melakukan tindakan khusus",
        "Tidak pernah mengalami gejala",
      ],
    },
    {
      type: "percentage_scale",
      sectionId: "sec_c",
      prompt:
        "Seberapa besar dugaan Anda bahwa paparan binatang memengaruhi kondisi kesehatan Anda?",
      required: true,
      minLabel: "0% — Tidak yakin sama sekali",
      maxLabel: "100% — Sangat yakin",
      step: 5,
      allowNA: true,
      naLabel: "Tidak mengalami gejala atau tidak yakin",
    },
  ],
};

async function main() {
  const res = await fetch(`${baseUrl}/api/surveys`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ANIMAL_ALLERGY_PAYLOAD),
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
