// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createController } from "../../src/client/lesson/controller";
import { endLesson, lessonSignal, untilEnd, type Card, type LessonCtx, type LessonRoot, type StepChange } from "../../src/client/lesson/context";
import type { LessonDef } from "../../src/lessons/define";
import { RESUME_KEY } from "../../src/lib/store";
import { factsCard } from "../../src/client/lesson/cards/facts";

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
  return { ...setupWith(ctx), root, ctx };
}

function setupWith(ctx: LessonCtx) {
  const calls: Call[] = [];
  const destroyed: Record<string, number> = {};
  const cards: Card[] = NAMES.map((card) => ({
    update: (n, change) => calls.push({ card, n, change }),
    destroy: () => (destroyed[card] = (destroyed[card] ?? 0) + 1),
  }));
  const changes: number[] = [];
  const ctl = createController(ctx, cards, { onChange: (n) => changes.push(n) });
  live.push(ctl);
  return { ctl, calls, destroyed, changes };
}

/** Every controller a test made: ended after it, so no test's window listeners reach the next one. */
const live: { destroy(): void }[] = [];
afterEach(() => {
  for (const ctl of live.splice(0)) {
    try {
      ctl.destroy();
    } catch {
      // a controller on a foreign signal (the destroy() test) has nothing to end
    }
  }
});

beforeEach(() => {
  history.replaceState(null, "", "/");
  localStorage.clear();
});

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

  test("ArrowRight from document.body, before anything is focused, steps forward", () => {
    const { ctl } = setup();
    (document.activeElement as HTMLElement | null)?.blur();
    const ev = new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true });
    document.body.dispatchEvent(ev);
    expect(document.activeElement === document.body || document.activeElement === document.documentElement).toBe(true);
    expect(ev.defaultPrevented).toBe(true);
    expect(ctl.current()).toBe(2);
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

  test("after destroy(), no listener is left: the hash stays as edited and the arrow keys are not taken", () => {
    // Observable effects of each listener, which the ended flag in go() cannot hide: a live hashchange handler rewrites
    // a hash naming another step back to the current one, and live key handlers call preventDefault.
    const { root, ctl } = setup();
    ctl.destroy();
    history.replaceState(null, "", "#step-0");
    dispatchEvent(new HashChangeEvent("hashchange"));
    expect(location.hash).toBe("#step-0");
    const next = root.querySelector<HTMLButtonElement>('[data-go="next"]')!;
    next.focus();
    const doc = new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true });
    next.dispatchEvent(doc);
    expect(doc.defaultPrevented).toBe(false);
    const dot = root.querySelector<HTMLButtonElement>('[data-step-dot="1"]')!;
    dot.focus();
    const end = new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true });
    dot.dispatchEvent(end);
    expect(end.defaultPrevented).toBe(false);
  });

  test("destroy() refuses a signal it did not create (the lesson's listeners would never go)", () => {
    const { ctx } = setup();
    const foreign = new AbortController().signal;
    const { ctl } = setupWith({ ...ctx, signal: foreign });
    expect(() => ctl.destroy()).toThrow(/lessonSignal/);
  });

  test("destroy ends every card even when the signal is foreign", () => {
    const { ctx } = setup();
    const { ctl, destroyed } = setupWith({ ...ctx, signal: new AbortController().signal });
    expect(() => ctl.destroy()).toThrow(/lessonSignal/);
    expect(destroyed).toEqual(Object.fromEntries(NAMES.map((n) => [n, 1])));
  });

  test("destroy ends every card and the lesson even when a card's destroy throws", () => {
    const { ctx } = setup();
    const ended: string[] = [];
    const cards: Card[] = NAMES.map((card) => ({
      update() {},
      destroy() {
        ended.push(card);
        if (card === "code") throw new Error("code card");
      },
    }));
    const ctl = createController(ctx, cards);
    expect(() => ctl.destroy()).toThrow(/code card/);
    expect(ended).toEqual([...NAMES]);
    expect(ctx.signal.aborted).toBe(true);
  });
});

describe("destroy when the last save throws", () => {
  test("every card still ends, then the lesson, and the save's error is thrown after", () => {
    const { ctx } = setup();
    const signal = lessonSignal();
    const { ctl, destroyed } = setupWith({ ...ctx, signal });
    ctl.go(2); // a save is pending: destroy() flushes it
    const now = vi.spyOn(Date, "now").mockImplementationOnce(() => {
      throw new Error("clock");
    });
    try {
      expect(() => ctl.destroy()).toThrow(/clock/);
    } finally {
      now.mockRestore();
    }
    expect(destroyed).toEqual(Object.fromEntries(NAMES.map((n) => [n, 1])));
    expect(signal.aborted).toBe(true);
  });
});

