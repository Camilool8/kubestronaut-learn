// @vitest-environment node
/*
 * Ink on every block face reaches 3:1 (WCAG non-text contrast) in both themes: the base faces and the muted
 * terminating-Pod faces, read straight from the tokens in scene.css so a new or changed colour cannot slip under it.
 */
/** Every `--name: #rrggbb;` hex token in scene.css (the first definition of each name). */
const tokens = new Map<string, string>();
beforeAll(async () => {
  const mod = "node:fs"; // variable specifier: no @types/node in this repo
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync(p: string, enc: string): string };
  const css = fs.readFileSync("src/styles/scene.css", "utf8");
  for (const m of css.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) if (!tokens.has(m[1]!)) tokens.set(m[1]!, m[2]!);
});

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

test("scene.css defines ink and every face colour, base and muted, for both themes", () => {
  expect(tokens.get("ink-l")).toBeDefined();
  expect(tokens.get("ink-d")).toBeDefined();
  for (const kind of ["deploy", "rs", "svc", "pod-old", "pod-new"]) {
    for (const face of ["top", "left", "right"]) {
      for (const theme of ["l", "d"]) expect(tokens.has(`face-${kind}-${face}-${theme}`), `${kind} ${face} ${theme}`).toBe(true);
    }
  }
  for (const kind of ["pod-old", "pod-new"]) {
    for (const face of ["top", "left", "right"]) {
      for (const theme of ["l", "d"]) expect(tokens.has(`face-${kind}-${face}-muted-${theme}`)).toBe(true);
    }
  }
});

test("ink reaches 3:1 on every face token in both themes", () => {
  const faces = [...tokens].filter(([name]) => /^face-.+-[ld]$/.test(name));
  expect(faces.length).toBeGreaterThanOrEqual(42);
  const low = faces
    .map(([name, hex]) => ({ name, ratio: contrast(hex, tokens.get(`ink-${name.slice(-1)}`)!) }))
    .filter((f) => f.ratio < 3)
    .map((f) => `${f.name} ${f.ratio.toFixed(2)}:1`);
  expect(low).toEqual([]);
});
