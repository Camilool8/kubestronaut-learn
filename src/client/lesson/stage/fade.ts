/*
 * The stage's edge fade (a clipped floor grid never ends hard): the floor grid's lines are stroked with a radial
 * gradient that follows the frame, solid under the objects and clear well before the frame, and a wash of the same
 * shape lights the ground and dissolves into the stage. Only the floor uses them, so a sticker near the edge keeps
 * its full contrast. Line colour is --scene-grid and the wash is --scene-ground (scene.css).
 * Not a mask: WebKit redraws a mask into an offscreen buffer on every camera frame, which halved the camera's frame
 * rate on a phone. A gradient is painted with the lines.
 */
import { svgEl } from "../../../engine/shapes";
import { num2 } from "../../../engine/num";
import type { Rect } from "../../../engine/camera";

/**
 * Where the floor lines start to thin, as a fraction of the way from the frame's centre to its edge. They are gone
 * well before the frame, so the clip never reads as the end of the ground.
 */
const EDGE_FADE_FROM = 0.18;

/**
 * Adds the floor's fade to `svg`; returns the update to run on every camera change (writes only). `scaleAt` is screen px
 * per scene unit: the lines are drawn one px wide in scene units, because WebKit places the gradient of a
 * `non-scaling-stroke` in screen px, which left the grid in the picture's corner on every iPhone.
 */
export function edgeFade(svg: SVGSVGElement, actors: SVGGElement, scaleAt: (r: Rect) => number): (r: Rect) => void {
  const ground = actors.querySelector<SVGGElement>(":scope > .ground");
  if (!ground) return () => {};
  // Tagged so the start-up fallback can drop it with the live actors (the build-time copy has no floor fade).
  const defs = svgEl(svg, "defs", { "aria-hidden": "true", "data-edge-fade": "" });
  const grad = svgEl(defs, "radialGradient", { id: "ks-fade", gradientUnits: "userSpaceOnUse" });
  for (const [offset, opacity] of [
    [0, 1],
    [EDGE_FADE_FROM, 0.9],
    [0.48, 0.2],
    [0.74, 0],
  ] as const) {
    svgEl(grad, "stop", { offset, "stop-opacity": opacity });
  }
  // A lit disc under the lines, clear at the frame, so the ground is a pool rather than a slab.
  const wash = svgEl(defs, "radialGradient", { id: "ks-floor", gradientUnits: "userSpaceOnUse" });
  for (const [offset, opacity] of [
    [0, 1],
    [0.32, 0.92],
    [0.68, 0.28],
    [1, 0],
  ] as const) {
    svgEl(wash, "stop", { offset, "stop-opacity": opacity });
  }
  const plane = svgEl(ground, "rect", { class: "ground-wash" });
  ground.insertBefore(plane, ground.firstChild);
  ground.setAttribute("data-fade", "");
  let last: { cx: number; cy: number; r: number; ry: number; aspect: number } | null = null;
  const attrs: Record<string, string> = {};
  const setAttr = (k: string, v: string) => {
    if (attrs[k] === v) return;
    attrs[k] = v;
    grad.setAttribute(k, v);
    wash.setAttribute(k, v);
  };
  const grid = ground.querySelector<SVGPathElement>(".ground-grid");
  let width = 0;
  const planeAttrs: Record<string, string> = {};
  const setPlane = (k: string, v: string) => {
    if (planeAttrs[k] === v) return;
    planeAttrs[k] = v;
    plane.setAttribute(k, v);
  };
  return (r) => {
    const scale = scaleAt(r);
    const want = scale > 0 ? 1 / scale : width;
    if (grid && Math.abs(want - width) >= 0.005) {
      width = want;
      grid.style.strokeWidth = `${num2(want)}px`;
    }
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
    setPlane("x", num2(r.x));
    setPlane("y", num2(r.y));
    setPlane("width", num2(r.w));
    setPlane("height", num2(r.h));
  };
}