describe("the facts card", () => {
  /** A stand-in for a running CSS animation (jsdom has none). */
  class FakeAnimation {
    currentTime = 120;
    play = vi.fn();
    constructor(public animationName: string) {}
  }

  test("pop() restarts only the fact's fact-pop animation", () => {
    vi.stubGlobal("CSSAnimation", FakeAnimation);
    try {
      document.body.innerHTML = '<div data-lesson><ul data-facts><li data-fact-id="running"><b data-value>1</b></li></ul></div>';
      const root = document.querySelector<LessonRoot>("[data-lesson]")!;
      const def = { id: "t.1", steps: [], facts: (n: number) => [{ id: "running", value: n }] } as unknown as LessonDef<unknown>;
      const ctx = { root, def, tpl: { announce: "", limit: "", floor: "", item: "", sep: "" }, reduceMotion: () => false } as unknown as LessonCtx;
      const facts = factsCard(ctx);
      const fact = root.querySelector<HTMLElement>("[data-fact-id]")!;
      const pop = new FakeAnimation("fact-pop");
      const other = new FakeAnimation("status-blink");
      fact.getAnimations = () => [pop, other] as unknown as Animation[];
      facts.paint(2); // changed: marked
      expect(fact.hasAttribute("data-changed")).toBe(true);
      facts.paint(3); // changed again while marked: the pop restarts
      expect(pop.currentTime).toBe(0);
      expect(pop.play).toHaveBeenCalledTimes(1);
      expect(other.currentTime).toBe(120);
      expect(other.play).not.toHaveBeenCalled();
      facts.destroy();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("the resume record", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());
  const step = () => (JSON.parse(localStorage.getItem(RESUME_KEY) ?? "{}") as Record<string, { step: number }>)["t.1"]?.step ?? null;

  test("a run of steps writes once, 400ms after the last", () => {
    const { ctl } = setup();
    const writes = vi.spyOn(Storage.prototype, "setItem");
    ctl.go(2);
    vi.advanceTimersByTime(300);
    ctl.go(3);
    vi.advanceTimersByTime(399);
    expect(step()).toBeNull();
    vi.advanceTimersByTime(1);
    expect(step()).toBe(3);
    expect(writes.mock.calls.filter(([k]) => k === RESUME_KEY)).toHaveLength(1);
    writes.mockRestore();
  });

  test("pagehide flushes a pending write at once", () => {
    const { ctl } = setup();
    ctl.go(4);
    dispatchEvent(new Event("pagehide"));
    expect(step()).toBe(4);
  });

  test("destroy() flushes the pending write, and nothing is written after it", () => {
    const { ctl } = setup();
    ctl.go(2);
    ctl.destroy();
    expect(step()).toBe(2);
    localStorage.clear();
    vi.advanceTimersByTime(1000);
    dispatchEvent(new Event("pagehide"));
    ctl.go(5);
    vi.advanceTimersByTime(1000);
    expect(localStorage.getItem(RESUME_KEY)).toBeNull();
  });

  test("reaching the last step clears the record at once, and drops a pending write", () => {
    const { ctl } = setup();
    ctl.go(3);
    vi.advanceTimersByTime(400);
    expect(step()).toBe(3);
    ctl.go(4);
    ctl.go(TOTAL);
    expect(step()).toBeNull();
    vi.advanceTimersByTime(1000);
    expect(step()).toBeNull();
  });

  test("opening on a step link is remembered; a plain first visit to step 1 is not", () => {
    setup();
    vi.advanceTimersByTime(1000);
    expect(localStorage.getItem(RESUME_KEY)).toBeNull();
    history.replaceState(null, "", "/#step-6");
    setup();
    vi.advanceTimersByTime(400);
    expect(step()).toBe(6);
  });
});

describe("the lesson signal", () => {
  test("endLesson aborts a lesson's signal and throws on one it did not create", () => {
    const signal = lessonSignal();
    endLesson(signal);
    expect(signal.aborted).toBe(true);
    expect(() => endLesson(new AbortController().signal)).toThrow(/lessonSignal/);
  });

  test("untilEnd disconnects at the end, and at once (after the caller's observe) when the lesson has already ended", async () => {
    const live = lessonSignal();
    const a = { disconnect: vi.fn(), observe: vi.fn() };
    untilEnd(live, a).observe();
    expect(a.disconnect).not.toHaveBeenCalled();
    endLesson(live);
    expect(a.disconnect).toHaveBeenCalledTimes(1);

    const ended = lessonSignal();
    endLesson(ended);
    const b = { disconnect: vi.fn(), observe: vi.fn() };
    untilEnd(ended, b).observe();
    await Promise.resolve();
    expect(b.observe).toHaveBeenCalled();
    expect(b.disconnect).toHaveBeenCalledTimes(1);
  });
});
