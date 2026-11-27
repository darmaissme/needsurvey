import type { SavedSurveyRef } from "./types";

const STORAGE_KEY = "needsurvey_my_surveys_v1";

export function loadSavedSurveys(): SavedSurveyRef[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedSurveyRef[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSurveyToHistory(ref: SavedSurveyRef): SavedSurveyRef[] {
  const existing = loadSavedSurveys().filter((item) => item.id !== ref.id);
  const next = [ref, ...existing].slice(0, 50);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export function removeSurveyFromHistory(id: string): SavedSurveyRef[] {
  const next = loadSavedSurveys().filter((item) => item.id !== id);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}
