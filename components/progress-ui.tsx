"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  PROGRESS_EVENT,
  ProgressMap,
  lessonKey,
  readProgress,
  toggleLessonProgress,
} from "@/lib/progress";

export function useProgressMap(): { mounted: boolean; progress: ProgressMap } {
  const [mounted, setMounted] = useState(false);
  const [progress, setProgress] = useState<ProgressMap>({});

  useEffect(() => {
    setMounted(true);
    setProgress(readProgress());

    const sync = () => setProgress(readProgress());
    window.addEventListener(PROGRESS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return { mounted, progress };
}

export function CourseProgressBar({
  courseSlug,
  lessonIds,
}: {
  courseSlug: string;
  lessonIds: string[];
}) {
  const { mounted, progress } = useProgressMap();
  const total = lessonIds.length;
  const completed = mounted
    ? lessonIds.filter((id) => lessonKey(courseSlug, id) in progress).length
    : 0;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="space-y-1.5" data-testid="course-progress">
      <div className="flex items-center justify-between text-sm text-[var(--muted)]">
        <span>Progress</span>
        <span data-testid="course-progress-count">
          {mounted ? `${completed}/${total}` : `0/${total}`}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface)] border border-[var(--border)]">
        <div
          className="h-full bg-[var(--accent)]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export interface CourseLessonItem {
  id: string;
  title: string;
  goal: string;
}

export function CourseLessonList({
  courseSlug,
  lessons,
}: {
  courseSlug: string;
  lessons: CourseLessonItem[];
}) {
  const { mounted, progress } = useProgressMap();

  return (
    <ol className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
      {lessons.map((lesson, idx) => {
        const done = mounted && lessonKey(courseSlug, lesson.id) in progress;
        return (
          <li key={lesson.id} className="p-4">
            <Link
              href={`/courses/${courseSlug}/${lesson.id}`}
              className="flex items-start justify-between gap-4 group"
            >
              <div className="space-y-1">
                <div className="font-medium group-hover:underline">
                  {idx + 1}. {lesson.title}
                </div>
                <p className="text-sm text-[var(--muted)]">{lesson.goal}</p>
              </div>
              <span
                className={`mt-0.5 inline-flex h-6 min-w-6 items-center justify-center rounded border px-2 text-xs font-medium ${
                  done
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "border-[var(--border)] text-[var(--muted)]"
                }`}
                aria-label={done ? "Completed" : "Not completed"}
                data-testid={`lesson-tick-${lesson.id}`}
              >
                {mounted ? (done ? "✓" : "") : ""}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function MarkDoneButton({
  courseSlug,
  lessonId,
}: {
  courseSlug: string;
  lessonId: string;
}) {
  const { mounted, progress } = useProgressMap();
  const done = mounted && lessonKey(courseSlug, lessonId) in progress;

  return (
    <button
      type="button"
      onClick={() => toggleLessonProgress(courseSlug, lessonId)}
      disabled={!mounted}
      data-testid="mark-done-button"
      aria-pressed={done}
      className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium cursor-pointer disabled:opacity-50 ${
        done
          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
          : "border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] hover:border-[var(--fg)]"
      }`}
    >
      <span>{mounted && done ? "✓ Done" : "Mark done"}</span>
    </button>
  );
}
