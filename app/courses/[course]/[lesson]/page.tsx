import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadContent } from "@/lib/content";
import { MdxContent } from "@/lib/mdx";
import { MarkDoneButton } from "@/components/progress-ui";

type PageProps = {
  params: Promise<{ course: string; lesson: string }>;
};

export function generateStaticParams() {
  const { courses } = loadContent();
  const params: { course: string; lesson: string }[] = [];
  for (const course of courses) {
    for (const lesson of course.lessons) {
      params.push({ course: course.slug, lesson: lesson.id });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { course: courseSlug, lesson: lessonId } = await params;
  const { courses } = loadContent();
  const course = courses.find((c) => c.slug === courseSlug);
  const lesson = course?.lessons.find((l) => l.id === lessonId);
  if (!course || !lesson) {
    return { title: "Lesson not found" };
  }
  return {
    title: `${lesson.title} (${course.title})`,
    description: lesson.goal,
  };
}

export default async function CourseLessonPage({ params }: PageProps) {
  const { course: courseSlug, lesson: lessonId } = await params;
  const { courses, wiki } = loadContent();

  const course = courses.find((c) => c.slug === courseSlug);
  if (!course) {
    notFound();
  }

  const lessonIndex = course.lessons.findIndex((l) => l.id === lessonId);
  if (lessonIndex === -1) {
    notFound();
  }

  const lesson = course.lessons[lessonIndex];
  const wikiPage = wiki.find((p) => p.slug === lesson.page);
  if (!wikiPage) {
    notFound();
  }

  const prevLesson = lessonIndex > 0 ? course.lessons[lessonIndex - 1] : null;
  const nextLesson =
    lessonIndex < course.lessons.length - 1
      ? course.lessons[lessonIndex + 1]
      : null;

  return (
    <article className="space-y-8">
      <nav className="text-sm text-[var(--muted)]">
        <Link href={`/courses/${course.slug}`} className="hover:underline">
          {course.title}
        </Link>{" "}
        /{" "}
        <span>
          Lesson {lessonIndex + 1} of {course.lessons.length}
        </span>
      </nav>

      <header className="space-y-3 border-b border-[var(--border)] pb-6">
        <h1 className="text-3xl font-bold tracking-tight">{lesson.title}</h1>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 text-sm">
          <span className="font-semibold">Goal: </span>
          <span>{lesson.goal}</span>
        </div>
        <div className="text-xs text-[var(--muted)]">
          Source wiki page:{" "}
          <Link
            href={`/wiki/${wikiPage.slug}`}
            className="text-[var(--accent)] hover:underline"
          >
            {wikiPage.frontmatter.title}
          </Link>{" "}
          (three {wikiPage.frontmatter.three} / verified{" "}
          {wikiPage.frontmatter.verified})
        </div>
      </header>

      <section>
        <MdxContent source={wikiPage.content} />
      </section>

      <section className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold tracking-tight">Exercise</h2>
          <p className="text-sm leading-relaxed">{lesson.exercise}</p>
        </div>

        <div className="space-y-2 border-t border-[var(--border)] pt-4">
          <h3 className="text-sm font-semibold">Self-check</h3>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            {lesson.check.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="border-t border-[var(--border)] pt-4">
          <MarkDoneButton courseSlug={course.slug} lessonId={lesson.id} />
        </div>
      </section>

      <nav className="flex items-center justify-between border-t border-[var(--border)] pt-6 text-sm">
        <div>
          {prevLesson ? (
            <Link
              href={`/courses/${course.slug}/${prevLesson.id}`}
              className="text-[var(--accent)] hover:underline"
            >
              Previous: {prevLesson.title}
            </Link>
          ) : (
            <span className="text-[var(--muted)]">Start of course</span>
          )}
        </div>
        <div>
          {nextLesson ? (
            <Link
              href={`/courses/${course.slug}/${nextLesson.id}`}
              className="text-[var(--accent)] hover:underline"
            >
              Next: {nextLesson.title}
            </Link>
          ) : (
            <Link
              href={`/courses/${course.slug}`}
              className="text-[var(--accent)] hover:underline"
            >
              Back to course overview
            </Link>
          )}
        </div>
      </nav>
    </article>
  );
}
