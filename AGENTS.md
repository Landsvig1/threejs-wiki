# AGENTS.md

Instructions for coding agents working in or with this repository.

## What this is

A version-pinned reference wiki for **three.js r188 (0.188.0)** and
**Blender 5.2.3 LTS**, with plug-and-play courses built from the same pages.
Content lives as files in git under `content/`. There is no database, no CMS,
and no runtime API.

Your knowledge of three.js and Blender may be older than these versions.
When you write or change code based on this wiki, follow the versions above,
not the versions you were trained on. In particular, three.js r188 removed
the WebGLRenderer AO passes (`GTAOPass`, `SAOPass`), deprecated `LightProbe`,
and changed how ambient light and occlusion add up on physical materials.
The wiki pages already reflect this. Trust them over memory.

## Start here

- `llms.txt` (repo root, generated): every wiki page, course and path with a
  one-line summary. Read it first to find the page you need.
- `CONTENT-SCHEMA.md`: the rules every file under `content/` must follow.
  Read it before adding or editing content.
- `content/wiki/<slug>.mdx`: one topic per page. Structure is always
  Mental model, In code (r188), Pitfalls, Version notes. The Pitfalls
  section describes how each failure looks on screen. Read it before
  debugging, not after.
- `content/courses/<slug>/course.json`: an ordered path through wiki pages.
  A course holds no lesson text of its own; the wiki page is the lesson.
- `content/paths/<slug>.json`: an ordered list of courses for one kind of
  learner.

## Rules for content changes

- Every API claim (names, defaults, the release something changed in) must
  be traceable to a primary source in the page's `sources` frontmatter:
  tagged three.js source (`github.com/mrdoob/three.js/blob/r188/...`),
  threejs.org docs, or the Blender 5.2 manual/API docs.
- ESM only: `import * as THREE from 'three'` and `three/addons/...`.
  Never `examples/js`, never global `THREE` scripts. `WebGLRenderer` unless
  the page says otherwise.
- Frontmatter: `title` (sentence case), `summary` (one sentence, max 160
  chars), `three: r188` (or `n/a`), `blender: 5.2.3` on Blender pages,
  `verified` (ISO date the claims were last checked), `sources` (min 1),
  optional `related` (slugs), `tags`, `keywords`.
- Tags come from the fixed taxonomy in `CONTENT-SCHEMA.md` (18 tags).
  Anything more specific goes in `keywords`, not in a new tag.
- Performance numbers (ms, fps) must carry their measurement context:
  hardware, browser and scene size, in the same sentence or parenthesis.
- English. No em or en dashes; use hyphens, commas, colons, parentheses.
- Original writing. Do not mirror the structure, lesson order or examples
  of any paid course.

## Commands

```bash
npm install
npm run validate   # validate all content against the schema (must pass)
npm run llms       # regenerate llms.txt and public/llms.txt from content/
npm run dev
npx vitest run
npx playwright test
npm run build      # runs validate first, then next build
```

Run `npm run validate` and `npm run llms` after any content change, and
commit the regenerated `llms.txt` files with it.

## Licenses

Application code is MIT. Wiki and course content under `content/` is
CC BY 4.0.
