import Link from "next/link";
import type { Metadata } from "next";
import { getWikiPages, type WikiPage } from "@/lib/content";

export const metadata: Metadata = {
  title: "Wiki",
  description: "All three.js wiki pages grouped by tag.",
};

export default function WikiIndexPage() {
  const pages = getWikiPages();

  const grouped = new Map<string, WikiPage[]>();
  for (const page of pages) {
    const tags =
      page.frontmatter.tags.length > 0 ? page.frontmatter.tags : ["untagged"];
    for (const tag of tags) {
      const list = grouped.get(tag) ?? [];
      list.push(page);
      grouped.set(tag, list);
    }
  }

  const sortedTags = Array.from(grouped.keys()).sort((a, b) => {
    if (a === "untagged") return 1;
    if (b === "untagged") return -1;
    return a.localeCompare(b);
  });

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Wiki</h1>
        <p className="text-[var(--muted)]">
          Reference pages grouped by tag ({pages.length} total).
        </p>
      </div>

      {sortedTags.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          No wiki pages published yet.
        </p>
      ) : (
        <div className="space-y-8">
          {sortedTags.map((tag) => {
            const tagPages = grouped.get(tag) ?? [];
            return (
              <section key={tag} className="space-y-3">
                <h2 className="text-lg font-semibold tracking-tight border-b border-[var(--border)] pb-1">
                  {tag}
                </h2>
                <ul className="space-y-3">
                  {tagPages.map((page) => (
                    <li key={`${tag}-${page.slug}`}>
                      <Link
                        href={`/wiki/${page.slug}`}
                        className="block group space-y-0.5"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium group-hover:underline">
                            {page.frontmatter.title}
                          </span>
                          <span className="text-xs text-[var(--muted)]">
                            three {page.frontmatter.three} / verified{" "}
                            {page.frontmatter.verified}
                          </span>
                        </div>
                        <p className="text-sm text-[var(--muted)]">
                          {page.frontmatter.summary}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
