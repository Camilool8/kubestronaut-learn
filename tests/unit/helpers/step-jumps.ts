/*
 * The body of tests/unit/step-jumps-*.test.ts, which share the lessons out so they run side by side.
 *
 * Any step can follow any other (the tracker, a hash, quick clicks), so every pair of steps of every lesson is played
 * on the real runner and tween loop, frame by frame. Nothing the reader can see changes place or brightness in one
 * frame: an object appears where it belongs, as bright as it stays, or travels and fades there.
 */
import { createScene } from "../../../src/engine/scene";
import { iso } from "../../../src/engine/iso";
import { loadLesson, registry } from "../../../src/lessons/registry";

const NS = "http://www.w3.org/2000/svg";
/** One sample (ms), and the most of its whole way (and px) a visible object may cover in one: a move's peak is well under. */
const SAMPLE = 32;
const MAX_SHARE = 0.4;
const MAX_PX = 8;
/** The most opacity may change in one sample: a 220ms fade peaks at about 0.3. */
const MAX_FADE = 0.4;
/** When the second click of a quick pair comes, in ms after the first. */
const CLICKS = [110, 210, 300];
/** Below this opacity nobody sees where an object is. */
const SEEN = 0.05;

/**
 * Hand-overs where one drawing takes another's place on purpose, by lesson: the actor, and why nobody sees it change.
 * Anything else that appears or goes in one frame is a fault in the scene.
 */
const HAND_OVERS: Record<string, Record<string, string>> = {
  "4.4": {
    "inside -> closed: closer-open": "the closed Pod has come down over it",
    "inside -> closed: closer-nginx": "the closed Pod has come down over it",
    "closed -> one-rs: closer-closed": "it has shrunk to exactly the Pod that takes its place",
    "closed -> one-rs: pod-a-0": "it takes the place of the large Pod that has shrunk to it",
  },
};

/** Checks every `parts`th lesson from `part` on. */
export async function checkStepJumps(part: number, parts: number): Promise<void> {
  const ids = Object.keys(registry).filter((_, i) => i % parts === part);
  const lessons = await Promise.all(ids.map((id) => loadLesson(id)));

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  test.each(lessons.map((l) => [l.def.id, l] as const))("lesson %s: nothing jumps or blinks, whichever step follows", async (_id, { def, text }) => {
    const svg = document.createElementNS(NS, "svg") as SVGSVGElement;
    document.body.appendChild(svg);
    const scene = createScene<unknown>(svg, def.scene, { labels: text.sceneLabels, reducedMotion: () => false, effects: false });
    const actors = [...svg.querySelectorAll<SVGGElement>("[data-actor]")];
    const read = () => actors.map((el) => {
      const p = scene.loop.props(el);
      const [x, y] = iso(p.x, p.y, p.z);
      return { x, y, o: p.o };
    });
    const jumps: string[] = [];
    // The engine reports a phase that ends away from where render rests its actor: the same fault, seen from inside.
    let playing = "";
    vi.stubGlobal("reportError", (err: Error) => jumps.push(`${playing}: ${err.message}`));
    /** Plays on until the scene settles, sampling every frame, and notes what jumped or blinked. */
    const watch = async (name: string, shown: Promise<void>, frames: ReturnType<typeof read>[]) => {
      playing = name;
      let settled = false;
      void shown.then(() => (settled = true));
      while (!settled) {
        await vi.advanceTimersByTimeAsync(SAMPLE);
        frames.push(read());
      }
      actors.forEach((el, i) => {
        const way = frames.map((f) => f[i]!);
        const legs = way.slice(1).map((p, k) => (p.o > SEEN && way[k]!.o > SEEN ? Math.hypot(p.x - way[k]!.x, p.y - way[k]!.y) : 0));
        const all = legs.reduce((n, d) => n + d, 0);
        const worst = Math.max(...legs);
        const what = `${name}: ${el.dataset.actor}`;
        if (worst > MAX_PX && worst > MAX_SHARE * all) jumps.push(`${what} jumps ${Math.round(worst)}px`);
        const blink = Math.max(...way.slice(1).map((p, k) => Math.abs(p.o - way[k]!.o)));
        if (blink > MAX_FADE && !HAND_OVERS[def.id]?.[what]) jumps.push(`${what} blinks by ${blink.toFixed(2)}`);
      });
    };
    let now: unknown;
    scene.onPhase((_phase, state) => (now = state));
    for (const a of def.steps) {
      for (const b of def.steps) {
        if (a === b || a.state === b.state) continue;
        void scene.show(a.state, { animate: false });
        await watch(`${a.id} -> ${b.id}`, scene.show(b.state, { from: a.state }), [read()]);
        if (!def.scene.free) continue;
        // A quick second click, while the first move leaves, lands and settles: the page plays on from what is shown.
        for (const c of [a, def.steps[(def.steps.indexOf(b) + 1) % def.steps.length]!]) {
          if (c.state === b.state) continue;
          for (const after of CLICKS) {
            void scene.show(a.state, { animate: false });
            void scene.show(b.state, { from: a.state });
            await vi.advanceTimersByTimeAsync(after);
            await watch(`${a.id} -> ${b.id} -> ${c.id} after ${after}ms`, scene.show(c.state, { from: now }), [read()]);
          }
        }
      }
    }
    scene.destroy();
    expect(jumps).toEqual([]);
  }, 60_000);
}
