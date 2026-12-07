import Link from "next/link";
import { loadContent } from "@/lib/content";
import { PathCourseChain } from "@/components/paths-ui";

export default function HomePage() {
  const { wiki, courses, paths } = loadContent();

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">three.js wiki</h1>
        <p className="max-w-2xl text-[var(--muted)]">
          An open-source, version-pinned reference wiki for three.js (r187) and
          Blender (5.2.3 LTS), paired with structured courses built from the
          same pages.
        </p>
      </section>

      {paths.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight">Choose a path</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {paths.map((p) => (
              <li
                key={p.slug}
                className="space-y-3 rounded-lg border border-[var(--border)] p-4"
                data-testid={`path-card-${p.slug}`}
              >
                <div className="space-y-1">
                  <Link
                    href={`/paths/${p.slug}`}
                    className="font-medium hover:underline"
                  >
                    {p.title}
                  </Link>
                  <p className="text-xs text-[var(--muted)]">For: {p.audience}</p>
                  <p className="text-sm text-[var(--muted)]">{p.summary}</p>
                </div>
                <PathCourseChain
                  pathSlug={p.slug}
                  courses={p.courses.flatMap((cs) => {
                    const c = courses.find((x) => x.slug === cs);
                    return c
                      ? [
                          {
                            slug: c.slug,
                            title: c.title,
                            lessons: c.lessons.map((l) => ({
                              id: l.id,
                              title: l.title,
                            })),
                          },
                        ]
                      : [];
                  })}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Courses</h2>
          <span className="text-xs text-[var(--muted)]">
            {courses.length} {courses.length === 1 ? "course" : "courses"}
          </span>
        </div>
        {courses.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">No courses published yet.</p>
        ) : (
          <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
            {courses.map((course) => (
              <li key={course.slug} className="p-4">
                <Link
                  href={`/courses/${course.slug}`}
                  className="block space-y-1 group"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium group-hover:underline">
                      {course.title}
                    </span>
                    <span className="rounded bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--muted)]">
                      {course.level}
                    </span>
                    <span className="rounded bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--muted)]">
                      three {course.three}
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      {course.lessons.length}{" "}
                      {course.lessons.length === 1 ? "lesson" : "lessons"}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--muted)]">{course.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Wiki pages</h2>
          <Link
            href="/wiki"
            className="text-sm text-[var(--accent)] hover:underline"
          >
            Browse by tag
          </Link>
        </div>
        {wiki.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">
            No wiki pages published yet.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
            {wiki.map((page) => (
              <li key={page.slug} className="p-4">
                <Link
                  href={`/wiki/${page.slug}`}
                  className="block space-y-1 group"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium group-hover:underline">
                      {page.frontmatter.title}
                    </span>
                    <span className="rounded bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--muted)]">
                      three {page.frontmatter.three}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--muted)]">
                    {page.frontmatter.summary}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
