// @vitest-environment jsdom
import stepPanel from "../../src/components/StepPanel.astro?raw";
import firstPaint from "../../src/components/FirstPaint.astro?raw";
import { CODE_HEADROOM, codeScrollTop, firstStep } from "../../src/client/steps";
import { RESUME_KEY } from "../../src/client/store";

/*
 * The first paint runs hand-written copies of steps.ts rules before any module loads. These tests run those copies
 * and pin them to the typed originals, so a change in one without the other fails here.
 */
const inlineScripts = (src: string) => [...src.matchAll(/<script is:inline>([\s\S]*?)<\/script>/g)].map((m) => m[1]!);

const TOTAL = 8;
const LESSON = "4.4";

type Stored = "throws" | string | null;

/** Runs StepPanel's inline script for a hash and stored value; returns data-first-step and which li is visible. */
function runStepPanel(hash: string, stored: Stored) {
  const code = inlineScripts(stepPanel)[0]!;
  document.documentElement.classList.add("ks-js");
  document.body.innerHTML = `<div data-lesson="${LESSON}"><ol>${"<li></li>".repeat(TOTAL)}</ol><script id="me"></script></div>`;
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

describe("StepPanel's inline script", () => {
  const cases: [string, Stored, number | null][] = [
    ["#step-5", JSON.stringify({ [LESSON]: { step: 3, at: 1 } }), 3],
    ["", JSON.stringify({ [LESSON]: { step: 3, at: 1 } }), 3],
    ["#main", JSON.stringify({ [LESSON]: { step: 3, at: 1 } }), 3],
    ["", JSON.stringify({ [LESSON]: { step: 99, at: 1 } }), 99],
    ["", JSON.stringify({ [LESSON]: { step: 0, at: 1 } }), null],
    ["", JSON.stringify({ other: { step: 4, at: 1 } }), null],
    ["#step-0", JSON.stringify({ [LESSON]: { step: 3, at: 1 } }), 3],
    ["#step-abc", JSON.stringify({ [LESSON]: { step: 3, at: 1 } }), 3],
    ["", "{", null],
    ["", '{"4.4":"x"}', null],
    ["#step-6", "throws", 3],
    ["", "throws", null],
    ["", null, null],
  ];
  test.each(cases)("hash %j, stored %j agrees with firstStep", (hash, stored, resumed) => {
    // The stored step is only used when it is a valid record (the guard in store.ts); `resumed` is what it yields.
    const want = firstStep(hash, TOTAL, resumed);
    const out = runStepPanel(hash, stored);
    expect(out.first).toBe(String(want));
    expect(out.shown).toEqual([want]);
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
