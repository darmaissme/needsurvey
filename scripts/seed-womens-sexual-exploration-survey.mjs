#!/usr/bin/env node

/**
 * Seeds "Women's Sexual Exploration & Self-Discovery — Survei Pengalaman, Masturbasi Solo, Eksplorasi Seksual, dan Preferensi Perempuan"
 * (4 sections, 20 questions, with prominent top Reward & Honesty Notice + Completion Notice)
 * as DRAFT via POST /api/surveys (with automatic admin login).
 *
 * Usage:
 *   node scripts/seed-womens-sexual-exploration-survey.mjs https://needsurvey-lake.vercel.app
 */

const baseUrl = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const adminUsername = process.env.ADMIN_USERNAME || "admin";
const adminPassword = process.env.ADMIN_PASSWORD || "needsurvey2026";

export const WOMENS_SEXUAL_EXPLORATION_PAYLOAD = {
  title:
    "Women's Sexual Exploration & Self-Discovery — Survei Pengalaman, Masturbasi Solo, Eksplorasi Seksual, dan Preferensi Perempuan",
  description: [
    "Survei ini bertujuan memahami pengalaman seksual perempuan, khususnya fantasi pribadi, masturbasi solo, kebiasaan mengeksplorasi tubuh, preferensi aktivitas seksual, respons tubuh, dan pengalaman intim bersama pasangan.",
    "Pada survei ini, istilah masturbasi secara khusus merujuk pada aktivitas yang dilakukan sendiri ketika tidak bersama pasangan (bukan masturbasi bersama pasangan, bukan pasangan membantu melakukan masturbasi, dan bukan aktivitas seksual bersama orang lain).",
    "Survei ditujukan kepada perempuan berusia minimal 18 tahun. Jawaban bersifat anonim dan sukarela. Tidak ada jawaban yang lebih baik atau lebih buruk. Jawablah sesuai pengalaman dan keinginan pribadi Anda.",
  ].join("\n\n"),
  rewardNotice: {
    headline: "🚨 REWARD: 40 POINTS",
    subheadline: "HONEST ANSWERS REQUIRED",
    callToAction: "COMPLETE ALL 20 QUESTIONS TO EARN 40 POINTS!",
    body: "Please answer honestly based on your actual experiences, habits, and personal preferences.",
    warning:
      "WARNING: INCONSISTENT OR UNRELIABLE RESPONSES MAY BE FLAGGED FOR REVIEW.",
    note: "Your answers contribute to research quality. Please do not select answers just because you think they are expected.",
    disclaimer:
      "Peringatan otomatis hanya menunjukkan jawaban yang perlu ditinjau. Sistem tidak dapat memastikan kebohongan hanya berdasarkan pola jawaban.",
  },
  completionNotice: {
    heading: "SURVEY COMPLETION & REWARD",
    rewardLabel: "REWARD: 40 POINTS",
    message: [
      "Terima kasih telah berpartisipasi. Poin diberikan setelah survei selesai dan memenuhi ketentuan penyelesaian serta pemeriksaan kualitas jawaban.",
      "Kejujuran Anda membantu menghasilkan data penelitian yang lebih akurat dan bermanfaat.",
    ].join("\n\n"),
  },
  status: "draft",
  collectRespondentName: false,
  sections: [
    { id: "sec_a", title: "Bagian A — Personal Stories & Sexual Exploration" },
    {
      id: "sec_b",
      title: "Bagian B — Solo Masturbation & Personal Habits",
      description:
        "PENTING: Semua pertanyaan dalam bagian ini hanya membahas masturbasi yang dilakukan sendiri ketika Anda tidak sedang bersama pasangan (bukan masturbasi bersama pasangan, bukan pasangan membantu melakukan masturbasi, dan bukan aktivitas seksual bersama orang lain).",
    },
    { id: "sec_c", title: "Bagian C — Body Sensitivity & Sexual Preferences" },
    { id: "sec_d", title: "Bagian D — Relationship & Personal Preferences" },
  ],
  questions: [
    // Bagian A — Personal Stories & Sexual Exploration
    {
      type: "long_text",
      sectionId: "sec_a",
      prompt:
        "Apa yang Anda bayangkan saat melakukan masturbasi sendiri hingga merasa terangsang? Ceritakan dengan gaya Anda sendiri, seperti sedang bercerita tentang fantasi pribadi Anda.",
      description:
        "Petunjuk: Ceritakan apa yang muncul dalam pikiran, siapa atau apa yang dibayangkan, dan bagian mana yang paling membuat Anda bergairah. Khusus untuk masturbasi yang dilakukan sendiri tanpa pasangan.",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan fantasi pribadi Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_a",
      prompt:
        "Ceritakan adegan submissive apa yang pernah muncul dalam fantasi Anda. Ceritakan dengan jelas seperti sedang menceritakan sebuah adegan.",
      description:
        "Petunjuk: Misalnya fantasi roleplay antara orang dewasa yang saling menyetujui, dengan peran dominan dan submissive. Ceritakan alur, peran, dan bagian yang membuat fantasi tersebut menarik bagi Anda.",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan adegan fantasi Anda...",
    },
    {
      type: "long_text",
      sectionId: "sec_a",
      prompt:
        "Ketika sedang sendirian di rumah dan memiliki kesempatan untuk masturbasi karena sedang terangsang, bagaimana biasanya Anda mempersiapkan diri?",
      description:
        "Petunjuk: Misalnya mencari tempat pribadi, memastikan tidak terganggu, membaca konten sensual, membayangkan pengalaman intim, atau cara lain yang biasa Anda lakukan sendiri tanpa keterlibatan pasangan.",
      required: true,
      maxLength: 2500,
      placeholder: "Ceritakan persiapan Anda saat sendiri...",
    },
    {
      type: "long_text",
      sectionId: "sec_a",
      prompt:
        "Fantasi apa saja yang ingin Anda praktikkan tetapi masih ragu untuk melakukannya? Tuliskan minimal 3 jenis.",
      description:
        "Petunjuk: Sebutkan setidaknya tiga pengalaman atau aktivitas yang membuat Anda penasaran, tetapi masih memiliki keraguan untuk mencobanya.",
      required: true,
      maxLength: 2500,
      placeholder: "Tuliskan minimal 3 fantasi...",
    },
    {
      type: "long_text",
      sectionId: "sec_a",
      prompt:
        "Adegan atau aktivitas seksual apa yang paling ingin Anda rasakan sampai sekarang, tetapi masih ragu untuk melakukannya atau mengatakannya kepada pasangan? Sebutkan minimal 3.",
      description:
        "Petunjuk: Misalnya variasi seks oral, aktivitas seksual tertentu, atau pengalaman intim lain yang membuat Anda penasaran. Tuliskan tiga atau lebih berdasarkan keinginan pribadi.",
      required: true,
      maxLength: 2500,
      placeholder: "Tuliskan minimal 3 adegan atau aktivitas...",
    },

    // Bagian B — Solo Masturbation & Personal Habits
    {
      type: "option_choice",
      sectionId: "sec_b",
      prompt:
        "Kapan terakhir kali Anda melakukan masturbasi sendiri tanpa pasangan?",
      description:
        "Petunjuk: Hitung aktivitas masturbasi yang dilakukan sendiri tanpa keterlibatan pasangan (bukan bersama pasangan atau dibantu pasangan).",
      required: true,
      displayMode: "radio",
      allowOther: false,
      options: [
        "Hari ini",
        "Kemarin",
        "Dalam 2–7 hari terakhir",
        "Dalam 8–14 hari terakhir",
        "Dalam 15–30 hari terakhir",
        "Lebih dari satu bulan lalu",
        "Lebih dari tiga bulan lalu",
        "Lebih dari enam bulan lalu",
        "Belum pernah melakukan masturbasi sendiri",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Di mana biasanya Anda melakukan masturbasi sendiri ketika sedang tidak bersama pasangan?",
      description:
        "Petunjuk: Pilih tempat pribadi yang paling sering Anda gunakan ketika sedang sendiri tanpa keterlibatan pasangan.",
      required: true,
      allowOther: false,
      options: [
        "Di kamar tidur sendiri",
        "Di kamar mandi pribadi",
        "Di tempat tidur ketika sedang sendirian",
        "Di rumah ketika tidak ada orang lain",
        "Di penginapan atau hotel ketika sedang sendiri",
        "Di tempat pribadi lainnya",
        "Tidak memiliki tempat khusus",
        "Tidak ingin menjawab",
        "Tidak melakukan masturbasi",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Apa yang biasanya membuat Anda ingin melakukan masturbasi sendiri ketika tidak bersama pasangan?",
      description:
        "Petunjuk: Pilih semua alasan yang sesuai dengan pengalaman pribadi Anda saat melakukan masturbasi solo tanpa pasangan.",
      required: true,
      allowOther: false,
      options: [
        "Sedang merasa sangat bergairah",
        "Ingin mencapai orgasme",
        "Ingin merasakan kenikmatan pribadi",
        "Ingin melepaskan ketegangan seksual",
        "Sedang memiliki pikiran atau fantasi seksual",
        "Sedang stres atau banyak pikiran",
        "Ingin merasa lebih rileks",
        "Ingin memperbaiki suasana hati",
        "Sulit tidur atau ingin lebih mudah tidur",
        "Ingin memahami respons tubuh sendiri",
        "Merasa bosan",
        "Tidak memiliki alasan tertentu",
        "Tidak melakukan masturbasi",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Apa yang biasanya Anda lakukan ketika melakukan masturbasi sendiri tanpa pasangan?",
      description:
        "Petunjuk: Pilih aktivitas yang pernah atau biasa Anda lakukan ketika sedang sendiri tanpa keterlibatan pasangan.",
      required: true,
      allowOther: false,
      options: [
        "Membayangkan fantasi seksual",
        "Menggunakan tangan atau jari",
        "Stimulasi klitoris",
        "Menyentuh payudara atau puting",
        "Menyentuh area genital",
        "Menggunakan vibrator",
        "Menggunakan sex toys lainnya",
        "Membaca cerita atau melihat konten sensual",
        "Menggabungkan imajinasi dengan stimulasi tubuh",
        "Lainnya",
        "Tidak melakukan masturbasi",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_b",
      prompt:
        "Setelah melakukan masturbasi sendiri tanpa pasangan, apa yang biasanya Anda rasakan?",
      description:
        "Petunjuk: Pilih semua respons yang pernah Anda alami setelah masturbasi solo (tanpa pasangan).",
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
        "Merasa bersalah atau tidak nyaman",
        "Merasakan campuran beberapa perasaan",
      ],
    },

    // Bagian C — Body Sensitivity & Sexual Preferences
    {
      type: "multiple_choice",
      sectionId: "sec_c",
      prompt:
        "Bagian tubuh mana yang biasanya menjadi fokus stimulasi ketika Anda melakukan masturbasi sendiri?",
      description:
        "Petunjuk: Pilih area yang sesuai dengan pengalaman eksplorasi pribadi Anda saat masturbasi solo tanpa pasangan.",
      required: true,
      allowOther: false,
      options: [
        "Klitoris",
        "Tudung klitoris",
        "Bibir vagina bagian dalam",
        "Bibir vagina bagian luar",
        "Area lubang vagina",
        "Payudara",
        "Puting",
        "Paha bagian dalam",
        "Bokong",
        "Area anus",
        "Beberapa bagian tubuh sekaligus",
      ],
    },
    {
      type: "ranking",
      sectionId: "sec_c",
      prompt:
        "Apa urutan lima aktivitas seksual yang paling Anda sukai berdasarkan pengalaman nyata atau preferensi pribadi?",
      description:
        "Petunjuk: Pilih dan urutkan lima aktivitas berdasarkan tingkat kesukaan (tempatkan 5 teratas pada peringkat #1 hingga #5). Jangan memilih aktivitas yang belum pernah dialami hanya untuk memenuhi urutan.",
      required: true,
      options: [
        "Berciuman",
        "Foreplay",
        "Memberikan seks oral",
        "Menerima seks oral",
        "Penetrasi vaginal",
        "Aktivitas seksual anal",
        "Stimulasi klitoris",
        "Stimulasi payudara dan puting",
        "Sentuhan sensual",
        "Menggunakan sex toys",
        "Masturbasi solo",
        "Roleplay seksual",
      ],
    },
    {
      type: "ranking",
      sectionId: "sec_c",
      prompt:
        "Area intim mana yang paling sensitif ketika dicium atau mendapatkan stimulasi oral dari pasangan?",
      description:
        "Petunjuk: Urutkan berdasarkan sensitivitas yang benar-benar Anda rasakan dari pengalaman bersama pasangan (tempatkan 5 teratas pada peringkat #1 hingga #5).",
      required: true,
      options: [
        "Klitoris",
        "Tudung klitoris (clitoral hood)",
        "Bibir vagina bagian dalam (labia minora)",
        "Bibir vagina bagian luar (labia majora)",
        "Area lubang vagina",
        "Area vulva secara keseluruhan",
        "Perineum (area antara vagina dan anus)",
        "Area sekitar anus",
        "Beberapa area sekaligus",
        "Tidak ada bagian tertentu",
      ],
    },
    {
      type: "option_choice",
      sectionId: "sec_c",
      prompt:
        "Seberapa sering Anda mencapai orgasme ketika melakukan masturbasi sendiri tanpa pasangan?",
      description:
        "Petunjuk: Jawab berdasarkan pengalaman masturbasi solo (dilakukan sendiri tanpa pasangan), bukan hubungan seksual bersama pasangan.",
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
        "Apa yang biasanya Anda rasakan setelah melakukan masturbasi solo atau mencapai orgasme?",
      description:
        "Petunjuk: Pilih semua respons yang pernah Anda alami setelah masturbasi sendiri tanpa pasangan.",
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
        "Merasa bersalah atau tidak nyaman",
        "Merasakan campuran beberapa perasaan",
      ],
    },

    // Bagian D — Relationship & Personal Preferences
    {
      type: "rating_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa nyaman Anda membicarakan keinginan dan preferensi seksual pribadi kepada pasangan?",
      description: [
        "1 = Sangat tidak nyaman · 2 = Tidak nyaman · 3 = Cukup nyaman · 4 = Nyaman · 5 = Sangat nyaman",
        "Petunjuk: Pertimbangkan apakah Anda mudah menceritakan keinginan yang biasanya hanya disimpan sendiri.",
      ].join("\n"),
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sangat tidak nyaman",
      maxLabel: "Sangat nyaman",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_d",
      prompt:
        "Apa yang membuat Anda tertarik untuk menceritakan pengalaman atau preferensi seksual kepada pasangan?",
      description:
        "Petunjuk: Pilih semua alasan yang sesuai dengan pendapat Anda.",
      required: true,
      allowOther: false,
      options: [
        "Ingin pasangan lebih memahami kebutuhan saya",
        "Ingin meningkatkan komunikasi",
        "Ingin merasa lebih dekat secara emosional",
        "Ingin memperoleh pengalaman intim yang lebih menyenangkan",
        "Ingin saling memahami preferensi seksual",
        "Ingin mencoba variasi baru bersama pasangan",
        "Ingin merasa lebih percaya diri",
        "Tidak merasa perlu menceritakannya",
      ],
    },
    {
      type: "rating_scale",
      sectionId: "sec_d",
      prompt:
        "Seberapa besar pengalaman masturbasi solo membantu Anda mengenali hal-hal yang disukai tubuh sendiri?",
      description: [
        "1 = Sama sekali tidak membantu · 2 = Sedikit membantu · 3 = Cukup membantu · 4 = Membantu · 5 = Sangat membantu",
        "Petunjuk: Pertimbangkan pengetahuan tentang bagian tubuh sensitif, jenis sentuhan, tekanan, ritme, dan respons gairah dari masturbasi yang dilakukan sendiri tanpa pasangan.",
      ].join("\n"),
      required: true,
      minValue: 1,
      maxValue: 5,
      minLabel: "Sama sekali tidak membantu",
      maxLabel: "Sangat membantu",
    },
    {
      type: "multiple_choice",
      sectionId: "sec_d",
      prompt:
        "Apa yang paling ingin Anda eksplorasi atau pelajari lebih jauh mengenai kehidupan seksual pribadi?",
      description:
        "Petunjuk: Pilih semua topik yang benar-benar ingin Anda pelajari.",
      required: true,
      allowOther: false,
      options: [
        "Mengenali respons tubuh sendiri",
        "Memahami fantasi dan keinginan seksual",
        "Memahami gairah dan orgasme",
        "Mengenali bagian tubuh yang sensitif",
        "Masturbasi solo dan eksplorasi pribadi",
        "Memahami preferensi aktivitas intim",
        "Meningkatkan komunikasi dengan pasangan",
        "Meningkatkan kepercayaan diri seksual",
        "Memahami kesehatan dan kebersihan seksual",
        "Tidak ingin mengeksplorasi hal baru saat ini",
      ],
    },
    {
      type: "multiple_choice",
      sectionId: "sec_d",
      prompt:
        "Secara keseluruhan, apa yang paling Anda harapkan dari kehidupan seksual dan eksplorasi diri ke depannya?",
      description:
        "Petunjuk: Pilih semua harapan yang sesuai dengan kebutuhan pribadi Anda.",
      required: true,
      allowOther: false,
      options: [
        "Lebih memahami kebutuhan tubuh sendiri",
        "Lebih percaya diri dengan diri sendiri",
        "Lebih bebas menyampaikan keinginan",
        "Memiliki komunikasi yang lebih baik dengan pasangan",
        "Lebih memahami respons gairah dan orgasme",
        "Memiliki pengalaman intim yang lebih memuaskan",
        "Lebih memahami kesehatan seksual",
        "Lebih nyaman dalam mengeksplorasi diri",
        "Sudah merasa puas dengan kondisi saat ini",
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
    body: JSON.stringify(WOMENS_SEXUAL_EXPLORATION_PAYLOAD),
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
        hasRewardNotice: Boolean(data.survey.rewardNotice),
        hasCompletionNotice: Boolean(data.survey.completionNotice),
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
