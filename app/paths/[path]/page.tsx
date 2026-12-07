import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadContent } from "@/lib/content";
import { PathContinue, PathCourseChain } from "@/components/paths-ui";

type PageProps = {
  params: Promise<{ path: string }>;
};

export function generateStaticParams() {
  return loadContent().paths.map((p) => ({ path: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { path: slug } = await params;
  const found = loadContent().paths.find((p) => p.slug === slug);
  if (!found) {
    return { title: "Path not found" };
  }
  return { title: found.title, description: found.summary };
}

export default async function PathPage({ params }: PageProps) {
  const { path: slug } = await params;
  const { paths, courses } = loadContent();
  const learningPath = paths.find((p) => p.slug === slug);

  if (!learningPath) {
    notFound();
  }

  const chain = learningPath.courses.flatMap((cs) => {
    const course = courses.find((c) => c.slug === cs);
    return course
      ? [
          {
            slug: course.slug,
            title: course.title,
            lessons: course.lessons.map((l) => ({ id: l.id, title: l.title })),
          },
        ]
      : [];
  });

  return (
    <div className="space-y-8">
      <div className="text-sm text-[var(--muted)]">
        <Link href="/" className="hover:underline">
          Home
        </Link>{" "}
        / <span>{learningPath.title}</span>
      </div>

      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">
          {learningPath.title}
        </h1>
        <p className="text-[var(--muted)]">{learningPath.summary}</p>
        <p className="text-sm text-[var(--muted)]">
          For: {learningPath.audience}
        </p>
      </header>

      <PathContinue courses={chain} />

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">Courses</h2>
        <PathCourseChain pathSlug={learningPath.slug} courses={chain} detailed />
      </section>
    </div>
  );
}
