import { report } from "./report";
import type { Animator } from "./scene";
import { iso } from "./iso";
import { num2, r2 } from "./num";
import { MAX_STEP_MS, type Phase, type PhaseAction } from "./timeline";
import { createLoop, EASE, REST, restingOf, type Ease, type Loop, type Props, type Pt3, type Segment } from "./tween";

/*
 * What each phase action does, as tween segments (tween.ts), and the animator that plays them on the scene's loop.
 * The loop writes each moving actor's `transform` and `opacity` attributes from a requestAnimationFrame callback:
 * main-thread work, one attribute pair per moving actor per frame. Actor groups carry no transform of their own (the
 * scene contract), so the loop's transform is the only one; shapes draw in absolute coordinates.
 *
 * Positions are in tiles. A preset's x, y, z are offsets from the actor's resting place (`place` in render, usually
 * where build drew it); a `move`'s `to` and `path` are offsets from where build drew it. A preset that starts with a
 * 0ms segment places a hidden actor where its entrance begins; an actor already on screen skips it and carries on from
 * where it is, so a phase never snaps a visible actor.
 *
 * After a phase the runner renders the reduced state and rests the actor on what render recorded, so each preset ends
 * on the values render records for its action (the opacities below are shared with lesson renders).
 */

/** Opacity of a dimmed actor and of a terminating Pod. Use the same values in render / scene.css. */
export const DIM_OPACITY = 0.4;
export const TERMINATING_OPACITY = 0.55;

/**
 * Each action's `duration` in scene scripts' plans: a calm default of 560ms, short pop-ins and an 820ms move; nothing
 * bounces. Values and curves are tabled in docs/visual-vocabulary.md ("Motion").
 */
export const ACTION_MS: Record<PhaseAction, number> = {
  enter: 560,
  ready: 520,
  terminate: 560,
  remove: 560,
  pulse: 560,
  show: 560,
  hide: 420,
  dim: 420,
  undim: 420,
  stamp: 400,
  move: 820,
  shake: 480,
  hop: 420,
};

/** Sequential beats in a plan start this long after the previous beat ends, so each reads on its own. */
export const BEAT_GAP_MS = 120;

/**
 * Reduced motion: every action becomes an opacity change of this length. Phases keep their order and relative spacing,
 * but the runner (scene.ts) scales their `at` so that a whole step ends within REDUCED_STEP_MS.
 */
export const REDUCED_MS = 150;
export const REDUCED_STEP_MS = 1200;

/** Opacity is full by this fraction of a pop-in or a reveal, so the eye has the object before it settles. */
const OPAQUE_BY = 0.4;
/** Below this an actor counts as not on screen: an entrance may place it before it starts. */
export const UNSEEN = 0.01;

/** How far above its place a new object starts, in tiles: it settles down onto it, without a bounce. */
const ENTER_DROP = 0.4;
/** The rise of a reveal (6px) and the lift of a removal (18px), in tiles of 40px. */
const SHOW_RISE = 0.15;
const REMOVE_LIFT = 0.45;
/** Shake: six swings on x, the first this wide (tiles), each smaller, the last back to rest. Hop: arc height. */
const SHAKE = 0.08;
const HOP = 0.4;

const span = (p: Phase) => Math.min(Math.max(p.duration, 0), MAX_STEP_MS);

