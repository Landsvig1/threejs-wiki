import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCourse, getCourses, getPaths } from "@/lib/content";
import { CourseLessonList, CourseProgressBar } from "@/components/progress-ui";

type PageProps = {
  params: Promise<{ course: string }>;
};

export function generateStaticParams() {
  return getCourses().map((c) => ({ course: c.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { course: courseSlug } = await params;
  const course = getCourse(courseSlug);
  if (!course) {
    return { title: "Course not found" };
  }
  return {
    title: course.title,
    description: course.summary,
  };
}

export default async function CourseOverviewPage({ params }: PageProps) {
  const { course: courseSlug } = await params;
  const course = getCourse(courseSlug);

  if (!course) {
    notFound();
  }

  const partOf = getPaths().filter((p) => p.courses.includes(course.slug));

  return (
    <div className="space-y-8">
      <div className="text-sm text-[var(--muted)]">
        <Link href="/" className="hover:underline">
          Home
        </Link>{" "}
        / <span>{course.title}</span>
      </div>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
          <span className="rounded bg-[var(--surface)] px-2 py-0.5 font-medium text-[var(--fg)]">
            {course.level}
          </span>
          <span className="rounded bg-[var(--surface)] px-2 py-0.5">
            three {course.three}
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{course.title}</h1>
        <p className="text-[var(--muted)]">{course.summary}</p>
        {partOf.length > 0 ? (
          <p className="text-sm text-[var(--muted)]" data-testid="part-of">
            Part of:{" "}
            {partOf.map((p, i) => (
              <span key={p.slug}>
                {i > 0 ? ", " : ""}
                <Link
                  href={`/paths/${p.slug}`}
                  className="text-[var(--accent)] hover:underline"
                >
                  {p.title}
                </Link>
              </span>
            ))}
          </p>
        ) : null}
      </header>

      <CourseProgressBar
        courseSlug={course.slug}
        lessonIds={course.lessons.map((l) => l.id)}
      />

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">Lessons</h2>
        <CourseLessonList
          courseSlug={course.slug}
          lessons={course.lessons.map((l) => ({
            id: l.id,
            title: l.title,
            goal: l.goal,
          }))}
        />
      </section>
    </div>
  );
}
