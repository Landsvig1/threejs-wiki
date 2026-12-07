import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { loadContent } from "../lib/content";

const tempDirs: string[] = [];

function makeTempContentDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tjs-wiki-test-"));
  fs.mkdirSync(path.join(dir, "wiki"), { recursive: true });
  fs.mkdirSync(path.join(dir, "courses"), { recursive: true });
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("loadContent", () => {
  it("accepts the test fixtures", () => {
    const fixturesDir = path.resolve(process.cwd(), "tests/fixtures/content");
    const result = loadContent(fixturesDir);

    expect(result.wiki).toHaveLength(2);
    expect(result.courses).toHaveLength(2);
    expect(result.courses[0].slug).toBe("foundations");
    expect(result.courses[0].lessons).toHaveLength(2);
  });

  it("rejects a wiki page missing the three field", () => {
    const dir = makeTempContentDir();
    fs.writeFileSync(
      path.join(dir, "wiki", "missing-three.mdx"),
      `---
title: Missing three field
summary: This page omits the required three field.
verified: 2026-12-06
sources:
  - title: three.js docs
    url: https://threejs.org/docs/
---

## Mental model

Test body.
`,
      "utf8"
    );

    expect(() => loadContent(dir)).toThrow(/missing-three\.mdx/i);
  });

  it("rejects a course referencing an unknown wiki page", () => {
    const dir = makeTempContentDir();
    fs.mkdirSync(path.join(dir, "courses", "broken-course"), {
      recursive: true,
    });
    fs.writeFileSync(
      path.join(dir, "courses", "broken-course", "course.json"),
      JSON.stringify({
        slug: "broken-course",
        title: "Broken Course",
        summary: "References a nonexistent page.",
        level: "beginner",
        three: "r187",
        lessons: [
          {
            id: "lesson-1",
            title: "Lesson 1",
            page: "does-not-exist",
            goal: "Learn something.",
            exercise: "Do something.",
            check: ["Did it work?"],
          },
        ],
      }),
      "utf8"
    );

    expect(() => loadContent(dir)).toThrow(/does-not-exist/);
  });

  it("rejects a course with duplicate lesson ids", () => {
    const dir = makeTempContentDir();
    fs.writeFileSync(
      path.join(dir, "wiki", "valid-page.mdx"),
      `---
title: Valid page
summary: A valid wiki page.
three: r187
verified: 2026-12-06
sources:
  - title: three.js docs
    url: https://threejs.org/docs/
---

## Mental model

Valid body.
`,
      "utf8"
    );

    fs.mkdirSync(path.join(dir, "courses", "dup-lessons"), {
      recursive: true,
    });
    fs.writeFileSync(
      path.join(dir, "courses", "dup-lessons", "course.json"),
      JSON.stringify({
        slug: "dup-lessons",
        title: "Duplicate Lessons",
        summary: "Has duplicate lesson ids.",
        level: "beginner",
        three: "r187",
        lessons: [
          {
            id: "same-id",
            title: "First",
            page: "valid-page",
            goal: "First goal.",
            exercise: "First exercise.",
            check: ["Check 1"],
          },
          {
            id: "same-id",
            title: "Second",
            page: "valid-page",
            goal: "Second goal.",
            exercise: "Second exercise.",
            check: ["Check 2"],
          },
        ],
      }),
      "utf8"
    );

    expect(() => loadContent(dir)).toThrow(/duplicate lesson id "same-id"/i);
  });
});

describe("paths", () => {
  const fixturesDir = path.resolve(process.cwd(), "tests/fixtures/content");

  function tempWithCourse(pathJson: unknown): string {
    const dir = makeTempContentDir();
    fs.cpSync(path.join(fixturesDir, "wiki"), path.join(dir, "wiki"), {
      recursive: true,
    });
    fs.cpSync(path.join(fixturesDir, "courses"), path.join(dir, "courses"), {
      recursive: true,
    });
    fs.mkdirSync(path.join(dir, "paths"));
    fs.writeFileSync(
      path.join(dir, "paths", "bad.json"),
      JSON.stringify(pathJson),
      "utf8"
    );
    return dir;
  }

  const base = {
    slug: "bad",
    title: "Bad",
    summary: "A path.",
    audience: "Anyone.",
  };

  it("loads valid paths that share a course", () => {
    const { paths } = loadContent(fixturesDir);
    expect(paths.map((p) => p.slug)).toEqual(["full-stack", "starter"]);
    expect(paths.every((p) => p.courses.includes("foundations"))).toBe(true);
  });

  it("rejects an unknown course slug", () => {
    const dir = tempWithCourse({ ...base, courses: ["foundations", "nope"] });
    expect(() => loadContent(dir)).toThrow(/bad\.json.*unknown course "nope"/);
  });

  it("rejects a duplicate course", () => {
    const dir = tempWithCourse({
      ...base,
      courses: ["foundations", "foundations"],
    });
    expect(() => loadContent(dir)).toThrow(
      /bad\.json.*duplicate course "foundations"/
    );
  });
});
