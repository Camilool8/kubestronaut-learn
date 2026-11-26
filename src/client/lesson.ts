/*
 * Lesson page wiring. The decisions live in steps.ts (pure, unit-tested); this file only reads and writes the DOM.
 * Contract (tests and later lessons rely on it): [data-lesson] root; ol[data-steps] > li[data-step-id];
 * svg[data-scene]; #scene-alt; [data-facts] [data-fact-id] [data-value]; [data-controls] button[data-go] and
 * button[data-step-dot] (aria-current="step"); #lesson-live; [data-code] li[data-line].is-hl; [data-captions] (an
 * actor's caption is listed while the actor lacks data-hidden, which the scene's render sets through setOpacity).
 * [data-ready] is set once the scene runs and [data-busy] while a step is still playing.
 *
 * Two clocks, on purpose:
 * - The requested step owns the step text, dots, Back/Next, hash, scene description and the code highlight: the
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
import { copyText } from "./copy";
import { announcement, factBound, fill, parseStepHash, request, stepHash, summaryLine } from "./steps";

const lessons = import.meta.glob<{ default: LessonDef<unknown> }>("../lessons/*/*/lesson.ts");

const MIN_LABEL_PX = 12;
const FONT_WAIT_MS = 1500;

/** Helpers FirstPaint.astro defines on the root. */
type LessonRoot = HTMLElement & { ksFallback?: () => void; ksFitStage?: () => void };

const all = <T extends Element>(root: ParentNode, sel: string) => [...root.querySelectorAll<T>(sel)];
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function startLesson(): void {
  const root = document.querySelector<LessonRoot>("[data-lesson]");
  if (!root) return;
  wireCopy(root);
  init(root).catch((err) => {
    reportError(err);
    fallBack(root);
  });
}

/**
 * The Rehearse block's copy button. Wired apart from the lesson (it also works in the no-scene fallback); the button
 * stays hidden until this runs. The visible label and a dedicated live region both report the real outcome.
 */
function wireCopy(root: HTMLElement): void {
  const btn = root.querySelector<HTMLButtonElement>("[data-copy]");
  const src = root.querySelector<HTMLElement>("[data-commands]");
  const status = root.querySelector<HTMLElement>("[data-copy-status]");
  if (!btn || !src || !status) return;
  const d = btn.dataset;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let last = "";
  btn.hidden = false;
  btn.addEventListener("click", async () => {
    const result = await copyText(src.dataset.copyText ?? "", navigator.clipboard);
    clearTimeout(timer);
    btn.textContent = result === "copied" ? d.tCopied! : d.tFailed!;
    btn.dataset.state = result;
    let msg = result === "copied" ? d.tAnnounceCopied! : d.tAnnounceFailed!;
    if (msg === last) msg += "\u00A0"; // a repeat is announced too
    last = msg;
    status.textContent = "";
    requestAnimationFrame(() => (status.textContent = msg));
    timer = setTimeout(() => {
      btn.textContent = d.tCopy!;
      delete btn.dataset.state;
      status.textContent = "";
    }, 2500);
  });
}

/** Start-up failed: drop any half-built live scene and read the page as without JavaScript. */
function fallBack(root: LessonRoot): void {
  const svg = root.querySelector("svg[data-scene]");
  if (svg?.querySelector("[data-static]")) for (const g of all(svg, ":scope > .scene-actors")) g.remove();
  if (root.ksFallback) root.ksFallback();
  else {
    document.documentElement.classList.remove("ks-js");
    for (const li of all<HTMLElement>(root, "[data-steps] > li")) li.hidden = false;
  }
}

