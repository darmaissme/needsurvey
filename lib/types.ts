export type QuestionType =
  | "option_choice"
  | "multiple_choice"
  | "binary_choice"
  | "likert_scale"
  | "rating_scale"
  | "percentage_scale"
  | "numeric_input"
  | "short_text"
  | "long_text"
  | "date_input"
  | "matrix_scale"
  | "ranking";

export type QuestionCategory =
  | "pilihan"
  | "skala"
  | "input"
  | "terstruktur";

export interface SurveySection {
  id: string;
  title: string;
  description?: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  description?: string;
  required: boolean;
  sectionId?: string;
  // Choice & Likert & Ranking options
  options?: string[];
  displayMode?: "radio" | "dropdown";
  allowOther?: boolean;
  minSelect?: number;
  maxSelect?: number;
  // Binary choice labels
  yesLabel?: string;
  noLabel?: string;
  // Likert N/A option
  allowNA?: boolean;
  naLabel?: string;
  // Scale & Numeric settings
  minLabel?: string;
  maxLabel?: string;
  minValue?: number;
  maxValue?: number;
  step?: number;
  unit?: string;
  decimals?: number;
  // Text settings
  placeholder?: string;
  maxLength?: number;
  // Date settings
  minDate?: string;
  maxDate?: string;
  // Matrix / Grid settings
  rows?: string[];
  columns?: string[];
}

export type SurveyStatus = "draft" | "active" | "closed";

export interface SurveyRewardNotice {
  headline: string;
  subheadline?: string;
  callToAction?: string;
  body?: string;
  warning?: string;
  note?: string;
  disclaimer?: string;
}

export interface SurveyCompletionNotice {
  heading: string;
  rewardLabel?: string;
  message: string;
}

export interface Survey {
  id: string;
  adminToken: string;
  title: string;
  description: string;
  rewardNotice?: SurveyRewardNotice;
  completionNotice?: SurveyCompletionNotice;
  sections?: SurveySection[];
  questions: Question[];
  status?: SurveyStatus;
  collectRespondentName?: boolean;
  createdAt: string;
}

export type PublicSurvey = Omit<Survey, "adminToken">;

export type AnswerValue = string | string[] | number | Record<string, string>;

export interface SurveyResponse {
  id: string;
  surveyId: string;
  submissionKey?: string;
  respondentName?: string;
  answers: Record<string, AnswerValue>;
  submittedAt: string;
}

export type StorageMode = "upstash" | "local-file" | "vercel-tmp";

export interface OptionStat {
  option: string;
  count: number;
  percentage: number;
  numericValue?: number;
}

export interface PercentageBucket {
  label: string;
  range: [number, number];
  count: number;
  percentage: number;
}

export interface NumericStats {
  mean: number;
  median: number;
  mode: number[];
  stdDev: number;
  min: number;
  max: number;
  unit?: string;
}

export interface MatrixRowStat {
  row: string;
  totalAnswered: number;
  columns: OptionStat[];
}

export interface RankingOptionStat {
  option: string;
  averageRank: number;
  firstPlaceCount: number;
  totalRanked: number;
  rankCounts: number[];
}

export interface QuestionSummary {
  questionId: string;
  variableCode: string;
  type: QuestionType;
  prompt: string;
  totalAnswered: number;
  modeLabels?: string[];
  optionStats?: OptionStat[];
  numericStats?: NumericStats;
  percentageStats?: {
    average: number;
    min: number;
    max: number;
    median: number;
    mode?: number[];
    stdDev?: number;
    buckets: PercentageBucket[];
  };
  matrixStats?: MatrixRowStat[];
  rankingStats?: RankingOptionStat[];
  textSamples?: string[];
}

export interface DataDictionaryEntry {
  variableName: string;
  questionId: string;
  type: QuestionType;
  typeLabel: string;
  dataType: string;
  label: string;
  answerCodes: string;
  unit: string;
  required: boolean;
}

export interface SavedSurveyRef {
  id: string;
  adminToken: string;
  title: string;
  createdAt: string;
}
