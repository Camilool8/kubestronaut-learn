/*
 * Lesson page wiring. The decisions live in steps.ts (pure, unit-tested); this file only reads and writes the DOM.
 * Contract (tests and later lessons rely on it): [data-lesson] root; ol[data-steps] > li[data-step-id] (the current
 * one without [hidden]; the others inert; while a step changes, [data-leaving]/[data-entering] or [data-fade]);
 * svg[data-scene]; #scene-alt; [data-facts] [data-fact-id] [data-value]; [data-controls] button[data-go] (Next
 * hidden on the last step) and a[data-end-link] (shown there instead); [data-tracker]
 * button[data-step-dot] (aria-current="step" and tabindex 0 on the current one, tabindex -1 on the others); #lesson-live; [data-code] li[data-line].is-hl; [data-captions] (an
 * actor's caption is listed while the actor lacks data-hidden, which the scene's render sets through setOpacity).
 * [data-facts-summary] (one or more one-line summaries); [data-facts] [data-fact-id][data-changed] while a changed
 * value pops; [data-sources] li#source-<id> (a step's source link expands the card, [data-open] and the
 * [data-sources-toggle] button's aria-expanded, and focuses the entry: [data-highlight] while focused);
 * [data-stage]; [data-ready] is set once the scene runs and [data-busy] while a step is still playing. [data-busy] is
 * cleared only once the step's last state has been drawn: when a phase flush is pending, that is in the next animation
 * frame (whenFlushed), so in a hidden tab, where the browser runs no frames, it stays until the tab is shown again.
 * Layout regions: [data-region="head|stage|tracker|bar|rail"].
 *
 * Two clocks, on purpose:
 * - The requested step owns the step text, tracker, Back/Next, hash, scene description and the code highlight: the
 *   highlighted lines belong to the step (def.steps[i].lines), not to a scene state, so they change on request.
 * - The scene's timeline owns everything that describes a state: facts, summary, code line text (codeLines) and
 *   captions. paint() runs on every runner event, so a counter changes when its Pod enters or leaves.
 *
 * The camera (engine/camera.ts) frames what a step shows: the scene's viewBox fits the actors the step leaves visible.
 * Camera first: before a step plays the camera frames what stays and what comes and holds still a moment, after it
 * settles it tightens if something left; a jump frames its target in one move; a resize refits at once. The camera
 * reads a measuring copy of the actors (g.scene-measure, built once with the scene script, never shown) rendered at
 * the target state, so it knows the frame before the step plays. Stickers scale by --label-scale on narrow stages and
 * slide inside the frame (slideSticker). Stickers or markers (with the caption list) is decided once per stage size,
 * never per step. [data-busy] covers the camera's moves too.
 *
 * Frame cost (spec "Engine", per-frame fixes): a camera frame writes the viewBox, the floor fade and, with markers,
 * their sizes, from the stage size the svg's ResizeObserver cached; it reads no layout. The label mode, the sticker
 * slides and the stamp boost are decided once per move, for the frame it heads to (labelsFor). A phase event updates
 * the scene clock's state at once and leaves its DOM work to one animation frame (flush): reads first, then writes,
 * with no forced reflow.
 *
 * Start-up order: FirstPaint.astro has already painted the requested step's chrome; this module wires the controls
 * as soon as the lesson module loads (stepping works before the scene exists), then waits briefly for the web fonts
 * (sticker widths are measured when the scene is built) and only then swaps the build-time scene for the live one.
 */
import { createScene, type SceneHandle } from "../engine/scene";
import { sortTimeline } from "../engine/timeline";
import { boundsOf, slideSticker, stickerSub, svgEl } from "../engine/shapes";
import { CAMERA, CAMERA_SETTLE_MS, createCamera, fitFrame, keepFrame, labelScale, moveFor, union, type Rect } from "../engine/camera";
import type { FactValue, LessonDef } from "../lessons/define";
import {
  announcement,
  cardJumps,
  changedFacts,
  codeScrollTop,
  factBound,
  parseStepHash,
  request,
  stepDirection,
  stepHash,
  summaryItems,
} from "./steps";
import { completeLesson } from "./progress";
import { RAIL_LAYOUT } from "./layout-queries";

const lessons = import.meta.glob<{ default: LessonDef<unknown> }>("../lessons/*/*/lesson.ts");

const MIN_LABEL_PX = 12;
const FONT_WAIT_MS = 1500;
/** After a resize, the caption list's full measurement waits this long for the resizing to settle. */
const CAPTION_SETTLE_MS = 200;
/** Stickers keep this far (screen px) from the stage's edges: they slide in rather than being cut off. */
const LABEL_INSET_PX = 6;
/**
 * From 900px the code panel's scroll box ends where the rail's view (or the first screen) ends, so its live lines
 * show beside the step text. With room for fewer lines than this the box keeps the stylesheet's own height and the
 * rail scrolls to it instead. The step card is capped at 55% of the rail from 900px (lesson.css), which leaves about 13 lines at
 * 1440x900; a shorter window is the 760px shell, so the rail is never shorter than at 760.
 */
const CODE_MIN_LINES = 5;
/** Kept clear under the code box: the panel's bottom border and a little air above the window's edge. */
const CODE_TAIL = 13;
/** A fact's pop (lesson.css runs 320ms); the mark is cleared after this even if no animation ran. */
const POP_MS = 400;
/** Step change (spec "Step card and step transitions"): the incoming step starts after 110ms and runs 320ms. */
const SWAP_MS = 110 + 320;
/** Reduced motion: a cross-fade. */
const FADE_MS = 150;
/** Below 900px a step change that finds the card's top under the pinned stage puts it this far under it (--sp-8). */
const CARD_UNDER_STAGE = 8;
/** Width of the tracker's edge fades: an item closer than this to an edge counts as out of view. */
const TRACKER_EDGE = 30;

/** Helpers FirstPaint.astro defines on the root. */
type LessonRoot = HTMLElement & { ksFallback?: () => void };

const all = <T extends Element>(root: ParentNode, sel: string) => [...root.querySelectorAll<T>(sel)];
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function startLesson(): void {
  const root = document.querySelector<LessonRoot>("[data-lesson]");
  if (!root) return;
  wireSourceLinks(root);
  // The build-time whole-scene fit, which the no-JavaScript reading (and so the fallback) shows.
  const viewBox = root.querySelector("svg[data-scene]")?.getAttribute("viewBox") ?? null;
  init(root).catch((err) => {
    reportError(err);
    fallBack(root, viewBox);
  });
}

