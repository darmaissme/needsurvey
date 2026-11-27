export type QuestionType =
  | "option_choice"
  | "multiple_choice"
  | "percentage_scale";

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  description?: string;
  required: boolean;
  options?: string[];
  minLabel?: string;
  maxLabel?: string;
  step?: number;
}

export interface Survey {
  id: string;
  adminToken: string;
  title: string;
  description: string;
  questions: Question[];
  createdAt: string;
}

export type PublicSurvey = Omit<Survey, "adminToken">;

export type AnswerValue = string | string[] | number;

export interface SurveyResponse {
  id: string;
  surveyId: string;
  respondentName?: string;
  answers: Record<string, AnswerValue>;
  submittedAt: string;
}

export type StorageMode = "upstash" | "local-file" | "vercel-tmp";

export interface OptionStat {
  option: string;
  count: number;
  percentage: number;
}

export interface PercentageBucket {
  label: string;
  range: [number, number];
  count: number;
  percentage: number;
}

export interface QuestionSummary {
  questionId: string;
  type: QuestionType;
  prompt: string;
  totalAnswered: number;
  optionStats?: OptionStat[];
  percentageStats?: {
    average: number;
    min: number;
    max: number;
    median: number;
    buckets: PercentageBucket[];
  };
}

export interface SavedSurveyRef {
  id: string;
  adminToken: string;
  title: string;
  createdAt: string;
}
