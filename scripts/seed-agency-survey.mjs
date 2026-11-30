#!/usr/bin/env node

/**
 * Seeds "Survei Keberanian, Inisiatif, dan Kendali Perempuan dalam Hubungan Seksual"
 * (4 sections, 20 questions) as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-agency-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

const MATRIX_COLS_1_TO_5 = ["1", "2", "3", "4", "5"];

export const AGENCY_SURVEY_PAYLOAD = {
  title:
    "Survei Keberanian, Inisiatif, dan Kendali Perempuan dalam Hubungan Seksual",
  description: [
    "Survei ini bertujuan memahami keberanian, inisiatif, kepercayaan diri, serta kemampuan perempuan dalam menyampaikan keinginan dan mengambil keputusan dalam hubungan seksual bersama pasangan pria. Survei juga mengeksplorasi komunikasi, batasan pribadi, kenyamanan, dan kendali perempuan atas pengalaman intimnya.",
    "Survei ditujukan bagi perempuan berusia minimal 18 tahun. Seluruh jawaban bersifat pribadi dan sukarela. Tidak ada jawaban benar atau salah.",
  ].join("\n\n"),
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Keberanian Mengungkapkan Keinginan" },
    {
      id: "sec_b",
      title: "Bagian B — Inisiatif Perempuan dalam Hubungan Seksual",
    },
    {
      id: "sec_c",
      title: "Bagian C — Kendali, Batasan, dan Pengambilan Keputusan",
    },
    {
      id: "sec_d",
      title: "Bagian D — Kepercayaan Diri, Komunikasi, dan Kepuasan Pribadi",
    },
  ],
  questions: [
    // Bagian A — Keberanian Mengungkapkan Keinginan
    {
      type: "rating_scale",
      sectionId: "sec_a",
      prompt:
        "Seberapa nyaman Anda mengungkapkan keinginan seksual kepada pasangan?",
      description:
        "1 = Sangat tidak nyaman · 2 = Tidak nyaman · 3 = Cukup nyaman · 4 = Nyaman · 5 = Sangat nyaman",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak nyaman",
      maxLabel: "Sangat nyaman",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Hal apa yang paling sulit Anda ungkapkan kepada pasangan mengenai keinginan seksual Anda?",
      description: "Pilih minimal 3 pilihan.",
      required: true,
      minSelect: 3,
      allowOther: false,
      options: [
        "Mengungkapkan bahwa saya sedang menginginkan hubungan seksual",
        "Meminta pasangan melakukan aktivitas tertentu",
        "Menyampaikan aktivitas seksual yang saya sukai",
        "Menyampaikan fantasi seksual pribadi",
        "Meminta variasi atau pengalaman baru",
        "Mengungkapkan bagian tubuh yang ingin mendapatkan stimulasi",
        "Mengatakan bahwa saya belum siap",
        "Mengatakan bahwa saya tidak menyukai aktivitas tertentu",
        "Tidak mengalami kesulitan mengungkapkan keinginan",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Seberapa sering Anda menyembunyikan keinginan seksual karena merasa malu atau takut dinilai oleh pasangan?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak pernah",
        "Jarang",
        "Kadang-kadang",
        "Sering",
        "Sangat sering",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Apa yang biasanya membuat Anda ragu untuk mengungkapkan keinginan seksual kepada pasangan?",
      description: "Pilih minimal 3 pilihan.",
      required: true,
      minSelect: 3,
      allowOther: false,
      options: [
        "Takut dianggap terlalu agresif",
        "Takut dianggap terlalu berlebihan",
        "Malu membicarakan seks secara terbuka",
        "Takut pasangan tidak menyukai keinginan saya",
        "Takut mendapatkan penilaian negatif",
        "Tidak terbiasa membicarakan seks",
        "Takut menimbulkan konflik",
        "Merasa pasangan seharusnya memahami keinginan saya tanpa diberi tahu",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_a",
      prompt:
        "Seberapa percaya diri Anda mengatakan kepada pasangan bahwa ada aktivitas seksual yang tidak ingin Anda lakukan?",
      description:
        "1 = Sangat tidak percaya diri · 2 = Tidak percaya diri · 3 = Cukup percaya diri · 4 = Percaya diri · 5 = Sangat percaya diri",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak percaya diri",
      maxLabel: "Sangat percaya diri",
    },

    // Bagian B — Inisiatif Perempuan dalam Hubungan Seksual
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt:
        "Seberapa sering Anda mengambil inisiatif untuk memulai hubungan seksual bersama pasangan?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak pernah",
        "Jarang",
        "Kadang-kadang",
        "Sering",
        "Sangat sering",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Bagaimana cara Anda biasanya menunjukkan inisiatif atau keinginan untuk melakukan hubungan intim?",
      required: true,
      allowOther: false,
      options: [
        "Mengajak pasangan secara langsung",
        "Memberikan rayuan atau kata-kata mesra",
        "Memulai ciuman",
        "Memberikan sentuhan intim",
        "Menunjukkan bahasa tubuh",
        "Mengirim pesan yang mengisyaratkan keinginan",
        "Mengatur waktu khusus untuk berdua",
        "Menyampaikan fantasi atau keinginan kepada pasangan",
        "Menunggu pasangan memulai",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Apa yang paling membuat Anda enggan mengambil inisiatif dalam hubungan seksual?",
      description: "Pilih minimal 3 pilihan.",
      required: true,
      minSelect: 3,
      allowOther: false,
      options: [
        "Malu memulai terlebih dahulu",
        "Takut ditolak pasangan",
        "Takut dianggap terlalu agresif",
        "Tidak yakin pasangan sedang menginginkannya",
        "Merasa bahwa pasangan seharusnya memulai",
        "Kurang percaya diri dengan tubuh sendiri",
        "Kurang memiliki dorongan seksual",
        "Pengalaman sebelumnya yang kurang menyenangkan",
      ],
    },
    {
      type: "matrix_scale",
      sectionId: "sec_b",
      prompt:
        "Bagaimana perasaan Anda ketika pasangan merespons positif inisiatif seksual yang Anda lakukan?",
      description: "Berikan rating setiap pernyataan dari 1 sampai 5.",
      required: true,
      columns: MATRIX_COLS_1_TO_5,
      rows: [
        "Merasa diinginkan",
        "Merasa percaya diri",
        "Merasa dihargai",
        "Merasa lebih dekat dengan pasangan",
        "Merasa bebas mengekspresikan diri",
        "Merasa puas secara emosional",
      ],
    },
    {
      type: "percentage_scale",
      sectionId: "sec_b",
      prompt:
        "Dalam persentase, bagaimana pembagian inisiatif memulai hubungan seksual antara Anda dan pasangan?",
      description:
        "0% = Pasangan selalu mengambil inisiatif · 50% = Inisiatif seimbang antara saya dan pasangan · 100% = Saya selalu mengambil inisiatif",
      required: true,
      minLabel: "0% = Pasangan selalu mengambil inisiatif",
      maxLabel: "100% = Saya selalu mengambil inisiatif",
      step: 5,
    },

    // Bagian C — Kendali, Batasan, dan Pengambilan Keputusan
    {
      type: "rating_scale",
      sectionId: "sec_c",
      prompt:
        "Seberapa besar Anda merasa memiliki kendali dalam menentukan aktivitas seksual yang dilakukan bersama pasangan?",
      description:
        "1 = Sama sekali tidak memiliki kendali · 2 = Sedikit memiliki kendali · 3 = Cukup memiliki kendali · 4 = Memiliki kendali · 5 = Sangat memiliki kendali",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sama sekali tidak memiliki kendali",
      maxLabel: "Sangat memiliki kendali",
    },
    {
      type: "rating_scale",
      sectionId: "sec_c",
      prompt:
        "Seberapa nyaman Anda meminta pasangan untuk berhenti, memperlambat, atau mengubah aktivitas seksual ketika Anda menginginkannya?",
      description:
        "1 = Sangat tidak nyaman · 2 = Tidak nyaman · 3 = Cukup nyaman · 4 = Nyaman · 5 = Sangat nyaman",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak nyaman",
      maxLabel: "Sangat nyaman",
    },
    {
      type: "matrix_scale",
      sectionId: "sec_c",
      prompt:
        "Seberapa sesuai dengan pengalaman Anda pernyataan berikut mengenai pasangan?",
      description: "Berikan rating setiap pernyataan dari 1 sampai 5.",
      required: true,
      columns: MATRIX_COLS_1_TO_5,
      rows: [
        "Pasangan menghargai keputusan saya",
        "Pasangan mendengarkan keinginan saya",
        "Pasangan menerima ketika saya menolak aktivitas seksual",
        "Pasangan memperhatikan kenyamanan saya",
        "Pasangan bersedia menyesuaikan aktivitas seksual dengan kebutuhan saya",
        "Pasangan tidak memaksakan aktivitas yang tidak saya inginkan",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt:
        "Apakah Anda pernah tetap melakukan aktivitas seksual meskipun sebenarnya tidak menginginkannya karena merasa sulit menolak pasangan?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak pernah",
        "Pernah satu kali",
        "Beberapa kali",
        "Sering",
        "Tidak ingin menjawab",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt:
        "Apa yang paling membantu Anda merasa memiliki kendali dalam hubungan seksual?",
      description: "Pilih minimal 3 pilihan.",
      required: true,
      minSelect: 3,
      allowOther: false,
      options: [
        "Pasangan selalu meminta persetujuan saya",
        "Bebas menyampaikan keinginan dan batasan",
        "Pasangan menghargai keputusan saya",
        "Memiliki kesempatan menentukan aktivitas seksual",
        "Memiliki kebebasan memulai atau menolak hubungan seksual",
        "Komunikasi yang terbuka",
        "Tidak merasa terburu-buru atau tertekan",
        "Memiliki kepercayaan penuh kepada pasangan",
        "Merasa percaya diri dengan diri sendiri",
      ],
    },

    // Bagian D — Kepercayaan Diri, Komunikasi, dan Kepuasan Pribadi
    {
      type: "rating_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa baik Anda mengenali aktivitas seksual yang benar-benar Anda sukai dan tidak sukai?",
      description:
        "1 = Sama sekali tidak mengenali · 2 = Kurang mengenali · 3 = Cukup mengenali · 4 = Mengenali dengan baik · 5 = Sangat memahami preferensi pribadi",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sama sekali tidak mengenali",
      maxLabel: "Sangat memahami preferensi pribadi",
    },
    {
      type: "option_choice",
      sectionId: "sec_d",
      prompt:
        "Seberapa sering pasangan menanyakan apakah Anda menikmati aktivitas seksual yang sedang dilakukan?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: ["Tidak pernah", "Jarang", "Kadang-kadang", "Sering", "Selalu"],
    },
    {
      type: "rating_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa nyaman Anda membicarakan ketidakpuasan atau kebutuhan seksual yang belum terpenuhi kepada pasangan?",
      description:
        "1 = Sangat tidak nyaman · 2 = Tidak nyaman · 3 = Cukup nyaman · 4 = Nyaman · 5 = Sangat nyaman",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak nyaman",
      maxLabel: "Sangat nyaman",
    },
    {
      type: "ranking",
      sectionId: "sec_d",
      prompt:
        "Cara komunikasi apa yang paling membantu Anda menyampaikan keinginan dan kebutuhan seksual kepada pasangan?",
      description:
        "Urutkan dari yang paling membantu (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Berbicara langsung sebelum berhubungan seksual",
        "Mengungkapkan keinginan saat hubungan intim berlangsung",
        "Memberikan arahan melalui komunikasi verbal",
        "Memberikan isyarat melalui bahasa tubuh",
        "Membicarakannya setelah hubungan seksual",
        "Mengirim pesan pribadi kepada pasangan",
        "Membicarakannya dalam percakapan santai di luar aktivitas seksual",
        "Menggunakan contoh atau referensi untuk menjelaskan keinginan",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_d",
      prompt:
        "Secara keseluruhan, seberapa besar Anda merasa memiliki kebebasan untuk menjadi diri sendiri dan mengekspresikan keinginan dalam hubungan seksual bersama pasangan?",
      description:
        "1 = Sama sekali tidak bebas · 2 = Kurang bebas · 3 = Cukup bebas · 4 = Bebas · 5 = Sangat bebas",
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sama sekali tidak bebas",
      maxLabel: "Sangat bebas",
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
    body: JSON.stringify(AGENCY_SURVEY_PAYLOAD),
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