/**
 * A step's "Sources for this step" link opens the Sources card at its entry: the card expands if it is collapsed, the
 * entry scrolls into view within its scroll container (the rail, or the page below 900px, clear of the pinned stage
 * and the phone bar by its scroll margins) and takes the focus, marked [data-highlight] while it holds it. The URL is
 * left alone, so it keeps #step-N and a reload opens the same step. Wired before the lesson loads: it needs nothing
 * from it. Without JavaScript the links are plain anchors and the card is expanded.
 */
function wireSourceLinks(root: HTMLElement): void {
  root.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#source-"]');
    const entry = a && document.getElementById(a.getAttribute("href")!.slice(1));
    if (!entry || !root.contains(entry)) return;
    e.preventDefault();
    // Expanded (publishers shown); a card that is already expanded stays so.
    const card = entry.closest<HTMLElement>("[data-sources]");
    if (card) {
      card.setAttribute("data-open", "");
      card.querySelector("[data-sources-toggle]")?.setAttribute("aria-expanded", "true");
    }
    for (const el of all(root, "[data-highlight]")) el.removeAttribute("data-highlight");
    entry.setAttribute("data-highlight", "");
    entry.focus({ preventScroll: true });
    entry.scrollIntoView({ block: "center", behavior: reduceMotion() ? "auto" : "smooth" });
  });
  root.addEventListener("focusout", (e) => {
    const entry = (e.target as Element).closest("[data-highlight]");
    if (entry && !entry.contains(e.relatedTarget as Node | null)) entry.removeAttribute("data-highlight");
  });
}

/** Start-up failed: drop any half-built live scene and read the page as without JavaScript. */
function fallBack(root: LessonRoot, viewBox: string | null): void {
  const svg = root.querySelector<SVGSVGElement>("svg[data-scene]");
  if (svg?.querySelector("[data-static]")) {
    for (const g of all(svg, ":scope > :is(.scene-actors, .scene-measure, defs[data-edge-fade])")) g.remove();
    if (viewBox) svg.setAttribute("viewBox", viewBox);
    svg.style.removeProperty("--label-scale");
    svg.style.removeProperty("--stamp-boost");
    if (!svg.style.length) svg.removeAttribute("style");
    svg.removeAttribute("data-small-labels");
  }
  if (root.ksFallback) root.ksFallback();
  else {
    document.documentElement.classList.remove("ks-js");
    for (const li of all<HTMLElement>(root, "[data-steps] > li")) {
      li.hidden = false;
      li.inert = false;
      li.removeAttribute("aria-hidden");
    }
  }
}

