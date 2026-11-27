/*
 * The stage's edge fade (spec: a clipped floor grid never ends hard): the floor grid's lines are stroked with a radial
 * gradient that follows the frame, solid across the middle and clear at the frame's edges, so the floor sits in an
 * oval pool of light. Only the floor uses it, so a sticker near the edge keeps its full contrast. The colour comes
 * from --scene-grid on the stops (scene.css).
 * Not a mask: WebKit redraws a mask into an offscreen buffer on every camera frame, which halved the camera's frame
 * rate on a phone. A gradient is painted with the lines.
 */
import { svgEl } from "../../../engine/shapes";
import { num2 } from "../../../engine/num";
import type { Rect } from "../../../engine/camera";

/** Where the floor fade starts, as a fraction of the way from the frame's centre to its edge. */
const EDGE_FADE_FROM = 0.8;

/** Adds the floor's fade to `svg`; returns the update to run on every camera change (writes only). */
export function edgeFade(svg: SVGSVGElement, actors: SVGGElement): (r: Rect) => void {
  const ground = actors.querySelector<SVGGElement>(":scope > .ground");
  if (!ground) return () => {};
  // Tagged so the start-up fallback can drop it with the live actors (the build-time copy has no floor fade).
  const defs = svgEl(svg, "defs", { "aria-hidden": "true", "data-edge-fade": "" });
  const grad = svgEl(defs, "radialGradient", { id: "ks-fade", gradientUnits: "userSpaceOnUse" });
  for (const [offset, opacity] of [
    [0, 1],
    [EDGE_FADE_FROM, 1],
    [1, 0],
  ] as const) {
    svgEl(grad, "stop", { offset, "stop-opacity": opacity });
  }
  ground.setAttribute("data-fade", "");
  return (r) => {
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    // A circle of the frame's half-width, squashed to its half-height: radius 1 lands on each edge's midpoint.
    grad.setAttribute("cx", num2(cx));
    grad.setAttribute("cy", num2(cy));
    grad.setAttribute("r", num2(r.w / 2));
    grad.setAttribute("gradientTransform", `translate(0 ${num2(cy)}) scale(1 ${num2(r.h / r.w)}) translate(0 ${num2(-cy)})`);
  };
}
