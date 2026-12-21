import { rmSync } from "node:fs";

const UI_DIST = "node_modules/@perfectline-io/ui/dist";
const OUT = "out";

function replaceOnce(text: string, from: string, to: string, what: string): string {
  if (!text.includes(from)) throw new Error(`build: ${what} not found in the page`);
  return text.replace(from, to);
}

rmSync(OUT, { recursive: true, force: true });

const html = replaceOnce(
  await Bun.file("index.html").text(),
  'href="node_modules/@perfectline-io/ui/dist/perfectline-ui.css"',
  'href="perfectline-ui.css"',
  "stylesheet link",
);
const flatHtml = replaceOnce(
  html,
  'src="node_modules/@perfectline-io/ui/dist/js/theme.js"',
  'src="theme.js"',
  "theme script",
);
await Bun.write(`${OUT}/index.html`, flatHtml);

const css = await Bun.file(`${UI_DIST}/perfectline-ui.css`).text();
const flatCss = css
  .replace("url(./fonts/Geist-Variable.woff2)", "url(./Geist-Variable.woff2)")
  .replace("url(./fonts/GeistMono-Variable.woff2)", "url(./GeistMono-Variable.woff2)");
if (flatCss === css) throw new Error("build: no font urls rewritten in the stylesheet");
await Bun.write(`${OUT}/perfectline-ui.css`, flatCss);

await Bun.write(`${OUT}/theme.js`, Bun.file(`${UI_DIST}/js/theme.js`));
await Bun.write(`${OUT}/page.js`, Bun.file("page.js"));
await Bun.write(`${OUT}/icon.svg`, Bun.file("icon.svg"));
await Bun.write(`${OUT}/icon-32.png`, Bun.file("icon-32.png"));
await Bun.write(`${OUT}/robots.txt`, Bun.file("robots.txt"));
await Bun.write(`${OUT}/og-image.png`, Bun.file("og-image.png"));

const TYPE_LABELS: Record<string, string> = { work: "Work", ship: "Ship", learn: "Learn", life: "Life" };
type Entry = { when?: string; sort?: string; type?: string; title?: string; body?: string; link?: string };
const timeline: { entries?: Entry[] } = await Bun.file("timeline.json").json();
const entries = (timeline.entries || []).slice().sort((a, b) => {
  const ka = a.sort || (/^\d{4}/.test(a.when || "") ? a.when : "");
  const kb = b.sort || (/^\d{4}/.test(b.when || "") ? b.when : "");
  return ka < kb ? 1 : ka > kb ? -1 : 0;
});
const llms = [
  "# Ethan Okamura",
  "",
  "> Single-page portfolio of Ethan Okamura, a full-stack engineer in the Bay Area: web, mobile, data pipelines, QA and CI/CD, AI engineering.",
  "",
  "The site is one document at https://ethanokamura.io/ with three sections: Skills (#skills), a life changelog (#life) and Contact (#contact). Contact: ethanokamura3@gmail.com · GitHub https://github.com/ethanokamura.",
  "",
  "## Changelog (newest first)",
  "",
  ...entries.map((e) => `- ${e.when} · ${TYPE_LABELS[e.type || ""] || e.type} · ${e.title}: ${e.body}${e.link ? ` (${e.link})` : ""}`),
  "",
].join("\n");
await Bun.write(`${OUT}/llms.txt`, llms);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://ethanokamura.io/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n</urlset>\n`;
await Bun.write(`${OUT}/sitemap.xml`, sitemap);
await Bun.write(`${OUT}/timeline.json`, Bun.file("timeline.json"));
await Bun.write(`${OUT}/Geist-Variable.woff2`, Bun.file(`${UI_DIST}/fonts/Geist-Variable.woff2`));
await Bun.write(`${OUT}/GeistMono-Variable.woff2`, Bun.file(`${UI_DIST}/fonts/GeistMono-Variable.woff2`));
await Bun.write(`${OUT}/OFL.txt`, Bun.file(`${UI_DIST}/fonts/OFL.txt`));

console.log(`staged ${OUT}/`);