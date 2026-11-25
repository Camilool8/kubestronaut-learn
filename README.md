# kubestronaut-learn

A free, static course that teaches Kubernetes in short steps. Each step pairs a short explanation with an animated isometric diagram, and each lesson ends by handing you to the [kubestronaut-sim](https://github.com/Camilool8/kubestronaut-sim) simulator to test the idea in an exam-style drill. Content is verified against Kubernetes 1.37.

Built with Astro (static output), TypeScript, Vitest and Playwright.

## Run it

```sh
pnpm i
pnpm dev      # local dev server at http://localhost:4321/kubestronaut-learn/
pnpm check    # astro check, unit tests, then browser tests on the built site
```

Other scripts: `pnpm build`, `pnpm preview`, `pnpm test` (Vitest), `pnpm e2e` (Playwright; it builds the site first). The first browser run needs `pnpm exec playwright install chromium`.

## Licences

- Code: Apache-2.0, see `LICENSE`.
- Lesson text and diagrams (`src/lessons/`, `src/curriculum/`): CC BY-SA 4.0, see `CONTENT-LICENSE.md`.
- Fonts and Kubernetes community icons: see `THIRD_PARTY_NOTICES.md`.

## Provenance rule

The scene engine and lesson pages are written from scratch for this repository. Do not copy code, text, diagrams or branding from other courses (including Algo Lab); only generic techniques are reused. Every factual claim in a lesson cites a source.