async function init(root: LessonRoot): Promise<void> {
  const load = lessons[`../lessons/${root.dataset.lessonPath}lesson.ts`];
  if (!load) throw new Error(`no lesson module for ${root.dataset.lessonPath}`);
  const def = (await load()).default;
  if (root.hasAttribute("data-fallback")) return; // FirstPaint gave up waiting; stay in the no-JavaScript reading
  const total = def.steps.length;
  const recapStep = Number(root.dataset.recapStep) || total;
  const sceneLabels = JSON.parse(root.querySelector("[data-scene-labels]")?.textContent ?? "{}") as Record<string, string>;
  const tpl = {
    announce: root.dataset.tAnnounce!,
    limit: root.dataset.tLimit!,
    floor: root.dataset.tFloor!,
    item: root.dataset.tItem!,
    sep: root.dataset.tSep!,
    next: root.dataset.tNext!,
    nextTo: root.dataset.tNextTo!,
  };

  const svg = root.querySelector<SVGSVGElement>("svg[data-scene]")!;
  const items = all<HTMLLIElement>(root, "[data-steps] > li[data-step-id]");
  const dots = all<HTMLButtonElement>(root, "[data-controls] button[data-step-dot]");
  const backs = all<HTMLButtonElement>(root, 'button[data-go="back"]');
  const nexts = all<HTMLButtonElement>(root, 'button[data-go="next"]');
  const nextText = root.querySelector<HTMLElement>("[data-next-text]");
  const sceneAlt = root.querySelector<HTMLElement>("#scene-alt")!;
  const live = root.querySelector<HTMLElement>("#lesson-live")!;
  const code = root.querySelector<HTMLElement>("[data-code]")!;
  const codeItems = all<HTMLLIElement>(code, "li[data-line]");
  const factItems = all<HTMLElement>(root, "[data-facts] [data-fact-id]");
  const summary = root.querySelector<HTMLElement>("[data-facts-summary]");
  const captions = root.querySelector<HTMLElement>("[data-captions]");
  const captionItems = all<HTMLLIElement>(root, "[data-captions] li[data-caption-actor]");
  const stage = root.querySelector<HTMLElement>("[data-stage]")!;
  const panel = root.querySelector<HTMLElement>(".step-panel");
  const shorts = Object.fromEntries(factItems.map((el) => [el.dataset.factId!, el.dataset.short]));

  let scene: SceneHandle<unknown> | null = null;

  /* ------------------------------------------------------------ the scene clock: facts, code lines, captions */

  function paint(state: unknown): void {
    const facts: FactValue[] = def.facts(state);
    for (const f of facts) {
      const el = factItems.find((x) => x.dataset.factId === f.id);
      if (!el) continue;
      el.querySelector("[data-value]")!.textContent = String(f.value);
      const bound = el.querySelector("[data-bound]");
      if (bound) bound.textContent = factBound(f, tpl);
    }
    if (summary) summary.textContent = summaryLine(facts, shorts, tpl);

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

  /* ------------------------------------------------------------ steps */

  let cur = 0;
  let token = 0;

  function chrome(n: number, first = false): void {
    const step = def.steps[n - 1]!;
    items.forEach((li, i) => (li.hidden = i !== n - 1));
    dots.forEach((d, i) => (i === n - 1 ? d.setAttribute("aria-current", "step") : d.removeAttribute("aria-current")));
    for (const b of backs) b.setAttribute("aria-disabled", String(n === 1));
    for (const b of nexts) b.setAttribute("aria-disabled", String(n === total));
    if (n >= recapStep) root.setAttribute("data-recap-reached", ""); // stays after a Back
    if (nextText) nextText.textContent = n < total ? fill(tpl.nextTo, { label: items[n]!.dataset.label! }) : tpl.next;
    sceneAlt.textContent = items[n - 1]!.dataset.sceneAlt ?? "";
    for (const li of codeItems) li.classList.toggle("is-hl", step.lines.includes(Number(li.dataset.line)));
    centreCode(first);
    if (location.hash !== stepHash(n)) history.replaceState(history.state, "", stepHash(n));
  }

  /**
   * Scrolls the code panel (never the page) so the first highlighted line sits in its middle. The first call is
   * instant: a smooth scroll started during load is cancelled by the browser's own scroll restoration.
   */
  function centreCode(instant: boolean): void {
    const first = code.querySelector<HTMLElement>("li.is-hl");
    if (!first || code.scrollHeight <= code.clientHeight) return;
    const top = first.offsetTop - (code.clientHeight - first.offsetHeight) / 2;
    code.scrollTo({ top: Math.max(0, top), behavior: instant || reduceMotion() ? "auto" : "smooth" });
  }

  /** On a narrow screen, bring the new step's start back into view when it is hidden under the sticky stage. */
  function revealPanel(): void {
    if (!panel || getComputedStyle(stage).position !== "sticky") return;
    const below = stage.getBoundingClientRect().bottom;
    const box = panel.getBoundingClientRect();
    if (box.top < below && box.bottom > below) {
      scrollBy({ top: box.top - below - 8, behavior: reduceMotion() ? "auto" : "smooth" });
    }
  }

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
    cur = r.to;
    chrome(cur);
    revealPanel();
    live.textContent = announcement(tpl.announce, {
      n: cur,
      total,
      label: items[cur - 1]!.dataset.label ?? "",
      alt: items[cur - 1]!.dataset.sceneAlt ?? "",
    });
    show(cur, { from, animate: r.animate });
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

  addEventListener("resize", () => root.ksFitStage?.());

  cur = parseStepHash(location.hash, total) ?? 1;
  chrome(cur, true);
  paint(def.steps[cur - 1]!.state);

  /* ------------------------------------------------------------ the live scene, once the fonts are in */

  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, FONT_WAIT_MS))]);
  if (root.hasAttribute("data-fallback")) return;
  root.ksFitStage?.();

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
