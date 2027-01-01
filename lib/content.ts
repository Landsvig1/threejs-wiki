import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const sourceSchema = z.object({
  title: z.string().min(1, "source title is required"),
  url: z.string().url("source url must be a valid URL"),
});

const dateSchema = z.preprocess(
  (val) => {
    if (val instanceof Date) {
      return val.toISOString().slice(0, 10);
    }
    return val;
  },
  z
    .string()
    .regex(ISO_DATE_RE, "verified must be an ISO date (YYYY-MM-DD)")
    .refine((v) => !Number.isNaN(Date.parse(v)), "verified must be a valid date")
);

// Fixed tag taxonomy. Anything more specific goes in `keywords`, not a new
// tag: the wiki index groups pages by tag, and free-form tags turned it into
// 113 groups, 75 of them with a single page.
export const WIKI_TAGS = [
  "rendering",
  "lighting",
  "materials",
  "shaders",
  "performance",
  "crowd",
  "blender",
  "gltf",
  "animation",
  "physics",
  "netcode",
  "platform",
  "audio",
  "interaction",
  "geometry",
  "textures",
  "code",
  "agents",
] as const;

export const wikiFrontmatterSchema = z.object({
  title: z.string().min(1, "title is required"),
  summary: z
    .string()
    .min(1, "summary is required")
    .max(160, "summary must be at most 160 characters"),
  three: z.string().min(1, "three version is required (e.g. r188 or n/a)"),
  blender: z.string().min(1).optional(),
  verified: dateSchema,
  sources: z.array(sourceSchema).min(1, "at least one source is required"),
  related: z.array(z.string().min(1)).optional().default([]),
  tags: z
    .array(z.enum(WIKI_TAGS))
    .max(4, "at most 4 tags; put specifics in keywords")
    .optional()
    .default([]),
  keywords: z.array(z.string().min(1)).optional().default([]),
});

export type WikiFrontmatter = z.infer<typeof wikiFrontmatterSchema>;

export interface WikiPage {
  slug: string;
  frontmatter: WikiFrontmatter;
  content: string;
  filePath: string;
}

export const lessonSchema = z.object({
  id: z.string().min(1, "lesson id is required"),
  title: z.string().min(1, "lesson title is required"),
  page: z.string().min(1, "lesson page is required"),
  goal: z.string().min(1, "lesson goal is required"),
  exercise: z.string().min(1, "lesson exercise is required"),
  check: z
    .array(z.string().min(1))
    .min(1, "lesson check must have 1 to 5 entries")
    .max(5, "lesson check must have 1 to 5 entries"),
});

export const courseSchema = z.object({
  slug: z.string().regex(SLUG_RE, "course slug must be lowercase kebab-case"),
  title: z.string().min(1, "course title is required"),
  summary: z.string().min(1, "course summary is required"),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  three: z.string().min(1, "three version is required"),
  lessons: z.array(lessonSchema).min(1, "course must have at least one lesson"),
});

export type Lesson = z.infer<typeof lessonSchema>;
export type Course = z.infer<typeof courseSchema> & { filePath: string };

export const pathSchema = z.object({
  slug: z.string().regex(SLUG_RE, "path slug must be lowercase kebab-case"),
  title: z.string().min(1, "path title is required"),
  summary: z
    .string()
    .min(1, "path summary is required")
    .max(160, "path summary must be at most 160 characters"),
  audience: z.string().min(1, "path audience is required"),
  courses: z
    .array(z.string().min(1))
    .min(1, "path must list 1 to 6 courses")
    .max(6, "path must list 1 to 6 courses"),
});

export type LearningPath = z.infer<typeof pathSchema> & { filePath: string };

export interface LoadedContent {
  wiki: WikiPage[];
  courses: Course[];
  paths: LearningPath[];
}

function resolveContentRoot(overrideDir?: string): string {
  const dir = overrideDir ?? process.env.CONTENT_DIR ?? "content";
  return path.isAbsolute(dir)
    ? dir
    : path.resolve(/*turbopackIgnore: true*/ process.cwd(), dir);
}

function formatZodError(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const loc = issue.path.length > 0 ? issue.path.join(".") : "root";
      return `${loc}: ${issue.message}`;
    })
    .join("; ");
}

