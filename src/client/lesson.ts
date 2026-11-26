/*
 * Lesson page wiring. The decisions live in steps.ts (pure, unit-tested); this file only reads and writes the DOM.
 * Contract (tests and later lessons rely on it): [data-lesson] root; ol[data-steps] > li[data-step-id] (the current
 * one without [hidden]; the others inert; while a step changes, [data-leaving]/[data-entering] or [data-fade]);
 * svg[data-scene]; #scene-alt; [data-facts] [data-fact-id] [data-value]; [data-controls] button[data-go] (Next
 * hidden on the last step) and a[data-end-link] (shown there instead); [data-tracker]
 * button[data-step-dot] (aria-current="step"); #lesson-live; [data-code] li[data-line].is-hl; [data-captions] (an
 * actor's caption is listed while the actor lacks data-hidden, which the scene's render sets through setOpacity).
 * [data-facts-summary] (one or more one-line summaries); [data-facts] [data-fact-id][data-changed] while a changed
 * value pops; [data-sources] li#source-<id> (a step's source link expands the card, [data-open] and the
 * [data-sources-toggle] button's aria-expanded, and focuses the entry: [data-highlight] while focused);
 * [data-stage]; [data-ready] is set once the scene runs and [data-busy] while a step is still playing. Layout regions:
 * [data-region="head|stage|tracker|bar|rail"].
 *
 * Two clocks, on purpose:
 * - The requested step owns the step text, tracker, Back/Next, hash, scene description and the code highlight: the
 *   highlighted lines belong to the step (def.steps[i].lines), not to a scene state, so they change on request.
 * - The scene's timeline owns everything that describes a state: facts, summary, code line text (codeLines) and
 *   captions. paint() runs on every runner event, so a counter changes when its Pod enters or leaves.
 *
 * Start-up order: FirstPaint.astro has already painted the requested step's chrome; this module wires the controls
 * as soon as the lesson module loads (stepping works before the scene exists), then waits briefly for the web fonts
 * (sticker widths are measured when the scene is built) and only then swaps the build-time scene for the live one.
 */
