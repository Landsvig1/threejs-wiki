import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getWikiPage, getWikiPages } from "@/lib/content";
import { MdxContent } from "@/lib/mdx";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getWikiPages().map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getWikiPage(slug);
  if (!page) {
    return { title: "Not found" };
  }
  return {
    title: page.frontmatter.title,
    description: page.frontmatter.summary,
  };
}

export default async function WikiPageView({ params }: PageProps) {
  const { slug } = await params;
  const allPages = getWikiPages();
  const page = allPages.find((p) => p.slug === slug);

  if (!page) {
    notFound();
  }

  const repoUrl = (
    process.env.NEXT_PUBLIC_REPO_URL || "https://github.com/Landsvig1/threejs-wiki"
  ).replace(/\/$/, "");
  const editUrl = `${repoUrl}/edit/main/content/wiki/${page.slug}.mdx`;

  const pageMap = new Map(allPages.map((p) => [p.slug, p]));

  return (
    <article className="space-y-8">
      <header className="space-y-3 border-b border-[var(--border)] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-[var(--surface)] px-2 py-0.5 font-medium text-[var(--fg)]">
              three {page.frontmatter.three} / verified{" "}
              {page.frontmatter.verified}
            </span>
            {page.frontmatter.blender && (
              <span className="rounded bg-[var(--surface)] px-2 py-0.5">
                blender {page.frontmatter.blender}
              </span>
            )}
            {page.frontmatter.tags.map((tag) => (
              <span
                key={tag}
                className="rounded border border-[var(--border)] px-2 py-0.5"
              >
                {tag}
              </span>
            ))}
          </div>
          <a
            href={editUrl}
            target="_blank"
            rel="noreferrer"
            className="hover:text-[var(--fg)] hover:underline"
          >
            Edit on GitHub
          </a>
        </div>

        <h1 className="text-3xl font-bold tracking-tight">
          {page.frontmatter.title}
        </h1>
        <p className="text-base text-[var(--muted)]">
          {page.frontmatter.summary}
        </p>
      </header>

      <MdxContent source={page.content} />

      {page.frontmatter.related.length > 0 && (
        <section className="space-y-2 border-t border-[var(--border)] pt-6">
          <h2 className="text-base font-semibold">Related</h2>
          <ul className="flex flex-wrap gap-3 text-sm">
            {page.frontmatter.related.map((relSlug) => {
              const target = pageMap.get(relSlug);
              return (
                <li key={relSlug}>
                  {target ? (
                    <Link
                      href={`/wiki/${relSlug}`}
                      className="text-[var(--accent)] hover:underline"
                    >
                      {target.frontmatter.title}
                    </Link>
                  ) : (
                    <span className="text-[var(--muted)]">{relSlug}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="space-y-2 border-t border-[var(--border)] pt-6">
        <h2 className="text-base font-semibold">Sources</h2>
        <ul className="list-disc pl-5 space-y-1 text-sm">
          {page.frontmatter.sources.map((src) => (
            <li key={src.url}>
              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--accent)] hover:underline"
              >
                {src.title}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
