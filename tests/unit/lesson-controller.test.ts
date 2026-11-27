// @vitest-environment jsdom
import { beforeEach, describe, expect, test } from "vitest";
import { createController } from "../../src/client/lesson/controller";
import { lessonSignal, type Card, type LessonCtx, type LessonRoot, type StepChange } from "../../src/client/lesson/context";
import type { LessonDef } from "../../src/lessons/define";

/*
 * The lesson controller's contract (foundation-grade Task 11): go() is the only writer of the current step and calls
 * every card's update once, in order; a request for the current step calls none; out-of-range requests clamp; and
 * destroy() ends the lesson: its listeners are gone and every card's destroy ran once.
 */
const TOTAL = 8;
const NAMES = ["steps", "tracker", "code", "facts", "captions", "stage"] as const;

type Call = { card: string; n: number; change: StepChange };

function setup(o: { firstStep?: number | null } = {}) {
  const first = o.firstStep === null ? "" : ` data-first-step="${o.firstStep ?? 1}"`;
  document.body.innerHTML = `
    <div data-lesson${first}>
      <button type="button" data-go="back">Back</button>
      <button type="button" data-go="next">Next</button>
      <div data-tracker>${Array.from({ length: TOTAL }, (_, i) => `<button type="button" data-step-dot="${i + 1}"></button>`).join("")}</div>
    </div>`;
  const root = document.querySelector<LessonRoot>("[data-lesson]")!;
  const def = { id: "t.1", steps: Array.from({ length: TOTAL }, (_, i) => ({ state: i })) } as unknown as LessonDef<unknown>;
  const ctx: LessonCtx = {
    root,
    def,
    total: TOTAL,
    tpl: { announce: "", limit: "", floor: "", item: "", sep: "" },
    signal: lessonSignal(),
    reduceMotion: () => false,
    layout: { rail: () => true, onChange: () => {} },
  };
  const calls: Call[] = [];
  const destroyed: Record<string, number> = {};
  const cards: Card[] = NAMES.map((card) => ({
    update: (n, change) => calls.push({ card, n, change }),
    destroy: () => (destroyed[card] = (destroyed[card] ?? 0) + 1),
  }));
  const changes: number[] = [];
  const ctl = createController(ctx, cards, { onChange: (n) => changes.push(n) });
  return { root, ctx, ctl, calls, destroyed, changes };
}

beforeEach(() => history.replaceState(null, "", "/"));

describe("createController", () => {
  test("starts on the page's first step: every card's update once, in order, marked first", () => {
    const { ctl, calls } = setup({ firstStep: 2 });
    expect(ctl.current()).toBe(2);
    expect(calls).toEqual(NAMES.map((card) => ({ card, n: 2, change: { from: 2, animate: false, first: true } })));
    expect(location.hash).toBe("#step-2");
  });

  test("the first render writes data-first-step and data-chrome, so the first-paint CSS guards always lift", () => {
    // The inline scripts set both; a markup change that broke them must not leave the steps or Next's label hidden.
    history.replaceState(null, "", "/#step-4");
    const { root } = setup({ firstStep: null });
    expect(root.getAttribute("data-first-step")).toBe("4");
    expect(root.hasAttribute("data-chrome")).toBe(true);
  });

  test("a step hash wins over the page's first step", () => {
    history.replaceState(null, "", "/#step-4");
    expect(setup({ firstStep: 2 }).ctl.current()).toBe(4);
  });

  test("go(3) from 1: each card's update(3, { from: 1, animate: false, first: false }) once, in order", () => {
    const { ctl, calls, changes } = setup();
    calls.length = 0;
    ctl.go(3);
    expect(calls).toEqual(NAMES.map((card) => ({ card, n: 3, change: { from: 1, animate: false, first: false } })));
    expect(ctl.current()).toBe(3);
    expect(location.hash).toBe("#step-3");
    expect(changes).toEqual([3]);
  });

  test("go(2) from 1 plays: animate is true", () => {
    const { ctl, calls } = setup();
    calls.length = 0;
    ctl.go(2);
    expect(calls.map((c) => c.change)).toEqual(NAMES.map(() => ({ from: 1, animate: true, first: false })));
  });

  test("go(1) from 1 calls no card", () => {
    const { ctl, calls, changes } = setup();
    calls.length = 0;
    ctl.go(1);
    expect(calls).toEqual([]);
    expect(changes).toEqual([]);
  });

  test("go(99) clamps to the last step, go(-5) to the first", () => {
    const { ctl, calls } = setup();
    calls.length = 0;
    ctl.go(99);
    expect(ctl.current()).toBe(TOTAL);
    expect(calls.map((c) => c.n)).toEqual(NAMES.map(() => TOTAL));
    calls.length = 0;
    ctl.go(-5);
    expect(ctl.current()).toBe(1);
    expect(calls.map((c) => c.n)).toEqual(NAMES.map(() => 1));
  });

  test("Back, Next, a tracker item, the arrow keys and a step hash all step through go()", () => {
    const { root, ctl, calls } = setup();
    calls.length = 0;
    root.querySelector<HTMLButtonElement>('[data-go="next"]')!.click();
    expect(ctl.current()).toBe(2);
    root.querySelector<HTMLButtonElement>('[data-step-dot="5"]')!.click();
    expect(ctl.current()).toBe(5);
    root.querySelector<HTMLButtonElement>('[data-go="back"]')!.click();
    expect(ctl.current()).toBe(4);
    const next = root.querySelector<HTMLButtonElement>('[data-go="next"]')!;
    next.focus();
    next.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(ctl.current()).toBe(5);
    history.replaceState(null, "", "#step-7");
    dispatchEvent(new HashChangeEvent("hashchange"));
    expect(ctl.current()).toBe(7);
    expect(calls.length).toBe(5 * NAMES.length);
  });

  test("the fallback reading is final: nothing steps it", () => {
    const { root, ctl, calls } = setup();
    calls.length = 0;
    root.setAttribute("data-fallback", "");
    ctl.go(3);
    expect(calls).toEqual([]);
  });

  test("after destroy(), a hashchange and an ArrowRight inside the root call no card; each card's destroy ran once", () => {
    const { root, ctx, ctl, calls, destroyed } = setup();
    ctl.destroy();
    expect(ctx.signal.aborted).toBe(true);
    expect(destroyed).toEqual(Object.fromEntries(NAMES.map((n) => [n, 1])));
    calls.length = 0;
    history.replaceState(null, "", "#step-5");
    dispatchEvent(new HashChangeEvent("hashchange"));
    const next = root.querySelector<HTMLButtonElement>('[data-go="next"]')!;
    next.focus();
    next.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    next.click();
    expect(calls).toEqual([]);
    expect(ctl.current()).toBe(1);
    ctl.destroy();
    expect(destroyed).toEqual(Object.fromEntries(NAMES.map((n) => [n, 1])));
  });
});
