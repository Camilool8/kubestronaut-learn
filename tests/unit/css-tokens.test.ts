import { describe, expect, test } from "vitest";
import { cssSources, declarations } from "./helpers/css-source";

/**
 * Files outside the spacing, sizing and type rules: tokens.css is vendored, learn.css defines the scale, scene.css is
 * scene geometry. scene.css still takes its durations and curves from tokens (that rule reads `ruled`, below).
 */
const EXEMPT = ["src/styles/tokens.css", "src/styles/learn.css", "src/styles/scene.css"];

/**
 * Raw values the rules let through, each with its reason: spacing and sizes that are geometry tied to a computed height
 * or a component's own shape (not a rhythm step), and type faces outside a role. An entry matches one declaration:
 * `file`, `selector` (the innermost prelude, whitespace collapsed), `prop` and the exact `value`.
 */
const ALLOW: { file: string; selector: string; prop: string; value: string; why: string }[] = [
  {
    file: "src/styles/global.css",
    prop: "--bar-block-size",
    value: "3.5rem",
    selector: ":root",
    why: "the bar's height without its 1px border; the sidebar and toast offsets follow it, and it scales with root font size",
  },
  {
    file: "src/styles/global.css",
    prop: "--bar-block-size",
    value: "3rem",
    selector: ":root",
    why: "the bar's height on a landscape phone (48px), as above; lesson.css's two-column layout takes the rest",
  },
  {
    file: "src/styles/global.css",
    prop: "margin",
    value: "-1px",
    selector: ".visually-hidden",
    why: "visually-hidden clip geometry (1px box pulled back by its own size), not rhythm",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--dot",
    value: "max(30px, 1.875rem)",
    selector: ".tracker",
    why: "tracker dot diameter, a component size, not spacing",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--step-shift",
    value: "-30px",
    selector: ".steps > li[data-leaving=\"forward\"], .steps > li[data-entering=\"back\"]",
    why: "step slide travel, motion geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "--step-shift",
    value: "30px",
    selector: ".steps > li[data-leaving=\"back\"], .steps > li[data-entering=\"forward\"]",
    why: "step slide travel, motion geometry",
  },
  {
    file: "src/components/CodePanel.astro",
    prop: "max-block-size",
    value: "22rem",
    selector: ".code",
    why: "code box scroll cap, component geometry",
  },
  {
    file: "src/components/CourseNav.astro",
    prop: "block-size",
    value: "6px",
    selector: ".meter",
    why: "progress meter thickness, component geometry",
  },
  {
    file: "src/components/MaturityBadge.astro",
    prop: "inline-size",
    value: "0.5rem",
    selector: ".badge::before",
    why: "badge status dot, component geometry",
  },
  {
    file: "src/components/MaturityBadge.astro",
    prop: "block-size",
    value: "0.5rem",
    selector: ".badge::before",
    why: "badge status dot, component geometry",
  },
  {
    file: "src/pages/practice.astro",
    prop: "min-inline-size",
    value: "7.5rem",
    selector: "button",
    why: "copy button minimum width, component geometry",
  },
  {
    file: "src/styles/global.css",
    prop: "max-inline-size",
    value: "56rem",
    selector: ".page",
    why: "page measure, layout geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "inline-size",
    value: "0.5rem",
    selector: ":is(.lesson-about > summary, .sources-toggle:not(:disabled))::after",
    why: "disclosure chevron box, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "block-size",
    value: "0.5rem",
    selector: ":is(.lesson-about > summary, .sources-toggle:not(:disabled))::after",
    why: "disclosure chevron box, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "block-size",
    value: "10px",
    selector: ".ks-js .stage::before",
    why: "stage edge fade, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "block-size",
    value: "2.5rem",
    selector: ".ks-js .steps > li[data-scrolls]::before, .ks-js .steps > li[data-scrolls]::after",
    why: "scroll fade height, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "inline-size",
    value: "28px",
    selector: ".tracker-page > span",
    why: "tracker page glyph disc, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "block-size",
    value: "28px",
    selector: ".tracker-page > span",
    why: "tracker page glyph disc, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "inline-size",
    value: "1.5rem",
    selector: ".caption-num",
    why: "caption number disc, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    prop: "block-size",
    value: "1.5rem",
    selector: ".caption-num",
    why: "caption number disc, component geometry",
  },
  {
    file: "src/styles/lesson.css",
    selector: ".caption-sub",
    prop: "font-family",
    value: "var(--font-mono)",
    why: "a machine value (an address) in the caption's 13/400: the code role's face and size, so the census reads it as code",
  },
  {
    file: "src/styles/lesson.css",
    selector: ".scene .caption-marker text",
    prop: "font-family",
    value: "var(--font-mono)",
    why: "the marker's numeral is SVG text in scene units (scene.css's own type), outside the HTML roles",
  },
  {
    file: "src/components/Sources.astro",
    selector: "li::marker",
    prop: "font-family",
    value: "var(--font-mono)",
    why: "the list's entry numbers, a ::marker in the entry's own size; markers carry no text node for the census",
  },
];

