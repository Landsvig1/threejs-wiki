import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "three.js wiki",
    template: "%s | three.js wiki",
  },
  description:
    "Open-source, version-pinned three.js reference wiki and structured courses.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-[var(--border)]">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
            <Link
              href="/"
              className="font-semibold tracking-tight hover:underline"
            >
              three.js wiki
            </Link>
            <nav className="flex items-center gap-5 text-sm text-[var(--muted)]">
              <Link href="/" className="hover:text-[var(--fg)]">
                Home
              </Link>
              <Link href="/wiki" className="hover:text-[var(--fg)]">
                Wiki
              </Link>
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
          {children}
        </main>

        <footer className="border-t border-[var(--border)] text-xs text-[var(--muted)]">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6">
            <span>three.js wiki (r187)</span>
            <span>Code: MIT. Content: CC BY 4.0.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
