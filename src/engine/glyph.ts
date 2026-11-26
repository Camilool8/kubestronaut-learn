import { JSDOM } from "jsdom";
import { iso, type BoxSpec } from "./iso";
import { drawBox } from "./shapes";

const NS = "http://www.w3.org/2000/svg";
/** The brand block: a little taller than half a tile, so it reads as a block and not a tile. */
const BLOCK: BoxSpec = { x: 0, y: 0, z: 0, w: 1, d: 1, h: 0.8, kind: "brand" };
const PAD = 3;

/**
 * Build time only (ProjectBar.astro): the site's brand glyph, one isometric block drawn by the scene engine's own
 * drawBox, so the mark matches the diagrams without an image asset. The shade and sheen layers are dropped: they
 * point at gradients that live in a lesson's scene, and a mark this small reads better flat. Colours come from
 * `.brand-glyph .face-*` (and its edges and outline) in global.css.
 */
export function brandGlyph(): { viewBox: string; markup: string } {
  const dom = new JSDOM("<!doctype html><body></body>");
  const svg = dom.window.document.createElementNS(NS, "svg");
  const g = svg.ownerDocument.createElementNS(NS, "g") as SVGGElement;
  svg.appendChild(g);
  drawBox(g, BLOCK);
  for (const layer of g.querySelectorAll(".shade, .sheen")) layer.remove();
  const { x, y, w, d, h } = BLOCK;
  const left = iso(x, y + d, 0)[0];
  const right = iso(x + w, y, 0)[0];
  const top = iso(x, y, h)[1];
  const bottom = iso(x + w, y + d, 0)[1];
  const out = {
    viewBox: [left - PAD, top - PAD, right - left + 2 * PAD, bottom - top + 2 * PAD].map((n) => Math.round(n * 100) / 100).join(" "),
    markup: g.innerHTML,
  };
  dom.window.close();
  return out;
}