export function loadContent(overrideDir?: string): LoadedContent {
  const root = resolveContentRoot(overrideDir);
  const wikiDir = path.join(root, "wiki");
  const coursesDir = path.join(root, "courses");
  const pathsDir = path.join(root, "paths");

  const wiki: WikiPage[] = [];
  const wikiSlugs = new Set<string>();

  if (fs.existsSync(wikiDir)) {
    const entries = fs
      .readdirSync(wikiDir, { withFileTypes: true })
      .filter((d) => d.isFile() && d.name.endsWith(".mdx"))
      .sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of entries) {
      const filePath = path.join(wikiDir, entry.name);
      const slug = entry.name.slice(0, -4);

      if (!SLUG_RE.test(slug)) {
        throw new Error(
          `Invalid wiki filename "${filePath}": slug "${slug}" must be lowercase kebab-case`
        );
      }

      const raw = fs.readFileSync(filePath, "utf8");
      let parsed: matter.GrayMatterFile<string>;
      try {
        parsed = matter(raw);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        throw new Error(`Failed to parse frontmatter in "${filePath}": ${msg}`);
      }

      const result = wikiFrontmatterSchema.safeParse(parsed.data);
      if (!result.success) {
        throw new Error(
          `Invalid wiki frontmatter in "${filePath}": ${formatZodError(result.error)}`
        );
      }

      wikiSlugs.add(slug);
      wiki.push({
        slug,
        frontmatter: result.data,
        content: parsed.content.trim(),
        filePath,
      });
    }
  }

  const courses: Course[] = [];

  if (fs.existsSync(coursesDir)) {
    const dirs = fs
      .readdirSync(coursesDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .sort((a, b) => a.name.localeCompare(b.name));

    for (const dir of dirs) {
      const folderName = dir.name;
      const filePath = path.join(coursesDir, folderName, "course.json");

      if (!fs.existsSync(filePath)) {
        continue;
      }

      if (!SLUG_RE.test(folderName)) {
        throw new Error(
          `Invalid course folder "${filePath}": folder "${folderName}" must be lowercase kebab-case`
        );
      }

      let rawJson: unknown;
      try {
        rawJson = JSON.parse(fs.readFileSync(filePath, "utf8"));
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        throw new Error(`Invalid JSON in "${filePath}": ${msg}`);
      }

      const result = courseSchema.safeParse(rawJson);
      if (!result.success) {
        throw new Error(
          `Invalid course schema in "${filePath}": ${formatZodError(result.error)}`
        );
      }

      const courseData = result.data;
      if (courseData.slug !== folderName) {
        throw new Error(
          `Invalid course in "${filePath}": slug "${courseData.slug}" must match folder name "${folderName}"`
        );
      }

      const seenLessonIds = new Set<string>();
      for (const lesson of courseData.lessons) {
        if (seenLessonIds.has(lesson.id)) {
          throw new Error(
            `Invalid course in "${filePath}": duplicate lesson id "${lesson.id}"`
          );
        }
        seenLessonIds.add(lesson.id);

        if (!wikiSlugs.has(lesson.page)) {
          throw new Error(
            `Invalid course in "${filePath}": lesson "${lesson.id}" references unknown wiki page "${lesson.page}"`
          );
        }
      }

      courses.push({
        ...courseData,
        filePath,
      });
    }
  }

  const paths: LearningPath[] = [];
  const courseSlugs = new Set(courses.map((c) => c.slug));

  if (fs.existsSync(pathsDir)) {
    const entries = fs
      .readdirSync(pathsDir, { withFileTypes: true })
      .filter((d) => d.isFile() && d.name.endsWith(".json"))
      .sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of entries) {
      const filePath = path.join(pathsDir, entry.name);
      const fileSlug = entry.name.slice(0, -5);

      if (!SLUG_RE.test(fileSlug)) {
        throw new Error(
          `Invalid path filename "${filePath}": slug "${fileSlug}" must be lowercase kebab-case`
        );
      }

      let rawJson: unknown;
      try {
        rawJson = JSON.parse(fs.readFileSync(filePath, "utf8"));
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        throw new Error(`Invalid JSON in "${filePath}": ${msg}`);
      }

      const result = pathSchema.safeParse(rawJson);
      if (!result.success) {
        throw new Error(
          `Invalid path schema in "${filePath}": ${formatZodError(result.error)}`
        );
      }

      const pathData = result.data;
      if (pathData.slug !== fileSlug) {
        throw new Error(
          `Invalid path in "${filePath}": slug "${pathData.slug}" must match filename "${fileSlug}"`
        );
      }

      const seen = new Set<string>();
      for (const courseSlug of pathData.courses) {
        if (seen.has(courseSlug)) {
          throw new Error(
            `Invalid path in "${filePath}": duplicate course "${courseSlug}"`
          );
        }
        seen.add(courseSlug);

        if (!courseSlugs.has(courseSlug)) {
          throw new Error(
            `Invalid path in "${filePath}": references unknown course "${courseSlug}"`
          );
        }
      }

      paths.push({ ...pathData, filePath });
    }
  }

  return { wiki, courses, paths };
}

export function getWikiPages(): WikiPage[] {
  return loadContent().wiki;
}

export function getWikiPage(slug: string): WikiPage | undefined {
  return loadContent().wiki.find((p) => p.slug === slug);
}

export function getCourses(): Course[] {
  return loadContent().courses;
}

export function getCourse(slug: string): Course | undefined {
  return loadContent().courses.find((c) => c.slug === slug);
}

export function getPaths(): LearningPath[] {
  return loadContent().paths;
}

export function getPath(slug: string): LearningPath | undefined {
  return loadContent().paths.find((p) => p.slug === slug);
}
