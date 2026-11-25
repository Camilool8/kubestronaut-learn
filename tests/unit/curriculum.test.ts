import { chapters } from "../../src/curriculum/chapters";
import { chapterPath, lessonPath } from "../../src/curriculum/urls";
import { c } from "../../src/curriculum/text";

test("curriculum shape", () => {
  expect(chapters).toHaveLength(21);
  expect(chapters.flatMap((c) => c.lessons)).toHaveLength(148);
  const ids = chapters.flatMap((c) => c.lessons.map((l) => l.id));
  expect(new Set(ids).size).toBe(ids.length);
  expect(chapters.flatMap((c) => c.lessons).filter((l) => l.status === "ready").map((l) => l.id)).toEqual(["4.4"]);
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
