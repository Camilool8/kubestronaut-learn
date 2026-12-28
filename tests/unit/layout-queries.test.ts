import { describe, expect, test } from "vitest";
// @ts-expect-error node types are not installed; vitest runs in node
import { readdirSync, readFileSync } from "node:fs";
import { cssSources, preludes } from "./helpers/css-source";
import {
  DRAWER_LAYOUT,
  LANDSCAPE_LAYOUT,
  PHONE_LAYOUT,
  RAIL_LAYOUT,
  SIDEBAR_LAYOUT,
  TABLET_LAYOUT,
} from "../../src/client/layout-queries";

declare const process: { cwd(): string };

/*
 * One source for the layout queries (src/client/layout-queries.ts). The stylesheets cannot import it, so every CSS
 * copy is pinned here to the exported string, term for term; a near-copy (another breakpoint value, an `or` where the
 * others list terms) fails.
 */

/** A media query as its comma-separated terms, lower case, whitespace dropped inside and around the parentheses. */
const terms = (q: string): string[] =>
  q
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\s*:\s*/g, ": ")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
const norm = (q: string): string => terms(q).join(", ");

/** Every @media query in the site's own sources (tokens.css is vendored and keeps the simulator's breakpoints). */
const media = cssSources()
  .filter((s) => s.file !== "src/styles/tokens.css")
  .flatMap((s) =>
    preludes(s.css, s.file)
      .filter((p) => p.prelude.startsWith("@media "))
      .map((p) => ({ file: s.file, line: p.line, query: p.prelude.slice("@media ".length) })),
  );
const where = (m: { file: string; line: number; query: string }) => `${m.file}:${m.line} @media ${m.query}`;

const LAYOUTS = { RAIL_LAYOUT, LANDSCAPE_LAYOUT, TABLET_LAYOUT, PHONE_LAYOUT } as const;

/** Queries that share a layout threshold without being one of the layouts; each says why. */
const OTHER: { file: string; query: string; why: string }[] = [
  {
    file: "src/components/CourseNav.astro",
    query: "(max-width: 1259.98px) and (max-height: 520px)",
    why: "the drawer on a short screen scrolls as a whole, at every width the drawer exists",
  },
  {
    file: "src/components/SiteSearch.astro",
    query: `(max-width: 639.98px), ${LANDSCAPE_LAYOUT}`,
    why: "the search fills the screen on a phone, held either way",
  },
];

