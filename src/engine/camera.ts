/**
 * The automatic camera: pure frame maths plus a small driver that animates an svg's viewBox. No DOM reads beyond the
 * svg passed in, so it runs under jsdom.
 */
import { num2 } from "./num";

export type Rect = { x: number; y: number; w: number; h: number };

export const CAMERA = {
  margins: { side: 34, top: 70, bottom: 38 },
  maxZoom: 2,
  zoomInMs: 860,
  zoomOutMs: 620,
  minChange: 0.015,
  labelRef: 780,
  maxLabelScale: 2.9,
} as const;

/**
 * The pause between the camera arriving and a step's scene starting, so the eye has a still frame before anything
 * moves in it. Not used under reduced motion (the camera cuts and the scene starts at once).
 */
export const CAMERA_SETTLE_MS = 120;

/**
 * From 900px, where the text stands beside the picture: how long a played step leaves the picture still, so the new
 * title is what changes first and the eye goes to it before anything moves. Not used under reduced motion.
 */
export const READ_FIRST_MS = 250;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Grow `r` to the aspect (w/h) around its centre; never shrinks either side. */
function grow(r: Rect, aspect: number): Rect {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const w = Math.max(r.w, r.h * aspect);
  const h = w / aspect;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

export function union(a: Rect, b: Rect): Rect {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
}

/**
 * The frame that shows `content` with margins at the stage `aspect`. It is never smaller than the full-scene fit
 * divided by `maxZoom` and never larger than the full-scene fit; a clamped frame is shifted, not resized, to stay
 * inside that fit.
 */
export function fitFrame(content: Rect, full: Rect, aspect: number): Rect {
  const { side, top, bottom } = CAMERA.margins;
  const padded = { x: content.x - side, y: content.y - top, w: content.w + side * 2, h: content.h + top + bottom };
  const fullFit = grow(full, aspect);
  const want = grow(padded, aspect);
  const w = clamp(want.w, fullFit.w / CAMERA.maxZoom, fullFit.w);
  const h = w / aspect;
  const cx = want.x + want.w / 2;
  const cy = want.y + want.h / 2;
  const x = clamp(cx - w / 2, fullFit.x, fullFit.x + fullFit.w - w);
  const y = clamp(cy - h / 2, fullFit.y, fullFit.y + fullFit.h - h);
  return { x, y, w, h };
}

/** Whether a move is too small to bother with, and how long it takes: zooming in is slower than out. */
export function moveFor(from: Rect, to: Rect): { skip: boolean; ms: number } {
  const tx = CAMERA.minChange * from.w;
  const ty = CAMERA.minChange * from.h;
  const skip =
    Math.abs(to.x - from.x) < tx &&
    Math.abs(to.y - from.y) < ty &&
    Math.abs(to.x + to.w - (from.x + from.w)) < tx &&
    Math.abs(to.y + to.h - (from.y + from.h)) < ty;
  return { skip, ms: to.w < from.w ? CAMERA.zoomInMs : CAMERA.zoomOutMs };
}

/** Camera hysteresis: how far (scene units, and as a share of the current frame) an object edge may move unnoticed. */
const KEEP_EDGE_MIN = 4;
const KEEP_EDGE_SHARE = 0.015;
/** ...and how far the new frame may narrow before it is worth a move. */
const KEEP_MIN_WIDTH = 0.9;

/**
 * Whether the camera keeps `cur` rather than tighten to `next` after a step plays: true when the objects it frames
 * (`objectsCur` before the step, `objectsNext` after) moved no edge by more than max(4 units, 1.5% of the frame's width
 * or height) and `next` is at least 90% of the current width. A step that only nudged the objects then ends without a
 * small, pointless zoom; one where an actor left still tightens.
 */
export function keepFrame(cur: Rect, next: Rect, objectsCur: Rect, objectsNext: Rect): boolean {
  const tx = Math.max(KEEP_EDGE_MIN, KEEP_EDGE_SHARE * cur.w);
  const ty = Math.max(KEEP_EDGE_MIN, KEEP_EDGE_SHARE * cur.h);
  const a = objectsCur;
  const b = objectsNext;
  return (
    Math.abs(b.x - a.x) <= tx &&
    Math.abs(b.x + b.w - (a.x + a.w)) <= tx &&
    Math.abs(b.y - a.y) <= ty &&
    Math.abs(b.y + b.h - (a.y + a.h)) <= ty &&
    next.w >= KEEP_MIN_WIDTH * cur.w
  );
}

/**
 * A stage wider than this for its height is as small as its height makes it: a scene is fitted to both. A very short
 * stage (a phone in landscape, 464 by 184) takes smaller labels: there they would cover the objects.
 */
const labelAspect = (stageHeightPx: number): number => (stageHeightPx < 250 ? 2.1 : 1.5);

/** Labels grow on small stages (narrow, or wide and short) so they stay readable once the scene is scaled down. */
export function labelScale(stageWidthPx: number, stageHeightPx = Infinity): number {
  return clamp(CAMERA.labelRef / Math.min(stageWidthPx, stageHeightPx * labelAspect(stageHeightPx)), 1, CAMERA.maxLabelScale);
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const parse = (svg: SVGSVGElement): Rect => {
  const v = (svg.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
  return v.length === 4 && v.every(Number.isFinite) ? { x: v[0], y: v[1], w: v[2], h: v[3] } : { x: 0, y: 0, w: 100, h: 100 };
};

export function createCamera(
  svg: SVGSVGElement,
  opts: { reducedMotion: () => boolean; onChange: (r: Rect) => void },
): { set(r: Rect): void; moveTo(r: Rect): Promise<void>; current(): Rect; cancel(): void } {
  let cur = parse(svg);
  let frame = 0;
  let pending: (() => void) | null = null;

  const apply = (r: Rect) => {
    cur = r;
    svg.setAttribute("viewBox", `${num2(r.x)} ${num2(r.y)} ${num2(r.w)} ${num2(r.h)}`);
    opts.onChange(r);
  };
  /** Stop any move in flight and resolve its promise. */
  const cancel = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    svg.toggleAttribute("data-cam-moving", false);
    const done = pending;
    pending = null;
    done?.();
  };

  return {
    set(r) {
      cancel();
      apply(r);
    },
    current: () => cur,
    cancel,
    moveTo(to) {
      cancel();
      const from = cur;
      const { skip, ms } = moveFor(from, to);
      if (opts.reducedMotion() || skip) {
        apply(to);
        return Promise.resolve();
      }
      svg.toggleAttribute("data-cam-moving", true);
      return new Promise<void>((resolve) => {
        pending = resolve;
        const start = performance.now();
        const tick = () => {
          const t = clamp((performance.now() - start) / ms, 0, 1);
          if (t >= 1) {
            frame = 0;
            pending = null;
            svg.toggleAttribute("data-cam-moving", false);
            apply(to);
            resolve();
            return;
          }
          const k = easeInOutCubic(t);
          apply({
            x: from.x + (to.x - from.x) * k,
            y: from.y + (to.y - from.y) * k,
            w: from.w + (to.w - from.w) * k,
            h: from.h + (to.h - from.h) * k,
          });
          if (pending === resolve) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      });
    },
  };
}