/** The full-motion segments of each action, for a phase (its duration, and a move's `to`, `path` and `arc`). */
export const PRESETS: Record<PhaseAction, (phase: Phase) => Segment[]> = {
  enter: (p) => [
    { to: { z: ENTER_DROP, o: 0 }, ms: 0 },
    { to: { z: 0, o: p.o ?? 1 }, ms: span(p), ease: EASE.out, opaqueBy: OPAQUE_BY },
  ],
  stamp: (p) => [
    { to: { s: 0.3, o: 0 }, ms: 0 },
    { to: { s: 1, o: p.o ?? 1 }, ms: span(p), ease: EASE.overshoot, opaqueBy: OPAQUE_BY },
  ],
  show: (p) => [
    { to: { z: -SHOW_RISE, o: 0 }, ms: 0 },
    { to: { z: 0, o: p.o ?? 1 }, ms: span(p), ease: EASE.inOut, opaqueBy: OPAQUE_BY },
  ],
  hide: (p) => [{ to: { o: 0 }, ms: span(p), ease: EASE.inOut }],
  dim: (p) => [{ to: { o: p.o ?? DIM_OPACITY }, ms: span(p), ease: EASE.inOut }],
  undim: (p) => [{ to: { o: p.o ?? 1 }, ms: span(p), ease: EASE.inOut }],
  terminate: (p) => [{ to: { o: TERMINATING_OPACITY }, ms: span(p), ease: EASE.inOut }],
  remove: (p) => [{ to: { o: 0, z: REMOVE_LIFT }, ms: span(p), ease: EASE.inOut }],
  pulse: (p) => [
    { to: { s: 1.06 }, ms: 0.45 * span(p), ease: EASE.inOut },
    { to: { s: 1 }, ms: 0.55 * span(p), ease: EASE.inOut },
  ],
  // On the status light (the light turns green through render; the ring is drawn by the script).
  ready: (p) => [
    { to: { s: 1.45 }, ms: 0.4 * span(p), ease: EASE.out },
    { to: { s: 1 }, ms: 0.6 * span(p), ease: EASE.out },
  ],
  move: (p) => [{ to: { ...p.to, ...(p.o === undefined ? {} : { o: p.o }) }, ms: span(p), ease: EASE.inOut, path: p.path, arc: p.arc }],
  shake(p) {
    const ms = span(p) / 6;
    return [1, 2, 3, 4, 5, 6].map((i): Segment => {
      const x = i === 6 ? 0 : (i % 2 ? 1 : -1) * SHAKE * (1 - (i - 1) / 5);
      return { to: { x: Math.round(x * 1e4) / 1e4 }, ms, ease: EASE.inOut };
    });
  },
  hop: (p) => [{ to: {}, ms: span(p), ease: EASE.linear, arc: HOP }],
};

/**
 * Reduced motion: no travel, scaling or rise, the same beat as an opacity change of REDUCED_MS, so order stays visible.
 * A move fades out, jumps while transparent, and fades back. Beats that keep the actor's opacity (a move, a pulse, a
 * shake, a hop) end at its resting opacity `rest.o`, not where an interrupt left it, so the runner never snaps it after.
 */
const REDUCED: Record<PhaseAction, (p: Phase, now: Props, rest: Props) => Segment[]> = {
  enter: (p) => [{ to: { o: 0 }, ms: 0 }, { to: { o: p.o ?? 1 }, ms: REDUCED_MS, ease: EASE.linear }],
  stamp: (p) => [{ to: { o: 0 }, ms: 0 }, { to: { o: p.o ?? 1 }, ms: REDUCED_MS, ease: EASE.linear }],
  ready: () => [
    { to: { o: 0.35 }, ms: REDUCED_MS / 3, ease: EASE.linear },
    { to: { o: 1 }, ms: (2 * REDUCED_MS) / 3, ease: EASE.linear },
  ],
  terminate: () => [{ to: { o: TERMINATING_OPACITY }, ms: REDUCED_MS, ease: EASE.linear }],
  remove: () => [{ to: { o: 0 }, ms: REDUCED_MS, ease: EASE.linear }],
  show: (p) => [{ to: { o: p.o ?? 1 }, ms: REDUCED_MS, ease: EASE.linear }],
  hide: () => [{ to: { o: 0 }, ms: REDUCED_MS, ease: EASE.linear }],
  dim: (p) => [{ to: { o: p.o ?? DIM_OPACITY }, ms: REDUCED_MS, ease: EASE.linear }],
  undim: (p) => [{ to: { o: p.o ?? 1 }, ms: REDUCED_MS, ease: EASE.linear }],
  pulse: (_p, now, rest) => dip(now, rest),
  shake: (_p, now, rest) => dip(now, rest),
  hop: (_p, now, rest) => dip(now, rest),
  move: (p, _now, rest) => [
    { to: { o: 0 }, ms: REDUCED_MS / 2, ease: EASE.linear },
    { to: { ...p.to }, ms: 0 },
    { to: { o: p.o ?? rest.o }, ms: REDUCED_MS / 2, ease: EASE.linear },
  ],
};

