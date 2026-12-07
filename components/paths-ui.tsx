"use client";

import Link from "next/link";
import { lessonKey } from "@/lib/progress";
import { useProgressMap } from "@/components/progress-ui";

export interface PathCourseData {
  slug: string;
  title: string;
  lessons: { id: string; title: string }[];
}

function doneCount(course: PathCourseData, progress: Record<string, string>) {
  return course.lessons.filter((l) => lessonKey(course.slug, l.id) in progress)
    .length;
}

export function PathCourseChain({
  pathSlug,
  courses,
  detailed = false,
}: {
  pathSlug: string;
  courses: PathCourseData[];
  detailed?: boolean;
}) {
  const { mounted, progress } = useProgressMap();

  return (
    <ol
      className={
        detailed
          ? "divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]"
          : "space-y-1 text-sm"
      }
      data-testid={`path-chain-${pathSlug}`}
    >
      {courses.map((course, idx) => {
        const total = course.lessons.length;
        const done = mounted ? doneCount(course, progress) : 0;
        const lessonLabel = total === 1 ? "lesson" : "lessons";
        return (
          <li
            key={course.slug}
            className={detailed ? "p-4" : ""}
            data-testid={`path-course-${pathSlug}-${course.slug}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Link
                href={`/courses/${course.slug}`}
                className={
                  detailed
                    ? "font-medium hover:underline"
                    : "text-[var(--accent)] hover:underline"
                }
              >
                {idx + 1}. {course.title}
              </Link>
              <span className="text-xs text-[var(--muted)]">
                {detailed ? `${total} ${lessonLabel}, ` : ""}
                <span data-testid={`path-progress-${pathSlug}-${course.slug}`}>
                  {done}/{total}
                </span>{" "}
                done
              </span>
            </div>
            {detailed ? (
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full border border-[var(--border)] bg-[var(--surface)]">
                <div
                  className="h-full bg-[var(--accent)]"
                  style={{
                    width: `${total > 0 ? Math.round((done / total) * 100) : 0}%`,
                  }}
                />
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

export function PathContinue({ courses }: { courses: PathCourseData[] }) {
  const { mounted, progress } = useProgressMap();

  let next: { course: PathCourseData; lessonId: string; title: string } | null =
    null;
  let anyDone = false;
  for (const course of courses) {
    for (const lesson of course.lessons) {
      if (lessonKey(course.slug, lesson.id) in progress) {
        anyDone = true;
      } else if (!next) {
        next = { course, lessonId: lesson.id, title: lesson.title };
      }
    }
  }

  if (!mounted) {
    return <div className="h-10" data-testid="path-continue-placeholder" />;
  }

  if (!next) {
    return (
      <p className="text-sm font-medium" data-testid="path-complete">
        Path complete.
      </p>
    );
  }

  return (
    <Link
      href={`/courses/${next.course.slug}/${next.lessonId}`}
      data-testid="path-continue"
      className="inline-flex items-center rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-fg)] hover:opacity-90"
    >
      {anyDone ? "Continue" : "Start"}: {next.title}
    </Link>
  );
}
