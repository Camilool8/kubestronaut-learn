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
  {
    file: "src/styles/global.css",
    prop: "--bar-block-size",
    value: "3.5rem",
    why: "the bar's height without its 1px border; the sidebar and toast offsets follow it, and it scales with root font size",
  },
  {
    file: "src/styles/global.css",
    prop: "margin",
    value: "-1px",
    why: "visually-hidden clip geometry (1px box pulled back by its own size), not rhythm",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--phone-bar",
    value: "calc(84px + env(safe-area-inset-bottom))",
    why: "phone bottom bar height, a computed component height; Task 4 replaces it with layout tokens",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--tablet-stage",
    value: "clamp(260px, 48dvh, 540px)",
    why: "tablet stage height clamp, layout geometry; Task 4 replaces it with layout tokens",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--card-max",
    value: "max(16rem, (100dvh - var(--bar-block-size) - 1px) * 0.55)",
    why: "the 1px is the bar's border, subtracted from the viewport to match --bar-block-size; Task 4 removes the layout",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--card-max",
    value: "calc((100dvh - var(--bar-block-size) - 1px) * 0.55)",
    why: "the 1px is the bar's border, as above; Task 4 removes the layout",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--card-max",
    value: "calc(100dvh - clamp(230px, 44dvh, 400px) - var(--phone-bar) - var(--sp-16))",
    why: "the clamp is the phone stage height the card must clear; Task 4 replaces it with --stage-phone",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--dot",
    value: "30px",
    why: "tracker dot diameter, a component size, not spacing",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--line",
    value: "1.5px",
    why: "tracker connector stroke width, not spacing",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--step-shift",
    value: "-30px",
    why: "step slide travel, motion geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--step-shift",
    value: "30px",
    why: "step slide travel, motion geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--rail",
    value: "clamp(340px, 37vw, 430px)",
    why: "rail column width, layout geometry; Task 4 replaces it with layout tokens",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--rail",
    value: "clamp(400px, 31vw, 440px)",
    why: "rail column width, layout geometry; Task 4 replaces it with layout tokens",
  },
];

const SPACING = /^(padding|margin|gap|row-gap|column-gap|inset|top|right|bottom|left|scroll-margin|scroll-padding)(-|$)/;
const LENGTH = /(?<![\w.])-?\d*\.?\d+(px|rem|em)\b/g;
const TIME = /(?<![\w.])-?\d*\.?\d+m?s\b/g;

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
        (SPACING.test(d.prop.toLowerCase()) || d.prop.startsWith("--")) &&
        (d.value.match(LENGTH) ?? []).length > 0 &&
        !ALLOW.some((a) => a.file === d.file && a.prop === d.prop && a.value === d.value),
    );
    expect(bad.map(where)).toEqual([]);
  });

  test("durations and curves come from tokens", () => {
    const bad = all.filter(
      (d) =>
        (d.value.match(TIME) ?? []).some((t) => !/^-?0*\.?0+m?s$/.test(t)) || d.value.includes("cubic-bezier("),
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
