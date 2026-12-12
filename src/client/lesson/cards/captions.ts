/*
 * The caption list, shown instead of the stickers when their text would be under 12px (the stage's label mode,
 * labels.ts). It describes a scene state, so it follows the scene's clock (the stage's phase flush), never the
 * requested step: update() does nothing. It holds one height while it shows, so its text changing never resizes
 * the stage beside it nor moves the page.
 */
import { sortTimeline } from "../../../engine/timeline";
import type { ActorView } from "../../../engine/scene";
import { all, untilEnd, type Card, type LessonCtx } from "../context";

/** After a resize, the caption list's full measurement waits this long for the resizing to settle. */
const CAPTION_SETTLE_MS = 200;

export type CaptionSize = { width: number; height: number } | null;

export interface CaptionsCard extends Card {
  /** The live scene starts on `state`: the list follows the scene's states from now on. */
  attach(state: unknown): void;
  /** The list as the scene describes `state` (its view). */
  paint(state: unknown): void;
  /** Shows the list (markers mode) or hides it (stickers mode). */
  mode(small: boolean): void;
  /**
   * The list's laid-out size as its ResizeObserver last reported it (border box), or null while it is not shown or
   * before it is attached. Reads no layout: the phase flush asks for it on every phase.
   */
  size(): CaptionSize;
  /** Holds the list's height at the tallest it has taken (see below); `size` as last laid out, else read now. */
  hold(size?: CaptionSize): void;
}

export function captionsCard(ctx: LessonCtx): CaptionsCard {
  const { root, def } = ctx;
  const captions = root.querySelector<HTMLElement>("[data-captions]");
  const captionItems = all<HTMLLIElement>(root, "[data-captions] li[data-caption-actor]");
  let attached = false;
  /** The state the list last painted (the scene's clock). */
  let shown: unknown = undefined;

  /** The caption list as the scene's view of a state describes it (the scene contract: view agrees with render). */
  function writeCaptions(view: Record<string, ActorView>): void {
    for (const li of captionItems) {
      const v = view[li.dataset.captionActor ?? ""];
      li.hidden = v ? v.o === 0 : false;
      // A sticker's sub lines can follow the state (4.4's Service lists the addresses it sends traffic to); joined as
      // the build-time list joins them (shapes.ts stickerSub).
      const sub = li.querySelector(".caption-sub");
      const want = v?.sub ? v.sub.map((t) => t.trim()).filter(Boolean).join(", ") : null;
      if (sub && want !== null && sub.textContent !== want) sub.textContent = want;
      // A sticker's title can follow the state too (shapes.ts stickerText).
      const title = li.querySelector("b");
      if (title && v?.title !== undefined && title.textContent !== v.title) title.textContent = v.title;
    }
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
   * tallest height the list takes at any state the lesson's steps pass through (settled and mid-step, from the scene's
   * view) as its minimum. That measurement lays the list out some thirty times, so it runs once at start-up and,
   * after a width change, once the resizing has settled; meanwhile the list only ever grows to what it shows.
   * It runs from the phase flush (with the size read before the flush writes), at start-up and on a resize; never from
   * a camera frame.
   */
  let heldWidth = -1;
  let heldHeight = 0;
  let holdTimer = 0;
  function measureCaptions(): void {
    if (!captions || captions.hidden || !attached) return;
    captions.style.removeProperty("min-block-size");
    heldHeight = 0;
    for (const state of captionStates()) {
      writeCaptions(def.scene.view(state));
      heldHeight = Math.max(heldHeight, captions.offsetHeight);
    }
    writeCaptions(def.scene.view(shown));
    heldHeight = Math.max(heldHeight, captions.offsetHeight);
    captions.style.minBlockSize = `${heldHeight}px`;
  }
  /**
   * The list's border box as the browser last laid it out, from a ResizeObserver: delivered after layout, so the phase
   * flush knows the size without forcing one. Its width keys the hold, so a fresh read (start-up, a resize) measures the
   * same box: getBoundingClientRect, as the list carries no transform.
   */
  let laidOut: CaptionSize = null;
  if (captions && typeof ResizeObserver === "function") {
    untilEnd(
      ctx.signal,
      new ResizeObserver(([entry]) => {
        const box = entry?.borderBoxSize?.[0];
        laidOut = box && box.inlineSize > 0 ? { width: box.inlineSize, height: box.blockSize } : null;
      }),
    ).observe(captions);
  }
  const shows = () => !!captions && !captions.hidden && attached;
  const captionSize = (): CaptionSize => (shows() ? laidOut : null);
  /** A fresh read, for start-up and resizes (the camera's setCamera) only. */
  function measureNow(): CaptionSize {
    if (!captions || !shows()) return null;
    const r = captions.getBoundingClientRect();
    return r.width ? { width: r.width, height: r.height } : null;
  }
  function holdCaptions(size = measureNow()): void {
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
      height = captions.getBoundingClientRect().height;
    }
    heldHeight = Math.max(heldHeight, height);
    captions.style.minBlockSize = `${heldHeight}px`;
  }

  return {
    el: captions ?? undefined,
    update() {},
    attach(state) {
      attached = true;
      shown = state;
    },
    paint(state) {
      shown = state;
      if (attached) writeCaptions(def.scene.view(state));
    },
    mode(small) {
      if (!captions) return;
      captions.hidden = !small;
      // Below the rail the list is one line that scrolls sideways (lesson.css): a keyboard reaches it only while it
      // shows, and it carries its heading's name. From 900px it does not scroll and is no tab stop.
      if (small && !ctx.layout.rail()) {
        captions.tabIndex = 0;
        captions.setAttribute("role", "group");
        captions.setAttribute("aria-labelledby", "captions-title");
      } else {
        captions.removeAttribute("tabindex");
        captions.removeAttribute("role");
        captions.removeAttribute("aria-labelledby");
      }
      captions.dataset.fit = ""; // lesson.css keeps the list out of the layout until this first decision
    },
    size: captionSize,
    hold: holdCaptions,
    destroy() {
      clearTimeout(holdTimer);
    },
  };
}
