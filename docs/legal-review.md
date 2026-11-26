# Open questions for legal review

> **Draft for review by legal counsel.** Nothing here is legal advice. It lists what the project does today and what
> it needs confirmed before the site is published.

## 1. Licence and notice wording

`CONTENT-LICENSE.md` and `THIRD_PARTY_NOTICES.md` are drafts. The plan: lesson content under CC BY-SA 4.0, everything
else under Apache-2.0 (`LICENSE`), with fonts and Kubernetes community icons under their own licences.

**Question:** is the wording correct and enough?

## 2. CC BY-SA on lesson code files

Each lesson folder's `lesson.ts` and `scene.ts` (the lesson's data and its diagram code) are treated as lesson
content, so they fall under CC BY-SA 4.0 with the text. Creative Commons recommends against its licences for
software.

**Question:** keep this split, or put these two files under Apache-2.0 with the rest of the code and keep only
`en.yaml` (the words) under CC BY-SA?

## 3. The name "Kubestronaut"

"Kubestronaut" is the name of a CNCF programme. The course and the simulator use it in their names.

**Question:** can the project use the name, and with what wording or disclaimer?

## 4. Third-party logos

- The Docker logo needs written permission from Docker, Inc. The project owner has to request it.
- CNCF and project logos must stay flat and unaltered, per the CNCF's artwork guidelines; permission to be
  confirmed by the project owner.
- Kubernetes is a registered trademark of The Linux Foundation; the notice is in `THIRD_PARTY_NOTICES.md`.

**Question:** is the trademark notice enough, and what should the permission requests say?

## 5. Ideas taken from kubernetes.io diagrams (added 2026-11-25)

The course's visual conventions borrow ideas from the diagrams in the official Kubernetes Basics tutorial, for
example "an orange ring marks the Pods a Service sends traffic to" and "a teal cube is a container"
(`docs/visual-vocabulary.md`). kubernetes.io documentation is licensed CC BY 4.0 by The Kubernetes Authors.

What the project does: it copies no file, drawing, layout or text from those diagrams; it redraws its own
isometric scenes and credits the source of the ideas in `docs/visual-vocabulary.md`.

**Questions:**

- Does borrowing these conventions need any attribution beyond that voluntary credit?
- If a lesson ever adapts kubernetes.io text or images, CC BY 4.0 material may be included in CC BY-SA 4.0
  content with attribution and a note of the changes. What exact attribution line should lessons use?
