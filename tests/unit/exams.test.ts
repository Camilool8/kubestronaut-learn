// @vitest-environment node
import { describe, expect, it } from "vitest";
import { chapters } from "../../src/curriculum/chapters";
import { CERTS, examPlan } from "../../src/curriculum/exams";

describe("the exam page's plan", async () => {
  const plan = await examPlan();
  it.each([...CERTS])("%s: the domains make up the whole exam, heaviest first", (cert) => {
    const weights = plan[cert].map((d) => d.weight);
    expect(weights.reduce((a, b) => a + b, 0)).toBe(100);
    expect(weights).toEqual([...weights].sort((a, b) => b - a));
  });
  it.each([...CERTS])("%s: every chapter with a checkpoint for it is there", (cert) => {
    const shown = new Set(plan[cert].flatMap((d) => d.chapters.map((x) => x.chapter.id)));
    expect([...shown].sort()).toEqual(chapters.filter((ch) => ch.checkpoint.some((e) => e.cert === cert)).map((ch) => ch.id));
  });
});
