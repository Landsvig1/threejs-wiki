import React from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { codeToHtml, bundledLanguages } from "shiki";

function extractCodeText(node: React.ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractCodeText).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractCodeText(node.props.children);
  }
  return "";
}

async function HighlightedPre({
  children,
}: React.ComponentPropsWithoutRef<"pre">) {
  let lang = "text";
  let code = "";

  if (
    React.isValidElement<{ className?: string; children?: React.ReactNode }>(
      children
    )
  ) {
    const className = children.props.className ?? "";
    const match = /language-([a-zA-Z0-9_-]+)/.exec(className);
    if (match?.[1]) {
      const candidate = match[1].toLowerCase();
      lang = candidate in bundledLanguages ? candidate : "text";
    }
    code = extractCodeText(children.props.children);
  } else {
    code = extractCodeText(children);
  }

  const trimmed = code.replace(/\n$/, "");
  const html = await codeToHtml(trimmed, {
    lang,
    themes: {
      light: "github-light",
      dark: "github-dark",
    },
  });

  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

export function MdxContent({ source }: { source: string }) {
  return (
    <div className="prose-doc">
      <MDXRemote
        source={source}
        components={{
          pre: HighlightedPre,
        }}
      />
    </div>
  );
}
