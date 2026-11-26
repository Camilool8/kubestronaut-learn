import { describe, expect, test } from "vitest";
import { cssSources, declarations } from "./helpers/css-source";

/** Files outside the token rules: tokens.css is vendored, learn.css defines the scale, scene.css is scene geometry. */
const EXEMPT = ["src/styles/tokens.css", "src/styles/learn.css", "src/styles/scene.css"];

/**
 * Spacing that is geometry tied to a computed height, not a rhythm step. Every entry says why.
 * `value` is the exact declaration value.
 */
const ALLOW: { file: string; prop: string; value: string; why: string }[] = [
  {
    file: "src/styles/lesson.css",
    prop: "scroll-margin-block",
    value: "calc(clamp(230px, 44dvh, 400px) + var(--sp-16)) calc(var(--phone-bar) + var(--sp-16))",
    why: "the clamp is the phone stage's height, so the anchor lands just under the pinned stage; Task 4 replaces it with --stage-phone",
  },
];

const SPACING = /^(padding|margin|gap|row-gap|column-gap|inset|top|right|bottom|left|scroll-margin|scroll-padding)(-|$)/;
const LENGTH = /(?<![\w-])\d*\.?\d+(px|rem|em)\b/g;
const TIME = /(?<![\w-])\d*\.?\d+m?s\b/g;

const sources = cssSources().filter((s) => !EXEMPT.includes(s.file));
const all = sources.flatMap((s) =>
  declarations(s.css).map((d) => ({ ...d, file: s.file })),
);
const where = (d: { file: string; line: number; selector: string; prop: string; value: string }): string =>
  `${d.file}:${d.line} ${d.selector} { ${d.prop}: ${d.value} }`;

describe("css source guard", () => {
  test("finds the sources", () => {
    expect(sources.length).toBeGreaterThan(15);
    expect(all.length).toBeGreaterThan(300);
  });

  test("spacing properties use the --sp scale", () => {
    const bad = all.filter(
      (d) =>
        SPACING.test(d.prop) &&
        (d.value.match(LENGTH) ?? []).length > 0 &&
        !ALLOW.some((a) => a.file === d.file && a.prop === d.prop && a.value === d.value),
    );
    expect(bad.map(where)).toEqual([]);
  });

  test("durations and curves come from tokens", () => {
    const bad = all.filter(
      (d) =>
        (d.value.match(TIME) ?? []).some((t) => t !== "0s") || d.value.includes("cubic-bezier("),
    );
    expect(bad.map(where)).toEqual([]);
  });

  test("no indexed spacing tokens", () => {
    expect(all.filter((d) => d.value.includes("var(--space-")).map(where)).toEqual([]);
  });

  test("every ALLOW entry is still needed", () => {
    const stale = ALLOW.filter(
      (a) => !all.some((d) => d.file === a.file && d.prop === a.prop && d.value === a.value),
    );
    expect(stale).toEqual([]);
  });

  test("learn.css defines the scale", () => {
    const learn = cssSources().find((s) => s.file === "src/styles/learn.css");
    expect(learn).toBeDefined();
    const got = Object.fromEntries(declarations(learn?.css ?? "").map((d) => [d.prop, d.value]));
    const want: Record<string, string> = {
      "--dur-1": "150ms",
      "--dur-2": "220ms",
      "--dur-3": "320ms",
      "--dur-4": "400ms",
      "--delay-1": "60ms",
      "--delay-swap": "110ms",
      "--ease-settle": "cubic-bezier(0.2, 0.8, 0.2, 1)",
      "--ease-pop": "cubic-bezier(0.3, 0, 0.2, 1)",
    };
    for (const n of [2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64]) want[`--sp-${n}`] = `${n}px`;
    expect(got).toMatchObject(want);
  });
});
