#!/usr/bin/env node

/**
 * Seeds "Women's Solo Masturbation & Sexual Wellness — Survei Kebiasaan Masturbasi Solo, Respons Tubuh, Relaksasi, dan Literasi Kesehatan Seksual Perempuan"
 * (4 sections, 15 questions) as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-womens-solo-masturbation-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

export const WOMENS_SOLO_MASTURBATION_PAYLOAD = {
  title:
    "Women's Solo Masturbation & Sexual Wellness — Survei Kebiasaan Masturbasi Solo, Respons Tubuh, Relaksasi, dan Literasi Kesehatan Seksual Perempuan",
  description: [
    "Masturbasi solo merupakan aktivitas ketika seseorang mengeksplorasi tubuhnya sendiri untuk mendapatkan kenikmatan seksual tanpa keterlibatan pasangan.",
    "Selain memberikan kenikmatan, masturbasi solo dapat menjadi salah satu cara untuk mengenali respons tubuh, memahami preferensi sentuhan, melepaskan ketegangan seksual, dan membantu sebagian perempuan merasa lebih rileks.",
    "Survei ini bertujuan memahami kebiasaan masturbasi solo perempuan, alasan melakukannya, fantasi, respons fisik, pengalaman orgasme, perubahan suasana hati, kualitas tidur, kebersihan, serta pengaruhnya terhadap pemahaman kebutuhan seksual bersama pasangan.",
    "Survei ditujukan kepada perempuan berusia minimal 18 tahun. Semua jawaban bersifat anonim dan sukarela. Tidak ada jawaban benar atau salah.",
  ].join("\n\n"),
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Kebiasaan dan Motivasi Masturbasi Solo" },
    { id: "sec_b", title: "Bagian B — Fantasi, Rangsangan, dan Respons Tubuh" },
    { id: "sec_c", title: "Bagian C — Orgasme, Suasana Hati, dan Relaksasi" },
    {
      id: "sec_d",
      title: "Bagian D — Kebersihan, Keamanan, dan Persiapan Hubungan Intim",
    },
  ],
  questions: [
    // Bagian A — Kebiasaan dan Motivasi Masturbasi Solo
    {
      type: "option_choice",
      sectionId: "sec_a",
      prompt:
        "Seberapa sering Anda melakukan masturbasi sendiri dalam 30 hari terakhir?",
      description: [
        "Petunjuk: Hitung aktivitas yang Anda lakukan sendiri tanpa keterlibatan pasangan.",
        "Info edukasi: Frekuensi masturbasi setiap orang berbeda. Tidak ada angka frekuensi yang wajib dianggap normal. Yang perlu diperhatikan adalah apabila kebiasaan tersebut mengganggu pekerjaan, istirahat, atau aktivitas sehari-hari.",
      ].join("\n"),
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak pernah",
        "1 kali dalam sebulan",
        "2–3 kali dalam sebulan",
        "1–2 kali seminggu",
        "3–4 kali seminggu",
        "5–6 kali seminggu",
        "Setiap hari",
        "Lebih dari sekali sehari",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Apa alasan yang biasanya membuat Anda ingin melakukan masturbasi sendiri?",
      description: [
        "Petunjuk: Pilih semua alasan yang sesuai dengan pengalaman pribadi Anda.",
        "Info edukasi: Masturbasi dapat membantu sebagian orang mengurangi stres, melepaskan ketegangan seksual, merasa lebih rileks, dan mengenali respons seksual tubuhnya.",
      ].join("\n"),
      required: true,
      allowOther: false,
      options: [
        "Merasakan hasrat atau gairah seksual",
        "Ingin merasakan kenikmatan seksual",
        "Ingin mencapai orgasme",
        "Ingin melepaskan ketegangan seksual",
        "Ingin merasa lebih rileks",
        "Membantu memperbaiki suasana hati",
        "Membantu lebih mudah tidur",
        "Ingin memahami respons tubuh sendiri",
        "Karena sedang memiliki fantasi seksual",
        "Karena sedang merasa bosan atau sendirian",
        "Karena penasaran dengan sensasi tubuh",
        "Tidak memiliki alasan tertentu",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Kapan Anda biasanya memiliki keinginan untuk melakukan masturbasi sendiri?",
      description: [
        "Petunjuk: Pilih semua waktu atau keadaan yang sesuai dengan kebiasaan Anda.",
        "Info edukasi: Hasrat seksual dapat muncul secara spontan atau dipengaruhi kondisi emosional, pikiran, hormon, dan rangsangan. Tidak semua orang memiliki pola waktu yang sama.",
      ].join("\n"),
      required: true,
      allowOther: false,
      options: [
        "Ketika sedang sendirian",
        "Sebelum tidur",
        "Setelah bangun tidur",
        "Ketika sedang bersantai",
        "Ketika sedang merasa bergairah",
        "Ketika memiliki fantasi seksual",
        "Ketika sedang stres atau banyak pikiran",
        "Menjelang atau selama menstruasi",
        "Ketika sedang bosan",
        "Ketika ingin memperbaiki suasana hati",
        "Tidak memiliki waktu khusus",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_a",
      prompt:
        "Bagaimana cara Anda biasanya melakukan eksplorasi seksual pribadi?",
      description: [
        "Petunjuk: Pilih cara yang pernah atau biasa Anda gunakan ketika sedang sendiri.",
        "Info edukasi: Setiap perempuan mempunyai respons dan preferensi tubuh yang berbeda. Mengenali bagian tubuh yang sensitif dapat membantu memahami kebutuhan dan kenyamanan pribadi.",
      ].join("\n"),
      required: true,
      allowOther: false,
      options: [
        "Menggunakan tangan atau jari",
        "Stimulasi pada area klitoris",
        "Stimulasi pada area vulva",
        "Menyentuh atau membelai payudara dan puting",
        "Menyentuh beberapa bagian tubuh yang sensitif",
        "Menggunakan vibrator",
        "Menggunakan sex toys lainnya",
        "Mengandalkan fantasi seksual tanpa stimulasi fisik",
        "Menggabungkan fantasi dengan stimulasi tubuh",
        "Cara lainnya",
        "Tidak melakukan masturbasi",
      ],
    },

    // Bagian B — Fantasi, Rangsangan, dan Respons Tubuh
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Bagian tubuh mana yang paling sering Anda stimulasi atau menjadi fokus ketika melakukan masturbasi?",
      description: [
        "Petunjuk: Pilih bagian tubuh yang paling sering menjadi fokus eksplorasi pribadi Anda.",
        "Info edukasi: Klitoris memiliki banyak ujung saraf dan berperan penting dalam kenikmatan seksual perempuan. Namun, tingkat sensitivitas dan preferensi stimulasi setiap perempuan berbeda.",
      ].join("\n"),
      required: true,
      allowOther: false,
      options: [
        "Klitoris",
        "Bibir vagina atau labia",
        "Area vulva",
        "Area lubang vagina",
        "Area sekitar vagina",
        "Area anus",
        "Payudara",
        "Puting",
        "Paha bagian dalam",
        "Perut atau pinggang",
        "Beberapa bagian tubuh sekaligus",
        "Tidak memiliki bagian tertentu yang menjadi fokus",
        "Tidak melakukan masturbasi",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Jenis sensasi atau stimulasi seperti apa yang paling Anda sukai ketika melakukan masturbasi sendiri?",
      description: [
        "Petunjuk: Pilih jenis sensasi yang paling nyaman atau menyenangkan bagi Anda.",
        "Info edukasi: Tidak ada satu jenis stimulasi yang cocok untuk semua perempuan. Kenyamanan, sensitivitas, dan preferensi pribadi dapat berbeda.",
      ].join("\n"),
      required: true,
      allowOther: false,
      options: [
        "Sentuhan lembut",
        "Sentuhan dengan tekanan tertentu",
        "Gerakan yang perlahan dan konsisten",
        "Gerakan yang berubah-ubah",
        "Stimulasi eksternal pada klitoris",
        "Stimulasi pada beberapa area tubuh sekaligus",
        "Stimulasi menggunakan vibrator",
        "Sensasi yang muncul ketika membayangkan fantasi seksual",
        "Kombinasi beberapa jenis stimulasi",
        "Masih mengeksplorasi preferensi sendiri",
        "Belum memiliki pengalaman",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa besar fantasi atau imajinasi seksual memengaruhi gairah Anda ketika melakukan masturbasi sendiri?",
      description: [
        "1 = Sama sekali tidak berpengaruh · 2 = Sedikit berpengaruh · 3 = Cukup berpengaruh · 4 = Berpengaruh · 5 = Sangat berpengaruh",
        "Petunjuk: Pertimbangkan apakah membayangkan adegan, sosok, atau pengalaman seksual tertentu membantu meningkatkan gairah Anda.",
        "Info edukasi: Gairah seksual tidak hanya berkaitan dengan respons fisik. Pikiran, fantasi, memori, dan emosi juga dapat berperan dalam munculnya rangsangan.",
      ].join("\n"),
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sama sekali tidak berpengaruh",
      maxLabel: "Sangat berpengaruh",
    },
    {
      type: "rating_scale",
      sectionId: "sec_b",
      prompt:
        "Seberapa mudah Anda merasa terangsang hanya dengan membayangkan fantasi seksual tanpa mendapatkan rangsangan fisik dari orang lain?",
      description: [
        "1 = Sangat sulit · 2 = Sulit · 3 = Cukup mudah · 4 = Mudah · 5 = Sangat mudah",
        "Petunjuk: Bayangkan ketika Anda sedang sendiri dan hanya menggunakan imajinasi tanpa aktivitas seksual bersama orang lain.",
        "Info edukasi: Respons gairah dapat berasal dari pikiran maupun rangsangan fisik. Sebagian orang mudah terangsang melalui fantasi, sementara sebagian lainnya lebih membutuhkan rangsangan fisik.",
      ].join("\n"),
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat sulit",
      maxLabel: "Sangat mudah",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Apa perubahan fisik yang biasanya Anda rasakan ketika mulai terangsang saat masturbasi sendiri?",
      description: [
        "Petunjuk: Pilih perubahan tubuh yang pernah Anda alami ketika mulai merasa bergairah.",
        "Info edukasi: Gairah seksual dapat memicu perubahan aliran darah, sensitivitas, denyut jantung, dan lubrikasi genital. Lubrikasi merupakan respons fisik dan tidak selalu menunjukkan keinginan seksual.",
      ].join("\n"),
      required: true,
      allowOther: false,
      options: [
        "Detak jantung meningkat",
        "Napas menjadi lebih cepat",
        "Tubuh terasa lebih hangat",
        "Area genital terasa lebih sensitif",
        "Mengalami lubrikasi atau pelumasan vagina",
        "Otot tubuh terasa lebih tegang",
        "Payudara atau puting lebih sensitif",
        "Merasakan sensasi berdebar",
        "Tidak merasakan perubahan fisik yang jelas",
        "Tidak melakukan masturbasi",
      ],
    },

    // Bagian C — Orgasme, Suasana Hati, dan Relaksasi
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt:
        "Seberapa sering Anda mencapai orgasme ketika melakukan masturbasi sendiri?",
      description: [
        "Petunjuk: Pilih sesuai pengalaman Anda, bukan berdasarkan seberapa sering Anda melakukan masturbasi.",
        "Info edukasi: Orgasme merupakan salah satu kemungkinan respons seksual, tetapi tidak harus selalu terjadi setiap kali masturbasi. Seseorang tetap dapat menikmati eksplorasi tubuh tanpa mencapai orgasme.",
      ].join("\n"),
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Tidak pernah",
        "Jarang",
        "Kadang-kadang",
        "Sering",
        "Hampir selalu",
        "Selalu",
        "Tidak melakukan masturbasi",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt:
        "Apa yang biasanya Anda rasakan setelah mencapai orgasme melalui masturbasi sendiri?",
      description: [
        "Petunjuk: Pilih semua perasaan yang pernah Anda alami setelah orgasme.",
        "Info edukasi: Orgasme berkaitan dengan perubahan zat kimia tubuh, termasuk pelepasan endorfin serta perubahan dopamin dan oksitosin. Respons ini dapat berkaitan dengan rasa nyaman, relaksasi, dan kepuasan. Efeknya berbeda pada setiap orang.",
      ].join("\n"),
      required: true,
      allowOther: false,
      options: [
        "Merasa lebih rileks",
        "Merasa senang atau bahagia",
        "Merasa puas",
        "Merasa lebih tenang",
        "Merasa mengantuk",
        "Merasa ketegangan berkurang",
        "Merasa lebih nyaman dengan tubuh sendiri",
        "Merasa biasa saja",
        "Merasa sedih atau bersalah",
        "Merasakan perubahan suasana hati lainnya",
        "Belum pernah mengalami orgasme",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_c",
      prompt:
        "Seberapa besar masturbasi solo membantu Anda merasa lebih rileks, mengurangi stres, atau memperbaiki suasana hati?",
      description: [
        "1 = Sama sekali tidak membantu · 2 = Sedikit membantu · 3 = Cukup membantu · 4 = Membantu · 5 = Sangat membantu",
        "Petunjuk: Pertimbangkan kondisi Anda sebelum dan sesudah masturbasi, seperti ketegangan pikiran, stres, perasaan bahagia, dan ketenangan.",
        "Info edukasi: Sebagian orang merasakan penurunan ketegangan dan perbaikan suasana hati setelah masturbasi atau orgasme. Namun, masturbasi bukan pengobatan untuk stres, kecemasan, atau depresi.",
      ].join("\n"),
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sama sekali tidak membantu",
      maxLabel: "Sangat membantu",
    },
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt: "Bagaimana pengaruh masturbasi solo terhadap kualitas tidur Anda?",
      description: [
        "Petunjuk: Jawab berdasarkan pengalaman Anda ketika melakukan masturbasi sebelum tidur.",
        "Info edukasi: Sebagian orang merasa lebih mudah tertidur setelah orgasme karena tubuh berada dalam keadaan lebih rileks. Namun, efek ini tidak dialami oleh semua orang.",
      ].join("\n"),
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Membantu saya lebih mudah tertidur",
        "Membuat tidur terasa lebih nyenyak",
        "Membantu tubuh lebih rileks sebelum tidur",
        "Tidak memberikan perubahan pada tidur",
        "Terkadang membuat saya lebih sulit tidur",
        "Pengaruhnya berbeda-beda",
        "Tidak pernah memperhatikan hubungannya",
        "Tidak melakukan masturbasi",
      ],
    },

    // Bagian D — Kebersihan, Keamanan, dan Persiapan Hubungan Intim
    {
      type: "multiple_choice",
      sectionId: "sec_d",
      prompt:
        "Kebiasaan kebersihan apa yang biasanya Anda lakukan saat melakukan masturbasi solo?",
      description: [
        "Petunjuk: Pilih semua kebiasaan yang benar-benar Anda lakukan.",
        "Info edukasi: Kebersihan tangan dan alat bantu seksual dapat membantu mengurangi risiko iritasi dan infeksi. Ikuti petunjuk pembersihan dari produsen sex toys dan gunakan pelumas yang sesuai dengan jenis alatnya.",
      ].join("\n"),
      required: true,
      allowOther: false,
      options: [
        "Mencuci tangan sebelum melakukan masturbasi",
        "Memastikan tangan dan kuku bersih",
        "Membersihkan sex toys sebelum digunakan",
        "Membersihkan sex toys setelah digunakan",
        "Menggunakan pelumas yang sesuai",
        "Menggunakan alat yang memang dirancang untuk penggunaan intim",
        "Menyimpan sex toys di tempat bersih dan pribadi",
        "Tidak menggunakan alat atau sex toys",
        "Belum memiliki kebiasaan kebersihan khusus",
        "Tidak melakukan masturbasi",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_d",
      prompt:
        "Apa pengaruh masturbasi solo terhadap kehidupan sehari-hari dan kesiapan Anda dalam hubungan intim bersama pasangan?",
      description: [
        "Petunjuk: Pilih semua pengaruh yang sesuai dengan pengalaman Anda, baik positif maupun negatif.",
        "Info edukasi: Masturbasi solo dapat membantu perempuan mengenali respons tubuh, bagian yang sensitif, serta jenis sentuhan, tekanan, dan ritme yang disukai. Pengetahuan ini dapat menjadi bekal untuk mengomunikasikan preferensi kepada pasangan sebelum atau selama hubungan intim. Masturbasi tidak harus dilakukan tepat sebelum hubungan seksual bisa di lakukan kapan saja.",
        "Selain itu, frekuensi masturbasi tidak ditentukan oleh satu angka normal. Hal yang lebih penting adalah keseimbangan dengan aktivitas sehari-hari, istirahat, hubungan, serta kenyamanan pribadi.",
      ].join("\n"),
      required: true,
      allowOther: false,
      options: [
        "Membantu saya mengenali bagian tubuh yang sensitif",
        "Membantu memahami jenis sentuhan yang saya sukai",
        "Membantu memahami tekanan dan ritme stimulasi yang nyaman",
        "Membantu saya mengetahui apa yang membuat saya mencapai orgasme",
        "Membuat saya lebih percaya diri mengenali kebutuhan seksual sendiri",
        "Membantu saya menjelaskan keinginan kepada pasangan",
        "Membantu saya lebih siap berkomunikasi sebelum berhubungan intim",
        "Membantu saya merasa lebih rileks dan mengurangi ketegangan",
        "Membantu memperbaiki suasana hati",
        "Tidak memberikan pengaruh terhadap hubungan intim bersama pasangan",
        "Terkadang membuat saya menunda pekerjaan atau tanggung jawab",
        "Pernah mengganggu waktu tidur atau aktivitas",
        "Saya merasa sulit mengendalikan kebiasaan tersebut",
        "Tidak melakukan masturbasi",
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
    body: JSON.stringify(WOMENS_SOLO_MASTURBATION_PAYLOAD),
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
