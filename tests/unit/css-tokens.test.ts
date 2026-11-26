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
  {
    file: "src/components/CodePanel.astro",
    prop: "max-block-size",
    value: "22rem",
    why: "code box scroll cap, component geometry",
  },
  {
    file: "src/components/CourseNav.astro",
    prop: "block-size",
    value: "6px",
    why: "progress meter thickness, component geometry",
  },
  {
    file: "src/components/CourseNav.astro",
    prop: "inline-size",
    value: "calc(min(330px, 88vw) + env(safe-area-inset-left))",
    why: "drawer width, layout geometry, Task 4",
  },
  {
    file: "src/components/MaturityBadge.astro",
    prop: "min-block-size",
    value: "1.75rem",
    why: "badge pill height, component geometry",
  },
  {
    file: "src/components/MaturityBadge.astro",
    prop: "inline-size",
    value: "0.5rem",
    why: "badge status dot, component geometry",
  },
  {
    file: "src/components/MaturityBadge.astro",
    prop: "block-size",
    value: "0.5rem",
    why: "badge status dot, component geometry",
  },
  {
    file: "src/components/ProjectBar.astro",
    prop: "inline-size",
    value: "1.75rem",
    why: "brand glyph size, component geometry",
  },
  {
    file: "src/components/ProjectBar.astro",
    prop: "block-size",
    value: "1.75rem",
    why: "brand glyph size, component geometry",
  },
  {
    file: "src/pages/practice.astro",
    prop: "min-inline-size",
    value: "7.5rem",
    why: "copy button minimum width, component geometry",
  },
  {
    file: "src/styles/global.css",
    prop: "max-inline-size",
    value: "56rem",
    why: "page measure, layout geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "min-block-size",
    value: "1.75rem",
    why: "verified pill height, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "inline-size",
    value: "0.5rem",
    why: "disclosure chevron box, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "block-size",
    value: "0.5rem",
    why: "disclosure chevron box, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "block-size",
    value: "clamp(230px, 44dvh, 400px)",
    why: "phone stage height, layout geometry, Task 4",
  },
  {
    file: "src/styles/lesson.css",
    prop: "block-size",
    value: "10px",
    why: "stage edge fade, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "block-size",
    value: "2.5rem",
    why: "scroll fade height, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "inline-size",
    value: "28px",
    why: "tracker page glyph disc, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "block-size",
    value: "28px",
    why: "tracker page glyph disc, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "inline-size",
    value: "1.5rem",
    why: "caption number disc, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "block-size",
    value: "1.5rem",
    why: "caption number disc, component geometry",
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

  test("font properties come from roles", () => {
    const FONT = /^(font-size|font|line-height|letter-spacing)$/;
    const ROLE = /^(var\(--(fs|fw|lh|ls|font)-[a-z-]+\)|inherit|0)$/;
    const bad = all.filter((d) => FONT.test(d.prop) && !ROLE.test(d.value));
    expect(bad.map(where)).toEqual([]);
  });

  test("no raw scale tokens in type", () => {
    const bad = all.filter((d) => d.value.includes("var(--text-") && !/^(color|border|background|fill|stroke|outline)/.test(d.prop) && !d.prop.startsWith("--"));
    const track = all.filter((d) => d.value.includes("var(--tracking-"));
    expect([...bad, ...track].map(where)).toEqual([]);
  });

  test("sizing properties use tokens", () => {
    const SIZING = /^(block-size|inline-size|min-block-size|min-inline-size|max-block-size|max-inline-size|width|height)$/;
    const bad = all.filter(
      (d) =>
        SIZING.test(d.prop) &&
        (d.value.match(LENGTH) ?? []).some((t) => !/^1px$/.test(t)) &&
        !ALLOW.some((a) => a.file === d.file && a.prop === d.prop && a.value === d.value),
    );
    expect(bad.map(where)).toEqual([]);
  });

  test("no --tap-min", () => {
    expect(all.filter((d) => d.value.includes("var(--tap-min)")).map(where)).toEqual([]);
  });

  test("learn.css defines the control tokens", () => {
    const learn = cssSources().find((s) => s.file === "src/styles/learn.css");
    const decls = declarations(learn?.css ?? "");
    const first: Record<string, string> = {};
    const last: Record<string, string> = {};
    for (const d of decls) {
      first[d.prop] ??= d.value;
      last[d.prop] = d.value;
    }
    expect(first).toMatchObject({
      "--control-h": "40px",
      "--control-h-touch": "44px",
      "--row-h": "40px",
      "--row-h-nested": "36px",
      "--target-min": "24px",
      "--chip-h": "24px",
      "--icon-s": "16px",
      "--icon-m": "20px",
    });
    expect(learn?.css).toMatch(/@media \(pointer: coarse\)/);
    expect([last["--control-h"], last["--row-h"], last["--row-h-nested"]]).toEqual(["44px", "44px", "44px"]);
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

  test("learn.css defines the type roles of the spec, desktop then phone", () => {
    const learn = cssSources().find((s) => s.file === "src/styles/learn.css");
    const decls = declarations(learn?.css ?? "");
    // First declaration of a property is the desktop value, the last one (inside the single media block) the phone value.
    const desktop: Record<string, string> = {};
    const phone: Record<string, string> = {};
    for (const d of decls) {
      desktop[d.prop] ??= d.value;
      phone[d.prop] = d.value;
    }
    expect(learn?.css.match(/@media \(max-width: 639\.98px\)/g)).toHaveLength(1);
    // [role, size px, weight, line-height, tracking, phone size px]
    const table: [string, number, number, number, string, number][] = [
      ["page-title", 30, 700, 1.15, "-0.02em", 24],
      ["section-title", 22, 700, 1.25, "-0.012em", 20],
      ["step-title", 20, 700, 1.2, "-0.012em", 20],
      ["card-title", 17, 700, 1.3, "-0.005em", 17],
      ["lead", 17, 400, 1.5, "0", 17],
      ["body", 15, 400, 1.55, "0", 16],
      ["body-strong", 15, 600, 1.55, "0", 16],
      ["small-body", 14, 400, 1.5, "0", 15],
      ["label", 14, 600, 1.25, "0", 15],
      ["row", 14, 400, 1.25, "0", 15],
      ["caption", 13, 400, 1.4, "0", 13],
      ["caption-strong", 13, 600, 1.4, "0", 13],
      ["eyebrow", 12, 600, 1.3, "0.07em", 12],
      ["code", 13, 400, 1.6, "0", 13],
      ["code-meta", 12, 400, 1.4, "0", 12],
      ["counter", 13, 600, 1, "0", 13],
      ["stat", 20, 600, 1.1, "0", 20],
      ["brand", 18, 700, 1.2, "-0.02em", 18],
    ];
    const rem = (px: number): string => `${px / 16}rem`;
    for (const [role, px, fw, lh, ls, phonePx] of table) {
      expect([role, desktop[`--fs-${role}`], desktop[`--fw-${role}`], desktop[`--lh-${role}`], desktop[`--ls-${role}`]]).toEqual([
        role, rem(px), String(fw), String(lh), ls,
      ]);
      expect(desktop[`--font-${role}`]).toMatch(new RegExp(`^var\\(--fw-${role}\\) var\\(--fs-${role}\\) / var\\(--lh-${role}\\) var\\(--font-(sans|mono)\\)$`));
      expect([role, phone[`--fs-${role}`] ?? desktop[`--fs-${role}`]]).toEqual([role, rem(phonePx)]);
    }
    expect(desktop["--fs-code-inline"]).toBe("0.9em");
  });
});
