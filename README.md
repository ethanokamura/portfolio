# portfolio

Ethan Okamura's single-page portfolio, styled with [@perfectline-io/ui](https://www.npmjs.com/package/@perfectline-io/ui) (accent: the package default, iris). The page is a changelog of his life: `index.html` is static markup, `page.js` renders the changelog from `timeline.json` on load. The page runs with no build step; `bun run build` only stages a flattened copy in `out/` for the Cloudflare Pages deploy (see below).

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

## Deploy (Cloudflare Pages)

The production site is a Cloudflare Pages project served at ethanokamura.io: build command `bun install && bun run build`, output directory `out`. `bun run build` stages the static files into `out/` (gitignored): `index.html` with the UI package paths flattened to `perfectline-ui.css` and `theme.js`, the package's CSS with its font urls rewritten to the two woff2 files staged beside it, plus `page.js`, `timeline.json`, the favicons (`icon.svg`, `icon-32.png`), the social card `og-image.png`, `robots.txt`, a generated `sitemap.xml`, a generated `llms.txt` (a markdown summary of the page and its changelog for LLM crawlers) and the font licence `OFL.txt`. The social card is a 1200×630 screenshot of `scripts/og-card.html` in any headless Chrome.

There is no GitHub integration on the Pages project, so deploys are manual. The Cloudflare token and account id live in `~/.cloudflare-portfolio-token`, a two-line env file (`CLOUDFLARE_API_TOKEN=…`, `CLOUDFLARE_ACCOUNT_ID=…`); never print it:

```bash
bun run build
export CLOUDFLARE_API_TOKEN=$(sed -n '1s/^CLOUDFLARE_API_TOKEN=//p' ~/.cloudflare-portfolio-token)
export CLOUDFLARE_ACCOUNT_ID=$(sed -n '2s/^CLOUDFLARE_ACCOUNT_ID=//p' ~/.cloudflare-portfolio-token)
WRANGLER_HIDE_BANNER=true bunx wrangler pages deploy out --project-name=ethanokamura-portfolio --branch=main
```

`www.ethanokamura.io` is sent to the bare domain by a one-line script in `index.html`, because the deploy token has no redirect-rule permission and dashboard steps are avoided; for a true 301, add a dashboard Redirect Rule (hostname `www.ethanokamura.io` → `https://ethanokamura.io`, 301, keep path) and delete the script line.

## Static preview

The page is also published as a static artifact at https://ethan-artifacts.dev.perfectline.io/portfolio-build-preview/, from a copy of the repo files in `~/artifacts/drafts/portfolio-preview/` (plus `node_modules`). After changing the page, copy the changed files over and republish:

```bash
artifact update portfolio-build-preview ~/artifacts/drafts/portfolio-preview/index.html --file ~/artifacts/drafts/portfolio-preview/timeline.json
```

Changed files beside the source that the markup references (`page.js`, the UI package's CSS and `theme.js`) are picked up automatically on update. `timeline.json` is fetched by `page.js` at runtime and is not referenced in the markup, so it still needs `--file`. The preview copy drops the `canonical` link: the artifact tool refuses a page whose `<link>` carries an absolute URL, and the preview is a look, not a crawl target.

This project was created using `bun init` in bun v1.3.10. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.