/*
 * The caption markers: a numbered dot at each sticker's anchor, shown instead of the stickers when their text would be
 * under 12px on screen (framing.ts decides). Their size follows the zoom so they keep one size on screen; the camera's
 * frames write it, and never read layout.
 */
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
    const circle = svgEl(g, "circle", { cx: x, cy: y });
    const text = svgEl(g, "text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" });
    text.textContent = String(i + 1);
    return { circle, text };
  });
}

/** The markers' size for `scale` screen px per unit: a constant size on screen, whatever the zoom. Writes only. */
export function sizeMarkers(markers: Marker[], scale: number): void {
  if (!(scale > 0)) return;
  for (const m of markers) {
    m.circle.setAttribute("r", String(11 / scale));
    m.text.setAttribute("font-size", String(MIN_LABEL_PX / scale));
  }
}

/** The smallest sticker text in `actors`, in scene units (before the label scale); at most 12. Reads styles, once. */
export const smallestText = (actors: SVGGElement): number =>
  Math.min(...[...actors.querySelectorAll(".sticker text")].map((t) => parseFloat(getComputedStyle(t).fontSize)).filter((n) => n > 0), MIN_LABEL_PX);
