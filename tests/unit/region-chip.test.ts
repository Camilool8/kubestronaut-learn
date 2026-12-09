// @vitest-environment jsdom
/*
 * The region and chip builders (engine/builders.ts): a region is a flat outline in ink, told apart by its line; a chip
 * is a small flat solid, told apart by its outline. Both declare what they draw.
 */
import { chip, CHIP_H, CHIP_LOOKS, chipSize, region, REGION_LINES } from "../../src/engine/builders";
import { geometryOf, rectOf } from "../../src/engine/bounds";
import { iso, plate } from "../../src/engine/iso";
import { BOX_KINDS } from "../../src/engine/shapes";
import { declarations } from "./helpers/css-source";

const NS = "http://www.w3.org/2000/svg";
const group = () => document.body.appendChild(document.createElementNS(NS, "svg")).appendChild(document.createElementNS(NS, "g")) as SVGGElement;
afterEach(() => document.body.replaceChildren());

test("a region is a line in a group of its own, classed by its line, and declares its outline", () => {
  for (const line of REGION_LINES) {
    const parent = group();
    const g = region(parent, { at: { x: 1, y: 2, z: 0 }, size: { w: 4, d: 3 }, line });
    expect(g.parentNode).toBe(parent);
    expect(g.getAttribute("class")).toBe(`region region--${line}`);
    expect([...g.children].map((c) => c.getAttribute("class"))).toEqual(["region-line"]);
    expect(geometryOf(g).object).toEqual(rectOf(plate({ x: 1, y: 2, z: 0, w: 4, d: 3 }, 0.3)));
  }
});

test("a filled region paints its fill under its line; thin and cls add classes", () => {
  const g = region(group(), { at: { x: 0, y: 0, z: 0 }, size: { w: 4, d: 3 }, fill: true, thin: true, cls: "ns" });
  expect(g.getAttribute("class")).toBe("region region--solid region--thin region--filled ns");
  expect([...g.children].map((c) => c.getAttribute("class"))).toEqual(["region-fill", "region-line"]);
  expect(g.querySelector(".region-fill")!.getAttribute("d")).toBe(g.querySelector(".region-line")!.getAttribute("d"));
});

test("a round region is the ellipse inscribed in its rectangle", () => {
  const g = region(group(), { shape: "round", at: { x: 0, y: 0, z: 0 }, size: { w: 4, d: 4 } });
  const box = geometryOf(g).object!;
  // A circle of radius 2 tiles about (2, 2): on screen its extremes are where x - y and x + y peak.
  const r = 2 * Math.SQRT2;
  const [left, right] = [iso(2 - r / 2, 2 + r / 2, 0)[0], iso(2 + r / 2, 2 - r / 2, 0)[0]];
  expect(box.x).toBeCloseTo(left, 0);
  expect(box.x + box.w).toBeCloseTo(right, 0);
  expect(box.y).toBeCloseTo(iso(2 - r / 2, 2 - r / 2, 0)[1], 0);
});

test("a region's radius never exceeds half its shorter side, and its icon and sticker are drawn into it", () => {
  const g = region(group(), { at: { x: 0, y: 0, z: 0 }, size: { w: 4, d: 0.4 }, radius: 3, icon: "ns", sticker: { title: "Namespace", offset: [10, -30] } });
  expect(geometryOf(g).object).toEqual(rectOf(plate({ x: 0, y: 0, z: 0, w: 4, d: 0.4 }, 0.2)));
  expect(g.querySelector("use")!.getAttribute("href")).toBe("#k8s-ns");
  expect(g.querySelector(".sticker-title")!.textContent).toBe("Namespace");
  expect(geometryOf(g).stickers).toHaveLength(1);
});

test("every region line has its own stroke in scene.css, in ink, and no two share a dash pattern", async () => {
  const mod = "node:fs"; // variable specifier: no @types/node in this repo
  const fs = (await import(/* @vite-ignore */ mod)) as { readFileSync(p: string, enc: string): string };
  const css = declarations(fs.readFileSync("src/styles/scene.css", "utf8"), "src/styles/scene.css");
  const of = (selector: string, prop: string) => css.find((d) => d.selector === selector && d.prop === prop)?.value;
  expect(of(".scene .region-line", "stroke")).toBe("var(--ink)");
  expect(of(".scene .region-line", "fill")).toBe("none");
  const dashes = REGION_LINES.map((line) => of(`.scene .region--${line} .region-line`, "stroke-dasharray") ?? "none");
  expect(new Set(dashes).size).toBe(REGION_LINES.length);
  expect(dashes[REGION_LINES.indexOf("solid")]).toBe("none");
});

test("a chip is a thin solid classed by its look: a token is a credential, the others are chips", () => {
  expect(BOX_KINDS).toContain("chip");
  expect(BOX_KINDS).toContain("credential");
  for (const look of CHIP_LOOKS) {
    const parent = group();
    const g = chip(parent, { look, at: { x: 0, y: 0, z: 0 } });
    expect(g.parentNode).toBe(parent);
    expect(g.getAttribute("class")).toBe(`chip chip--${look}`);
    expect(g.querySelector(".box")!.getAttribute("class")).toBe(look === "token" ? "box box--credential" : "box box--chip");
    expect(g.querySelectorAll(".mark")).toHaveLength(1);
    expect(g.querySelector("text")).toBeNull();
    expect(geometryOf(g).object).not.toBeNull();
    expect(chipSize(look).h).toBe(CHIP_H);
  }
});

test("the three chip looks have three different outlines", () => {
  const outline = (look: (typeof CHIP_LOOKS)[number]) => chip(group(), { look, at: { x: 0, y: 0, z: 0 } }).querySelector(".face-top")!.getAttribute("d")!;
  expect(new Set(CHIP_LOOKS.map(outline)).size).toBe(CHIP_LOOKS.length);
});

test("a chip's sticker is drawn last and starts at the chip's back corner, off its top face's centre", () => {
  const g = chip(group(), { look: "token", at: { x: 2, y: 1, z: 0 }, sticker: { title: "Token", offset: [20, -30] } });
  expect(g.lastElementChild!.getAttribute("class")).toBe("sticker");
  const dot = g.querySelector(".sticker-dot")!;
  const size = chipSize("token");
  const [ax, ay] = iso(2 + size.w * 0.85, 1 + size.d * 0.15, CHIP_H);
  expect(Number(dot.getAttribute("cx"))).toBeCloseTo(ax, 1);
  expect(Number(dot.getAttribute("cy"))).toBeCloseTo(ay, 1);
});
