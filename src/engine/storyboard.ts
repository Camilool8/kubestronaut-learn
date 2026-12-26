/*
 * A scene written as a storyboard: the state each step rests on, and for each move forward the beats that play, each
 * saying which fields of the state it changes. That is the shape of a scene brief (its "Steps" table and its "Motion"
 * list), so a scene script is its state, `build`, `view`, `render` and this table. `storyboard` gives the script's
 * `plan` and `reduce`:
 * - Next (from one step's state to the next step's) plays that move's beats;
 * - anything else (Back, or a move with no beats written) is `rewind`: the fields that differ change one at a time,
 *   and each actor whose view changes with a field plays a short beat for it.
 * A beat's `set` travels on its phase (timeline.ts Phase.set) and `reduce` applies it, so the state after every beat
 * is known and the counts and captions follow the beats.
 */
import { ACTION_MS, BEAT_GAP_MS, DIM_OPACITY } from "./motion";
import { DIFF_GAP, DIFF_MS } from "./plan";
import type { ActorView, SceneScript } from "./scene";
import type { Phase, PhaseAction, Timeline } from "./timeline";
import type { Pt3 } from "./tween";

/** One beat: `actor` plays `action`, and the state takes `set` when it ends. */
export interface Beat<S> {
  actor: string;
  action: PhaseAction;
  /** The fields this beat changes. Every field a move changes must be set by one of its beats. */
  set?: Partial<S>;
  /** The beat's length; the action's own (motion.ts ACTION_MS) when left out. */
  ms?: number;
  /** How long after its row starts the beat starts; 0 when left out. */
  delay?: number;
  /** A `move`'s target, way and lift (timeline.ts Phase). */
  to?: { x: number; y: number; z: number };
  path?: Pt3[];
  arc?: number;
}

/** A row of a move: one beat, or several that start together. Rows play in order. */
export type Row<S> = Beat<S> | Beat<S>[];

/**
 * A move's timeline from its rows: a row starts BEAT_GAP_MS after the row before it ends, and the beats of a row start
 * together (each `delay` later). Sorted by start, as the runner needs.
 */
export function sequence<S>(rows: readonly Row<S>[]): Timeline {
  const out: Phase[] = [];
  let t = 0;
  for (const row of rows) {
    const beats = [...(Array.isArray(row) ? row : [row])].sort((a, b) => (a.delay ?? 0) - (b.delay ?? 0));
    let end = t;
    for (const b of beats) {
      const { set, ms, delay = 0, ...rest } = b;
      const phase: Phase = { ...rest, at: t + delay, duration: ms ?? ACTION_MS[b.action], ...(set ? { set: set as Record<string, unknown> } : {}) };
      out.push(phase);
      end = Math.max(end, phase.at + phase.duration);
    }
    t = end + BEAT_GAP_MS;
  }
  return out;
}

/** A storyboard's `reduce`: the phase's `set` applied to the state. */
export function applySet<S>(state: S, phase: Phase): S {
  return phase.set ? { ...state, ...(phase.set as Partial<S>) } : state;
}

