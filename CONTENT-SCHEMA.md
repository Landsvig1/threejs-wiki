# Content schema (threejs-wiki)

Source of truth for every file under `content/`. The app validates against this at build time; a violation fails `npm run build`.

## Versions this content is written against

- three **0.188.0 (r188)**, `WebGLRenderer` unless a page says otherwise. ESM only: `import * as THREE from 'three'` and `three/addons/...`. Never `examples/js`, never global `THREE` scripts.
- Blender **5.2.3 LTS**.
- If a fact only holds for a range, say so in the text ("since r162", "until r186"). three.js ships roughly every 58 days, so version-free claims rot.

## Wiki pages: `content/wiki/<slug>.mdx`

One topic per page. Filename = slug (lowercase kebab-case).

```yaml
---
title: Color management          # required, sentence case
summary: One sentence, max 160 chars, shown in lists and meta description.   # required
three: r188                      # required; "n/a" only for pages with no three.js content
blender: 5.2.3                   # required on Blender pages, omit elsewhere
verified: 2026-12-06             # required, ISO date the claims were last checked
sources:                         # required, min 1; primary sources first
  - title: three.js r188 src/constants.js
    url: https://github.com/mrdoob/three.js/blob/r188/src/constants.js
related: [tone-mapping]          # optional, slugs of other wiki pages
tags: [rendering]                # optional, max 4, from the taxonomy below
keywords: [gtao, ssao]           # optional, free-form specifics for search
---
```

Body, in this order (omit a section only if it truly has nothing):

1. `## Mental model`: the idea in plain words, version-independent. This is the durable part.
2. `## In code (r188)`: minimal, runnable-shaped snippets. Fenced code blocks with a language (`ts`, `js`, `glsl`, `python`, `bash`).
3. `## Pitfalls`: what breaks, how it looks on screen, how to spot it.
4. `## Version notes`: what changed and in which release, if relevant.

Tags come from a fixed taxonomy of 18: rendering, lighting, materials,
shaders, performance, crowd, blender, gltf, animation, physics, netcode,
platform, audio, interaction, geometry, textures, code, agents. Max 4 tags
per page, most important first (the wiki index and llms.txt group by the
first tag). Anything more specific goes in `keywords`, which is free-form
and not used for grouping. Validation rejects tags outside the taxonomy.

Rules:

- Every API claim (names, defaults, release where something changed) must be traceable to an entry in `sources`. Prefer the tagged three.js source (`/blob/r188/...`), threejs.org docs, the Blender 5.2 manual or API docs.
- Original writing. Do not mirror the structure, lesson order or examples of any paid course (for example Three.js Journey).
- Plain Markdown in the body. No custom JSX components in v1.
- No em or en dashes. Use hyphens, commas, colons, parentheses.
- English.
- Performance numbers (ms, fps) carry their measurement context: hardware,
  browser and scene size, in the same sentence or parenthesis. A number
  without context becomes an invented number for the next reader.

## Courses: `content/courses/<slug>/course.json`

A course is an ordered path through wiki pages. It holds no lesson text of its own: the wiki page is the lesson. Adding a course is a pull request with one JSON file, no code changes.

```json
{
  "slug": "foundations",
  "title": "Foundations",
  "summary": "One sentence.",
  "level": "beginner",
  "three": "r188",
  "lessons": [
    {
      "id": "scene-graph",
      "title": "Scene graph and transforms",
      "page": "scene-graph-and-transforms",
      "goal": "What the learner can do after this lesson, one sentence.",
      "exercise": "A concrete thing to build or change, 1-3 sentences.",
      "check": ["Self-check question 1", "Self-check question 2"]
    }
  ]
}
```

- `slug` equals the folder name. `level` is `beginner | intermediate | advanced`.
- `lessons[].id` is unique within the course and stable (progress is keyed on `<course slug>/<lesson id>`).
- `lessons[].page` must be an existing wiki slug.
- `check` has 1-5 entries.

## Paths: `content/paths/<slug>.json`

A path is an ordered list of courses for one kind of learner. Like a course it holds no text beyond its metadata. Adding a path is a pull request with one JSON file, no code changes.

```json
{
  "slug": "web-developer",
  "title": "three.js for web developers",
  "summary": "One sentence, max 160 chars.",
  "audience": "One sentence: who this path is for.",
  "courses": ["foundations", "blender-to-web"]
}
```

- `slug` equals the filename without `.json` (lowercase kebab-case).
- `summary` is at most 160 characters.
- `courses` has 1-6 entries, in learning order. Entries are unique and must each be an existing course slug.
- A course may appear in several paths. Progress stays keyed on `<course slug>/<lesson id>`, so it is shared.

## Progress

Stored in the browser only (`localStorage` key `threejs-wiki:progress:v1`, value: map of `<course>/<lesson id>` to ISO completion date). No accounts, no backend.

## Agent entry points

`llms.txt` (repo root and `public/llms.txt`) and `AGENTS.md` are generated
and maintained for coding agents. After any content change, run
`npm run llms` and commit the regenerated files with the change.
