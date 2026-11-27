// @ts-expect-error node types are not installed; vitest runs in node
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import * as scene from "../../src/engine/scene";
import { report } from "../../src/engine/report";

declare const process: { cwd(): string };

/*
 * The engine's modules import each other without a cycle: a module that only needs `report` (motion, plan, builders)
 * takes it from the leaf report.ts, and only types from scene.ts. A cycle makes a module's exports undefined while the
 * other evaluates (which one depends on who imports first). `import type` lines are erased, so they do not count.
 */
const DIR = `${process.cwd()}/src/engine`;

function valueImports(file: string): string[] {
  const src = readFileSync(`${DIR}/${file}`, "utf8") as string;
  const out: string[] = [];
  for (const m of src.matchAll(/^import\s+(type\s+)?[^;]*?from\s+"\.\/([\w-]+)"/gm)) if (!m[1]) out.push(`${m[2]}.ts`);
  return out;
}

test("the engine's value imports have no cycle", () => {
  const files = (readdirSync(DIR) as string[]).filter((f) => f.endsWith(".ts"));
  const graph = new Map(files.map((f) => [f, valueImports(f).filter((d) => files.includes(d))]));
  const cycles: string[] = [];
  const walk = (f: string, path: string[]) => {
    if (path.includes(f)) {
      cycles.push([...path.slice(path.indexOf(f)), f].join(" -> "));
      return;
    }
    for (const d of graph.get(f) ?? []) walk(d, [...path, f]);
  };
  for (const f of files) walk(f, []);
  expect([...new Set(cycles)]).toEqual([]);
});

test("scene.ts re-exports report from its leaf module", () => {
  expect(scene.report).toBe(report);
});
