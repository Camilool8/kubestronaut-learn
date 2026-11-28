/*
 * The whole-scene bound, "full" for the camera, which never shows more and zooms in at most 2x on it: every step's
 * content from the declared geometry, stickers at label scale 1 (grown ones slide in, slides.ts), the stamp at the
 * boost the scene's own fit gives it (stamp.ts), and what every play between neighbouring steps moves, except under
 * reduced motion, where nothing travels (a play there is framed without it too). A lesson's `view` or `plan` that
 * throws is reported, and the camera then has nothing to frame.
 */
import { motionBounds, sceneBounds } from "../../../engine/bounds";
import type { Rect } from "../../../engine/camera";
import type { StickerFonts } from "../../../engine/text";
import type { LessonCtx } from "../context";
import { playsMove } from "./geometry";
import type { Stamp } from "./stamp";

/** `fn()`, or null when it throws (reported). */
export function guarded<T>(fn: () => T | null): T | null {
  try {
    return fn();
  } catch (err) {
    reportError(err);
    return null;
  }
}

export interface Whole {
  /** What the play from `from` to `to` moves (bounds.ts motionBounds of the scene's plan), or null. */
  motionOf(from: unknown, to: unknown): Rect | null;
  /** The whole scene for a stage of `aspect` (null: no stage yet, the stamp at rest), or null. */
  bound(aspect: number | null): Rect | null;
  /** Whether the reduced-motion setting changed since the last bound (it decides whether plays' moves count). */
  stale(): boolean;
}

export function createWhole(ctx: LessonCtx, byId: Map<string, SVGGElement>, o: { fonts: StickerFonts; stamp: Stamp }): Whole {
  const { def } = ctx;
  const motionOf = (from: unknown, to: unknown): Rect | null =>
    guarded(() => motionBounds(byId, def.scene.plan(from, to), def.scene.view(from)));
  /** What every play moves, worked out once, the first time it is needed (it plans every neighbouring pair). */
  let moves: { r: Rect | null } | null = null;
  /** The reduced-motion setting the last bound was made with. */
  let builtReduced: boolean | null = null;
  const motion = () => ((builtReduced = ctx.reduceMotion()) ? null : (moves ??= { r: playsMove(def.steps, motionOf) }).r);
  return {
    motionOf,
    stale: () => builtReduced !== null && ctx.reduceMotion() !== builtReduced,
    bound: (aspect) =>
      guarded(() => {
        const [views, m] = [def.steps.map((st) => def.scene.view(st.state)), motion()];
        return o.stamp.whole((stampBoost) => sceneBounds(byId, views, { fonts: o.fonts, motion: m, stampBoost }), aspect);
      }),
  };
}
