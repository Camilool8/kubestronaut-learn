/*
 * The stage's pure geometry: what a state shows (Content), the camera's frame for it (frameContent), the floor's edge
 * fade, and small rectangle helpers. No state of their own; the camera director and the labels read them.
 */
import { svgEl } from "../../../engine/shapes";
import { CAMERA, fitFrame, union, type Rect } from "../../../engine/camera";
import { iso } from "../../../engine/iso";
import { restingOf } from "../../../engine/scene";

/**
 * The stage's edge fade (spec: a clipped floor grid never ends hard): the floor grid's lines are stroked with a radial
 * gradient that follows the frame, solid across the middle and clear at the frame's edges, so the floor sits in an
 * oval pool of light. Only the floor uses it, so a sticker near the edge keeps its full contrast. The colour comes
 * from --scene-grid on the stops (scene.css).
 * Not a mask: WebKit redraws a mask into an offscreen buffer on every camera frame, which halved the camera's frame
 * rate on a phone. A gradient is painted with the lines. Returns the update to run on every camera change.
 */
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
    grad.setAttribute("cx", num(cx));
    grad.setAttribute("cy", num(cy));
    grad.setAttribute("r", num(r.w / 2));
    grad.setAttribute("gradientTransform", `translate(0 ${num(cy)}) scale(1 ${num(r.h / r.w)}) translate(0 ${num(-cy)})`);
  };
}

/** Where the floor fade starts, as a fraction of the way from the frame's centre to its edge. */
const EDGE_FADE_FROM = 0.8;

/**
 * What a state shows, from the geometry its actors declared (engine/bounds.ts contentOf): `all` includes the stickers
 * at their label scale, `objects` leaves them out (a sticker that does not fit the frame slides into it, slideSticker).
 */
export type Content = { all: Rect; objects: Rect };

export const joinContent = (a: Content, b: Content): Content => ({ all: union(a.all, b.all), objects: union(a.objects, b.objects) });

/**
 * The camera's frame for `content`: everything, stickers included, when that frame still leaves sticker text 12px or
 * more (no wider than `readW` units). Otherwise as wide as readable labels allow around the objects, leaning towards
 * the stickers, and the stickers slide in from the edges (slideSticker). If the objects alone need more than that, the
 * objects' frame: labels are then too small and the markers take over (labels.ts labelsFor).
 * That middle frame is kept inside the whole scene's fit only along an axis where everything (with its margins) does
 * not fit it. Along an axis where it does, the frame stays centred on everything: on a tall stage (a phone) the frame
 * is taller than what it shows, and keeping it inside the fit would push it to one end and leave the spare room as
 * an empty floor on the other.
 */
export function frameContent(content: Content, full: Rect, aspect: number, readW: number): Rect {
  const whole = fitFrame(content.all, full, aspect);
  if (whole.w <= readW + 0.01) return whole;
  const tight = fitFrame(content.objects, full, aspect);
  if (tight.w >= readW) return tight;
  const fullFit = fitFrame(full, full, aspect);
  const w = readW;
  const h = w / aspect;
  const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));
  // Centred on everything with its margins, then moved only as far as it takes to keep the objects' frame inside,
  // and the whole scene's along an axis where everything does not fit.
  const { side, top, bottom } = CAMERA.margins;
  const cx = content.all.x + content.all.w / 2;
  const cy = content.all.y - top + (content.all.h + top + bottom) / 2;
  let x = clamp(cx - w / 2, tight.x + tight.w - w, tight.x);
  let y = clamp(cy - h / 2, tight.y + tight.h - h, tight.y);
  if (content.all.w + 2 * side > w) x = clamp(x, fullFit.x, fullFit.x + fullFit.w - w);
  if (content.all.h + top + bottom > h) y = clamp(y, fullFit.y, fullFit.y + fullFit.h - h);
  return { x, y, w, h };
}

const num = (n: number) => String(Math.round(n * 100) / 100);

/**
 * Where `place` put the actor that carries `el` (and any actor around it), in scene units: the engine translates the
 * actor by this, so `el`'s own coordinates are the scene's moved back by it. WeakMap reads, no layout.
 */
export function placeOf(el: Element): [number, number] {
  let [dx, dy] = [0, 0];
  for (let a = el.closest("[data-actor]"); a; a = a.parentElement?.closest("[data-actor]") ?? null) {
    const r = restingOf(a);
    const [x, y] = iso(r.x, r.y, r.z);
    dx += x;
    dy += y;
  }
  return [dx, dy];
}

/** Equal to the viewBox's own precision (a hundredth of a unit). */
export function same(a: Rect, b: Rect): boolean {
  return Math.abs(a.x - b.x) < 0.01 && Math.abs(a.y - b.y) < 0.01 && Math.abs(a.w - b.w) < 0.01 && Math.abs(a.h - b.h) < 0.01;
}

/** A valid frame (finite, with a size), or null. */
export const valid = (r: Rect): Rect | null => ([r.x, r.y, r.w, r.h].every(Number.isFinite) && r.w > 0 && r.h > 0 ? r : null);
