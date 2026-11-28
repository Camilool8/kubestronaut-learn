/*
 * The caption markers: a numbered dot at each sticker's anchor, shown instead of the stickers when their text would be
 * under 12px on screen (framing.ts decides). Their size follows the zoom (--marker-scale on the svg, scene.css
 * .caption-marker) so they keep one size on screen; the camera's frames write one custom property, and never read layout.
 */
import { num2 } from "../../../engine/num";
import { svgEl } from "../../../engine/shapes";
import { MIN_LABEL_PX } from "./geometry";

export type Marker = { circle: SVGCircleElement; text: SVGTextElement };

/** A numbered marker at each sticker's anchor, after the sticker in its group. */
export function addMarkers(actors: SVGGElement): Marker[] {
  return [...actors.querySelectorAll<SVGGElement>(".sticker")].map((sticker, i) => {
    const dot = sticker.querySelector(".sticker-dot");
    const x = dot?.getAttribute("cx") ?? "0";
    const y = dot?.getAttribute("cy") ?? "0";
    const g = svgEl(sticker.parentNode as Element, "g", { class: "caption-marker", "aria-hidden": "true" });
    sticker.after(g);
    const circle = svgEl(g, "circle", { cx: x, cy: y, r: 11 });
    const text = svgEl(g, "text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" });
    text.textContent = String(i + 1);
    return { circle, text };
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
