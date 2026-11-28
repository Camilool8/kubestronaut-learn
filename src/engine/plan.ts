/*
 * Plans a lesson does not have to write. A lesson writes its forward plan (what the controller does, step by step);
 * stepping back is by default `planDiff`: short staggered beats that bring each actor to how the earlier step shows
 * it. `directed` puts the two together as a SceneScript's `plan`. (Algo Lab has no plan for Back: its `set(state)`
 * eases every actor to its target. Ours keeps the phase clock, so facts and captions follow the beats.)
 */
import { report } from "./report";
import type { ActorView, SceneScript } from "./scene";
import type { Phase, PhaseAction, Timeline } from "./timeline";

/** A rewind beat's spacing and length. */
export const DIFF_GAP = 120;
export const DIFF_MS = 420;

const ORIGIN = { x: 0, y: 0, z: 0 };
const sameAt = (a: ActorView["at"], b: ActorView["at"]) => {
  const [p, q] = [a ?? ORIGIN, b ?? ORIGIN];
  return p.x === q.x && p.y === q.y && p.z === q.z;
};
const sameSub = (a: ActorView["sub"], b: ActorView["sub"]) => (a ?? []).join("\n") === (b ?? []).join("\n");
const sameView = (a: ActorView, b: ActorView) => a.o === b.o && sameAt(a.at, b.at) && sameSub(a.sub, b.sub);

/**
 * The actions tried for each kind of difference, in order: the first whose reduce brings the actor to its target view
 * is played, the first of the list when none does. So a lesson whose reduce reads `show` and `hide` gets those, and one
 * whose reduce speaks of `enter` and `remove` gets its own verbs.
 */
const TRY = {
  appear: ["show", "enter", "undim", "ready", "stamp"],
  disappear: ["hide", "remove"],
  fade: ["dim", "terminate"],
  brighten: ["undim", "show", "ready"],
  move: ["move"],
  other: ["pulse"],
} satisfies Record<string, PhaseAction[]>;
type Kind = keyof typeof TRY;

function kindOf(a: ActorView, b: ActorView): Kind {
  if (!(a.o > 0)) return "appear";
  if (!(b.o > 0)) return "disappear";
  if (!sameAt(a.at, b.at)) return "move";
  return b.o < a.o ? "fade" : b.o > a.o ? "brighten" : "other";
}

/**
 * Stepping from `from` to `to` as the difference of their views: one phase per actor whose view differs (and is shown
 * on at least one side), `gap` ms apart, each `ms` long. Actors that appear go first, then those that change (a
 * change of place is a `move` to the target's `at`), then those that disappear; with `interleave`, one appear and one
 * disappear take turns (then the changes), so a count the lesson keeps within a limit stays near it. Each phase's action
 * is the first of its kind (TRY) that `script.reduce` turns into the actor's target view, so the phases fold onto `to`
 * whenever the views tell the states apart. When none does, the first of its kind plays anyway, reported in dev once
 * per call for each such actor (every call reports again: a plan is made on every step change, so each Back that
 * needs it says so; the lesson needs its own `back`, or a reduce that knows one of these verbs).
 */
export function planDiff<S>(
  script: Pick<SceneScript<S>, "view" | "reduce">,
  from: S,
  to: S,
  o: { gap?: number; ms?: number; interleave?: boolean } = {},
): Timeline {
  const { gap = DIFF_GAP, ms = DIFF_MS, interleave = false } = o;
  const was = script.view(from);
  const want = script.view(to);
  const hidden: ActorView = { o: 0 };
  const by: Record<Kind, string[]> = { appear: [], disappear: [], fade: [], brighten: [], move: [], other: [] };
  for (const id of new Set([...Object.keys(want), ...Object.keys(was)])) {
    const [a, b] = [was[id] ?? hidden, want[id] ?? hidden];
    if (sameView(a, b) || (!(a.o > 0) && !(b.o > 0))) continue;
    by[kindOf(a, b)].push(id);
  }
  const changes = [...by.move, ...by.fade, ...by.brighten, ...by.other];
  let order: string[];
  if (interleave) {
    const turns = Array.from({ length: Math.max(by.appear.length, by.disappear.length) }, (_, k) => [by.appear[k], by.disappear[k]]);
    order = [...turns.flat().filter((id): id is string => id !== undefined), ...changes];
  } else {
    order = [...by.appear, ...changes, ...by.disappear];
  }

  const out: Phase[] = [];
  let s = from;
  order.forEach((actor, i) => {
    const target = want[actor] ?? hidden;
    const base = { at: i * gap, actor, duration: ms };
    const candidates = TRY[kindOf(was[actor] ?? hidden, target)].map((action): Phase =>
      action === "move" ? { ...base, action, to: { ...ORIGIN, ...target.at } } : { ...base, action },
    );
    let phase = candidates.find((p) => sameView(script.view(script.reduce(s, p))[actor] ?? hidden, target));
    if (!phase) {
      phase = candidates[0]!;
      if (import.meta.env.DEV) {
        const tried = candidates.map((p) => p.action).join(", ");
        report(new Error(`planDiff: no action (${tried}) brings actor "${actor}" to its target view; playing "${phase.action}"`));
      }
    }
    out.push(phase);
    s = script.reduce(s, phase);
  });
  return out;
}

/**
 * A lesson's `plan`: `forward` when `isForward(from, to)` (the move the lesson teaches), otherwise `back`, which
 * defaults to planDiff. Write `back` only when the lesson has limits a plain rewind would break, or state its views
 * cannot tell apart.
 */
export function directed<S>(o: {
  forward(from: S, to: S): Timeline;
  back?(from: S, to: S): Timeline;
  isForward(from: S, to: S): boolean;
  view: SceneScript<S>["view"];
  reduce: SceneScript<S>["reduce"];
}): (from: S, to: S) => Timeline {
  const back = o.back ?? ((from: S, to: S) => planDiff(o, from, to));
  return (from, to) => (o.isForward(from, to) ? o.forward(from, to) : back(from, to));
}