function dip(now: Props, rest: Props): Segment[] {
  return [
    { to: { o: 0.55 * now.o }, ms: REDUCED_MS / 2, ease: EASE.linear },
    { to: { o: rest.o }, ms: REDUCED_MS / 2, ease: EASE.linear },
  ];
}

const PROPS = ["x", "y", "z", "o", "s", "sx", "sy"] as const;

/**
 * Every leg of a phase aims at all props, so a phase converges on rest by itself. A prop no leg names goes from where
 * it is (`now`) to its resting value on one cubic in-out over the whole phase: each leg aims it at the curve's value at
 * the leg's end and carries it there on the curve's own slice (`restEase`, slice), so it never stops at a leg's
 * boundary, never turns back, and the phase's own curve (an overshoot, a fall) never carries it past rest; a named one
 * follows the preset and holds its last value. Without this, a phase that starts while its actor is still easing after an
 * interrupt would hold the props it does not name where the interrupt left them, and the runner would snap them at the
 * phase's end. An entrance that keeps its 0ms leg (its actor is not on screen) puts the props it does not name at rest
 * in that leg, while the actor is invisible. A preset's x, y, z are offsets from the resting place (`shift`); a
 * move's are not.
 */
function settleOn(segs: Segment[], now: Props, rest: Props, shift: boolean): Segment[] {
  const named = PROPS.filter((p) => segs.some((seg) => seg.to[p] !== undefined));
  const total = segs.reduce((n, seg) => n + seg.ms, 0);
  const from: Props = { ...now };
  if (segs[0]?.ms === 0 && now.o <= UNSEEN) for (const p of PROPS) if (!named.includes(p)) from[p] = rest[p];
  let elapsed = 0;
  let at: Props = { ...now };
  return segs.map((seg) => {
    const k0 = total > 0 ? elapsed / total : 1;
    elapsed += seg.ms;
    const k = total > 0 ? elapsed / total : 1;
    const to = { ...seg.to };
    if (shift) for (const p of ["x", "y", "z"] as const) if (to[p] !== undefined) to[p] += rest[p];
    for (const p of PROPS) if (!named.includes(p)) to[p] = from[p] + (rest[p] - from[p]) * EASE.inOut(k);
    at = { ...at, ...to };
    return { ...seg, to: { ...at }, named, restEase: slice(k0, k) };
  });
}

/**
 * The part of the whole phase's cubic in-out between `k0` and `k1` (fractions of the phase), as a leg's own 0..1 ease:
 * one leg gives the cubic in-out itself; several follow it across their boundaries without a stop.
 */
function slice(k0: number, k1: number): Ease {
  const [e0, e1] = [EASE.inOut(k0), EASE.inOut(k1)];
  if (!(e1 > e0)) return EASE.linear;
  return (t) => (EASE.inOut(k0 + (k1 - k0) * t) - e0) / (e1 - e0);
}

const same = (a: Props, b: Props) =>
  a.x === b.x && a.y === b.y && a.z === b.z && a.o === b.o && a.s === b.s && a.sx === b.sx && a.sy === b.sy;

/** Within the loop's rounding (it writes 0.01). */
const near = (a: number, b: number) => Math.abs(a - b) <= 0.01;

/** What a phase's last leg ends on, for the props its preset names (dev). */
interface End {
  node: SVGGraphicsElement;
  phase: Phase;
  end: Partial<Props>;
}

/**
 * Dev: a phase that ends away from the resting values render records for its result makes the runner snap the actor
 * when it rests it. `end` is checked against them then (after render), not when the phase ends (before it). A hidden
 * actor's place and size are not checked: they snap while it is invisible (a removal ends lifted).
 */
function checkEnd({ node, phase, end }: End, target: Props): void {
  const off = PROPS.filter((p) => end[p] !== undefined && !near(end[p]!, target[p]) && (p === "o" || target.o > 0));
  if (off.length === 0) return;
  const at = (v: Partial<Props>) => off.map((p) => `${p} ${r2(v[p]!)}`).join(", ");
  report(new Error(`scene: "${phase.actor}" ends its ${phase.action}${node.matches(".status-light") ? " (status light)" : ""} at ${at(end)}, but render rests it at ${at(target)}`));
}

