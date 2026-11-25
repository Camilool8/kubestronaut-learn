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

## Keeping lessons current

Every lesson declares when it was last checked, in its `lesson.ts`. Set exactly one of:

- `verifiedAgainst: "1.37"` for lessons that follow Kubernetes. It is the minor version you checked the lesson against.
- `checkedOn: "2026-11-25"` with `maxAgeDays: 90` for lessons tied to something with a calendar, such as an exam curriculum. It is the date of the last check and how old it may get.

`pnpm check` fails (in `tests/unit/freshness-gate.test.ts`) when a lesson marked `ready` has a `verifiedAgainst` older than `course.kubernetes` in `course.config.ts`, or a `checkedOn` older than its `maxAgeDays`. Lessons marked `soon` are skipped. Minors compare as numbers, so 1.9 is older than 1.37.

To move to a new Kubernetes minor:

1. Change `kubernetes` in `course.config.ts`, and the version in `tests/unit/config.test.ts`.
2. Run `pnpm test`. Each stale lesson is listed by id.
3. Re-read each listed lesson against the release notes and the docs it cites, fix what changed, then set its `verifiedAgainst` to the new minor.
4. Run `pnpm check` again.

`pnpm check` also holds a performance budget (`tests/e2e/perf.spec.ts`): on lesson 4.4 at 390x844 with the CPU throttled 4x, largest contentful paint stays under 2500ms and layout shift under 0.1.

## Licences

The licence wording is a draft, pending review by the project owner and legal counsel.

- Lesson content: CC BY-SA 4.0, see `CONTENT-LICENSE.md`. That is each lesson folder `src/lessons/<chapter>/<lesson>/` (its `en.yaml` text, and its `lesson.ts` and `scene.ts` as the lesson content and diagram) and `src/curriculum/en.yaml`.
- Everything else, including the lesson framework in `src/lessons/*.ts` and the curriculum code in `src/curriculum/*.ts`: Apache-2.0, see `LICENSE`.
- Fonts and Kubernetes community icons: see `THIRD_PARTY_NOTICES.md`.

## Provenance rule

The scene engine and lesson pages are written from scratch for this repository. Do not copy code, text, diagrams or branding from other courses (including Algo Lab); only generic techniques are reused. Every factual claim in a lesson cites a source.
