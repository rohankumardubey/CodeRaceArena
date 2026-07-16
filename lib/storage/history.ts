import type { RaceHistoryRecord } from "@/types/benchmark";

const KEY = "code-race-arena-history-v1";

export function readHistory(): RaceHistoryRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    localStorage.removeItem(KEY);
    return [];
  }
}

export function saveHistory(record: RaceHistoryRecord) {
  const next = [record, ...readHistory().filter((entry) => entry.id !== record.id)].slice(0, 50);
  localStorage.setItem(KEY, JSON.stringify(next));
}

export function deleteHistory(id: string) {
  localStorage.setItem(KEY, JSON.stringify(readHistory().filter((entry) => entry.id !== id)));
}

export function exportFile(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
