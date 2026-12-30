// @ts-expect-error node types are not installed; vitest runs in node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { parse } from "yaml";
import { course } from "../../course.config";
import curriculum from "../../src/curriculum/en.yaml?raw";

/* practice.yaml feeds the simulator part of "Try it" (src/lessons/practice.ts). */
const exams: Record<string, { domains: Record<string, string> }> = parse(curriculum).exams;
const topicsOf = (bank: unknown) => Object.entries(course.banks).filter(([, b]) => b === bank).flatMap(([cert]) => Object.values(exams[cert]!.domains));
const ROOT = "src/lessons";
const folders = (path: string): string[] =>
  (readdirSync(path, { withFileTypes: true }) as { name: string; isDirectory(): boolean }[]).filter((e) => e.isDirectory()).map((e) => `${path}/${e.name}`);
const records: string[] = folders(ROOT).flatMap(folders).map((lesson) => `${lesson}/practice.yaml`).filter((path) => existsSync(path));

describe.each(records)("%s", (path: string) => {
  test("is valid, and every task names its bank, number, title and exam topic", () => {
    const { testable, questions = [] } = parse(readFileSync(path, "utf8")).simulator as { testable: boolean; questions?: Record<string, unknown>[] };
    expect(questions.length > 0, "testable says whether the record names tasks").toBe(testable);
    for (const q of questions) {
      expect(q, JSON.stringify(q)).toMatchObject({ question: expect.stringMatching(/^q\d+$/), title: expect.stringMatching(/\S/) });
      // The topic is part of the link that starts the simulator: a name it does not know opens an error page.
      expect(topicsOf(q.bank), JSON.stringify(q)).toContain(q.domain);
    }
  });
});
