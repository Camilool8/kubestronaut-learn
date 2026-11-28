/*
 * Lesson page start-up. The decisions live in steps.ts (pure, unit-tested); the runtime is a controller (the one step
 * writer) and cards that follow it (cards/*, stage/director.ts), all ending with one AbortSignal per lesson.
 * Contract (tests and later lessons rely on it): [data-lesson] root; ol[data-steps] > li[data-step-id] (the current
 * one without [hidden]; the others inert; while a step changes, [data-leaving]/[data-entering] or [data-fade]);
 * svg[data-scene]; #scene-alt; [data-facts] [data-fact-id] [data-value]; [data-controls] button[data-go] (Next
 * hidden on the last step) and a[data-end-link] (shown there instead); [data-tracker] button[data-step-dot]
 * (aria-current="step" and tabindex 0 on the current one, tabindex -1 on the others); #lesson-live; [data-code]
 * li[data-line].is-hl; [data-captions] (an actor's caption is listed while the actor lacks data-hidden, which the
 * scene's render sets through setOpacity). [data-facts-summary] (one or more one-line summaries); [data-facts]
 * [data-fact-id][data-changed] while a changed value pops; [data-sources] li#source-<id> (a step's source link expands
 * the card, [data-open] and the [data-sources-toggle] button's aria-expanded, and focuses the entry: [data-highlight]
 * while focused); [data-stage]; [data-ready] is set once the scene runs and [data-busy] while a step is still playing
 * (stage/director.ts). Layout regions: [data-region="head|stage|tracker|bar|rail"].
 *
 * Start-up order: FirstPaint.astro has already painted the requested step's chrome; this module wires the controls
 * as soon as the lesson module loads (stepping works before the scene exists), then waits briefly for the web fonts
 * (sticker widths are measured by canvas, in those fonts, when the scene is built) and only then swaps the build-time
 * scene for the live one.
 */
import type { LessonDef } from "../../lessons/define";
import { copyText } from "../copy";
import { completeLesson } from "../progress";
import { RAIL_LAYOUT } from "../layout-queries";
import { all, fellBack, lessonSignal, type LessonCtx, type LessonRoot } from "./context";
import { createController } from "./controller";
import { stepsCard } from "./cards/steps";
import { trackerCard } from "./cards/tracker";
import { codeCard } from "./cards/code";
import { factsCard } from "./cards/facts";
import { captionsCard } from "./cards/captions";
import { stageCard } from "./stage/director";

const lessons = import.meta.glob<{ default: LessonDef<unknown> }>("../../lessons/*/*/lesson.ts");

const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function startLesson(): void {
  const root = document.querySelector<LessonRoot>("[data-lesson]");
  if (!root) return;
  wireSourceLinks(root);
  wireStepCommands(root);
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
 * from it. Without JavaScript the links are plain anchors and the card is expanded. Its listeners live as long as the
 * page (no lesson signal exists yet, and they serve the fallback reading too), so they take no signal on purpose.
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
      const toggle = card.querySelector<HTMLButtonElement>("[data-sources-toggle]");
      if (toggle) {
        toggle.setAttribute("aria-pressed", "true");
        toggle.textContent = toggle.dataset.hide ?? toggle.textContent;
      }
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

/**
 * The wait for the web fonts before the live scene is built: until `ready` settles, or `ms` at most, or the lesson
 * ends (`signal` aborts). False when the lesson should not go on: it ended during the wait, or the page has fallen back
 * to the no-JavaScript reading. Fonts that load after it are measured again then (stage/fonts.ts).
 */
export async function fontsSettled(root: HTMLElement, signal: AbortSignal, ready: Promise<unknown> | undefined, ms: number): Promise<boolean> {
  let timer = 0;
  const waited = new AbortController(); // drops the abort listener once the wait is over
  await Promise.race([
    ready?.catch(() => undefined),
    new Promise((r) => (timer = window.setTimeout(r, ms))),
    new Promise<void>((r) => {
      if (signal.aborted) r();
      else signal.addEventListener("abort", () => r(), { once: true, signal: waited.signal });
    }),
  ]);
  clearTimeout(timer);
  waited.abort();
  return !fellBack(root) && !signal.aborted;
}

/**
 * Each step command's Copy button. The label and a live region report the outcome; the icon swaps in CSS
 * ([data-state="copied"] / [data-state="failed"]).
 */
function wireStepCommands(root: HTMLElement): void {
  const status = root.querySelector<HTMLElement>("[data-cmd-status]");
  let timer = 0;
  let last = "";
  root.addEventListener("click", async (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>("[data-copy-cmd]");
    if (!btn || !root.contains(btn)) return;
    const result = await copyText(btn.dataset.cmd ?? "", navigator.clipboard);
    const label = btn.querySelector("[data-copy-label]");
    const copied = result === "copied";
    if (label) label.textContent = copied ? (btn.dataset.tCopied ?? "") : (btn.dataset.tFailed ?? "");
    btn.dataset.state = result;
    let msg = copied ? (btn.dataset.tAnnounceCopied ?? "") : (btn.dataset.tAnnounceFailed ?? "");
    if (msg === last) msg += "\u00a0";
    last = msg;
    if (status) {
      status.textContent = "";
      requestAnimationFrame(() => (status.textContent = msg));
    }
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (label) label.textContent = btn.dataset.tCopy ?? "";
      delete btn.dataset.state;
      if (status) status.textContent = "";
    }, 2500);
  });
}

