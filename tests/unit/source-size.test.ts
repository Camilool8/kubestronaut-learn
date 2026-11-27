// @ts-expect-error node types are not installed; vitest runs in node
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

declare const process: { cwd(): string };

/*
 * The lesson runtime stays in small files (foundation-grade Task 11): every file under src/client/lesson/ is a card,
 * the controller, the stage or their helpers, each at most 250 lines; src/client/lesson.ts only re-exports.
 */
const ROOT = process.cwd();
const lines = (file: string): number => (readFileSync(file, "utf8") as string).trimEnd().split("\n").length;
const walk = (d: string): string[] =>
  (readdirSync(d, { withFileTypes: true }) as { name: string; isDirectory(): boolean }[]).flatMap((e) =>
    e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`],
  );

test("every file under src/client/lesson/ is at most 250 lines", () => {
  const dir = `${ROOT}/src/client/lesson`;
  expect(existsSync(dir), "src/client/lesson/ exists").toBe(true);
  const files = walk(dir);
  expect(files.length).toBeGreaterThan(0);
  const over = files.map((f) => ({ file: f.slice(ROOT.length + 1), lines: lines(f) })).filter((f) => f.lines > 250);
  expect(over).toEqual([]);
});

test("src/client/lesson.ts is a re-export of at most 15 lines", () => {
  expect(lines(`${ROOT}/src/client/lesson.ts`)).toBeLessThanOrEqual(15);
});
