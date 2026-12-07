"use client";

export const PROGRESS_STORAGE_KEY = "threejs-wiki:progress:v1";
export const PROGRESS_EVENT = "threejs-wiki:progress-changed";

export type ProgressMap = Record<string, string>;

export function lessonKey(courseSlug: string, lessonId: string): string {
  return `${courseSlug}/${lessonId}`;
}

export function readProgress(): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const result: ProgressMap = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === "string") {
        result[k] = v;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function writeProgress(map: ProgressMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(map));
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  } catch {
    // Ignore storage quota or private mode errors.
  }
}

export function toggleLessonProgress(
  courseSlug: string,
  lessonId: string
): boolean {
  const key = lessonKey(courseSlug, lessonId);
  const current = readProgress();
  const next = { ...current };
  let isDone: boolean;

  if (key in next) {
    delete next[key];
    isDone = false;
  } else {
    next[key] = new Date().toISOString();
    isDone = true;
  }

  writeProgress(next);
  return isDone;
}
