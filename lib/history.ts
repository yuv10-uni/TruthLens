import type { AnalysisResult } from "./types";

const KEY = "truthlens-history";
const MAX = 30;

export function loadHistory(): AnalysisResult[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function save(list: AnalysisResult[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  } catch {
    /* storage full or blocked: ignore, results still show on screen */
  }
}

export const addToHistory = (r: AnalysisResult) => save([r, ...loadHistory().filter((x) => x.id !== r.id)]);
export const getFromHistory = (id: string) => loadHistory().find((x) => x.id === id);
export const removeFromHistory = (id: string) => save(loadHistory().filter((x) => x.id !== id));
export const clearHistory = () => save([]);