describe("layout queries: one source", () => {
  test("finds the stylesheets' media queries", () => {
    expect(media.length).toBeGreaterThan(20);
  });

  test("every query that uses the 520px height threshold is one of the layouts, written the same", () => {
    const known = new Set(Object.values(LAYOUTS).map(norm));
    const other = new Set(OTHER.map((o) => `${o.file} ${norm(o.query)}`));
    const bad = media.filter((m) => /520/.test(m.query) && !known.has(norm(m.query)) && !other.has(`${m.file} ${norm(m.query)}`));
    expect(bad.map(where)).toEqual([]);
  });

  test("each layout is where the stylesheets need it", () => {
    const files = (q: string) => [...new Set(media.filter((m) => norm(m.query) === norm(q)).map((m) => m.file))].sort();
    expect(files(RAIL_LAYOUT)).toEqual(["src/styles/lesson.css"]);
    expect(files(LANDSCAPE_LAYOUT)).toEqual(["src/components/ProjectBar.astro", "src/components/SearchButton.astro", "src/styles/global.css", "src/styles/lesson.css"]);
    expect(files(TABLET_LAYOUT)).toEqual(["src/styles/lesson.css"]);
    expect(files(PHONE_LAYOUT)).toEqual(["src/styles/lesson.css"]);
    // The rail's two blocks (the card cap, then the grid) both use it.
    expect(media.filter((m) => norm(m.query) === norm(RAIL_LAYOUT)).length).toBe(2);
  });

  test("the breakpoints are the layout values and no near miss", () => {
    // Every width or height in a query near a layout edge is that edge or its .02px complement.
    const EDGES = [
      { near: [600, 680], ok: ["639.98px", "640px"] },
      { near: [860, 940], ok: ["899.98px", "900px"] },
      { near: [500, 540], ok: ["520px", "520.02px"] },
      { near: [1220, 1300], ok: ["1259.98px", "1260px"] },
    ];
    const bad: string[] = [];
    for (const m of media)
      for (const [, n] of m.query.matchAll(/(\d+(?:\.\d+)?px)/g)) {
        const edge = EDGES.find((e) => parseFloat(n!) >= e.near[0]! && parseFloat(n!) <= e.near[1]!);
        if (edge && !edge.ok.includes(n!)) bad.push(`${where(m)} (${n})`);
      }
    expect(bad).toEqual([]);
  });

  test("no query still uses the 520.02px band", () => {
    expect(media.filter((m) => m.query.includes("520.02"))).toEqual([]);
  });

  test("the sidebar query and its complement are written one way", () => {
    const bad = media.filter(
      (m) =>
        /12(59|60)/.test(m.query) &&
        !terms(m.query).every((t) => t.split(" and ").some((part) => part === norm(SIDEBAR_LAYOUT) || part === norm(DRAWER_LAYOUT))),
    );
    expect(bad.map(where)).toEqual([]);
  });

  test("TypeScript reads layout queries only from layout-queries.ts", () => {
    const ROOT = process.cwd();
    const dir = `${ROOT}/src/client`;
    const walk = (d: string): string[] =>
      (readdirSync(d, { withFileTypes: true }) as { name: string; isDirectory(): boolean }[]).flatMap((e) =>
        e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`],
      );
    const bad = walk(dir)
      .filter((f) => f.endsWith(".ts") && !f.endsWith("/layout-queries.ts"))
      .filter((f) => /\((min|max)-(width|height)\s*:/.test(readFileSync(f, "utf8") as string));
    expect(bad.map((f) => f.slice(ROOT.length + 1))).toEqual([]);
  });
});

/* ------------------------------------------------------------------ the layouts partition the windows */

type Env = { w: number; h: number; pointer: "fine" | "coarse" | "none" };

/** Evaluates the plain `and`/comma queries used here (min/max width and height, orientation, pointer). */
function matches(query: string, env: Env): boolean {
  return terms(query).some((term) =>
    term.split(" and ").every((part) => {
      const m = /^\(([a-z-]+): ([^)]+)\)$/.exec(part.trim());
      if (!m) {
        const range = /^\(([a-z-]+) (>|>=|<|<=) ([^)]+)\)$/.exec(part.trim());
        if (!range) throw new Error(`unsupported media feature: ${part}`);
        const px = parseFloat(range[3]!);
        const n = range[1] === "height" ? env.h : range[1] === "width" ? env.w : Number.NaN;
        if (Number.isNaN(n)) throw new Error(`unsupported media feature: ${part}`);
        if (range[2] === ">") return n > px;
        if (range[2] === ">=") return n >= px;
        if (range[2] === "<") return n < px;
        return n <= px;
      }
      const [, feature, value] = m;
      const px = parseFloat(value!);
      switch (feature) {
        case "min-width":
          return env.w >= px;
        case "max-width":
          return env.w <= px;
        case "min-height":
          return env.h >= px;
        case "max-height":
          return env.h <= px;
        case "orientation":
          return value === (env.h >= env.w ? "portrait" : "landscape");
        case "pointer":
          return value === env.pointer;
        default:
          throw new Error(`unsupported media feature: ${feature}`);
      }
    }),
  );
}

describe("layout queries: the lesson layouts", () => {
  const widths = [320, 390, 639, 639.98, 640, 768, 844, 899, 899.98, 900, 932, 1024, 1280, 1440];
  const heights = [360, 390, 430, 479, 500, 519, 520, 520.01, 520.5, 521, 600, 740, 844, 1024];
  const envs: Env[] = [];
  for (const w of widths) for (const h of heights) for (const pointer of ["fine", "coarse", "none"] as const) envs.push({ w, h, pointer });
  const which = (env: Env) => (Object.keys(LAYOUTS) as (keyof typeof LAYOUTS)[]).filter((k) => matches(LAYOUTS[k], env));

  test("never two layouts at once", () => {
    const both = envs.filter((e) => which(e).length > 1);
    expect(both.map((e) => `${e.w}x${e.h} ${e.pointer}: ${which(e).join(" + ")}`)).toEqual([]);
  });

  test("900px and wider: the rail, or the landscape layout on a short touch window on its side", () => {
    const bad = envs
      .filter((e) => e.w >= 900)
      .filter((e) => {
        const want = e.pointer === "coarse" && e.h <= 520 && e.w > e.h ? "LANDSCAPE_LAYOUT" : "RAIL_LAYOUT";
        return which(e).join() !== want;
      });
    expect(bad.map((e) => `${e.w}x${e.h} ${e.pointer}: ${which(e).join(" + ") || "none"}`)).toEqual([]);
  });

  test("under 900px: phone or tablet when taller than 520px, landscape when shorter and on its side", () => {
    const bad = envs
      .filter((e) => e.w < 900 && (e.h > 520 || e.w > e.h))
      .filter((e) => {
        const want = e.h > 520 ? (e.w < 640 ? "PHONE_LAYOUT" : "TABLET_LAYOUT") : "LANDSCAPE_LAYOUT";
        return which(e).join() !== want;
      });
    expect(bad.map((e) => `${e.w}x${e.h} ${e.pointer}: ${which(e).join(" + ") || "none"}`)).toEqual([]);
  });
});
