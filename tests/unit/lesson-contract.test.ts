// @vitest-environment jsdom
/*
 * The contract every lesson folder keeps, checked for each entry in the registry. A new lesson gets these checks
 * for free; story-specific checks (what the steps teach) stay in that lesson's own test file.
 *
 * "Moves" are the adjacent step pairs in both directions: Next plays plan(step i, step i+1), Back plays
 * plan(step i+1, step i). The runner reduces a move's phases in order, so the tests fold them the same way.
 */
import { loadLesson, registry } from "../../src/lessons/registry";
import { restingOf, setOpacity } from "../../src/engine/scene";
import { MAX_STEP_MS, sortTimeline, timelineEnd } from "../../src/engine/timeline";
import type { LoadedLesson } from "../../src/lessons/load";

const NS = "http://www.w3.org/2000/svg";

const lessons: LoadedLesson[] = await Promise.all(Object.keys(registry).map((id) => loadLesson(id)));

test("the registry has lessons to check", () => {
  expect(lessons.length).toBeGreaterThan(0);
});

describe.each(lessons.map((l) => [l.def.id, l] as const))("lesson %s", (_id, { def, text }) => {
  const scene = def.scene;

  const moves = () =>
    def.steps.slice(1).flatMap((to, i) => {
      const from = def.steps[i]!;
      return [
        { name: `${from.id} -> ${to.id}`, from: from.state, to: to.state },
        { name: `${to.id} -> ${from.id}`, from: to.state, to: from.state },
      ];
    });

  /** Every state the runner paints during a move: the start, then one per phase. */
  const fold = (from: unknown, to: unknown) => {
    const states = [from];
    let s = from;
    for (const p of scene.plan(from, to)) {
      s = scene.reduce(s, p);
      states.push(s);
    }
    return { states, end: s };
  };
  const allFolded = () => moves().flatMap((m) => fold(m.from, m.to).states.map((s) => ({ move: m.name, s })));

  function mount() {
    const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
    document.body.appendChild(svg);
    const root = document.createElementNS(NS, "g") as SVGGElement;
    svg.appendChild(root);
    return { root, actors: scene.build(root, text.sceneLabels) };
  }
  afterEach(() => document.body.replaceChildren());

  test("has at least two steps, so there is a move to check", () => {
    expect(def.steps.length).toBeGreaterThanOrEqual(2);
  });

  test("every move, forward and backward, lands on its target state", () => {
    for (const m of moves()) expect(fold(m.from, m.to).end, m.name).toEqual(m.to);
  });

  test(`every move fits in MAX_STEP_MS (${MAX_STEP_MS}ms)`, () => {
    for (const m of moves()) expect(timelineEnd(scene.plan(m.from, m.to)), m.name).toBeLessThanOrEqual(MAX_STEP_MS);
  });

  test("plans come out already sorted by `at`, so the runner reduces in the order the plan was written", () => {
    for (const m of moves()) {
      const plan = scene.plan(m.from, m.to);
      expect(sortTimeline(plan), m.name).toEqual(plan);
    }
  });

  test("every actor a plan names exists in build()'s map", () => {
    const { actors } = mount();
    for (const m of moves()) {
      for (const p of scene.plan(m.from, m.to)) expect(actors.has(p.actor), `${m.name}: ${p.actor}`).toBe(true);
    }
  });

  test("facts keep the same ids and stay within max and floor at every folded state", () => {
    const ids = def.facts(def.steps[0]!.state).map((f) => f.id);
    for (const { move, s } of allFolded()) {
      const facts = def.facts(s);
      expect(facts.map((f) => f.id), move).toEqual(ids);
      for (const f of facts) {
        expect(f.max !== undefined && f.floor !== undefined, `${move}: ${f.id} sets both max and floor`).toBe(false);
        if (f.max !== undefined) expect(f.value, `${move}: ${f.id}`).toBeLessThanOrEqual(f.max);
        if (f.floor !== undefined) expect(f.value, `${move}: ${f.id}`).toBeGreaterThanOrEqual(f.floor);
      }
    }
  });

  test("render is idempotent at every folded state", () => {
    const { root, actors } = mount();
    for (const { move, s } of allFolded()) {
      scene.render(actors, s);
      const once = root.innerHTML;
      scene.render(actors, s);
      expect(root.innerHTML, move).toBe(once);
    }
  });

  test("render never writes `transform`, `opacity` or `style.opacity` on an actor; it records them with setOpacity/place", () => {
    const { actors } = mount();
    const check = (when: string) => {
      for (const [id, el] of actors) {
        expect(el.hasAttribute("transform"), `${when}: ${id} transform`).toBe(false);
        expect(el.hasAttribute("opacity"), `${when}: ${id} opacity`).toBe(false);
        expect(el.style.opacity, `${when}: ${id} style.opacity`).toBe("");
      }
    };
    check("after build");
    for (const { move, s } of allFolded()) {
      scene.render(actors, s);
      check(move);
    }
  });

  test("view and render agree at every folded state", () => {
    // view(state) is what the camera frames and the caption list describes without the DOM: every actor's resting
    // opacity (data-hidden exactly when o is 0), its place, and a sticker's sub lines.
    const { actors } = mount();
    for (const { move, s } of allFolded()) {
      scene.render(actors, s);
      const view = scene.view(s);
      expect(Object.keys(view).sort(), move).toEqual([...actors.keys()].sort());
      for (const [id, el] of actors) {
        const v = view[id]!;
        const rest = restingOf(el);
        expect(rest.o, `${move}: ${id} opacity`).toBe(v.o);
        expect(el.hasAttribute("data-hidden"), `${move}: ${id} data-hidden`).toBe(v.o === 0);
        expect({ x: rest.x, y: rest.y, z: rest.z }, `${move}: ${id} place`).toEqual(v.at ?? { x: 0, y: 0, z: 0 });
        if (v.sub) expect([...el.querySelectorAll(".sticker-sub")].map((t) => t.textContent), `${move}: ${id} sub`).toEqual(v.sub);
      }
    }
  });

  test("render sets every actor's resting opacity and marks exactly the hidden ones data-hidden", () => {
    const { actors } = mount();
    for (const { move, s } of allFolded()) {
      // A value no lesson uses: render must replace it on every actor.
      for (const el of actors.values()) setOpacity(el, 0.123);
      scene.render(actors, s);
      for (const [id, el] of actors) {
        const { o } = restingOf(el);
        expect(o, `${move}: ${id} has no resting opacity from render`).not.toBe(0.123);
        expect(el.hasAttribute("data-hidden"), `${move}: ${id} (opacity ${o})`).toBe(o === 0);
      }
    }
  });
});