/** Start-up failed: drop any half-built live scene and read the page as without JavaScript. */
function fallBack(root: LessonRoot, viewBox: string | null): void {
  const svg = root.querySelector<SVGSVGElement>("svg[data-scene]");
  if (svg?.querySelector("[data-static]")) {
    for (const g of all(svg, ":scope > :is(.scene-actors, defs[data-edge-fade])")) g.remove();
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
  const load = lessons[`../../lessons/${root.dataset.lessonPath}lesson.ts`];
  if (!load) throw new Error(`no lesson module for ${root.dataset.lessonPath}`);
  const def = (await load()).default;
  if (fellBack(root)) return; // FirstPaint gave up waiting; stay in the no-JavaScript reading

  const signal = lessonSignal();
  /** The rail layout (RAIL_LAYOUT), one query for the lesson: the code box's fit, the card's scroll box, the jump. */
  const wide = matchMedia(RAIL_LAYOUT);
  const ctx: LessonCtx = {
    root,
    def,
    total: def.steps.length,
    tpl: {
      announce: root.dataset.tAnnounce!,
      limit: root.dataset.tLimit!,
      floor: root.dataset.tFloor!,
      item: root.dataset.tItem!,
      sep: root.dataset.tSep!,
    },
    signal,
    reduceMotion,
    layout: {
      rail: () => wide.matches,
      onChange: (fn) => wide.addEventListener("change", () => fn(wide.matches), { signal }),
    },
  };

  // Built in the order their observers ran before the split (a ResizeObserver delivers in creation order): the code
  // box's refit, then the step card's scroll box, then the tracker. The controller's update order is its own.
  const code = codeCard(ctx);
  const steps = stepsCard(ctx);
  const tracker = trackerCard(ctx);
  const facts = factsCard(ctx);
  const captions = captionsCard(ctx);
  const stage = stageCard(ctx, { facts, code, captions });

  /**
   * Reaching the last step finishes the lesson: progress.ts marks it done and says so once. Only a ready page counts
   * (the live scene is up, after the wait for the fonts): one that falls back never marks it, and a page that reached
   * the last step before it was ready is marked once it is (below).
   */
  const finish = (n: number) => {
    if (n === ctx.total && root.hasAttribute("data-ready") && !fellBack(root)) completeLesson(def.id);
  };
  const controller = createController(ctx, [steps, tracker, code, facts, captions, stage], { onChange: finish });

  /* ------------------------------------------------------------ the live scene, without waiting on fonts */

  // Sticker widths are measured again when the web fonts finish (stage/fonts.ts). Do not stall the first frame on
  // document.fonts.ready: the build-time scene stays up until start() replaces it.
  if (fellBack(root) || signal.aborted) return;
  steps.refresh();
  code.refit();
  void document.fonts?.ready.then(() => {
    if (signal.aborted || fellBack(root)) return;
    steps.refresh();
    code.refit();
  });
  await stage.start(controller.current());
  root.dataset.ready = "";
  // Opened on the last step (a deep link, a reload, a one-step lesson), or stepped there while starting: done.
  finish(controller.current());
}