async function init(root: LessonRoot): Promise<void> {
  const load = lessons[`../lessons/${root.dataset.lessonPath}lesson.ts`];
  if (!load) throw new Error(`no lesson module for ${root.dataset.lessonPath}`);
  const def = (await load()).default;
  if (root.hasAttribute("data-fallback")) return; // FirstPaint gave up waiting; stay in the no-JavaScript reading
  const total = def.steps.length;
  const sceneLabels = JSON.parse(root.querySelector("[data-scene-labels]")?.textContent ?? "{}") as Record<string, string>;
  const tpl = {
    announce: root.dataset.tAnnounce!,
    limit: root.dataset.tLimit!,
    floor: root.dataset.tFloor!,
    item: root.dataset.tItem!,
    sep: root.dataset.tSep!,
  };
  /** Next's label on each step (from the build, via nextLabel). */
  const nextLabels = JSON.parse(root.dataset.nextLabels ?? "[]") as string[];

  const svg = root.querySelector<SVGSVGElement>("svg[data-scene]")!;
  const items = all<HTMLLIElement>(root, "[data-steps] > li[data-step-id]");
  const tracker = root.querySelector<HTMLElement>("[data-tracker]")!;
  const trackerScroll = tracker.querySelector<HTMLElement>("[data-tracker-scroll]")!;
  const dots = all<HTMLButtonElement>(tracker, "button[data-step-dot]");
  const backs = all<HTMLButtonElement>(root, 'button[data-go="back"]');
  const nexts = all<HTMLButtonElement>(root, 'button[data-go="next"]');
  const nextTexts = all<HTMLElement>(root, "[data-next-text]");
  /** On the last step each Next button gives way to a link beside it: to the next lesson or back to the chapter. */
  const endLinks = all<HTMLAnchorElement>(root, "a[data-end-link]");
  const sceneAlt = root.querySelector<HTMLElement>("#scene-alt")!;
  const live = root.querySelector<HTMLElement>("#lesson-live")!;
  const code = root.querySelector<HTMLElement>("[data-code]")!;
  const codeItems = all<HTMLLIElement>(code, "li[data-line]");
  const factItems = all<HTMLElement>(root, "[data-facts] [data-fact-id]");
  const summaries = all<HTMLElement>(root, "[data-facts-summary]");
  const captions = root.querySelector<HTMLElement>("[data-captions]");
  const captionItems = all<HTMLLIElement>(root, "[data-captions] li[data-caption-actor]");
  const shorts = Object.fromEntries(factItems.map((el) => [el.dataset.factId!, el.dataset.short]));

  let scene: SceneHandle<unknown> | null = null;

  /* ------------------------------------------------------------ the scene clock: facts, code lines, captions */

  function paint(state: unknown): void {
    const facts: FactValue[] = def.facts(state);
    const shown = Object.fromEntries(factItems.map((el) => [el.dataset.factId!, el.querySelector("[data-value]")!.textContent!.trim()]));
    const changed = reduceMotion() ? [] : changedFacts(shown, facts);
    for (const f of facts) {
      const el = factItems.find((x) => x.dataset.factId === f.id);
      if (!el) continue;
      el.querySelector("[data-value]")!.textContent = String(f.value);
      const bound = el.querySelector("[data-bound]");
      if (bound) bound.textContent = factBound(f, tpl);
    }
    const items = summaryItems(facts, shorts, tpl);
    for (const el of summaries) renderSummary(el, items, tpl.sep);
    for (const id of changed) pop(factItems.find((x) => x.dataset.factId === id)!);

    const overrides = def.codeLines?.(state) ?? {};
    codeItems.forEach((li, i) => {
      const text = li.querySelector("[data-text]")!;
      const want = overrides[i + 1] ?? def.code.lines[i]!;
      if (text.textContent !== want) text.textContent = want;
    });

    if (!scene) return;
    writeCaptions(svg.querySelector<SVGGElement>(":scope > .scene-actors")!);
  }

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
  let captionStates: () => unknown[] = () => [];
  let renderCopy: ((state: unknown) => SVGGElement | null) | null = null;
  function measureCaptions(): void {
    if (!captions || captions.hidden || !renderCopy) return;
    captions.style.removeProperty("min-block-size");
    const shown = svg.querySelector<SVGGElement>(":scope > .scene-actors")!;
    heldHeight = 0;
    for (const state of captionStates()) {
      const group = renderCopy(state);
      if (!group) continue;
      writeCaptions(group);
      heldHeight = Math.max(heldHeight, captions.offsetHeight);
    }
    writeCaptions(shown);
    heldHeight = Math.max(heldHeight, captions.offsetHeight);
    captions.style.minBlockSize = `${heldHeight}px`;
  }
  /** The caption list's laid-out size, or null while it is not shown. */
  function captionSize(): { width: number; height: number } | null {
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

  const popTimers = new Map<HTMLElement, number>();

  /**
   * Marks a fact whose value just changed for one pop of its number (lesson.css); a new change restarts it: the running
   * animation goes back to its start (no forced reflow). A mark whose animation has already ended is cleared now and
   * set again on the next frame, so the style sees a fresh one.
   */
  function pop(el: HTMLElement): void {
    clearTimeout(popTimers.get(el));
    if (!el.hasAttribute("data-changed")) el.setAttribute("data-changed", "");
    else {
      const running = el.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation);
      for (const a of running) {
        a.currentTime = 0;
        a.play();
      }
      if (!running.length) {
        el.removeAttribute("data-changed");
        requestAnimationFrame(() => el.setAttribute("data-changed", ""));
      }
    }
    popTimers.set(el, window.setTimeout(() => el.removeAttribute("data-changed"), POP_MS));
  }

  /* ------------------------------------------------------------ steps */

  let cur = 0;
  let token = 0;

  function chrome(n: number, first = false): void {
    const step = def.steps[n - 1]!;
    // Every step keeps its box (lesson.css stacks them in one cell); [hidden] only makes the others invisible, and
    // inert keeps focus out of them, also while one is still sliding out.
    items.forEach((li, i) => {
      const on = i === n - 1;
      li.hidden = !on;
      li.inert = !on;
      if (on) li.removeAttribute("aria-hidden");
      else li.setAttribute("aria-hidden", "true");
    });
    dots.forEach((d, i) => {
      if (i === n - 1) d.setAttribute("aria-current", "step");
      else d.removeAttribute("aria-current");
      d.tabIndex = i === n - 1 ? 0 : -1; // the tracker is one tab stop (see the tracker's keys below)
    });
    for (const b of backs) b.setAttribute("aria-disabled", String(n === 1));
    for (const el of nextTexts) el.textContent = nextLabels[n - 1] ?? "";
    const active = document.activeElement;
    const last = n === total;
    for (const b of nexts) b.hidden = last;
    for (const a of endLinks) a.hidden = !last;
    // Focus on the control that just hid moves to the one that took its place.
    const swapIn = last ? "a[data-end-link]" : 'button[data-go="next"]';
    if (active && (last ? nexts : endLinks).some((el) => el === active)) {
      active.parentElement?.querySelector<HTMLElement>(swapIn)?.focus({ preventScroll: true });
    }
    sceneAlt.textContent = items[n - 1]!.dataset.sceneAlt ?? "";
    for (const li of codeItems) li.classList.toggle("is-hl", step.lines.includes(Number(li.dataset.line)));
    revealCode(first);
    revealDot(n, first);
    if (location.hash !== stepHash(n)) history.replaceState(history.state, "", stepHash(n));
  }

  /**
   * Scrolls the code panel (never the page or the rail) so the live lines show: the first one CODE_HEADROOM below
   * the top, less when that is what it takes to show the whole run (codeScrollTop). The first call is instant: a
   * smooth scroll started during load is cancelled by the browser's own scroll restoration.
   */
  function revealCode(instant: boolean): void {
    const live = all<HTMLElement>(code, "li.is-hl");
    if (!live.length || code.scrollHeight <= code.clientHeight) return;
    const last = live.at(-1)!;
    const top = codeScrollTop(live[0]!.offsetTop, last.offsetTop + last.offsetHeight, code.clientHeight);
    code.scrollTo({ top, behavior: instant || reduceMotion() ? "auto" : "smooth" });
  }

  /**
   * From 900px, caps the code panel's scroll box at the room left below the step card, down to the rail's bottom
   * edge (or the first screen's, in a window shorter than the 760px shell), so the step text and the live lines show
   * together without scrolling the rail or the page; never above the stylesheet's own cap. With room for fewer than
   * CODE_MIN_LINES, and below 900px, the stylesheet's cap alone applies.
   */
  const rail = root.querySelector<HTMLElement>('[data-region="rail"]')!;
  /** The rail layout (RAIL_LAYOUT), read by fitCode, stepScroll and the step-change scroll; never per frame. */
  const wide = matchMedia(RAIL_LAYOUT);
  function fitCode(): void {
    code.style.removeProperty("max-block-size");
    if (!wide.matches || !codeItems[0]) return;
    // Both edges as they lie with nothing scrolled (the rail's own scroll and the page's). The rail ends with the
    // 760px shell; in a shorter window the first screen ends first, and the box ends there.
    const top = code.getBoundingClientRect().top + rail.scrollTop + scrollY;
    const bottom = Math.min(rail.getBoundingClientRect().bottom + scrollY, innerHeight);
    const s = getComputedStyle(code);
    const pad = parseFloat(s.paddingTop) + parseFloat(s.paddingBottom);
    const floor = CODE_MIN_LINES * parseFloat(getComputedStyle(codeItems[0]).lineHeight) + pad;
    const room = bottom - top - CODE_TAIL;
    if (room < floor) return;
    code.style.maxBlockSize = `${Math.floor(Math.min(parseFloat(s.maxBlockSize), room))}px`;
  }
  const refit = () => {
    fitCode();
    revealCode(true);
  };
  new ResizeObserver(refit).observe(rail);
  new ResizeObserver(refit).observe(root.querySelector("[data-steps]")!);
  // Under the 760px shell the rail keeps its size while the window's height changes, and the first screen's edge moves.
  // Only in the rail layout: below it a phone's toolbar showing or hiding changes the height too, and the reader's own
  // scroll of the code panel must stay where it is.
  let fitHeight = innerHeight;
  addEventListener("resize", () => {
    // The height is recorded on every resize, in or out of the rail layout, so a later height equal to a stale value
    // (one seen before leaving the layout) still refits.
    const changed = innerHeight !== fitHeight;
    fitHeight = innerHeight;
    if (wide.matches && changed) refit();
  });

  /* ------------------------------------------------------------ the step card's change */

  let swapTimer = 0;

  function endSwap(): void {
    clearTimeout(swapTimer);
    for (const li of items) {
      delete li.dataset.leaving;
      delete li.dataset.entering;
      delete li.dataset.fade;
    }
  }

  /**
   * The outgoing step slides out and the incoming one slides in from the other side (lesson.css); under reduced
   * motion the two cross-fade. Stepping again before the change ends cuts it short. The card keeps one height (every
   * step sits in the same grid cell); from 900px the incoming step's own scroll box goes back to its top, and below
   * 900px the page may bring the card into view (cardIntoView).
   */
  function swap(from: number, to: number): void {
    const out = items[from - 1]!;
    const inc = items[to - 1]!;
    // A step that was still coming in (maybe still at opacity 0) is cut, not faded out from full opacity.
    const cut = out.hasAttribute("data-entering") || out.dataset.fade === "in";
    endSwap();
    inc.scrollTop = 0;
    if (reduceMotion()) {
      if (!cut) out.dataset.fade = "out";
      inc.dataset.fade = "in";
      swapTimer = window.setTimeout(endSwap, FADE_MS);
    } else {
      const dir = stepDirection(from, to);
      if (!cut) out.dataset.leaving = dir;
      inc.dataset.entering = dir;
      swapTimer = window.setTimeout(endSwap, SWAP_MS);
    }
  }

  /**
   * From 900px the card has its own scroll box (the rail's cap, lesson.css): a step longer than the card scrolls inside
   * it. [data-scrolls] with [data-at-start]/[data-at-end] drive the edge fades, and the step takes a tab stop (named by
   * its title) so a keyboard can scroll it. Every other step stays at tabindex -1 (a focus target only). Below 900px
   * (and in the landscape layout) the card grows with its step and the page scrolls, so no step scrolls on its own.
   * The layout is read once and on change, never per call.
   */
  let railLayout = wide.matches;
  function stepScroll(): void {
    const li = items[cur - 1];
    if (!li) return;
    for (const x of items) {
      if (x === li && railLayout) continue;
      x.tabIndex = -1;
      x.removeAttribute("data-scrolls");
      x.removeAttribute("aria-labelledby");
      x.removeAttribute("data-at-start");
      x.removeAttribute("data-at-end");
    }
    if (!railLayout) return;
    const max = li.scrollHeight - li.clientHeight;
    const scrolls = max > 1;
    li.tabIndex = scrolls ? 0 : -1;
    li.toggleAttribute("data-scrolls", scrolls);
    li.toggleAttribute("data-at-start", li.scrollTop <= 1);
    li.toggleAttribute("data-at-end", li.scrollTop >= max - 1);
    const title = li.querySelector("h2")?.id;
    if (scrolls && title) li.setAttribute("aria-labelledby", title);
    else li.removeAttribute("aria-labelledby");
  }
  for (const li of items) li.addEventListener("scroll", () => li === items[cur - 1] && stepScroll(), { passive: true });
  new ResizeObserver(stepScroll).observe(root.querySelector("[data-steps]")!);
  wide.addEventListener("change", () => {
    railLayout = wide.matches;
    stepScroll();
  });

  /**
   * Below 900px, after a step change: when the reader was scrolled into a long step, the new card's top is above the
   * pinned edge (out of sight under the stage) while at least CARD_MIN_SHOWN px (--sp-64) of what the reader was on
   * still reach below it (steps.ts cardJumps). The page then jumps at once, no smooth scroll, to put the top
   * CARD_UNDER_STAGE px under that edge; otherwise the page does not move, so a reader who scrolled past the step to
   * watch the code panel keeps that view, even with a sliver of the step still showing under the stage. What the reader
   * was on is the outgoing step's text (readTo, measured before the change), not the card: every step shares the
   * card's cell, so a short step leaves empty card below its last line. The edge is the bottom of what is pinned
   * above the card (the stage, and on tablets the bar under it); in the landscape layout the stage sits in the other
   * column and the edge is the window's top. Spec: foundation-grade design, "Layout".
   */
  const pinnedAbove = [root.querySelector<HTMLElement>("[data-stage]"), root.querySelector<HTMLElement>('[data-region="bar"]')];
  const cardList = root.querySelector<HTMLElement>("[data-steps]")!;
  /** The bottom of a step's last line on screen (its lowest laid-out child), read before the step changes. */
  function readTo(li: HTMLElement): number {
    let bottom = -Infinity;
    for (const c of li.children) if (c.getClientRects().length) bottom = Math.max(bottom, c.getBoundingClientRect().bottom);
    return bottom;
  }
  function cardIntoView(read: number): void {
    if (railLayout) return;
    // The list's top, not the step's: every step shares its cell, and the incoming one is shifted sideways while it
    // slides in. The slide moves cards only sideways, so `read` (taken before the change) still holds.
    const card = cardList.getBoundingClientRect();
    let edge = 0;
    for (const el of pinnedAbove) {
      if (!el) continue;
      const s = getComputedStyle(el);
      if (s.position !== "sticky" || s.top === "auto") continue;
      const r = el.getBoundingClientRect();
      if (r.right <= card.left || r.left >= card.right) continue;
      edge = Math.max(edge, r.bottom);
    }
    if (!cardJumps(card.top, read, edge)) return;
    scrollTo({ top: scrollY + card.top - edge - CARD_UNDER_STAGE, behavior: "instant" });
  }

  /* ------------------------------------------------------------ the tracker */

  /**
   * How far the row scrolls, measured when the row or its items resize (below), never per scroll event: a smooth
   * reveal scrolls the row on every frame, often while the camera moves, and a frame reads no layout.
   */
  let trackerMax = 0;
  /** Marks whether the row overflows and which ends are scrolled away (edge fades and paging buttons follow). */
  function trackerEdges(): void {
    const max = trackerMax;
    tracker.toggleAttribute("data-overflow", max > 1);
    tracker.toggleAttribute("data-at-start", trackerScroll.scrollLeft <= 1);
    tracker.toggleAttribute("data-at-end", trackerScroll.scrollLeft >= max - 1);
  }

  /** Scrolls the tracker row (never the page) so the current item sits clear of the edge fades. */
  function revealDot(n: number, instant: boolean): void {
    const li = dots[n - 1]?.parentElement;
    if (!li || trackerScroll.scrollWidth <= trackerScroll.clientWidth) return;
    const box = li.getBoundingClientRect();
    const view = trackerScroll.scrollLeft;
    const left = box.left - trackerScroll.getBoundingClientRect().left + view; // in the row's own coordinates
    const width = trackerScroll.clientWidth;
    if (left >= view + TRACKER_EDGE && left + box.width <= view + width - TRACKER_EDGE) return;
    const target = left - (width - box.width) / 2;
    trackerScroll.scrollTo({ left: Math.max(0, target), behavior: instant || reduceMotion() ? "auto" : "smooth" });
  }

  for (const b of all<HTMLButtonElement>(tracker, "[data-tracker-page]")) {
    b.addEventListener("click", () => {
      const page = Math.max(trackerScroll.clientWidth - 2 * TRACKER_EDGE, 1);
      trackerScroll.scrollBy({ left: Number(b.dataset.trackerPage) * page, behavior: reduceMotion() ? "auto" : "smooth" });
    });
  }
  trackerScroll.addEventListener("scroll", trackerEdges, { passive: true });
  const trackerSized = new ResizeObserver(() => {
    trackerMax = trackerScroll.scrollWidth - trackerScroll.clientWidth;
    trackerEdges();
    revealDot(cur, true);
  });
  trackerSized.observe(trackerScroll);
  // The items' own width (web fonts arriving) changes how far the row scrolls without resizing the row.
  for (const item of trackerScroll.children) trackerSized.observe(item);

  /* ------------------------------------------------------------ the camera (set up with the live scene) */

  let camera: ReturnType<typeof createCamera> | null = null;
  /** What a state leaves shown, from the measuring copy (see Content); null if it cannot tell. */
  let contentOf: (state: unknown) => Content | null = () => null;
  /** The frame that shows `content` on the stage as it is now; null while the stage has no size. */
  let frameFor: (content: Content | null) => Rect | null = () => null;
  /** The states whose actors the camera keeps in frame: the target, plus the one it leaves while a step plays. */
  let framing: unknown[] = [];
  /** The last state the runner painted or settled on (its onPhase events): what the scene shows while it is at rest. */
  let shown: unknown = null;
  /** A request is still moving or settling the camera: its scene has not started yet. */
  let waiting = false;
  /** The scene play in flight (a token object), or null when the scene is at rest on `shown`. */
  let playing: object | null = null;

  const contentFor = (states: unknown[]): Content | null =>
    states.map((s) => contentOf(s)).reduce<Content | null>((a, b) => (a && b ? joinContent(a, b) : (a ?? b)), null);

  /** Decides the labels for a frame the camera is about to show (set up with the live scene). */
  let labelsFor: (frame: Rect) => void = () => {};
  /** The frame the labels were last decided for. */
  let labelFrame: Rect | null = null;
  /** Runs `fn` once the pending phase flush (if any) has drawn: [data-busy] lasts until the step's last state shows. */
  let whenFlushed: (fn: () => void) => void = (fn) => fn();

  /** Moves the camera to `to`; false when there was nothing to do (no camera or frame yet, or a change under 1.5%). */
  async function moveCamera(to: Rect | null): Promise<boolean> {
    if (!camera || !to) return false;
    if (moveFor(camera.current(), to).skip) {
      // Under 1.5%: leave the view alone, with the labels decided for it (a cancelled move may have left them on
      // another frame).
      const here = camera.current();
      if (!labelFrame || !same(labelFrame, here)) labelsFor(here);
      return false;
    }
    labelsFor(to);
    await camera.moveTo(to);
    return true;
  }

  /**
   * Before the scene exists the facts and code follow the request directly; after, the runner's events do.
   * Camera first: a played step frames what stays and what comes (wide), holds still for CAMERA_SETTLE_MS, plays,
   * then frames the target alone, which moves only if something left. A jump frames the target in one move, then
   * renders it. Under reduced motion the camera cuts and nothing waits.
   * A request that arrives while the previous one has not reached the scene yet (so that step never played) plays
   * from what the scene shows, when the scene is at rest on a step next to the target; if it rests on the target,
   * only the camera moves. Otherwise (a play still running, or the scene several steps away, as after quick Nexts)
   * the scene snaps to the previous request's step and plays from there, so every plan is one adjacent step pair.
   */
  function show(n: number, opts: { from?: number; animate: boolean }): void {
    const to = def.steps[n - 1]!.state;
    if (!scene) {
      paint(to);
      return;
    }
    const sc = scene;
    const mine = ++token;
    root.dataset.busy = "";
    const stepFrom = opts.animate && opts.from ? def.steps[opts.from - 1]!.state : undefined;
    const at = def.steps.findIndex((st) => st.state === shown);
    const rests = waiting && playing === null && at >= 0 && Math.abs(at - (n - 1)) <= 1;
    const from = stepFrom !== undefined && rests ? shown : stepFrom;
    waiting = true;
    // A move still heading for an earlier request's frame stops where it is; this request decides from there.
    camera?.cancel();
    const run = async () => {
      if (from === undefined) {
        if (playing !== null) {
          // A play still running stops now, not when the camera move ends: the tracker and text already show the
          // target. The scene settles on what it shows (the runner's last painted state), so nothing jumps back.
          playing = null;
          void sc.show(shown, { animate: false });
        }
        framing = [to];
        await moveCamera(frameFor(contentOf(to)));
        if (mine !== token) return;
        waiting = false;
        await sc.show(to, { animate: false });
        return;
      }
      if (from === to) {
        // The scene rests on the target already: nothing to play (the render below is a no-op), only the frame to fix.
        waiting = false;
        await sc.show(to, { animate: false });
        framing = [to];
        await moveCamera(frameFor(contentOf(to)));
        return;
      }
      framing = [from, to];
      const moved = await moveCamera(frameFor(contentFor(framing)));
      if (mine !== token) return;
      if (moved && !reduceMotion()) {
        await new Promise((r) => setTimeout(r, CAMERA_SETTLE_MS));
        if (mine !== token) return;
      }
      waiting = false;
      const play = {};
      playing = play;
      try {
        await sc.show(to, { from, animate: true });
      } finally {
        if (playing === play) playing = null; // ended, failed or interrupted by a jump; a newer play replaced it otherwise
      }
      if (mine !== token) return;
      // Settled: frame what the step shows (a step that only added things is framed already). Hysteresis: when the
      // objects barely moved and the new frame is not much narrower, the camera stays (keepFrame).
      framing = [to];
      const after = contentOf(to);
      const target = frameFor(after);
      const before = contentOf(from);
      if (camera && target && after && before && keepFrame(camera.current(), target, before.objects, after.objects)) return;
      await moveCamera(target);
    };
    run()
      .catch(reportError)
      .finally(() =>
        whenFlushed(() => {
          if (mine === token) delete root.dataset.busy;
        }),
      );
  }

  /** The fallback reading (every step shown, the build-time scene) is final: nothing may step it again. */
  const fellBack = () => root.hasAttribute("data-fallback");

  function go(want: number): void {
    if (fellBack()) return;
    const r = request(cur, want, total);
    if (!r) return;
    const from = cur;
    // Focus inside the outgoing step (a source link, or the step itself) moves to the incoming step.
    const stepFocus = items[from - 1]!.contains(document.activeElement);
    // Below 900px, where the reader's text ends, for the step-change scroll (one read, before any write).
    const read = railLayout ? 0 : readTo(items[from - 1]!);
    cur = r.to;
    chrome(cur);
    swap(from, cur);
    stepScroll();
    cardIntoView(read);
    if (stepFocus) items[cur - 1]!.focus({ preventScroll: true });
    live.textContent = announcement(tpl.announce, {
      n: cur,
      total,
      label: items[cur - 1]!.dataset.label ?? "",
      alt: items[cur - 1]!.dataset.sceneAlt ?? "",
    });
    show(cur, { from, animate: r.animate });
    finish();
  }

  /**
   * Reaching the last step finishes the lesson: progress.ts marks it done and says so once. Only a ready page counts
   * (the live scene is up, after the wait for the fonts): one that falls back never marks it, and a page that reached
   * the last step before it was ready is marked once it is (the end of init).
   */
  function finish(): void {
    if (cur === total && root.hasAttribute("data-ready") && !fellBack()) completeLesson(def.id);
  }

  for (const b of backs) b.addEventListener("click", () => go(cur - 1));
  for (const b of nexts) b.addEventListener("click", () => go(cur + 1));
  for (const d of dots) d.addEventListener("click", () => go(Number(d.dataset.stepDot)));

  /*
   * The tracker is one tab stop, the current step's item (chrome() keeps its tabindex 0, the others -1), and it
   * activates automatically: inside it the arrows step to the previous or next step (played, as Back and Next do), and
   * Home and End jump to the first and last (as a click on that item would); the focus follows to the new current item.
   * Enter or Space on an item goes to its step (the button's own click). Focusing an item scrolls it into the row.
   */
  tracker.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (!dots.includes(e.target as HTMLButtonElement) || fellBack()) return;
    const want = { ArrowLeft: cur - 1, ArrowRight: cur + 1, Home: 1, End: total }[e.key];
    if (want === undefined) return;
    e.preventDefault(); // the document's arrow keys (below) skip a handled key, so one press is one step
    go(Math.min(Math.max(want, 1), total));
    dots[cur - 1]!.focus();
  });

  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (fellBack()) return; // the arrows scroll the page as usual
    const active = document.activeElement;
    if (!active || !root.contains(active) || active.closest("[data-code], input, textarea, select, [contenteditable]")) return;
    e.preventDefault();
    go(cur + (e.key === "ArrowRight" ? 1 : -1));
  });

  addEventListener("hashchange", () => {
    if (fellBack()) return;
    const n = parseStepHash(location.hash, total);
    if (n === null) return;
    go(n);
    // An edited hash that names the current step (#step-0 on step 1) is still rewritten to its canonical form.
    if (location.hash !== stepHash(cur)) history.replaceState(history.state, "", stepHash(cur));
  });

  // A hash that names no step (a step's source link followed as a plain anchor before this module ran) keeps the step
  // the page opened on (StepPanel.astro's data-first-step); chrome() then writes its #step-N back.
  cur = parseStepHash(location.hash, total) ?? (Number(root.dataset.firstStep) || 1);
  fitCode();
  chrome(cur, true);
  stepScroll();
  paint(def.steps[cur - 1]!.state);

  /* ------------------------------------------------------------ the live scene, once the fonts are in */

  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, FONT_WAIT_MS))]);
  if (root.hasAttribute("data-fallback")) return;
  stepScroll(); // the web fonts can change how long the step is
  refit();

  /**
   * The scene's own box, unless it has no usable size yet (before layout, display: none). Measured at start-up and by
   * the svg's ResizeObserver (refitCamera), never during a camera move.
   */
  let stage: { w: number; h: number } | null = null;
  function measureStage(): void {
    const w = svg.clientWidth;
    const h = svg.clientHeight;
    stage = Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0 ? { w, h } : null;
  }
  const stageBox = () => stage;
  /** Screen px per scene unit when the camera shows `r` (the svg's default xMidYMid meet). */
  const scaleAt = (r: Rect): number => (stage ? Math.min(stage.w / r.w, stage.h / r.h) : 0);
  /** Stickers grow on narrow stages (camera.ts labelScale); kept for the slides and the label mode. */
  let labels = 1;
  function scaleLabels(): void {
    const box = stageBox();
    if (!box) return;
    labels = Math.round(labelScale(box.w) * 100) / 100;
    svg.style.setProperty("--label-scale", String(labels));
  }
  const handle = createScene(svg, def.scene, { labels: sceneLabels });
  // Every scene query is scoped to the live actors (the build-time copy sits in its own [data-static] group, the
  // camera's measuring copy in g.scene-measure).
  const actors = svg.querySelector<SVGGElement>(":scope > .scene-actors")!;
  const markers = addMarkers(actors);

  // The measuring copy: the same actors, never shown, rendered at a state the camera wants to frame. Its stickers stay
  // measured even while the live ones give way to markers (lesson.css), so the frame never depends on that switch.
  const measure = svgEl(svg, "g", { class: "scene-measure", visibility: "hidden", "aria-hidden": "true" }) as SVGGElement;
  const copy = def.scene.build(measure, sceneLabels);
  for (const [id, el] of copy) el.setAttribute("data-actor", id);
  // The build's fit (fitViewBox, measured before the stickers grow) is the whole-scene bound: "full" for the camera,
  // which never shows more and zooms in at most 2x on it. Stickers grown past it slide in (slideSticker).
  const full = parseViewBox(svg.getAttribute("viewBox"));
  measureStage();
  scaleLabels();
  renderCopy = (state) => {
    try {
      def.scene.render(copy, state);
      return measure;
    } catch (err) {
      reportError(err);
      return null;
    }
  };
  /** Every state the steps pass through, both ways between neighbours: the settled ones and each phase's. */
  captionStates = () => {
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
  };
  contentOf = (state) => {
    if (!renderCopy?.(state)) return null;
    const whole = visibleBounds(measure);
    measure.setAttribute("data-objects", ""); // lesson.css: the copy's stickers drop out of the measure
    const objects = visibleBounds(measure);
    measure.removeAttribute("data-objects");
    return whole && objects ? { all: whole, objects } : null;
  };
  /** The smallest sticker text, in scene units (before the label scale). */
  const stickerFont = Math.min(
    ...all<SVGTextElement>(actors, ".sticker text").map((t) => parseFloat(getComputedStyle(t).fontSize)).filter((n) => n > 0),
    MIN_LABEL_PX,
  );
  const valid = (r: Rect) => ([r.x, r.y, r.w, r.h].every(Number.isFinite) && r.w > 0 && r.h > 0 ? r : null);
  /** The frame for `content` with stickers: the widest that keeps their text readable (frameContent). */
  const stickerFrame = (content: Content | null): Rect | null => {
    const box = stageBox();
    if (!box || !full) return null;
    const aspect = box.w / box.h;
    // 1% short of the limit, so rounding in the screen transform never leaves text a hair under 12px.
    const readW = ((box.w * labels * stickerFont) / MIN_LABEL_PX) * 0.99;
    return valid(content ? frameContent(content, full, aspect, readW) : fitFrame(full, full, aspect));
  };
  /** The frame for `content` in the stage's label mode: with markers, the objects alone (the stickers are hidden). */
  frameFor = (content) => {
    const box = stageBox();
    if (!box || !full) return null;
    if (!content || !markersHere()) return stickerFrame(content);
    return valid(fitFrame(content.objects, full, box.w / box.h));
  };

  /** Whether sticker text at `frame` would be under 12px on the stage as it is now. */
  const smallAt = (frame: Rect | null): boolean => {
    const box = stageBox();
    return !!box && !!frame && (box.w / frame.w) * stickerFont * labels < MIN_LABEL_PX - 0.01;
  };
  /**
   * The stage's label mode, decided once per stage size and never per step (so it never switches mid-lesson): markers
   * and the caption list on every step if any step's sticker text would be under 12px, stickers on every step
   * otherwise. A resize decides again.
   */
  let modeKey = "";
  let useMarkers = false;
  function markersHere(): boolean {
    const box = stageBox();
    const key = box ? `${box.w}x${box.h}x${labels}` : "";
    if (key !== modeKey) {
      modeKey = key;
      useMarkers = !!box && def.steps.some((st) => smallAt(stickerFrame(contentOf(st.state))));
    }
    return useMarkers;
  }

  const stickers = all<SVGGElement>(actors, ".sticker");
  /** Each sticker's sub text when it last slid: a phase slides again only the stickers whose text (and size) changed. */
  const slidSubs = new Map<SVGGElement, string>();
  function slideOne(st: SVGGElement, frame: Rect, scale: number): void {
    slideSticker(st, frame, labels, LABEL_INSET_PX / scale);
    slidSubs.set(st, stickerSub(st));
  }
  /** Keeps every sticker's box inside `frame` (slideSticker); `scale` is screen px per scene unit at that frame. */
  function slideStickers(frame: Rect, scale: number): void {
    if (!(scale > 0)) return;
    for (const st of stickers) slideOne(st, frame, scale);
  }

  /** The stamp's font size in scene units (scene.css; its boost scales the stamp, not the font), or 0 with no stamp. */
  const stampEl = actors.querySelector(".stamp-text");
  const stampFont = stampEl ? parseFloat(getComputedStyle(stampEl).fontSize) : 0;
  let stampBoost = NaN;
  /** The stage's label mode, as labelsFor last decided it. */
  let small = false;

  /** Marker sizes for the frame on screen: a constant size on screen, whatever the zoom. Writes only. */
  function markersAt(r: Rect): void {
    const scale = scaleAt(r);
    if (!small || !(scale > 0)) return;
    for (const m of markers) {
      m.circle.setAttribute("r", String(11 / scale));
      m.text.setAttribute("font-size", String(MIN_LABEL_PX / scale));
    }
  }

  /**
   * Once per camera move or set, for the frame it heads to: the label mode (markersHere, on the cached stage size), the
   * stickers slid inside that frame, and the stamp's boost (written only when it changes).
   */
  labelsFor = (frame) => {
    if (fellBack()) return;
    const scale = scaleAt(frame);
    if (!(scale > 0)) return;
    labelFrame = frame;
    small = markersHere();
    svg.toggleAttribute("data-small-labels", small);
    if (captions) {
      captions.hidden = !small;
      captions.dataset.fit = ""; // lesson.css keeps the list out of the layout until this first decision
    }
    if (!small) slideStickers(frame, scale);
    if (camera) markersAt(camera.current());
    // Rounded up so floating point never leaves the text a hair under 12px.
    const boost = stampFont > 0 ? Math.max(1, Math.ceil((MIN_LABEL_PX / (stampFont * scale)) * 100) / 100) : 1;
    if (boost !== stampBoost) {
      stampBoost = boost;
      svg.style.setProperty("--stamp-boost", String(boost));
    }
  };

  const fade = edgeFade(svg, actors);
  if (full) fade(full); // until the camera's first frame
  camera = createCamera(svg, {
    reducedMotion: reduceMotion,
    // A camera frame: no layout reads.
    onChange: (r) => {
      fade(r);
      markersAt(r);
    },
  });
  const cam = camera;
  /**
   * Puts the camera on `f` at once (or keeps its frame when there is none or it is the same), labels decided for it;
   * then the caption list's hold. Start-up and resizes only.
   */
  function setCamera(f: Rect | null): void {
    const here = cam.current();
    const frame = f && !same(f, here) ? f : here;
    labelsFor(frame);
    if (frame === here) markersAt(frame);
    else cam.set(frame);
    holdCaptions();
  }
  /** A resize refits at once (no animation), to whatever the camera is framing now. */
  function refitCamera(): void {
    if (fellBack()) return;
    measureStage();
    scaleLabels();
    setCamera(frameFor(contentFor(framing)));
  }

  /**
   * A phase event's DOM work, in one animation frame: the caption list's size is read first (the layout the last frame
   * left), then the facts, code lines and captions are painted, facts pop and stickers whose text changed slide. Events
   * that arrive before the frame fold into the latest state.
   */
  let pending: { state: unknown } | null = null;
  let flushFrame = 0;
  let afterFlush: (() => void)[] = [];
  function flush(): void {
    flushFrame = 0;
    const p = pending;
    pending = null;
    // A throw here is reported, as the runner's own guard did when this work ran inside its event, and never keeps
    // [data-busy] set.
    if (p && !fellBack()) {
      try {
        const size = captionSize();
        paint(p.state);
        holdCaptions(size);
        const scale = labelFrame ? scaleAt(labelFrame) : 0;
        if (!small && labelFrame && scale > 0) {
          for (const st of stickers) if (stickerSub(st) !== slidSubs.get(st)) slideOne(st, labelFrame, scale);
        }
      } catch (err) {
        reportError(err);
      }
    }
    const queued = afterFlush;
    afterFlush = [];
    // After the paint's own mutation records are delivered, as when the paint ran inside the runner's event: a
    // MutationObserver sees the step's last state written while [data-busy] still holds.
    if (queued.length) queueMicrotask(() => queued.forEach((fn) => fn()));
  }
  whenFlushed = (fn) => {
    if (flushFrame) afterFlush.push(fn);
    else fn();
  };

  // From here to `ready` runs in one task: no step request can come in between, so the start-up framing and the
  // scene the page steps from are the same step. (`handle.show` without `from` settles synchronously.)
  const startState = def.steps[cur - 1]!.state;
  handle.onPhase((_phase, state) => {
    shown = state; // the state clock moves now; the DOM follows in the next frame
    pending = { state };
    // A state can resize a sticker (4.4's Service lists one line per address): the flush keeps it inside the frame.
    flushFrame ||= requestAnimationFrame(flush);
  });
  void handle.show(startState, { animate: false });
  framing = [startState];
  // Twice: the first pass decides between stickers and the caption list, which can change the stage's size (from
  // 900px the list sits under the stage); the second frames the stage as it then is, before anything is painted.
  for (let pass = 0; pass < 2; pass++) {
    measureStage();
    setCamera(frameFor(contentOf(startState)));
  }
  // The build-time copy goes only now that the live scene is complete: if anything above threw, the fallback
  // drops the live actors and keeps this copy (the last step's scene).
  scene = handle;
  paint(startState); // the captions follow the live scene only once it is the page's (paint skips them before)
  holdCaptions();
  svg.querySelector("[data-static]")?.remove();
  new ResizeObserver(refitCamera).observe(svg);
  root.dataset.ready = "";
  // Opened on the last step (a deep link, a reload, a one-step lesson), or stepped there while starting: done.
  finish();
}

