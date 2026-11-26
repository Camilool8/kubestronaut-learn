// @vitest-environment node
import { brandGlyph } from "../../src/engine/glyph";

test("the brand glyph is one engine block, flat (no gradient layers), with a viewBox around it", () => {
  const { viewBox, markup } = brandGlyph();
  expect(viewBox).toMatch(/^-?[\d.]+ -?[\d.]+ [\d.]+ [\d.]+$/);
  expect(markup.startsWith('<g class="box box--brand">')).toBe(true);
  for (const face of ["face-left", "face-right", "face-top", "edges", "outline"]) expect(markup).toContain(`class="${face}"`);
  expect(markup).not.toMatch(/url\(#/);
  expect((globalThis as { document?: unknown }).document).toBeUndefined();
});
