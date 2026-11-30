#!/usr/bin/env node

/**
 * Seeds "Survei Preferensi dan Buah Kesukaan"
 * (3 sections, 10 questions) as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-fruit-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

export const FRUIT_SURVEY_PAYLOAD = {
  title: "Survei Preferensi dan Buah Kesukaan",
  description:
    "Survei ini bertujuan mengetahui jenis buah yang disukai, preferensi rasa dan tekstur, kebiasaan konsumsi, serta cara menikmati buah. Jawablah sesuai selera dan kebiasaan pribadi Anda.",
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Buah Favorit" },
    { id: "sec_b", title: "Bagian B — Kebiasaan Mengonsumsi Buah" },
    { id: "sec_c", title: "Bagian C — Preferensi Pribadi" },
  ],
  questions: [
    // Bagian A — Buah Favorit
    {
      type: "ranking",
      sectionId: "sec_a",
      prompt: "Apa 5 buah yang paling Anda sukai?",
      description:
        "Urutkan dari yang paling disukai (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Mangga",
        "Durian",
        "Rambutan",
        "Mangosteen (manggis)",
        "Pisang",
        "Apel",
        "Jeruk",
        "Anggur",
        "Semangka",
        "Melon",
        "Nanas",
        "Pepaya",
        "Alpukat",
        "Stroberi",
        "Kelengkeng",
        "Nangka",
        "Salak",
        "Jambu biji",
        "Buah naga",
        "Sirsak",
        "Duku",
        "Pir",
        "Kiwi",
        "Ceri",
        "Buah lainnya",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt: "Jenis rasa buah seperti apa yang paling Anda sukai?",
      required: true,
      allowOther: false,
      options: [
        "Manis",
        "Manis legit",
        "Asam",
        "Manis dan asam",
        "Segar dan sedikit asam",
        "Hambar atau tidak terlalu manis",
        "Pahit atau memiliki rasa khas",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt: "Tekstur buah seperti apa yang paling Anda sukai?",
      required: true,
      allowOther: false,
      options: [
        "Lembut dan lunak",
        "Renyah",
        "Berair dan berair banyak",
        "Padat dan berserat",
        "Kenyal",
        "Lembut dan creamy",
        "Tidak memiliki preferensi tekstur tertentu",
      ],
    },

    // Bagian B — Kebiasaan Mengonsumsi Buah
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt: "Seberapa sering Anda mengonsumsi buah?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Setiap hari",
        "4–6 kali seminggu",
        "2–3 kali seminggu",
        "Sekali seminggu",
        "2–3 kali sebulan",
        "Jarang",
        "Hampir tidak pernah",
      ],
    },
    {
      type: "ranking",
      sectionId: "sec_b",
      prompt: "Bagaimana cara Anda paling suka menikmati buah?",
      description:
        "Urutkan dari yang paling disukai (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Dimakan langsung dalam keadaan segar",
        "Dipotong dan disajikan dingin",
        "Dijadikan jus",
        "Dibuat smoothie",
        "Dijadikan salad buah",
        "Dicampur yogurt",
        "Dijadikan rujak",
        "Dijadikan es buah",
        "Dikeringkan menjadi buah kering",
        "Dijadikan bahan makanan atau dessert",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Kapan Anda paling suka mengonsumsi buah?",
      required: true,
      allowOther: false,
      options: [
        "Pagi hari saat sarapan",
        "Sebagai camilan di antara waktu makan",
        "Setelah makan siang",
        "Sore hari",
        "Malam hari",
        "Setelah berolahraga",
        "Saat cuaca panas",
        "Kapan saja ketika ingin makan buah",
      ],
    },
    {
      type: "ranking",
      sectionId: "sec_b",
      prompt:
        "Apa yang biasanya menjadi pertimbangan utama Anda ketika memilih buah?",
      description:
        "Urutkan dari pertimbangan utama (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Rasa manis",
        "Kesegaran",
        "Tingkat kematangan",
        "Tekstur",
        "Aroma",
        "Harga",
        "Ukuran buah",
        "Warna dan penampilan",
        "Kandungan nutrisi",
        "Kemudahan mendapatkan buah",
      ],
    },

    // Bagian C — Preferensi Pribadi
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt:
        "Apakah Anda lebih menyukai buah yang masih sedikit mentah atau sudah matang sempurna?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Sangat menyukai buah yang masih sedikit mentah",
        "Lebih menyukai buah yang sedikit mentah",
        "Menyukai keduanya",
        "Lebih menyukai buah matang sempurna",
        "Sangat menyukai buah yang matang sempurna",
        "Tergantung jenis buahnya",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt: "Buah apa yang paling tidak Anda sukai?",
      required: true,
      allowOther: false,
      options: [
        "Durian",
        "Nangka",
        "Pepaya",
        "Pisang",
        "Alpukat",
        "Melon",
        "Semangka",
        "Nanas",
        "Mangga",
        "Salak",
        "Jambu biji",
        "Sirsak",
        "Buah naga",
        "Tidak ada buah yang tidak saya sukai",
        "Buah lainnya",
      ],
    },
    {
      type: "short_text",
      sectionId: "sec_c",
      prompt:
        "Jika Anda hanya boleh memilih satu buah untuk dikonsumsi setiap hari selama satu bulan, buah apa yang akan Anda pilih dan mengapa?",
      description: "Tuliskan nama buah dan alasan Anda menyukainya.",
      required: true,
      maxLength: 250,
      placeholder: "Contoh: Mangga, karena rasanya manis segar...",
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
    body: JSON.stringify(FRUIT_SURVEY_PAYLOAD),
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
