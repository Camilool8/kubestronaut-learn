// @vitest-environment jsdom
import stepPanel from "../../src/components/StepPanel.astro?raw";
import firstPaint from "../../src/components/FirstPaint.astro?raw";
import { CODE_HEADROOM, codeScrollTop, firstStep } from "../../src/client/steps";
import { readResume, RESUME_KEY } from "../../src/client/store";

/*
 * The first paint runs hand-written copies of steps.ts rules before any module loads. These tests run those copies
 * and pin them to the typed originals, so a change in one without the other fails here.
 */
const inlineScripts = (src: string) => [...src.matchAll(/<script is:inline>([\s\S]*?)<\/script>/g)].map((m) => m[1]!);

const TOTAL = 8;
const LESSON = "4.4";

type Stored = "throws" | string | null;

/** Runs StepPanel's inline script for a hash and stored value; returns data-first-step and which li is visible. */
function runStepPanel(hash: string, stored: Stored, o: { js?: boolean } = {}) {
  const code = inlineScripts(stepPanel)[0]!;
  document.documentElement.classList.toggle("ks-js", o.js ?? true);
  document.body.innerHTML = `<div data-lesson="${LESSON}"><section><ol data-steps>${"<li></li>".repeat(TOTAL)}</ol><script id="me"></script></section></div>`;
  const me = document.getElementById("me")!;
  const fakeLocation = { hash };
  const storage = {
    getItem: (k: string) => {
      if (stored === "throws") throw new Error("blocked");
      return k === RESUME_KEY ? stored : null;
    },
  };
  Object.defineProperty(document, "currentScript", { value: me, configurable: true });
  new Function("document", "location", "localStorage", code)(document, fakeLocation, storage);
  Object.defineProperty(document, "currentScript", { value: null, configurable: true });
  const root = document.querySelector("[data-lesson]")!;
  const shown = [...document.querySelectorAll("ol > li")].map((li, i) => (li.hasAttribute("hidden") ? 0 : i + 1)).filter(Boolean);
  return { first: root.getAttribute("data-first-step"), shown };
}

/** The step the typed side resumes from: store.ts readResume's guard on the same stored value. */
const resumedFrom = (stored: Stored) =>
  readResume(stored === "throws" ? null : { getItem: (k: string) => (k === RESUME_KEY ? stored : null) })[LESSON]?.step ?? null;

describe("StepPanel's inline script", () => {
  const entry = (e: unknown) => JSON.stringify({ [LESSON]: e });
  const cases: [string, Stored][] = [
    ["#step-5", entry({ step: 3, at: 1 })],
    ["", entry({ step: 3, at: 1 })],
    ["#main", entry({ step: 3, at: 1 })],
    ["", entry({ step: 99, at: 1 })],
    ["", entry({ step: 0, at: 1 })],
    ["", JSON.stringify({ other: { step: 4, at: 1 } })],
    ["#step-0", entry({ step: 3, at: 1 })],
    ["#step-abc", entry({ step: 3, at: 1 })],
    ["", "{"],
    ["", '{"4.4":"x"}'],
    ["#step-6", "throws"],
    ["", "throws"],
    ["", null],
    // store.ts takes `at` only as a finite number and `step` only as a whole one (Number.isFinite, not isFinite).
    ["", entry({ step: 3, at: null })],
    ["", entry({ step: 3, at: "5" })],
    ["", entry({ step: 2.5, at: 1 })],
    ["", entry({ step: "3", at: 1 })],
  ];
  test.each(cases)("hash %j, stored %j agrees with firstStep", (hash, stored) => {
    const want = firstStep(hash, TOTAL, resumedFrom(stored));
    const out = runStepPanel(hash, stored);
    expect(out.first).toBe(String(want));
    expect(out.shown).toEqual([want]);
  });

  test("sets data-first-step even when it chooses nothing (no ks-js), so the first-paint guard never stays", () => {
    const out = runStepPanel("#step-5", JSON.stringify({ [LESSON]: { step: 3, at: 1 } }), { js: false });
    expect(out.first).toBe("1");
    expect(out.shown).toHaveLength(TOTAL); // the no-JavaScript reading lists every step
  });
});

describe("FirstPaint's code scroll", () => {
  const script = inlineScripts(firstPaint)[0]!;
  const m = /function codeScrollTop[\s\S]*?\n {4}\}\n/.exec(script);
  it("is a named function in the inline script", () => expect(m).not.toBeNull());
  const fn = new Function(`${m![0]}; return codeScrollTop;`)() as (f: number, l: number, v: number, h: number) => number;

  // [first, last, view]: fits with headroom, fits only at the bottom, does not fit, top of the panel, tiny view.
  const table: [number, number, number][] = [
    [100, 160, 200],
    [100, 260, 200],
    [100, 300, 200],
    [10, 60, 200],
    [0, 40, 200],
    [500, 560, 100],
    [500, 700, 100],
    [200, 230, 30],
    [130, 330, 200],
    [130, 331, 200],
  ];
  test.each(table)("first %i last %i view %i equals codeScrollTop", (first, last, view) => {
    expect(fn(first, last, view, CODE_HEADROOM)).toBe(codeScrollTop(first, last, view, CODE_HEADROOM));
  });
});
