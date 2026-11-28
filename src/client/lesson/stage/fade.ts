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

/**
 * Where the floor fade starts, as a fraction of the way from the frame's centre to its edge. The grid is drawn
 * far past the objects, and this dissolves it across the outer half of the frame, so the ground reads as going on.
 */
const EDGE_FADE_FROM = 0.5;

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
  let last: { cx: number; cy: number; r: number; ry: number; aspect: number } | null = null;
  const attrs: Record<string, string> = {};
  const setAttr = (k: string, v: string) => {
    if (attrs[k] === v) return;
    attrs[k] = v;
    grad.setAttribute(k, v);
  };
  return (r) => {
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const rad = r.w / 2;
    const ry = r.h / 2;
    const aspect = r.w > 0 ? r.h / r.w : 1;
    if (
      last &&
      Math.abs(cx - last.cx) < 0.25 &&
      Math.abs(cy - last.cy) < 0.25 &&
      Math.abs(rad - last.r) < 0.25 &&
      Math.abs(ry - last.ry) < 0.25 &&
      Math.abs(aspect - last.aspect) < 0.005
    ) {
      return;
    }
    last = { cx, cy, r: rad, ry, aspect };
    // A circle of the frame's half-width, squashed to its half-height: radius 1 lands on each edge's midpoint.
    setAttr("cx", num2(cx));
    setAttr("cy", num2(cy));
    setAttr("r", num2(rad));
    setAttr("gradientTransform", `translate(0 ${num2(cy)}) scale(1 ${num2(aspect)}) translate(0 ${num2(-cy)})`);
  };
}
