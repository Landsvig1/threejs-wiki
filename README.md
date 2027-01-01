# three.js wiki

An open-source, version-pinned reference wiki for three.js (r188) and Blender (5.2.3 LTS), with a plug-and-play course runner. Content lives as files in git with no database, no CMS, and no runtime API calls.

## Development

```bash
npm install
npm run validate
npm run llms
npm run dev
```

Run tests:

```bash
npx vitest run
npx playwright test
```

Build for production:

```bash
npm run build
npm run start
```

Set `CONTENT_DIR` to point the loader at an alternate content directory (defaults to `content`). Set `NEXT_PUBLIC_REPO_URL` to customize the "Edit on GitHub" link base URL.

## For coding agents

Start with `AGENTS.md` and `llms.txt` in the repository root. `llms.txt`
lists every page, course and path with a one-line summary and is generated
from the content frontmatter; regenerate it with `npm run llms` after any
content change.

## Adding a wiki page

1. Create `content/wiki/<slug>.mdx` using lowercase kebab-case for `<slug>`.
2. Add the required YAML frontmatter (`title`, `summary`, `three`, `verified`, `sources`, and optional `blender`, `related`, `tags`).
3. Follow the section structure and rules in [CONTENT-SCHEMA.md](./CONTENT-SCHEMA.md).
4. Run `npm run validate` to verify your page against the schema.

## Adding a course

1. Create `content/courses/<slug>/course.json` where `<slug>` matches the folder name.
2. Define `slug`, `title`, `summary`, `level`, `three`, and `lessons` referencing existing wiki page slugs.
3. Follow the schema in [CONTENT-SCHEMA.md](./CONTENT-SCHEMA.md).
4. Run `npm run validate` to verify all lesson page references and unique lesson IDs.

## Licenses

- Application code: MIT ([LICENSE](./LICENSE))
- Wiki and course content under `content/`: CC BY 4.0 ([content/LICENSE](./content/LICENSE))

## Adding a learning path

1. Create `content/paths/<slug>.json` with `slug`, `title`, `summary`, `audience` and an ordered `courses` list of existing course slugs.
2. Courses can be shared between paths; progress in a shared course counts for every path that includes it.
3. Run `npm run validate`.

## Contributing

Pull requests are welcome. Every factual claim needs a primary source in the page's `sources` (tagged three.js source, threejs.org docs, Blender manual or API docs), and version-specific claims need the release they changed in. No em or en dashes.
