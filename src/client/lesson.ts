/*
 * Lesson page wiring. The decisions live in steps.ts (pure, unit-tested); this file only reads and writes the DOM.
 * Contract (tests and later lessons rely on it): [data-lesson] root; ol[data-steps] > li[data-step-id];
 * svg[data-scene]; #scene-alt; [data-facts] [data-fact-id] [data-value]; [data-controls] button[data-go] and
 * button[data-step-dot] (aria-current="step"); #lesson-live; [data-code] li[data-line].is-hl; [data-captions].
 * [data-ready] is set once the scene runs and [data-busy] while a step is still playing.
 */
import { createScene, type SceneHandle } from "../engine/scene";
import { waapiAnimator } from "../engine/motion";
import type { FactValue, LessonDef } from "../lessons/define";
import { announcement, factBound, fill, parseStepHash, request, stepHash, summaryLine } from "./steps";

const lessons = import.meta.glob<{ default: LessonDef<unknown> }>("../lessons/*/*/lesson.ts");

const MIN_LABEL_PX = 12;
const NS = "http://www.w3.org/2000/svg";

const all = <T extends Element>(root: ParentNode, sel: string) => [...root.querySelectorAll<T>(sel)];
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function startLesson(): void {
  const root = document.querySelector<HTMLElement>("[data-lesson]");
  if (!root) return;
  init(root).catch((err) => {
    reportError(err);
    fallBack(root);
  });
}

/** Something failed before the scene ran: show the page as it reads without JavaScript. */
function fallBack(root: HTMLElement): void {
  document.documentElement.classList.remove("ks-js");
  for (const li of all<HTMLElement>(root, "[data-steps] > li")) li.hidden = false;
}

async function init(root: HTMLElement): Promise<void> {
  const load = lessons[`../lessons/${root.dataset.lessonPath}lesson.ts`];
  if (!load) throw new Error(`no lesson module for ${root.dataset.lessonPath}`);
  const def = (await load()).default;
  const total = def.steps.length;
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

  // Sticker widths are measured when the scene is built, so wait (briefly) for the web fonts.
  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))]);

  svg.querySelector("[data-static]")?.remove();
  const scene: SceneHandle<unknown> = createScene(svg, def.scene, { animator: waapiAnimator, labels: sceneLabels });
  const markers = addMarkers(svg);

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

    for (const li of captionItems) {
      const actor = svg.querySelector<SVGGElement>(`[data-actor="${li.dataset.captionActor}"]`);
      li.hidden = actor?.style.opacity === "0";
    }
  }
  scene.onPhase((_phase, state) => paint(state));

  /* ------------------------------------------------------------ stickers or captions */

  function fitLabels(): void {
    const scale = svg.getScreenCTM()?.a ?? 1;
    if (!(scale > 0)) return;
    const sizes = all<SVGTextElement>(svg, ".sticker text").map((el) => parseFloat(getComputedStyle(el).fontSize) * scale);
    const small = sizes.some((px) => px < MIN_LABEL_PX);
    svg.toggleAttribute("data-small-labels", small);
    if (captions) captions.hidden = !small;
    for (const m of markers) {
      m.circle.setAttribute("r", String(11 / scale));
      m.text.setAttribute("font-size", String(MIN_LABEL_PX / scale));
    }
    const stamp = svg.querySelector(".stamp-text");
    const stampPx = stamp ? parseFloat(getComputedStyle(stamp).fontSize) * scale : MIN_LABEL_PX;
    // Rounded up so floating point never leaves the text a hair under 12px.
    svg.style.setProperty("--stamp-boost", String(Math.max(1, Math.ceil((MIN_LABEL_PX / stampPx) * 100) / 100)));
  }
  new ResizeObserver(fitLabels).observe(svg);
  fitLabels();

  /* ------------------------------------------------------------ steps */

  let cur = 0;
  let token = 0;

  function chrome(n: number): void {
    const step = def.steps[n - 1]!;
    items.forEach((li, i) => (li.hidden = i !== n - 1));
    dots.forEach((d, i) => (i === n - 1 ? d.setAttribute("aria-current", "step") : d.removeAttribute("aria-current")));
    for (const b of backs) b.setAttribute("aria-disabled", String(n === 1));
    for (const b of nexts) b.setAttribute("aria-disabled", String(n === total));
    if (nextText) nextText.textContent = n < total ? fill(tpl.nextTo, { label: items[n]!.dataset.label! }) : tpl.next;
    sceneAlt.textContent = items[n - 1]!.dataset.sceneAlt ?? "";
    for (const li of codeItems) li.classList.toggle("is-hl", step.lines.includes(Number(li.dataset.line)));
    centreCode();
    if (location.hash !== stepHash(n)) history.replaceState(history.state, "", stepHash(n));
  }

  /** Scrolls the code panel (never the page) so the first highlighted line sits in its middle. */
  function centreCode(): void {
    const first = code.querySelector<HTMLElement>("li.is-hl");
    if (!first || code.scrollHeight <= code.clientHeight) return;
    const top = first.offsetTop - (code.clientHeight - first.offsetHeight) / 2;
    code.scrollTo({ top: Math.max(0, top), behavior: reduceMotion() ? "auto" : "smooth" });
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

  function show(n: number, opts: { from?: number; animate: boolean }): void {
    const mine = ++token;
    root.dataset.busy = "";
    const to = def.steps[n - 1]!.state;
    const done = scene.show(to, opts.animate && opts.from ? { from: def.steps[opts.from - 1]!.state, animate: true } : { animate: false });
    void done.then(() => {
      if (mine === token) delete root.dataset.busy;
    });
  }

  function go(want: number): void {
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
    const active = document.activeElement;
    if (!active || !root.contains(active) || active.closest("[data-code], input, textarea, select, [contenteditable]")) return;
    e.preventDefault();
    go(cur + (e.key === "ArrowRight" ? 1 : -1));
  });

  addEventListener("hashchange", () => {
    const n = parseStepHash(location.hash, total);
    if (n === null) return;
    go(n);
    // An edited hash that names the current step (#step-0 on step 1) is still rewritten to its canonical form.
    if (location.hash !== stepHash(cur)) history.replaceState(history.state, "", stepHash(cur));
  });

  cur = parseStepHash(location.hash, total) ?? 1;
  chrome(cur);
  show(cur, { animate: false });
  root.dataset.ready = "";
}

/** A numbered marker at each sticker's anchor, shown instead of the sticker when labels would be too small. */
function addMarkers(svg: SVGSVGElement): { circle: SVGCircleElement; text: SVGTextElement }[] {
  return all<SVGGElement>(svg, ".sticker").map((sticker, i) => {
    const dot = sticker.querySelector(".sticker-dot");
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "caption-marker");
    g.setAttribute("aria-hidden", "true");
    const circle = document.createElementNS(NS, "circle");
    circle.setAttribute("cx", dot?.getAttribute("cx") ?? "0");
    circle.setAttribute("cy", dot?.getAttribute("cy") ?? "0");
    const text = document.createElementNS(NS, "text");
    text.setAttribute("x", dot?.getAttribute("cx") ?? "0");
    text.setAttribute("y", dot?.getAttribute("cy") ?? "0");
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("dominant-baseline", "central");
    text.textContent = String(i + 1);
    g.append(circle, text);
    sticker.after(g);
    return { circle, text };
  });
}
