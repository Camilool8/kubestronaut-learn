import { test, expect } from "@playwright/test";

/*
 * A played `move` of an actor that carries a sticker, end to end in a real browser: the scene runner and tween loop
 * move the actor, the stage's labels (stage/framing.ts) frame the target and slide the sticker, and the sticker's box
 * as the browser lays it out must lie inside the stage (phase 2 final review, I2). No lesson moves a labelled actor
 * yet, so this runs a small stage of its own (tests/e2e/fixtures/moved-sticker.ts), bundled here with the vite that
 * Astro builds the site with.
 */
declare const process: { cwd(): string };
type Require = ((id: string) => unknown) & { resolve(id: string): string };
type Vite = { build(c: object): Promise<{ output: { code: string }[] } | { output: { code: string }[] }[]> };

let bundle = "";
test.beforeAll(async () => {
  // The project has no Node types: the specifier is a variable, so TypeScript does not look the module up.
  const nodeModule = "node:module";
  const { createRequire } = (await import(nodeModule)) as { createRequire(from: string): Require };
  const vite = createRequire(createRequire(`${process.cwd()}/package.json`).resolve("astro/package.json"))("vite") as Vite;
  const out = await vite.build({
    configFile: false,
    logLevel: "silent",
    root: process.cwd(),
    build: { write: false, minify: false, lib: { entry: "tests/e2e/fixtures/moved-sticker.ts", formats: ["iife"], name: "harness" } },
  });
  bundle = (Array.isArray(out) ? out[0]! : out).output[0]!.code;
});

test("a moved actor's sticker is framed and slid where the actor stands", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.setContent("<!doctype html><html><body style='margin:0'></body></html>");
  await page.addScriptTag({ content: bundle });
  const got = await page.evaluate(() => (window as unknown as { harness: { run(): Promise<{ moved: string | null; inside: boolean; slid: string | null }> } }).harness.run());
  // The move ended six tiles along x (iso(6, 0, 0) = (207.85, 120)).
  expect(got.moved).toBe("translate(207.85 120)");
  // Framed on the target alone, the sticker fits beside its actor: on screen and not pushed anywhere.
  expect(got.inside).toBe(true);
  expect(got.slid).toBeNull();
});

test("a move on a 1.5-tile arc stays inside the stage on every frame (the camera frames what the step moves)", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 800 });
  await page.setContent("<!doctype html><html><body style='margin:0'></body></html>");
  await page.addScriptTag({ content: bundle });
  type Box = { left: number; top: number; right: number; bottom: number };
  const got = await page.evaluate(() =>
    (window as unknown as { harness: { arc(): Promise<{ frames: number; outside: { box: Box; stage: Box }[]; peak: number; top: number }> } }).harness.arc(),
  );
  expect(got.frames, JSON.stringify(got)).toBeGreaterThan(10); // the play was sampled frame by frame
  expect(got.outside, JSON.stringify(got)).toEqual([]);
});
