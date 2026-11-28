/*
 * Compositor FLIP for the step card's height. Layout snaps to the incoming step on frame 0; what follows the card
 * translates from its old on-screen Y, and a shrinking card clips with clip-path. Nothing animates block-size.
 */
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

export interface RunningFlip {
  cancel(): void;
  finished: Promise<void>;
}

/** Elements after the step panel in the rail: they move when the card's height changes. */
export function followersOf(root: ParentNode): HTMLElement[] {
  const rail = root.querySelector(".lesson-rail");
  if (!rail) return [];
  return [...rail.querySelectorAll<HTMLElement>(":scope > .step-panel ~ *")].filter((el) => {
    if (el.tagName === "SCRIPT") return false;
    const s = getComputedStyle(el);
    return s.display !== "none" && s.position !== "fixed";
  });
}

/**
 * `fromY` is each follower's on-screen top before this change (transforms included). Call after the new step is in
 * flow and any previous flip has been cancelled, so `getBoundingClientRect` here is the new layout position.
 */
export function runFlip(card: HTMLElement, els: readonly HTMLElement[], fromY: readonly number[], h0: number, h1: number, ms: number): RunningFlip {
  const anims: Animation[] = [];
  els.forEach((el, i) => {
    const dy = fromY[i]! - el.getBoundingClientRect().top;
    if (Math.abs(dy) < 0.5) return;
    anims.push(el.animate([{ transform: `translateY(${dy}px)` }, { transform: "translateY(0px)" }], { duration: ms, easing: EASE, fill: "both" }));
  });
  if (h1 < h0 - 1) {
    const extra = -(h0 - h1);
    anims.push(
      card.animate(
        [{ clipPath: `inset(0px 0px ${extra}px 0px round 12px)` }, { clipPath: "inset(0px 0px 0px 0px round 12px)" }],
        { duration: ms, easing: EASE, fill: "both" },
      ),
    );
  }
  const finished = Promise.all(anims.map((a) => a.finished.then(() => undefined, () => undefined))).then(() => undefined);
  return {
    cancel() {
      for (const a of anims) a.cancel();
    },
    finished,
  };
}