const SPACING = /^(padding|margin|gap|row-gap|column-gap|inset|top|right|bottom|left|scroll-margin|scroll-padding)(-|$)/;
const LENGTH = /(?<![\w.-])-?\d*\.?\d+(px|rem|em)\b/g;
const TIME = /(?<![\w.-])-?\d*\.?\d+m?s\b/g;

const sources = cssSources().filter((s) => !EXEMPT.includes(s.file));
/** Border, outline, radius, shadow and stroke rules also cover scene.css: only the two token files may hold raw values. */
const TOKEN_FILES = ["src/styles/tokens.css", "src/styles/learn.css"];
const ruled = cssSources()
  .filter((s) => !TOKEN_FILES.includes(s.file))
  .flatMap((s) => declarations(s.css, s.file).map((d) => ({ ...d, file: s.file })));
const componentPrivate = (d: { file: string; prop: string }): boolean =>
  d.prop.startsWith("--_") && (d.file.startsWith("src/components/") || d.file.startsWith("src/pages/"));
const allowed = (d: { file: string; selector: string; prop: string; value: string }): boolean =>
  ALLOW.some((a) => a.file === d.file && a.selector === d.selector && a.prop === d.prop && a.value === d.value);
const all = sources.flatMap((s) =>
  declarations(s.css, s.file).map((d) => ({ ...d, file: s.file })),
);
const where = (d: { file: string; line: number; selector: string; prop: string; value: string }): string =>
  `${d.file}:${d.line} ${d.selector} { ${d.prop}: ${d.value} }`;

