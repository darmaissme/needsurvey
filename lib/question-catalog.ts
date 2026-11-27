import type { QuestionCategory, QuestionType } from "./types";

export interface QuestionCatalogItem {
  type: QuestionType;
  code: string;
  category: QuestionCategory;
  label: string;
  shortLabel: string;
  dataType: string;
  description: string;
}

export const QUESTION_CATEGORIES: Array<{
  id: QuestionCategory;
  label: string;
}> = [
  { id: "pilihan", label: "A. Pilihan Jawaban" },
  { id: "skala", label: "B. Pengukuran Skala" },
  { id: "input", label: "C. Input Numerik & Teks" },
  { id: "terstruktur", label: "D. Pengukuran Terstruktur" },
];

export const QUESTION_CATALOG: QuestionCatalogItem[] = [
  {
    type: "option_choice",
    code: "01",
    category: "pilihan",
    label: "Pilihan Tunggal (Single Choice)",
    shortLabel: "Pilihan Tunggal",
    dataType: "Nominal (String)",
    description: "Memilih tepat satu jawaban (radio atau dropdown).",
  },
  {
    type: "multiple_choice",
    code: "02",
    category: "pilihan",
    label: "Pilihan Ganda (Multiple Choice)",
    shortLabel: "Pilihan Ganda",
    dataType: "Nominal Multi-Select (String[])",
    description: "Memilih satu atau lebih jawaban dengan batas opsional.",
  },
  {
    type: "binary_choice",
    code: "03",
    category: "pilihan",
    label: "Ya / Tidak (Binary Choice)",
    shortLabel: "Ya / Tidak",
    dataType: "Dikotomis (String)",
    description: "Dua pilihan tegas yang labelnya dapat disesuaikan.",
  },
  {
    type: "likert_scale",
    code: "04",
    category: "skala",
    label: "Skala Likert (Likert Scale)",
    shortLabel: "Skala Likert",
    dataType: "Ordinal (1–N + Label)",
    description: "Kategori berurutan dengan bobot numerik & opsi N/A.",
  },
  {
    type: "rating_scale",
    code: "05",
    category: "skala",
    label: "Skala Penilaian (Rating Scale)",
    shortLabel: "Skala Penilaian",
    dataType: "Interval (Integer)",
    description: "Rentang nilai angka terstruktur (mis. 1–5 atau 0–10).",
  },
  {
    type: "percentage_scale",
    code: "06",
    category: "skala",
    label: "Skala Persentase (0%–100%)",
    shortLabel: "Skala Persen",
    dataType: "Rasio (0–100%)",
    description: "Pengukuran persentase 0%–100% dengan distribusi kuintil.",
  },
  {
    type: "numeric_input",
    code: "07",
    category: "input",
    label: "Input Numerik (Numeric Input)",
    shortLabel: "Input Numerik",
    dataType: "Numerik (Number)",
    description: "Angka langsung dengan satuan, rentang, dan desimal.",
  },
  {
    type: "short_text",
    code: "08",
    category: "input",
    label: "Jawaban Singkat (Short Text)",
    shortLabel: "Teks Singkat",
    dataType: "Teks Singkat (String)",
    description: "Isian teks satu baris dengan batas karakter.",
  },
  {
    type: "long_text",
    code: "09",
    category: "input",
    label: "Jawaban Panjang (Long Text)",
    shortLabel: "Teks Panjang",
    dataType: "Teks Deskriptif (String)",
    description: "Area teks multi-baris untuk keterangan mendalam.",
  },
  {
    type: "date_input",
    code: "10",
    category: "terstruktur",
    label: "Tanggal (Date Input)",
    shortLabel: "Tanggal",
    dataType: "Tanggal (ISO YYYY-MM-DD)",
    description: "Pemilihan tanggal dengan batas minimum & maksimum.",
  },
  {
    type: "matrix_scale",
    code: "11",
    category: "terstruktur",
    label: "Matriks Skala (Matrix / Grid)",
    shortLabel: "Matriks Skala",
    dataType: "Matriks Ordinal (Row → Col)",
    description: "Beberapa pernyataan dinilai dengan skala kolom yang sama.",
  },
  {
    type: "ranking",
    code: "12",
    category: "terstruktur",
    label: "Pemeringkatan (Ranking)",
    shortLabel: "Pemeringkatan",
    dataType: "Ordinal Urutan (String[])",
    description: "Mengurutkan pilihan berdasarkan prioritas tanpa duplikasi.",
  },
];

export const QUESTION_CATALOG_MAP: Record<QuestionType, QuestionCatalogItem> =
  Object.fromEntries(
    QUESTION_CATALOG.map((item) => [item.type, item])
  ) as Record<QuestionType, QuestionCatalogItem>;

export const VALID_QUESTION_TYPES = new Set<QuestionType>(
  QUESTION_CATALOG.map((item) => item.type)
);

export const DEFAULT_LIKERT_OPTIONS = [
  "Sangat Tidak Setuju",
  "Tidak Setuju",
  "Netral",
  "Setuju",
  "Sangat Setuju",
];

export const DEFAULT_MATRIX_COLUMNS = [
  "Sangat Tidak Setuju",
  "Tidak Setuju",
  "Netral",
  "Setuju",
  "Sangat Setuju",
];
