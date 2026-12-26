// @vitest-environment node
/*
 * SVG stroke-width attribute guard: every `stroke-width` attribute (`stroke-width="..."` or `"stroke-width": ...`)
 * across `src/**\/*.{ts,astro}` must use a `var(--stroke-...)` token, except for the `kubestronaut-sim` brand mark in
 * `src/components/BrandMark.astro` (`stroke-width="1.6"`). `src/engine/cover.ts` is left out: it draws a picture file at
 * build time, which no page's tokens can reach.
 */
type DirEntry = { name: string; isDirectory(): boolean; isFile(): boolean };
type Fs = { readdirSync(p: string, o: { withFileTypes: true }): DirEntry[]; readFileSync(p: string, enc: string): string };

const ALLOWED_BRAND_FILE = "src/components/BrandMark.astro";
const ALLOWED_BRAND_VALUE = "1.6";
const PICTURES = ["src/engine/cover.ts"];
const TOKEN_RE = /^var\(--stroke-[\w-]+\)$/;

/** Strips comments (`/* ... *\/`, `// ...`, `<!-- ... -->`) while preserving line numbers. */
const stripComments = (src: string): string =>
  src.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|(?<!:)\/\/[^\n]*/g, (m) => m.replace(/[^\n]/g, " "));

const lineAt = (src: string, index: number): number => src.slice(0, index).split("\n").length;

function findOffenders(file: string, raw: string): string[] {
  const offenders: string[] = [];
  // Strip <style> blocks in .astro files so CSS declarations are not confused with attributes (css-tokens.test.ts guards CSS).
  const withoutStyles = file.endsWith(".astro")
    ? raw.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, (m) => m.replace(/[^\n]/g, " "))
    : raw;
  const clean = stripComments(withoutStyles);

  // 1. Markup/template attributes: stroke-width="..." / stroke-width='...' / stroke-width={...}
  for (const m of clean.matchAll(/\bstroke-width\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^}]*)\})/g)) {
    const val = (m[1] ?? m[2] ?? m[3] ?? "").trim().replace(/^['"]|['"]$/g, "");
    if (TOKEN_RE.test(val)) continue;
    if (file === ALLOWED_BRAND_FILE && val === ALLOWED_BRAND_VALUE) continue;
    offenders.push(`${file}:${lineAt(clean, m.index!)} -> ${m[0].trim()}`);
  }

  // 2. Object property attributes: "stroke-width": ... or 'stroke-width': ...
  for (const m of clean.matchAll(/["']stroke-width["']\s*:\s*(?:"([^"]*)"|'([^']*)'|([^,}\n]+))/g)) {
    const quoted = m[1] ?? m[2];
    const val = (quoted ?? m[3] ?? "").trim();
    if (quoted !== undefined && TOKEN_RE.test(val)) continue;
    offenders.push(`${file}:${lineAt(clean, m.index!)} -> ${m[0].trim()}`);
  }

  // 3. Imperative DOM mutations: .setAttribute("stroke-width", ...)
  for (const m of clean.matchAll(/\.setAttribute\(\s*["']stroke-width["']\s*,\s*(?:"([^"]*)"|'([^']*)'|([^)]+))\)/g)) {
    const quoted = m[1] ?? m[2];
    const val = (quoted ?? m[3] ?? "").trim();
    if (quoted !== undefined && TOKEN_RE.test(val)) continue;
    offenders.push(`${file}:${lineAt(clean, m.index!)} -> ${m[0].trim()}`);
  }

  return offenders;
}

let files: { file: string; raw: string }[] = [];
beforeAll(async () => {
  const fsMod = "node:fs"; // variable specifier: no @types/node in this repo
  const fs = (await import(/* @vite-ignore */ fsMod)) as Fs;
  const walk = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = `${dir}/${entry.name}`;
      if (entry.isDirectory()) return walk(full);
      return entry.isFile() && /\.(ts|astro)$/.test(entry.name) ? [full] : [];
    });
  files = walk("src")
    .sort()
    .map((file) => ({ file, raw: fs.readFileSync(file, "utf8") }));
});

test("every stroke-width attribute in src/**/*.{ts,astro} uses a var(--stroke-...) token (except the brand mark)", () => {
  expect(files.length).toBeGreaterThan(0);
  const offenders = files.filter(({ file }) => !PICTURES.includes(file)).flatMap(({ file, raw }) => findOffenders(file, raw));
  expect(offenders).toEqual([]);
});

test("guard catches raw stroke-width attributes and allows var(--stroke-...) tokens and the brand mark", () => {
  expect(findOffenders("src/engine/shapes.ts", `svgEl(g, "path", { "stroke-width": 2 });`)).toHaveLength(1);
  expect(findOffenders("src/components/Foo.astro", `<svg><path stroke-width="1.6" /></svg>`)).toHaveLength(1);
  expect(findOffenders("src/engine/shapes.ts", `el.setAttribute("stroke-width", "1.5");`)).toHaveLength(1);
  expect(findOffenders("src/components/BrandMark.astro", `<svg stroke-width="1.6"></svg>`)).toEqual([]);
  expect(findOffenders("src/engine/icons.ts", `<path stroke-width="var(--stroke-icon)" />`)).toEqual([]);
  expect(findOffenders("src/engine/shapes.ts", `svgEl(g, "path", { "stroke-width": "var(--stroke-box)" });`)).toEqual([]);
  expect(findOffenders("src/components/Foo.astro", `<style>path { stroke-width: var(--stroke-hair); }</style>`)).toEqual([]);
});
