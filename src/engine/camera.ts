/**
 * The automatic camera: pure frame maths plus a small driver that animates an svg's viewBox. No DOM reads beyond the
 * svg passed in, so it runs under jsdom.
 */

export type Rect = { x: number; y: number; w: number; h: number };

export const CAMERA = {
  margins: { side: 34, top: 70, bottom: 38 },
  maxZoom: 2,
  zoomInMs: 860,
  zoomOutMs: 620,
  minChange: 0.015,
  labelRef: 780,
  maxLabelScale: 2.1,
} as const;

/**
 * The pause between the camera arriving and a step's scene starting, so the eye has a still frame before anything
 * moves in it. Not used under reduced motion (the camera cuts and the scene starts at once).
 */
export const CAMERA_SETTLE_MS = 120;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const num = (n: number) => String(Math.round(n * 100) / 100);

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

/** Labels grow on narrow stages so they stay readable once the scene is scaled down. */
export function labelScale(stageWidthPx: number): number {
  return clamp(CAMERA.labelRef / stageWidthPx, 1, CAMERA.maxLabelScale);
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
    svg.setAttribute("viewBox", `${num(r.x)} ${num(r.y)} ${num(r.w)} ${num(r.h)}`);
    opts.onChange(r);
  };
  /** Stop any move in flight and resolve its promise. */
  const cancel = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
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
      return new Promise<void>((resolve) => {
        pending = resolve;
        const start = performance.now();
        const tick = () => {
          const t = clamp((performance.now() - start) / ms, 0, 1);
          if (t >= 1) {
            frame = 0;
            pending = null;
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
          frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      });
    },
  };
}
