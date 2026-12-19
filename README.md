# portfolio

Ethan Okamura's single-page portfolio, styled with [@perfectline-io/ui](https://www.npmjs.com/package/@perfectline-io/ui) (accent: the package default, iris). The page is a changelog of his life: `index.html` is static markup, `page.js` renders the changelog from `timeline.json` on load and refreshes the hero's GitHub numbers from `/api/stats`, with the static numbers in the HTML kept as fallback. No build step.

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

## Static preview

The page is also published as a static artifact at https://ethan-artifacts.dev.perfectline.io/portfolio-build-preview/, from a copy of the repo files in `~/artifacts/drafts/portfolio-preview/` (plus `node_modules`). The preview has no `/api/stats`, so the hero keeps the static fallback numbers; that 404 is expected there. After changing the page, copy the changed files over and republish:

```bash
artifact update portfolio-build-preview ~/artifacts/drafts/portfolio-preview/index.html --file ~/artifacts/drafts/portfolio-preview/page.js --file ~/artifacts/drafts/portfolio-preview/timeline.json --file ~/artifacts/drafts/portfolio-preview/fonts/Geist-Variable.woff2 --file ~/artifacts/drafts/portfolio-preview/fonts/GeistMono-Variable.woff2
```

`artifact update` only picks up a file beside the source that the page does not already have under that name, so a changed file like `page.js` must be passed with `--file` too, or the old version stays published.

This project was created using `bun init` in bun v1.3.10. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.