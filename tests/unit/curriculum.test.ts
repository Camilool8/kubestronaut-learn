import { chapters } from "../../src/curriculum/chapters";
import { chapterPath, lessonPath } from "../../src/curriculum/urls";
import { c } from "../../src/curriculum/text";
import { READY } from "../../src/curriculum/ready";
import { loadLesson, registry } from "../../src/lessons/registry";

test("curriculum shape", () => {
  expect(chapters).toHaveLength(21);
  expect(chapters.flatMap((c) => c.lessons)).toHaveLength(148);
  const ids = chapters.flatMap((c) => c.lessons.map((l) => l.id));
  expect(new Set(ids).size).toBe(ids.length);
  const ch4 = chapters.find((c) => c.id === "04")!;
  expect(chapterPath(ch4)).toBe("04-workloads/");
  expect(lessonPath(ch4, ch4.lessons.find((l) => l.id === "4.4")!)).toBe("04-workloads/4-4-replicasets-deployments/");
  expect(chapters[0]!.lessons.map((l) => l.id).slice(-2)).toEqual(["0.10", "0.11"]);
});

test("every chapter and lesson has a title and purpose", () => {
  for (const ch of chapters) {
    expect(c(`chapters.${ch.id}.title`).length).toBeGreaterThan(0);
    expect(c(`chapters.${ch.id}.purpose`).length).toBeGreaterThan(0);
    for (const l of ch.lessons) {
      expect(c(`lessons.${l.id}.title`).length).toBeGreaterThan(0);
      expect(c(`lessons.${l.id}.purpose`).length).toBeGreaterThan(0);
    }
  }
});

test("chapter 04 checkpoint names CKAD and CKA with known domain names", () => {
  const ch4 = chapters.find((c) => c.id === "04")!;
  const certs = ch4.checkpoint.map((e) => e.cert);
  expect(certs).toContain("CKAD");
  expect(certs).toContain("CKA");
  for (const e of chapters.flatMap((ch) => ch.checkpoint)) {
    for (const d of e.domains) expect(c(`exams.${e.cert}.domains.${d}`).length).toBeGreaterThan(0);
  }
});

test("a lesson is ready exactly when it has a lesson folder (both ways)", () => {
  const ready = chapters.flatMap((c) => c.lessons).filter((l) => l.status === "ready").map((l) => l.id).sort();
  const folders = Object.keys(registry).sort();
  expect(ready, "ready lessons without a folder in src/lessons/").toEqual(ready.filter((id) => folders.includes(id)));
  expect(folders, "lesson folders not marked ready in src/curriculum/ready.ts").toEqual(folders.filter((id) => ready.includes(id)));
  expect(ready.length).toBeGreaterThan(0);
});

test("ready status comes from the hand-edited READY list, and every entry is a curriculum lesson", () => {
  const ids = chapters.flatMap((c) => c.lessons.map((l) => l.id));
  for (const id of READY) expect(ids, `READY has ${id}, which is not in the curriculum`).toContain(id);
  expect(new Set(READY).size).toBe(READY.length);
  const ready = chapters.flatMap((c) => c.lessons).filter((l) => l.status === "ready").map((l) => l.id);
  expect([...ready].sort()).toEqual([...READY].sort());
});

/** Time for a test that loads every lesson, on a busy machine too. */
const ALL = 30_000;

test("exam curriculum links use the current file names, which carry no version", async () => {
  for (const load of Object.values(registry)) {
    const { def } = await load();
    for (const s of def.sources.filter((x) => x.url.includes("cncf/curriculum/"))) {
      expect(s.url, `${def.id} ${s.id}`).toMatch(/\/blob\/main\/[A-Z]+_Curriculum\.pdf$/);
    }
  }
}, ALL);

// The list, the "Next lesson" button and the page itself name the same lesson.
test("a lesson has one title, in the list and on its page", async () => {
  for (const id of READY) expect((await loadLesson(id)).text.title, id).toBe(c(`lessons.${id}.title`));
}, ALL);