/**
 * The point a node scales about, in its own user units: the base centre of an actor (a Pod squashes on its base), the
 * centre of a stamp or a status light, or the point `scaleAbout` named. Null where nothing can be measured (jsdom, or a node not laid out yet).
 */
export function pivotOf(node: Element): [number, number] | null {
  const own = (node as SVGElement).dataset?.pivot?.split(" ").map(Number);
  if (own) return [own[0]!, own[1]!];
  const g = node as SVGGraphicsElement;
  if (typeof g.getBBox !== "function") return null;
  let b: DOMRect;
  try {
    b = g.getBBox();
  } catch {
    return null;
  }
  if (!(b.width > 0 || b.height > 0)) return null;
  const centred = node.matches(".stamp, .status-light");
  return [b.x + b.width / 2, centred ? b.y + b.height / 2 : b.y + b.height];
}

/** Names the point (tiles) an actor scales about, for a move that must land it exactly on another drawing. Call in build. */
export function scaleAbout(el: SVGGElement, at: Pt3): void {
  el.dataset.pivot = iso(...at).map(num2).join(" ");
}

/** createScene's default animator, one per scene, on its own loop (shared with the scene's runtime effects). */
export function createTweenAnimator(loop: Loop = createLoop()): Animator & { loop: Loop } {
  const lights = new WeakMap<SVGGElement, SVGGraphicsElement | null>();
  const light = (el: SVGGElement) => {
    if (!lights.has(el)) lights.set(el, el.querySelector<SVGGraphicsElement>(".status-light"));
    return lights.get(el)!;
  };

  /** Dev: each actor's last phase that ran to its end, until the runner rests the actor (or halts it). */
  const ends = new WeakMap<SVGGElement, End>();
  /** The latest play per actor, so a run that an older play started cannot record its end. */
  const plays = new WeakMap<SVGGElement, object>();

  return {
    loop,
    play(el, phase, reduced) {
      const node = phase.action === "ready" ? (light(el) ?? el) : el;
      const now = loop.props(node);
      const rest = node === el ? restingOf(el) : REST;
      let segs = reduced ? REDUCED[phase.action](phase, now, rest) : PRESETS[phase.action](phase);
      if (segs[0]?.ms === 0 && now.o > UNSEEN && phase.action !== "move") segs = segs.slice(1);
      const legs = settleOn(segs, now, rest, !reduced && phase.action !== "move");
      const run = loop.run(node, legs);
      const last = legs.at(-1);
      if (!import.meta.env.DEV || !last) return run;
      const token = {};
      plays.set(el, token);
      ends.delete(el);
      void run.then(() => {
        const p = loop.props(node);
        // Halted or replaced before its end: nothing to check.
        if (plays.get(el) !== token || !PROPS.every((k) => near(p[k], last.to[k]!))) return;
        const end: Partial<Props> = {};
        for (const k of last.named ?? []) end[k] = last.to[k];
        ends.set(el, { node, phase, end });
      });
      return run;
    },
    halt(el) {
      ends.delete(el);
      plays.delete(el); // stopped on the way, however near its end: nothing to check
      loop.halt(el);
      const l = light(el);
      if (l) loop.halt(l);
    },
    async rest(el, ms, reduced = false) {
      const ended = ends.get(el);
      if (ended) {
        ends.delete(el);
        checkEnd(ended, ended.node === el ? restingOf(el) : REST);
      }
      const runs: Promise<void>[] = [];
      for (const [node, target] of [
        [el, restingOf(el)],
        [light(el), REST],
      ] as const) {
        if (!node) continue;
        // Reduced motion: nothing slides or scales back; the place and size snap and only the opacity eases.
        if (ms <= 0) loop.snap(node, target);
        else if (reduced) {
          loop.snap(node, { ...target, o: loop.props(node).o });
          if (loop.props(node).o !== target.o) runs.push(loop.run(node, [{ to: { o: target.o }, ms, ease: EASE.linear }]));
        } else if (!same(loop.props(node), target)) runs.push(loop.run(node, [{ to: target, ms, ease: EASE.linear }]));
      }
      await Promise.all(runs);
    },
  };
}
