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
await Bun.write(`${OUT}/timeline.json`, Bun.file("timeline.json"));
await Bun.write(`${OUT}/Geist-Variable.woff2`, Bun.file(`${UI_DIST}/fonts/Geist-Variable.woff2`));
await Bun.write(`${OUT}/GeistMono-Variable.woff2`, Bun.file(`${UI_DIST}/fonts/GeistMono-Variable.woff2`));
await Bun.write(`${OUT}/OFL.txt`, Bun.file(`${UI_DIST}/fonts/OFL.txt`));

console.log(`staged ${OUT}/`);