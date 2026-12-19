# portfolio

Ethan Okamura's single-page portfolio, styled with [@perfectline-io/ui](https://www.npmjs.com/package/@perfectline-io/ui) (accent: the package default, iris). One static `index.html`, no build step.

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

This project was created using `bun init` in bun v1.3.10. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.