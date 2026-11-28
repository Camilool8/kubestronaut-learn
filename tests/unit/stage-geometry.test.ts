// @ts-expect-error node types are not installed; vitest runs in node
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

declare const process: { cwd(): string };

/*
 * The stage's geometry module is pure (numbers in, numbers out): the DOM the stage draws or reads (the floor's fade,
 * the caption markers, the sticker slides, the stamp's font) lives in its own modules beside it.
 */
test("src/client/lesson/stage/geometry.ts touches no DOM and imports only the camera's maths", () => {
  const src = readFileSync(`${process.cwd()}/src/client/lesson/stage/geometry.ts`, "utf8") as string;
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  expect(code).not.toMatch(/document|querySelector|getComputedStyle|setAttribute|getAttribute|svgEl|reportError|Element\b/);
  const imports = [...code.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
  expect(imports).toEqual(["../../../engine/camera"]);
});