import { createScene, type SceneHandle } from "../engine/scene";
import { waapiAnimator } from "../engine/motion";
import { stickerSub, svgEl } from "../engine/shapes";
import type { FactValue, LessonDef } from "../lessons/define";
import {
  announcement,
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

const lessons = import.meta.glob<{ default: LessonDef<unknown> }>("../lessons/*/*/lesson.ts");

const MIN_LABEL_PX = 12;
const FONT_WAIT_MS = 1500;
/**
 * From 900px the code panel's scroll box ends where the rail's view (or, when the page scrolls, the first screen)
 * ends, so its live lines show beside the step text. With room for fewer lines than this the box keeps the
 * stylesheet's own height and the rail (or the page) scrolls to it instead. The step card is capped at 55% of the
 * rail from 900px (lesson.css), which leaves about 13 lines at 1440x900.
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
  init(root).catch((err) => {
    reportError(err);
    fallBack(root);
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
function fallBack(root: LessonRoot): void {
  const svg = root.querySelector("svg[data-scene]");
  if (svg?.querySelector("[data-static]")) for (const g of all(svg, ":scope > .scene-actors")) g.remove();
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
    const stickers = all<SVGGElement>(svg, ":scope > .scene-actors .sticker");
    captionItems.forEach((li, k) => {
      const actor = svg.querySelector<SVGGElement>(`:scope > .scene-actors [data-actor="${li.dataset.captionActor}"]`);
      li.hidden = actor?.hasAttribute("data-hidden") ?? false; // the scene contract: render marks hidden actors
      // A sticker's sub lines can follow the state (4.4's Service lists the addresses it sends traffic to).
      const sub = li.querySelector(".caption-sub");
      const want = stickers[k] ? stickerSub(stickers[k]) : null;
      if (sub && want !== null && sub.textContent !== want) sub.textContent = want;
    });
  }

  const popTimers = new Map<HTMLElement, number>();

  /** Marks a fact whose value just changed for one pop of its number (lesson.css); a new change restarts it. */
  function pop(el: HTMLElement): void {
    clearTimeout(popTimers.get(el));
    el.removeAttribute("data-changed");
    void el.offsetWidth; // a fresh animation, not the one already running
    el.setAttribute("data-changed", "");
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
    dots.forEach((d, i) => (i === n - 1 ? d.setAttribute("aria-current", "step") : d.removeAttribute("aria-current")));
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
   * From 900px, caps the code panel's scroll box at the room left below the step card, down to the rail's (or, when
   * the page scrolls, the first screen's) bottom edge, so the step text and the live lines show together without
   * scrolling the rail; never above the stylesheet's own cap. With room for fewer than CODE_MIN_LINES (a short
   * window, where the page scrolls to the code anyway), and below 900px, the stylesheet's cap alone applies.
   */
  const rail = root.querySelector<HTMLElement>('[data-region="rail"]')!;
  function fitCode(): void {
    code.style.removeProperty("max-block-size");
    if (!matchMedia("(min-width: 900px)").matches || !codeItems[0]) return;
    const scrolls = getComputedStyle(rail).overflowY !== "visible";
    // Both edges as they lie with nothing scrolled (the rail's own scroll and the page's).
    const top = code.getBoundingClientRect().top + (scrolls ? rail.scrollTop : 0) + scrollY;
    const bottom = scrolls ? rail.getBoundingClientRect().bottom + scrollY : innerHeight;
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
   * motion the two cross-fade. Stepping again before the change ends cuts it short. The page never scrolls: the card
   * keeps one height (every step sits in the same grid cell); only the incoming step's own scroll box, where the
   * card has one (pinned layouts), goes back to its top.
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
   * Where the card has its own scroll box (under a pinned stage), a step longer than the card scrolls inside it:
   * [data-scrolls] with [data-at-start]/[data-at-end] drive the edge fades (lesson.css), and the step takes a tab stop
   * (named by its title) so a keyboard can scroll it. Every other step stays at tabindex -1 (a focus target only).
   */
  function stepScroll(): void {
    const li = items[cur - 1];
    if (!li) return;
    for (const x of items) {
      if (x === li) continue;
      x.tabIndex = -1;
      x.removeAttribute("data-scrolls");
      x.removeAttribute("aria-labelledby");
    }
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

  /* ------------------------------------------------------------ the tracker */

  /** Marks whether the row overflows and which ends are scrolled away (edge fades and paging buttons follow). */
  function trackerEdges(): void {
    const max = trackerScroll.scrollWidth - trackerScroll.clientWidth;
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
  new ResizeObserver(() => {
    trackerEdges();
    revealDot(cur, true);
  }).observe(trackerScroll);

  /** Before the scene exists the facts and code follow the request directly; after, the runner's events do. */
  function show(n: number, opts: { from?: number; animate: boolean }): void {
    const to = def.steps[n - 1]!.state;
    if (!scene) {
      paint(to);
      return;
    }
    const mine = ++token;
    root.dataset.busy = "";
    const from = opts.animate && opts.from ? def.steps[opts.from - 1]!.state : undefined;
    scene
      .show(to, from === undefined ? { animate: false } : { from, animate: true })
      .catch(reportError)
      .finally(() => {
        if (mine === token) delete root.dataset.busy;
      });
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
    cur = r.to;
    chrome(cur);
    swap(from, cur);
    stepScroll();
    if (stepFocus) items[cur - 1]!.focus({ preventScroll: true });
    live.textContent = announcement(tpl.announce, {
      n: cur,
      total,
      label: items[cur - 1]!.dataset.label ?? "",
      alt: items[cur - 1]!.dataset.sceneAlt ?? "",
    });
    show(cur, { from, animate: r.animate });
    // Reaching the last step finishes the lesson: progress.ts marks it done and says so once.
    if (cur === total) completeLesson(def.id);
  }

  for (const b of backs) b.addEventListener("click", () => go(cur - 1));
  for (const b of nexts) b.addEventListener("click", () => go(cur + 1));
  for (const d of dots) d.addEventListener("click", () => go(Number(d.dataset.stepDot)));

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

  cur = parseStepHash(location.hash, total) ?? 1;
  fitCode();
  chrome(cur, true);
  stepScroll();
  paint(def.steps[cur - 1]!.state);
  // Opened on the last step (a deep link, a reload, a one-step lesson): that finishes the lesson too.
  if (cur === total && !fellBack()) completeLesson(def.id);

  /* ------------------------------------------------------------ the live scene, once the fonts are in */

  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, FONT_WAIT_MS))]);
  if (root.hasAttribute("data-fallback")) return;
  stepScroll(); // the web fonts can change how long the step is
  refit();

  const handle = createScene(svg, def.scene, { animator: waapiAnimator, labels: sceneLabels });
  // Every scene query is scoped to the live actors (the build-time copy sits in its own [data-static] group).
  const actors = svg.querySelector<SVGGElement>(":scope > .scene-actors")!;
  const markers = addMarkers(actors);

  function fitLabels(): void {
    if (fellBack()) return;
    const scale = svg.getScreenCTM()?.a ?? 1;
    if (!(scale > 0)) return;
    const sizes = all<SVGTextElement>(actors, ".sticker text").map((el) => parseFloat(getComputedStyle(el).fontSize) * scale);
    const small = sizes.some((px) => px < MIN_LABEL_PX);
    svg.toggleAttribute("data-small-labels", small);
    if (captions) captions.hidden = !small;
    for (const m of markers) {
      m.circle.setAttribute("r", String(11 / scale));
      m.text.setAttribute("font-size", String(MIN_LABEL_PX / scale));
    }
    const stamp = actors.querySelector(".stamp-text");
    const stampPx = stamp ? parseFloat(getComputedStyle(stamp).fontSize) * scale : MIN_LABEL_PX;
    // Rounded up so floating point never leaves the text a hair under 12px.
    svg.style.setProperty("--stamp-boost", String(Math.max(1, Math.ceil((MIN_LABEL_PX / stampPx) * 100) / 100)));
  }
  new ResizeObserver(fitLabels).observe(svg);
  fitLabels();

  // The build-time copy goes only now that the live scene is complete: if anything above threw, the fallback
  // drops the live actors and keeps this copy (the last step's scene).
  svg.querySelector("[data-static]")?.remove();
  scene = handle;
  handle.onPhase((_phase, state) => paint(state));
  show(cur, { animate: false });
  root.dataset.ready = "";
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
