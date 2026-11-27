// @ts-expect-error node types are not installed; vitest runs in node
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { num2, r2, ringPath } from "../../src/engine/num";

declare const process: { cwd(): string };

/* The engine's one number formatter: every coordinate it writes into SVG markup has two decimals and no "-0". */

test("r2 rounds to 0.01, symmetrically, and never gives -0", () => {
  // 1.005 is 1.00499999... as a double, so it rounds down, as every engine writer did before r2 existed.
  expect(r2(1.005)).toBe(1);
  expect(r2(1.006)).toBe(1.01);
  expect(Object.is(r2(-0.001), 0)).toBe(true);
  expect(Object.is(r2(-0), 0)).toBe(true);
  // Symmetric: -p mirrors p (the half-way case rounds away from zero on both sides).
  expect(r2(-0.125)).toBe(-r2(0.125));
  expect(r2(-0.125)).toBe(-0.13);
});

test("num2 is r2 as a string, with no negative zero", () => {
  expect(num2(-0.004)).toBe("0");
  expect(num2(1.23456)).toBe("1.23");
  expect(num2(-12)).toBe("-12");
});

test("ringPath is a closed polyline with two decimals", () => {
  expect(ringPath([[0, 0], [1.234, 2]])).toBe("M0 0L1.23 2Z");
  expect(ringPath([[-0.001, 3.999]])).toBe("M0 4Z");
});

test("no engine file rounds to two decimals on its own", () => {
  const dir = `${process.cwd()}/src/engine`;
  const files = (readdirSync(dir) as string[]).filter((f) => f.endsWith(".ts") && f !== "num.ts");
  expect(files.length).toBeGreaterThan(5);
  const own = files.filter((f) => /\*\s*100\)\s*\/\s*100/.test(readFileSync(`${dir}/${f}`, "utf8") as string));
  expect(own).toEqual([]);
});