/** Plain data as a string, object keys in order, so two states with the same content compare equal. */
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o).sort().map((k) => `${JSON.stringify(k)}:${stable(o[k])}`).join(",")}}`;
  }
  return JSON.stringify(v) ?? "null";
}
/** Whether two states (plain data) hold the same content. */
export const sameState = (a: unknown, b: unknown): boolean => stable(a) === stable(b);

const ORIGIN = { x: 0, y: 0, z: 0 };
const HIDDEN: ActorView = { o: 0 };
const sameView = (a: ActorView, b: ActorView) => stable({ sub: [], ...a, at: { ...ORIGIN, ...a.at } }) === stable({ sub: [], ...b, at: { ...ORIGIN, ...b.at } });

/** The beat an actor plays when its view goes from `a` to `b`. */
function beatFor(a: ActorView, b: ActorView): Pick<Phase, "action" | "to" | "o"> {
  if (!(a.o > 0)) return { action: "show" };
  if (!(b.o > 0)) return { action: "hide" };
  const [p, q] = [{ ...ORIGIN, ...a.at }, { ...ORIGIN, ...b.at }];
  if (p.x !== q.x || p.y !== q.y || p.z !== q.z) return { action: "move", to: q, ...(a.o === b.o ? {} : { o: b.o }) };
  if (b.o < a.o) return { action: "dim", ...(b.o === DIM_OPACITY ? {} : { o: b.o }) };
  if (b.o > a.o) return { action: "undim", ...(b.o === 1 ? {} : { o: b.o }) };
  return { action: "pulse" };
}

/**
 * From `from` to `to` without a written move: the fields that differ change one at a time, in `to`'s order, `gap` ms
 * apart. Each actor whose view changes with a field plays one beat of `ms` (it appears, leaves, moves, dims, brightens
 * or pulses), and the first of them carries the field. A field no actor shows (a count only) travels with the next
 * beat, or the last one; when nothing on screen changes at all, the first actor pulses once and carries the change.
 */
export function rewind<S extends object>(view: SceneScript<S>["view"], from: S, to: S, o: { gap?: number; ms?: number } = {}): Timeline {
  const { gap = DIFF_GAP, ms = DIFF_MS } = o;
  const out: Phase[] = [];
  let s = from;
  let carry: Record<string, unknown> = {};
  let t = 0;
  for (const key of Object.keys(to) as (keyof S & string)[]) {
    if (sameState(s[key], to[key])) continue;
    const next = { ...s, [key]: to[key] };
    const [was, want] = [view(s), view(next)];
    const changed = Object.keys(want).filter((id) => {
      const [a, b] = [was[id] ?? HIDDEN, want[id] ?? HIDDEN];
      return (a.o > 0 || b.o > 0) && !sameView(a, b);
    });
    carry = { ...carry, [key]: to[key] };
    changed.forEach((actor, i) => {
      out.push({ at: t, actor, duration: ms, ...beatFor(was[actor] ?? HIDDEN, want[actor] ?? HIDDEN), ...(i === 0 ? { set: carry } : {}) });
    });
    if (changed.length) {
      carry = {};
      t += gap;
    }
    s = next;
  }
  if (Object.keys(carry).length) {
    const last = out.at(-1);
    const anchor = Object.keys(view(to))[0];
    if (last) out[out.length - 1] = { ...last, set: { ...last.set, ...carry } };
    else if (anchor) out.push({ at: 0, actor: anchor, action: "pulse", duration: ms, set: carry });
  }
  return out;
}

/**
 * A scene's `plan` and `reduce` from its storyboard. `states` are the steps' states by step id, in lesson order (the
 * lesson's `steps` use the same objects); `moves` holds the rows of each move forward under "<from id>><to id>".
 */
export function storyboard<S extends object>(o: {
  states: Readonly<Record<string, S>>;
  moves: Readonly<Record<string, readonly Row<S>[]>>;
  view: SceneScript<S>["view"];
}): Pick<SceneScript<S>, "plan" | "reduce"> {
  const ids = Object.keys(o.states);
  for (const key of Object.keys(o.moves)) {
    const [a, b] = key.split(">");
    if (!a || !b || ids.indexOf(b) !== ids.indexOf(a) + 1 || ids.indexOf(a) < 0) throw new Error(`storyboard: "${key}" is not a move from one step to the next`);
  }
  return {
    reduce: applySet,
    plan(from, to) {
      for (let i = 0; i + 1 < ids.length; i++) {
        const rows = o.moves[`${ids[i]}>${ids[i + 1]}`];
        if (rows && sameState(o.states[ids[i]!], from) && sameState(o.states[ids[i + 1]!], to)) return sequence(rows);
      }
      return rewind(o.view, from, to);
    },
  };
}

/** How long a picture's actors take to leave, when the next ones start to arrive, and how long they take. */
export const SWAP = { leave: 220, arriveAt: 200, arrive: 380, move: 520 } as const;

/**
 * A scene told as pictures: each step shows one picture, and a click makes one move. What the next picture does not
 * hold leaves together, then what it adds arrives together; what both hold stays where it is (or travels to its new
 * place). There is no order to wait for, Back is the same move the other way, and any two states can follow each other,
 * so fast clicks go straight to the last one (`free`). The camera keeps one frame for the whole lesson (`still`), so
 * draw every picture about the same centre and at about the same size.
 */
export function pictures<S extends object>(o: {
  view: SceneScript<S>["view"];
  /** The rows of a move that is itself the lesson (a container that restarts), or null for the ordinary move. */
  told?(from: S, to: S): readonly Row<S>[] | null;
}): Required<Pick<SceneScript<S>, "plan" | "reduce" | "free" | "still">> {
  return {
    free: true,
    still: true,
    reduce: applySet,
    plan(from, to) {
      if (sameState(from, to)) return [];
      const rows = o.told?.(from, to);
      if (rows) return sequence(rows);
      const [was, want] = [o.view(from), o.view(to)];
      const leave: Phase[] = [];
      const stay: Phase[] = [];
      const arrive: string[] = [];
      for (const actor of Object.keys(want)) {
        const [a, b] = [was[actor] ?? HIDDEN, want[actor] ?? HIDDEN];
        if (!(a.o > 0) && !(b.o > 0)) continue;
        if (!(b.o > 0)) leave.push({ at: 0, actor, action: "hide", duration: SWAP.leave });
        else if (!(a.o > 0)) arrive.push(actor);
        else {
          const beat = beatFor(a, b);
          if (beat.action === "pulse") continue; // only its words or its light change: render does that
          stay.push({ at: 0, actor, duration: beat.action === "move" ? SWAP.move : SWAP.leave, ...beat });
        }
      }
      const at = leave.length ? SWAP.arriveAt : 0;
      const out = [...leave, ...stay, ...arrive.map((actor): Phase => ({ at, actor, action: "show", duration: SWAP.arrive }))];
      if (!out.length) out.push({ at: 0, actor: Object.keys(want).find((k) => want[k]!.o > 0)!, action: "undim", duration: SWAP.leave });
      out[0] = { ...out[0]!, set: to as Record<string, unknown> };
      return out;
    },
  };
}