describe("css source parser", () => {
  // The guard is only as good as its parser: a source it cannot read must fail the run, not go silent.
  test("a stray ) throws instead of hiding every later declaration", () => {
    expect(() => declarations("a { padding: calc(1px)); } b { margin: 3px; }", "x.css")).toThrow(/x\.css:1: a \) with no \(/);
  });
  test("an unclosed (, string or block throws", () => {
    expect(() => declarations("a { padding: calc(1px; }", "x.css")).toThrow(/never closed/);
    expect(() => declarations('a { content: "abc; }', "x.css")).toThrow(/never closes/);
    expect(() => declarations("a { padding: 0;", "x.css")).toThrow(/block\(s\) never closed/);
    expect(() => declarations("a { padding: 0; } }", "x.css")).toThrow(/no block open/);
  });
  test("an escaped quote stays inside its string", () => {
    const d = declarations('a { content: "\\""; margin: 3px; } b { padding: 5px; }');
    expect(d.map((x) => [x.selector, x.prop, x.value])).toEqual([
      ["a", "content", '"\\""'],
      ["a", "margin", "3px"],
      ["b", "padding", "5px"],
    ]);
  });
  test("every source parses with its declarations intact", () => {
    // Per file, not only in total: a file that went silent would pass a global count.
    for (const s of cssSources()) {
      const hasDecl = /[\w-]\s*:\s*[^;{}]+;/.test(s.css);
      if (hasDecl) expect(declarations(s.css, s.file).length, s.file).toBeGreaterThan(0);
    }
  });
});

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
        !allowed(d) &&
        !componentPrivate(d),
    );
    expect(bad.map(where)).toEqual([]);
  });

  test("durations and curves come from tokens (scene.css included)", () => {
    const bad = ruled.filter(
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

  test("type faces come from the roles", () => {
    // A role is a face as well as a size and weight (--font-R carries the family): a family set on its own makes a
    // pair the census cannot see, such as Mono at a Sans role's size.
    const bad = ruled.filter((d) => d.prop === "font-family" && !allowed(d));
    expect(bad.map(where)).toEqual([]);
  });

  test("Mono is set only at the weights that load, 400 and 600", () => {
    // global.css loads Plex Mono 400 and 600 (font-synthesis: none), so any other weight renders as one of them and a
    // font string read from the computed style (canvas text widths) would name a face that is not drawn.
    const bad = ruled.filter((d) => {
      if (!d.value.includes("--font-mono")) return false;
      const w = /^(\d{3})\s/.exec(d.value)?.[1];
      return d.prop === "font" && w !== undefined && w !== "400" && w !== "600";
    });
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
        !allowed(d) &&
        !componentPrivate(d),
    );
    expect(bad.map(where)).toEqual([]);
  });

  test("no --tap-min", () => {
    expect(all.filter((d) => d.value.includes("var(--tap-min)")).map(where)).toEqual([]);
  });

  test("hyphen-joined identifiers are not raw lengths or times", () => {
    const d = declarations("a { padding: var(--x-1px); animation-duration: var(--x-150ms); }", "x.css");
    expect(d[0]!.value.match(LENGTH) ?? []).toEqual([]);
    expect(d[1]!.value.match(TIME) ?? []).toEqual([]);
  });

  test("border widths do not use the thin, medium or thick keywords", () => {
    const bad = ruled.filter((d) => /^(border|outline)/.test(d.prop) && /\b(thin|medium|thick)\b/.test(d.value));
    expect(bad.map(where)).toEqual([]);
  });

  test("shadows do not use drop-shadow()", () => {
    const bad = ruled.filter((d) => /(shadow|filter)$/.test(d.prop) && d.value.includes("drop-shadow("));
    expect(bad.map(where)).toEqual([]);
  });

  test("a component may keep a private --_ custom property", () => {
    const css = ".x { --_pad: 12px; padding: var(--_pad); }";
    const d = declarations(css, "src/components/Example.astro").map((x) => ({ ...x, file: "src/components/Example.astro" }));
    const bad = d.filter((x) => (x.value.match(LENGTH) ?? []).length > 0 && !componentPrivate(x) && !x.value.startsWith("var("));
    expect(bad).toEqual([]);
    expect(componentPrivate(d[0]!)).toBe(true);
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
      "--control-h": "max(40px, 2.5rem)",
      "--control-h-touch": "44px",
      "--row-h": "40px",
      "--row-h-nested": "36px",
      "--target-min": "24px",
      "--chip-h": "24px",
      "--pill-h": "1.75rem",
      "--icon-s": "16px",
      "--icon-m": "20px",
      "--icon-l": "24px",
    });
    expect(learn?.css).toMatch(/@media \(pointer: coarse\)/);
    expect([last["--control-h"], last["--row-h"], last["--row-h-nested"]]).toEqual(["max(44px, 2.75rem)", "44px", "44px"]);
  });

  test("border and outline widths use tokens", () => {
    const BORDER = /^(border(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-width)?|outline(-width|-offset)?|column-rule(-width)?)$/;
    const bad = ruled.filter((d) => BORDER.test(d.prop) && (d.value.match(LENGTH) ?? []).length > 0 && !allowed(d));
    expect(bad.map(where)).toEqual([]);
  });

  test("radii use tokens", () => {
    const bad = ruled.filter(
      (d) => (/radius$/.test(d.prop) || /^(rx|ry)$/.test(d.prop)) && (d.value.match(LENGTH) ?? []).length > 0 && !allowed(d),
    );
    expect(bad.map(where)).toEqual([]);
  });

  test("shadows use tokens", () => {
    const bad = ruled.filter(
      (d) => /^(box-shadow|text-shadow)$/.test(d.prop) && (d.value.match(LENGTH) ?? []).length > 0 && !allowed(d),
    );
    expect(bad.map(where)).toEqual([]);
  });

  test("stroke widths use tokens", () => {
    const bad = ruled.filter(
      (d) => d.prop === "stroke-width" && !/^(var\(--[\w-]+\)|inherit|0)$/.test(d.value) && !allowed(d),
    );
    expect(bad.map(where)).toEqual([]);
  });

  test("learn.css defines the border, focus, radius, ink and stroke tokens", () => {
    const learn = cssSources().find((s) => s.file === "src/styles/learn.css");
    const got = Object.fromEntries(declarations(learn?.css ?? "").map((d) => [d.prop, d.value]));
    expect(got).toMatchObject({
      "--border-w": "1px",
      "--border-w-strong": "2px",
      "--border-w-mark": "3px",
      "--focus-w": "3px",
      "--focus-offset": "2px",
      "--focus-offset-inset": "-3px",
      "--r-chip": "var(--radius-s)",
      "--r-ctl": "var(--radius-m)",
      "--r-card": "var(--radius-xl)",
      "--r-pill": "var(--radius-pill)",
      "--ink-shadow-l": "4px 4px 0 var(--stage-ink)",
      "--ink-shadow-m": "3px 3px 0 var(--stage-ink)",
      "--ink-shadow-s": "2px 2px 0 var(--stage-ink)",
      "--ink-shadow-xs": "1px 1px 0 var(--stage-ink)",
      "--ink-shadow-edge": "4px 0 0 var(--stage-ink)",
      "--ink-halo": "0 0 0 3px var(--accent-soft)",
      "--ink-drop": "0 12px 16px -14px var(--stage-shade)",
      "--stroke-box": "1.5px",
      "--stroke-label": "1.25px",
      "--stroke-hair": "1px",
      "--stroke-mark": "2px",
      "--stroke-strike": "3px",
      "--stroke-stamp": "2.5px",
      "--stroke-line": "1.5px",
      "--icon-stroke": "1.75",
      "--icon-stroke-bold": "2.25",
    });
  });

  test("every ALLOW entry is still needed", () => {
    const stale = ALLOW.filter(
      (a) => !ruled.some((d) => d.file === a.file && d.selector === a.selector && d.prop === a.prop && d.value === a.value),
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
      "--ease-out-quart": "cubic-bezier(0.25, 1, 0.5, 1)",
      "--ease-out-quint": "cubic-bezier(0.22, 1, 0.36, 1)",
      "--ease-out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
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
      ["label", 14, 600, 1.35, "0", 15],
      ["row", 14, 400, 1.25, "0", 15],
      ["caption", 13, 400, 1.4, "0", 13],
      ["caption-strong", 13, 600, 1.4, "0", 13],
      ["eyebrow", 12, 600, 1.3, "0.07em", 12],
      ["code", 13, 400, 1.6, "0", 13],
      ["code-meta", 12, 400, 1.4, "0", 12],
      ["counter", 13, 600, 1, "0", 13],
      ["stat", 20, 600, 1.1, "0", 20],
      ["brand", 15, 600, 1.55, "0", 16],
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
