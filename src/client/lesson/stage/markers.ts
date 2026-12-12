/*
 * The caption markers: a numbered dot at each sticker's anchor, shown instead of the stickers when their text would be
 * under 12px on screen (framing.ts decides). Their size follows the zoom (--marker-scale on the svg, scene.css
 * .caption-marker) so they keep one size on screen; the camera's frames write one custom property, and never read layout.
 */
import { num2 } from "../../../engine/num";
import { svgEl } from "../../../engine/shapes";
import { MIN_LABEL_PX } from "./geometry";

export type Marker = { circle: SVGCircleElement; text: SVGTextElement; at: [number, number] };

/** A marker's radius on screen, and the gap kept between two markers, in px. */
const MARKER_R = 11;
const MARKER_GAP = 6;

/** A numbered marker at each sticker's anchor, after the sticker in its group. */
export function addMarkers(actors: SVGGElement): Marker[] {
  return [...actors.querySelectorAll<SVGGElement>(".sticker")].map((sticker, i) => {
    const dot = sticker.querySelector(".sticker-dot");
    const x = dot?.getAttribute("cx") ?? "0";
    const y = dot?.getAttribute("cy") ?? "0";
    const g = svgEl(sticker.parentNode as Element, "g", { class: "caption-marker", "aria-hidden": "true" });
    sticker.after(g);
    const circle = svgEl(g, "circle", { cx: x, cy: y, r: MARKER_R });
    const text = svgEl(g, "text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" });
    text.textContent = String(i + 1);
    return { circle, text, at: [Number(x), Number(y)] };
  });
}

/**
 * Where each marker goes so that no two overlap on screen at `scale` px per unit: each starts at its sticker's anchor,
 * and markers closer than two radii and a gap push each other apart, a few passes, never further than two diameters
 * from the anchor. Markers at one anchor (several wordings of one sticker, shown one at a time) stay together. Pure:
 * scene units in, scene units out.
 */
export function spread(anchors: readonly (readonly [number, number])[], scale: number): [number, number][] {
  const need = (2 * MARKER_R + MARKER_GAP) / scale;
  const reach = (4 * MARKER_R) / scale;
  const at = anchors.map(([x, y]): [number, number] => [x, y]);
  const same = (i: number, j: number) => Math.hypot(anchors[i]![0] - anchors[j]![0], anchors[i]![1] - anchors[j]![1]) < 0.5;
  for (let pass = 0; pass < 16; pass++) {
    let moved = false;
    for (let i = 0; i < at.length; i++) {
      for (let j = i + 1; j < at.length; j++) {
        if (same(i, j)) continue;
        let [dx, dy] = [at[j]![0] - at[i]![0], at[j]![1] - at[i]![1]];
        let dist = Math.hypot(dx, dy);
        if (dist >= need) continue;
        // Two markers at one point part along a fixed diagonal, so the result does not depend on rounding.
        if (dist < 1e-6) [dx, dy, dist] = [0.8, 0.6, 1];
        const push = (need - dist) / 2;
        at[i] = [at[i]![0] - (dx / dist) * push, at[i]![1] - (dy / dist) * push];
        at[j] = [at[j]![0] + (dx / dist) * push, at[j]![1] + (dy / dist) * push];
        moved = true;
      }
    }
    at.forEach((p, i) => {
      const [ox, oy] = anchors[i]!;
      const far = Math.hypot(p[0] - ox, p[1] - oy);
      if (far > reach) at[i] = [ox + ((p[0] - ox) / far) * reach, oy + ((p[1] - oy) / far) * reach];
    });
    if (!moved) break;
  }
  return at;
}

const lastPlaced = new WeakMap<readonly Marker[], number>();

/** Puts the markers where `spread` says for `scale`, when the scale has changed. Writes attributes only. */
export function placeMarkers(markers: readonly Marker[], scale: number): void {
  if (!(scale > 0)) return;
  const prev = lastPlaced.get(markers);
  if (prev !== undefined && Math.abs(scale - prev) < 0.005 * prev) return;
  lastPlaced.set(markers, scale);
  spread(markers.map((m) => m.at), scale).forEach(([x, y], i) => {
    const m = markers[i]!;
    for (const el of [m.circle, m.text]) {
      el.setAttribute(el === m.circle ? "cx" : "x", num2(x));
      el.setAttribute(el === m.circle ? "cy" : "y", num2(y));
    }
  });
}

const lastMarkerScale = new WeakMap<SVGSVGElement, number>();

/** The markers' scale for `scale` screen px per unit: a constant size on screen, whatever the zoom. Writes only. */
export function sizeMarkers(svg: SVGSVGElement, scale: number): void {
  if (!(scale > 0)) return;
  const want = 1 / scale;
  const prev = lastMarkerScale.get(svg);
  if (prev !== undefined && Math.abs(want - prev) < 0.005) return;
  lastMarkerScale.set(svg, want);
  svg.style.setProperty("--marker-scale", num2(want));
}

/** The smallest sticker text in `actors`, in scene units (before the label scale); at most 12. Reads styles, once. */
export const smallestText = (actors: SVGGElement): number =>
  Math.min(...[...actors.querySelectorAll(".sticker text")].map((t) => parseFloat(getComputedStyle(t).fontSize)).filter((n) => n > 0), MIN_LABEL_PX);