/**
 * The stage's edge fade (spec: a clipped floor grid never ends hard): the floor grid's lines are stroked with a radial
 * gradient that follows the frame, solid across the middle and clear at the frame's edges, so the floor sits in an
 * oval pool of light. Only the floor uses it, so a sticker near the edge keeps its full contrast. The colour comes
 * from --scene-grid on the stops (scene.css).
 * Not a mask: WebKit redraws a mask into an offscreen buffer on every camera frame, which halved the camera's frame
 * rate on a phone. A gradient is painted with the lines. Returns the update to run on every camera change.
 */
function edgeFade(svg: SVGSVGElement, actors: SVGGElement): (r: Rect) => void {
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
 * What a state shows, measured on the camera's copy: `all` includes the stickers at their label scale, `objects`
 * leaves them out (a sticker that does not fit the frame slides into it, slideSticker).
 */
type Content = { all: Rect; objects: Rect };

const joinContent = (a: Content, b: Content): Content => ({ all: union(a.all, b.all), objects: union(a.objects, b.objects) });

/**
 * The camera's frame for `content`: everything, stickers included, when that frame still leaves sticker text 12px or
 * more (no wider than `readW` units). Otherwise as wide as readable labels allow around the objects, leaning towards
 * the stickers, and the stickers slide in from the edges (slideSticker). If the objects alone need more than that, the
 * objects' frame: labels are then too small and the markers take over (labelsFor).
 * That middle frame is kept inside the whole scene's fit only along an axis where everything (with its margins) does
 * not fit it. Along an axis where it does, the frame stays centred on everything: on a tall stage (a phone) the frame
 * is taller than what it shows, and keeping it inside the fit would push it to one end and leave the spare room as
 * an empty floor on the other.
 */
function frameContent(content: Content, full: Rect, aspect: number, readW: number): Rect {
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

/** The union of the boxes of the actors a scene shows now ([data-actor] without data-hidden), or null. */
export function visibleBounds(actors: SVGGElement): Rect | null {
  return boundsOf(all<SVGGElement>(actors, "[data-actor]:not([data-hidden])"));
}

/** Equal to the viewBox's own precision (a hundredth of a unit). */
function same(a: Rect, b: Rect): boolean {
  return Math.abs(a.x - b.x) < 0.01 && Math.abs(a.y - b.y) < 0.01 && Math.abs(a.w - b.w) < 0.01 && Math.abs(a.h - b.h) < 0.01;
}

function parseViewBox(v: string | null): Rect | null {
  const n = (v ?? "").trim().split(/[\s,]+/).map(Number);
  return n.length === 4 && n.every(Number.isFinite) && n[2]! > 0 && n[3]! > 0 ? { x: n[0]!, y: n[1]!, w: n[2]!, h: n[3]! } : null;
}

/**
 * The facts summary as FactsSummary.astro renders it: one unbreakable span per item, ending in the separator, with a
 * space between, so lines break between items. Left alone when the text is unchanged.
 */
function renderSummary(el: HTMLElement, items: string[], sep: string): void {
  const end = sep.trimEnd();
  const texts = items.map((item, i) => (i < items.length - 1 ? item + end : item));
  if (el.textContent === texts.join(" ")) return;
  el.replaceChildren(
    ...texts.flatMap((text, i) => {
      const span = document.createElement("span");
      span.className = "summary-item";
      span.textContent = text;
      return i < texts.length - 1 ? [span, " "] : [span];
    }),
  );
}

/** A numbered marker at each sticker's anchor, shown instead of the sticker when labels would be too small. */
function addMarkers(actors: SVGGElement): { circle: SVGCircleElement; text: SVGTextElement }[] {
  return all<SVGGElement>(actors, ".sticker").map((sticker, i) => {
    const dot = sticker.querySelector(".sticker-dot");
    const x = dot?.getAttribute("cx") ?? "0";
    const y = dot?.getAttribute("cy") ?? "0";
    const g = svgEl(sticker.parentNode as Element, "g", { class: "caption-marker", "aria-hidden": "true" });
    sticker.after(g);
    const circle = svgEl(g, "circle", { cx: x, cy: y });
    const text = svgEl(g, "text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" });
    text.textContent = String(i + 1);
    return { circle, text };
  });
}
