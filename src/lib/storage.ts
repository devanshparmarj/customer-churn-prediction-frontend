import { StoredPrediction } from "../types";

const STORAGE_KEY = "churn_predictions";
const API_URL_KEY = "api_base_url";

export function getPredictions(): StoredPrediction[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    return [];
  }
}

export function savePrediction(prediction: StoredPrediction): void {
  const current = getPredictions();
  localStorage.setItem(STORAGE_KEY, JSON.stringify([prediction, ...current]));
}

export function clearPredictions(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function getApiBaseUrl(): string {
  return localStorage.getItem(API_URL_KEY) || "";
}

export const DEFAULT_API_FALLBACK = "http://127.0.0.1:8000";

export function setApiBaseUrl(url: string): void {
  localStorage.setItem(API_URL_KEY, url);
}
