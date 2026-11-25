# Content licence

> **Draft wording — pending review by the project owner and legal counsel.**

## What this licence covers

The lesson content of this course is licensed under the Creative Commons Attribution-ShareAlike 4.0 International licence (CC BY-SA 4.0). Lesson content is exactly:

- each lesson folder, `src/lessons/<chapter>/<lesson>/` (for example `src/lessons/04-workloads/4-4-replicasets-deployments/`):
  - `en.yaml`, the lesson text: title, summary, step copy and notes, fact labels, scene labels and code comments;
  - `lesson.ts`, the lesson content: its steps and their states, the example manifest, sources and facts;
  - `scene.ts`, the lesson's diagram: the drawing and the animation script that illustrates the lesson;
- `src/curriculum/en.yaml`: chapter and lesson titles and purposes.

- Licence summary: https://creativecommons.org/licenses/by-sa/4.0/
- Legal code: https://creativecommons.org/licenses/by-sa/4.0/legalcode

Copyright 2026 Camilo Joga.

## What it does not cover

Every other file in this repository is code, licensed under Apache-2.0 (see `LICENSE`). That includes the lesson framework that sits next to the lesson folders (`src/lessons/define.ts`, `load.ts`, `registry.ts`, `freshness.ts`), the curriculum code (`src/curriculum/chapters.ts`, `ready.ts`, `text.ts`, `urls.ts`), the scene engine, components, pages, styles, scripts and tests.

Third-party material keeps its own licence (see `THIRD_PARTY_NOTICES.md`).
