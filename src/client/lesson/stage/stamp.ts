/*
 * The revision stamp on a small stage. Its text must read 12px or more on screen, so the stamp grows (--stamp-boost,
 * about its left centre: lesson.css .stamp-body) as the camera zooms out. Growing it widens what the camera frames,
 * which zooms out a little more and asks for a larger boost: the frame and the boost are settled together, so the
 * stamp is drawn at the boost its frame was made with (a fixed point), and the whole scene holds the stamp at the boost
 * its own fit gives it. Reads the stamp's font size once (styles), at start-up.
 */
import { fitFrame, type Rect } from "../../../engine/camera";
import { same, stampBoostAt, valid } from "./geometry";

/** Enough passes for the boost to settle (each pass is one contentOf over the actors, no layout). */
const PASSES = 24;

export interface Stamp {
  /** How much the stamp grows at `frame`: 1 with no stamp, no stage, or text already 12px. */
  boostAt(frame: Rect): number;
  /**
   * The frame `at(boost)` gives once the boost it was made with is the boost it gives the stamp: the stamp, drawn at
   * boostAt(frame), lies where the frame placed it, its text 12px. Null when `at` gives none.
   */
  frame(at: (boost: number) => Rect | null): Rect | null;
  /** The whole scene `bounds(boost)` with the stamp at the boost the scene's own fit at `aspect` gives it. */
  whole(bounds: (boost: number) => Rect | null, aspect: number | null): Rect | null;
  /** Writes --stamp-boost for `frame`, only when it changes. */
  write(frame: Rect): void;
}

export function createStamp(svg: SVGSVGElement, actors: SVGGElement, scaleAt: (r: Rect) => number): Stamp {
  /** The stamp's font size in scene units (scene.css; its boost scales the stamp, not the font), or 0 with no stamp. */
  const text = actors.querySelector(".stamp-text");
  const font = text ? parseFloat(getComputedStyle(text).fontSize) : 0;
  const boostAt = (frame: Rect): number => stampBoostAt(font, scaleAt(frame));

  /** Boosts until `boostOf(made(boost))` asks for no more than it was made with; the last one made. */
  function settle(made: (boost: number) => Rect | null, boostOf: (r: Rect) => number): Rect | null {
    let boost = 1;
    let r = made(boost);
    for (let pass = 0; r && pass < PASSES; pass++) {
      const want = boostOf(r);
      if (want <= boost) break;
      boost = want;
      const next = made(boost);
      if (!next || same(next, r)) break; // the frame cannot grow: the boost it gives no longer changes
      r = next;
    }
    return r;
  }

  let written = NaN;
  return {
    boostAt,
    frame: (at) => (font > 0 ? settle(at, boostAt) : at(1)),
    whole(bounds, aspect) {
      if (!(font > 0) || !aspect) return bounds(1);
      return settle(bounds, (r) => boostAt(valid(fitFrame(r, r, aspect)) ?? r));
    },
    write(frame) {
      const boost = boostAt(frame);
      if (boost === written) return;
      written = boost;
      svg.style.setProperty("--stamp-boost", String(boost));
    },
  };
}
