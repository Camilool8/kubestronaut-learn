/*
 * The caption list, shown instead of the stickers when their text would be under 12px (the stage's label mode,
 * labels.ts). It describes a scene state, so it follows the scene's clock (the stage's phase flush), never the
 * requested step: update() does nothing. It holds one height while it shows, so its text changing never resizes
 * the stage beside it nor moves the page.
 */
import { sortTimeline } from "../../../engine/timeline";
import { stickerSub } from "../../../engine/shapes";
import { all, type Card, type LessonCtx } from "../context";

/** After a resize, the caption list's full measurement waits this long for the resizing to settle. */
const CAPTION_SETTLE_MS = 200;

export type CaptionSize = { width: number; height: number } | null;

export interface CaptionsCard extends Card {
  /** Wires the live actors and the camera's measuring copy (renderCopy renders it at a state and returns it). */
  attach(actors: SVGGElement, renderCopy: (state: unknown) => SVGGElement | null): void;
  /** The list as the live actors describe it now. */
  paint(): void;
  /** Shows the list (markers mode) or hides it (stickers mode). */
  mode(small: boolean): void;
  /** The list's laid-out size, or null while it is not shown. */
  size(): CaptionSize;
  /** Holds the list's height at the tallest it has taken (see below); `size` read before the last write. */
  hold(size?: CaptionSize): void;
}

export function captionsCard(ctx: LessonCtx): CaptionsCard {
  const { root, def } = ctx;
  const captions = root.querySelector<HTMLElement>("[data-captions]");
  const captionItems = all<HTMLLIElement>(root, "[data-captions] li[data-caption-actor]");
  let actors: SVGGElement | null = null;
  let renderCopy: ((state: unknown) => SVGGElement | null) | null = null;

  /** The caption list as the actors in `group` (the live scene, or the camera's measuring copy) describe it. */
  function writeCaptions(group: SVGGElement): void {
    const stickers = all<SVGGElement>(group, ".sticker");
    captionItems.forEach((li, k) => {
      const actor = group.querySelector<SVGGElement>(`[data-actor="${li.dataset.captionActor}"]`);
      li.hidden = actor?.hasAttribute("data-hidden") ?? false; // the scene contract: render marks hidden actors
      // A sticker's sub lines can follow the state (4.4's Service lists the addresses it sends traffic to).
      const sub = li.querySelector(".caption-sub");
      const want = stickers[k] ? stickerSub(stickers[k]) : null;
      if (sub && want !== null && sub.textContent !== want) sub.textContent = want;
    });
  }

  /** Every state the steps pass through, both ways between neighbours: the settled ones and each phase's. */
  function captionStates(): unknown[] {
    const out: unknown[] = def.steps.map((s) => s.state);
    def.steps.forEach((s, i) => {
      const next = def.steps[i + 1];
      if (!next) return;
      for (const [a, b] of [
        [s.state, next.state],
        [next.state, s.state],
      ]) {
        let at = a;
        for (const phase of sortTimeline(def.scene.plan(a, b))) out.push((at = def.scene.reduce(at, phase)));
      }
    });
    const seen = new Set<string>();
    return out.filter((st) => {
      const key = JSON.stringify(st);
      return !seen.has(key) && !!seen.add(key);
    });
  }

  /**
   * Keeps the caption list one height while it shows (markers mode), so its text changing from state to state never
   * resizes the stage beside it (from 900px; that would refit the camera mid-step) nor moves the page: it holds the
   * tallest height the list takes at any state the lesson's steps pass through (the measuring copy, settled and
   * mid-step) as its minimum. That measurement renders the copy some thirty times, so it runs once at start-up and,
   * after a width change, once the resizing has settled; meanwhile the list only ever grows to what it shows.
   * It runs from the phase flush (with the size read before the flush writes), at start-up and on a resize; never from
   * a camera frame.
   */
  let heldWidth = -1;
  let heldHeight = 0;
  let holdTimer = 0;
  function measureCaptions(): void {
    if (!captions || captions.hidden || !renderCopy || !actors) return;
    captions.style.removeProperty("min-block-size");
    heldHeight = 0;
    for (const state of captionStates()) {
      const group = renderCopy(state);
      if (!group) continue;
      writeCaptions(group);
      heldHeight = Math.max(heldHeight, captions.offsetHeight);
    }
    writeCaptions(actors);
    heldHeight = Math.max(heldHeight, captions.offsetHeight);
    captions.style.minBlockSize = `${heldHeight}px`;
  }
  function captionSize(): CaptionSize {
    if (!captions || captions.hidden || !renderCopy) return null;
    const width = captions.clientWidth;
    return width ? { width, height: captions.offsetHeight } : null;
  }
  function holdCaptions(size = captionSize()): void {
    if (!captions || !size) return;
    let height = size.height;
    if (size.width !== heldWidth) {
      // A new width (a resize): start over. Rare, so the one fresh read below is allowed.
      const first = heldWidth < 0;
      heldWidth = size.width;
      heldHeight = 0;
      captions.style.removeProperty("min-block-size");
      clearTimeout(holdTimer);
      if (first) return measureCaptions();
      holdTimer = window.setTimeout(measureCaptions, CAPTION_SETTLE_MS);
      height = captions.offsetHeight;
    }
    heldHeight = Math.max(heldHeight, height);
    captions.style.minBlockSize = `${heldHeight}px`;
  }

  return {
    el: captions ?? undefined,
    update() {},
    attach(live, render) {
      actors = live;
      renderCopy = render;
    },
    paint() {
      if (actors) writeCaptions(actors);
    },
    mode(small) {
      if (!captions) return;
      captions.hidden = !small;
      captions.dataset.fit = ""; // lesson.css keeps the list out of the layout until this first decision
    },
    size: captionSize,
    hold: holdCaptions,
    destroy() {
      clearTimeout(holdTimer);
    },
  };
}
