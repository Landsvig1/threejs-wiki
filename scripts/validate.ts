import { loadContent } from "../lib/content.ts";

try {
  const { wiki, courses, paths } = loadContent();
  console.log(
    `Validated ${wiki.length} wiki page(s), ${courses.length} course(s) and ${paths.length} path(s).`
  );
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
