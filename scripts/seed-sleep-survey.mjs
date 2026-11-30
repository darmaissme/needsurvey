#!/usr/bin/env node

/**
 * Seeds "Survei Pengalaman dan Kebiasaan Tidur serta Bangun Tidur"
 * (3 sections, 10 questions) as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-sleep-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

export const SLEEP_SURVEY_PAYLOAD = {
  title: "Survei Pengalaman dan Kebiasaan Tidur serta Bangun Tidur",
  description:
    "Survei ini bertujuan mengetahui pola tidur, kebiasaan sebelum tidur, pengalaman selama tidur, serta aktivitas dan kondisi tubuh setelah bangun. Jawablah berdasarkan kebiasaan Anda sehari-hari, terutama selama satu bulan terakhir.",
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Kebiasaan Tidur" },
    { id: "sec_b", title: "Bagian B — Pengalaman Selama Tidur" },
    { id: "sec_c", title: "Bagian C — Kebiasaan Bangun Tidur" },
  ],
  questions: [
    // Bagian A — Kebiasaan Tidur
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt: "Biasanya pukul berapa Anda mulai tidur pada malam hari?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Sebelum pukul 20.00",
        "20.00–21.00",
        "21.00–22.00",
        "22.00–23.00",
        "23.00–00.00",
        "00.00–01.00",
        "01.00–02.00",
        "Setelah pukul 02.00",
        "Tidak memiliki jadwal tidur tetap",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt: "Berapa lama biasanya Anda tidur dalam satu malam?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Kurang dari 4 jam",
        "4–5 jam",
        "5–6 jam",
        "6–7 jam",
        "7–8 jam",
        "8–9 jam",
        "Lebih dari 9 jam",
        "Tidak menentu",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt: "Apa saja kebiasaan yang biasanya Anda lakukan sebelum tidur?",
      required: true,
      allowOther: false,
      options: [
        "Menggunakan HP atau media sosial",
        "Menonton film atau video",
        "Mendengarkan musik",
        "Membaca buku",
        "Bermain game",
        "Makan atau ngemil",
        "Minum susu atau minuman lainnya",
        "Mandi atau membersihkan diri",
        "Berdoa atau beribadah",
        "Berbicara atau mengobrol dengan pasangan",
        "Langsung tidur tanpa melakukan aktivitas tertentu",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Apa yang biasanya membuat Anda sulit tidur atau menunda waktu tidur?",
      required: true,
      allowOther: false,
      options: [
        "Terlalu asyik menggunakan HP",
        "Menonton film atau bermain game",
        "Banyak pikiran",
        "Stres atau masalah pekerjaan",
        "Kondisi kamar kurang nyaman",
        "Suara berisik",
        "Konsumsi kopi atau minuman berkafein",
        "Tidak merasa mengantuk",
        "Nyeri atau ketidaknyamanan tubuh",
        "Tidak memiliki masalah untuk tidur",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt: "Bagaimana kebiasaan tidur Anda pada siang hari?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak pernah tidur siang",
        "Tidur siang kurang dari 30 menit",
        "Tidur siang 30 menit–1 jam",
        "Tidur siang 1–2 jam",
        "Tidur siang lebih dari 2 jam",
        "Tidur siang hanya ketika merasa lelah",
        "Tidak memiliki jadwal tidur siang tetap",
      ],
    },

    // Bagian B — Pengalaman Selama Tidur
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Pengalaman apa saja yang pernah Anda alami ketika tidur?",
      required: true,
      allowOther: false,
      options: [
        "Bermimpi dan masih mengingat isi mimpi setelah bangun",
        "Mengalami mimpi buruk",
        "Terbangun beberapa kali saat malam",
        "Mengigau atau berbicara ketika tidur",
        "Mendengkur",
        "Mengalami sleep paralysis atau ketindihan",
        "Berkeringat saat tidur",
        "Terbangun karena merasa haus atau ingin buang air",
        "Tidur dengan sangat nyenyak tanpa gangguan",
        "Tidak menyadari atau tidak mengingat pengalaman saat tidur",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt: "Apa yang biasanya menyebabkan Anda terbangun pada malam hari?",
      required: true,
      allowOther: false,
      options: [
        "Ingin buang air kecil",
        "Merasa haus",
        "Suara atau kebisingan",
        "Mimpi buruk",
        "Merasa panas atau gerah",
        "Merasa dingin",
        "Pasangan atau orang lain membangunkan",
        "Sulit bernapas atau mendengkur",
        "Terbangun tanpa mengetahui penyebabnya",
        "Biasanya tidak terbangun sampai pagi",
      ],
    },

    // Bagian C — Kebiasaan Bangun Tidur
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt: "Biasanya pukul berapa Anda bangun tidur pada pagi hari?",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Sebelum pukul 04.00",
        "04.00–05.00",
        "05.00–06.00",
        "06.00–07.00",
        "07.00–08.00",
        "08.00–09.00",
        "09.00–10.00",
        "Setelah pukul 10.00",
        "Tidak memiliki jadwal bangun tetap",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt: "Apa yang biasanya Anda lakukan sesaat setelah bangun tidur?",
      required: true,
      allowOther: false,
      options: [
        "Langsung memeriksa HP",
        "Mematikan alarm dan tidur kembali",
        "Berdoa atau beribadah",
        "Minum air putih",
        "Pergi ke kamar mandi",
        "Mencuci muka atau menyikat gigi",
        "Mandi",
        "Melakukan peregangan",
        "Sarapan atau mencari makanan",
        "Mengobrol dengan pasangan atau keluarga",
        "Langsung memulai pekerjaan atau aktivitas",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt:
        "Bagaimana kondisi yang biasanya Anda rasakan ketika bangun tidur?",
      required: true,
      allowOther: false,
      options: [
        "Merasa segar dan bugar",
        "Merasa masih mengantuk",
        "Merasa lelah meskipun sudah tidur",
        "Merasa pusing atau sakit kepala",
        "Merasa pegal atau nyeri pada tubuh",
        "Merasa ingin tidur kembali",
        "Merasa bersemangat memulai hari",
        "Merasa suasana hati kurang baik",
        "Merasa sulit berkonsentrasi",
        "Kondisi berbeda-beda setiap hari",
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
    body: JSON.stringify(SLEEP_SURVEY_PAYLOAD),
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
