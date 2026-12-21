# portfolio

Ethan Okamura's single-page portfolio, styled with [@perfectline-io/ui](https://www.npmjs.com/package/@perfectline-io/ui) (accent: the package default, iris). The page is a changelog of his life: `index.html` is static markup, `page.js` renders the changelog from `timeline.json` on load and refreshes the hero's GitHub numbers from `/api/stats`, with the static numbers in the HTML kept as fallback. The page runs with no build step; `bun run build` only stages a flattened copy in `out/` for the Cloudflare Pages deploy (see below).

To install dependencies:

```bash
bun install
```

To run (default port 3000, or `PORT=3010 bun run dev`):

```bash
bun run dev
```

To check the page against the design system (no colour values of your own, tokens only):

```bash
bun run check
```

After editing icons in the markup (`{{icon:NAME}}` placeholders from `pl-ui show`), inline them with:

```bash
bun run icons
```

## The changelog (`timeline.json`)

`timeline.json` is Ethan's edit surface: the life changelog is data, not markup. `page.js` fetches it on load, sorts entries by `sort` (newest first) and renders every entry in one continuous `<ol class="timeline timeline-dated docs-changelog">`, like the package's docs-changelog block. It must stay a single list: the package's timeline fades the line at the end of each list, so one list per year would fade the line at every year boundary. The year lives in each entry's `when` label.

Each entry has:

- `when` — the label shown on the entry, free text (e.g. `"Dec 2026"`, `"2025 – Jan 2026"`, `"Age nine"`).
- `sort` — ordering only, `YYYY-MM`; it decides the rendered order, not the label. Without it the entry falls back to `when` when that starts with a year, and renders last otherwise.
- `type` — `work`, `ship`, `learn` or `life`, shown as an outline badge.
- `title` — the entry heading.
- `body` — one paragraph of prose.
- `link` — optional URL, shown under the body as its hostname.

## Live GitHub stats

The hero strip shows three numbers — repos, commits on default branches, and commits in the last 12 months. `index.ts` serves them at `/api/stats` from `stats-cache.json` (generated, gitignored); if the cache is missing or older than 24 hours it spawns `scripts/refresh-stats.ts` in the background and serves the stale cache, or a 503 when there is none. `page.js` updates the three `<dd>` elements by id and keeps the static fallbacks in the HTML on failure.

To refresh the numbers by hand:

```bash
bun scripts/refresh-stats.ts
```

It needs two tokens in `.env` (gitignored; `chmod 600`): `GITHUB_TOKEN_PERSONAL` for the ethanokamura account and `GITHUB_TOKEN_WORK` for ethaninfluur, a member of the `influur-corp` org. Get each with `gh auth token` after `gh auth switch -u …` (switch back to ethanokamura when done; never print the tokens). The script counts personal repos plus org repos Ethan has commits in, and writes `{generatedAt, repos, commits, last12, busiest}` to `stats-cache.json`.

## Deploy (Cloudflare Pages)

The production site is a Cloudflare Pages project served at ethanokamura.io: build command `bun install && bun run build`, output directory `out`, Pages Function in `functions/api/stats.ts`. `bun run build` stages the static files into `out/` (gitignored): `index.html` with the UI package paths flattened to `perfectline-ui.css` and `theme.js`, the package's CSS with its font urls rewritten to the two woff2 files staged beside it, plus `page.js`, `timeline.json` and the font licence `OFL.txt`. The Function serves `/api/stats` in production: it counts the GitHub numbers at request time with the same logic as `scripts/refresh-stats.ts` (commit queries run five repos at a time) and caches the JSON for an hour with the Cache API, so GitHub is not queried on every page view. It needs `GITHUB_TOKEN_PERSONAL` and `GITHUB_TOKEN_WORK` as Pages secrets; when it fails it returns 502 and `page.js` keeps the static fallbacks.

## Static preview

The page is also published as a static artifact at https://ethan-artifacts.dev.perfectline.io/portfolio-build-preview/, from a copy of the repo files in `~/artifacts/drafts/portfolio-preview/` (plus `node_modules`). The preview has no `/api/stats`, so the hero keeps the static fallback numbers; that 404 is expected there. After changing the page, copy the changed files over and republish:

```bash
artifact update portfolio-build-preview ~/artifacts/drafts/portfolio-preview/index.html --file ~/artifacts/drafts/portfolio-preview/timeline.json
```

Changed files beside the source that the markup references (`page.js`, the UI package's CSS and `theme.js`) are picked up automatically on update. `timeline.json` is fetched by `page.js` at runtime and is not referenced in the markup, so it still needs `--file`.

This project was created using `bun init` in bun v1.3.10. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.