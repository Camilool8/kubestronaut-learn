# kubestronaut-learn

A free, static course that teaches Kubernetes in short steps: each step is one animated diagram and a few sentences, and every claim links to its source. It is the course beside the [kubestronaut-sim](https://github.com/Camilool8/kubestronaut-sim) exam simulator; this repository holds the site and its lessons, not the simulator.

Built with Astro (static output), TypeScript, Vitest and Playwright. Published at <https://camilool8.github.io/kubestronaut-learn/>.

## Install

You need Node.js **22.23.4** or newer and pnpm **11** (`corepack enable` picks up the pinned version).

```sh
git clone https://github.com/Camilool8/kubestronaut-learn.git
cd kubestronaut-learn
pnpm i
```

## Quickstart

```sh
pnpm dev
```

Open <http://localhost:4321/kubestronaut-learn/>. The home page shows a small cluster you can break; **Start lesson 0.1** opens the first lesson. All 21 chapters are in the list below it.

To run everything the project checks before a change is merged:

```sh
pnpm exec playwright install chromium   # once, for the browser tests
pnpm check                              # types, unit tests, then browser tests on the built site
```

## Documentation

| Doc | What it covers |
|-----|----------------|
| [Developer guide](docs/DEVELOPER-GUIDE.md) | Run it, test it, build it, and how it is deployed |
| [Writing a lesson](docs/LESSONS.md) | Add a lesson, draw its scene, keep it current |
| [Architecture](docs/ARCHITECTURE.md) | Where the code lives, how a lesson page runs, the style rules and what enforces them |
| [Visual vocabulary](docs/visual-vocabulary.md) | The shapes, colours, markers and motion every diagram shares |
| [Configuration](docs/CONFIGURATION.md) | Course settings, build settings, test variables, browser storage keys |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Failures by their message, and the fix |
| [Contributing](CONTRIBUTING.md) | Branches, commits, pull requests, what must pass |
| [Lesson notes](docs/lesson-notes.md) | Early planning notes for eight lessons, kept for reference |

## Where things are

| Path | What it holds |
|------|---------------|
| `src/pages/` | The four page types: home, chapter, lesson, practice |
| `src/lessons/` | One folder per lesson, and the lesson framework |
| `src/curriculum/` | The 21 chapters, their lessons, and which are ready |
| `src/engine/` | The isometric scene engine the lessons draw with |
| `src/client/` | Browser code: the lesson runtime, the navigation, the home page's hero |
| `src/styles/` | Design tokens and stylesheets |
| `tests/unit/`, `tests/e2e/` | Vitest unit tests and Playwright browser tests |

## Support

File bugs and questions as [GitHub issues](https://github.com/Camilool8/kubestronaut-learn/issues).

## License

- Code: Apache-2.0, see [`LICENSE`](LICENSE). This includes the lesson framework in `src/lessons/*.ts` and the curriculum code in `src/curriculum/*.ts`.
- Lesson content: CC BY-SA 4.0, see [`CONTENT-LICENSE.md`](CONTENT-LICENSE.md). That is each lesson folder under `src/lessons/<chapter>/<lesson>/` and `src/curriculum/en.yaml`.
- Fonts and Kubernetes community icons: see [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

The scene engine and the lesson pages are written from scratch for this repository. Every factual claim in a lesson cites a source.
