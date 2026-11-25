import { waapiAnimator } from "./motion";
import { sortTimeline, type Phase, type Timeline } from "./timeline";

/**
 * A lesson's scene. `render` is a pure state-to-DOM function and the source of truth: the runner calls it
 * with the start state, after every phase (with the reduced state) and with the settled target. It must be
 * idempotent and hide actors with opacity (a class or style), not `display: none` or by removing nodes, so a
 * phase's animation can reveal or fade them.
 */
export interface SceneScript<S> {
  build(root: SVGGElement): Map<string, SVGGElement>;
  render(actors: Map<string, SVGGElement>, state: S): void;
  plan(from: S, to: S): Timeline;
  reduce(state: S, phase: Phase): S;
}

export interface Animator {
  /** Starts the phase's motion on the actor; null when nothing animates (the phase then completes at once). */
  play(el: SVGGElement, phase: Phase, reduced: boolean): Animation | null;
  /** Ends the actor's animations at once and drops their fills. */
  finish(el: SVGGElement): void;
}

export type PhaseListener<S> = (phase: Phase | null, state: S) => void;

export interface SceneHandle<S> {
  /**
   * Plays `plan(from, to)` when `from` is given and `animate` is not false (the page passes false for jumps of
   * more than one step); otherwise renders `to` directly. Resolves when settled or interrupted; never rejects.
   */
  show(to: S, o?: { from?: S; animate?: boolean }): Promise<void>;
  /** Fires after each phase with the reduced state, then once with `phase = null` and the settled target. */
  onPhase(cb: PhaseListener<S>): () => void;
  destroy(): void;
}

export interface SceneOptions {
  animator?: Animator;
  /** Read at every `show`, so a change of the OS setting mid-lesson is honoured. */
  reducedMotion?: () => boolean;
}

const NS = "http://www.w3.org/2000/svg";

function prefersReducedMotion(): boolean {
  return typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Surfaces an error without rejecting a show promise or stopping the clock. */
function report(err: unknown): void {
  if (typeof globalThis.reportError === "function") globalThis.reportError(err);
  else console.error(err);
}

function guard<T>(fn: () => T): T | undefined {
  try {
    return fn();
  } catch (err) {
    report(err);
    return undefined;
  }
}

interface Run<S> {
  target: S;
  timers: Set<ReturnType<typeof setTimeout>>;
  /** Actors with a started phase whose event has not been emitted yet, with how many such phases. */
  active: Map<SVGGElement, number>;
  resolve: () => void;
}

/**
 * The one clock. Phases start at their `at` (setTimeout for gaps); each phase completes when its animation's
 * `finished` settles. Events are emitted strictly in timeline order: phase i waits for phases before it.
 *
 * Interrupts: every `show` bumps a generation counter. Callbacks of an older generation do nothing, so an
 * interrupted show never emits after the new call starts. The interrupted run's timers are cleared, its actors'
 * animations finished, its target rendered and its promise resolved. No `show` promise rejects: a script error is
 * reported and the scene jumps to the target.
 */
export function createScene<S>(svg: SVGSVGElement, script: SceneScript<S>, opts: SceneOptions = {}): SceneHandle<S> {
  const animator = opts.animator ?? waapiAnimator;
  const reducedMotion = opts.reducedMotion ?? prefersReducedMotion;
  const root = svg.ownerDocument.createElementNS(NS, "g") as SVGGElement;
  root.setAttribute("class", "scene-actors");
  svg.appendChild(root);
  const actors = guard(() => script.build(root)) ?? new Map<string, SVGGElement>();
  for (const [id, el] of actors) el.setAttribute("data-actor", id);

  const listeners = new Set<PhaseListener<S>>();
  let gen = 0;
  let run: Run<S> | null = null;
  let destroyed = false;

  const paint = (state: S) => guard(() => script.render(actors, state));
  const release = (el: SVGGElement) => guard(() => animator.finish(el));
  const emit = (phase: Phase | null, state: S) => {
    for (const cb of [...listeners]) guard(() => cb(phase, state));
  };
  const settle = (to: S, resolve: () => void) => {
    paint(to);
    emit(null, to);
    resolve();
  };

  /** Ends the run in progress: no more timers or events; its animations jump to their end. */
  function stop(): Run<S> | null {
    gen++;
    const r = run;
    run = null;
    if (!r) return null;
    for (const t of r.timers) clearTimeout(t);
    for (const el of r.active.keys()) release(el);
    r.resolve();
    return r;
  }

  function play(from: S, to: S, resolve: () => void): void {
    const my = gen;
    const live = () => gen === my;
    const r: Run<S> = { target: to, timers: new Set(), active: new Map(), resolve };
    run = r;
    const fail = (err: unknown) => {
      report(err);
      if (!live()) return;
      stop();
      settle(to, resolve);
    };

    try {
      const reduced = guard(reducedMotion) ?? false;
      const timeline = sortTimeline(script.plan(from, to));
      paint(from);
      let state = from;
      let chain: Promise<void> = Promise.resolve();
      for (const phase of timeline) {
        const el = actors.get(phase.actor);
        let done!: () => void;
        const finished = new Promise<void>((res) => (done = res));
        const start = () => {
          if (!live()) return;
          if (!el) return done(); // unknown actor: skip the motion, keep the state clock
          r.active.set(el, (r.active.get(el) ?? 0) + 1);
          const anim = guard(() => animator.play(el, phase, reduced));
          if (anim) anim.finished.then(done, done);
          else done();
        };
        if (phase.at > 0) {
          const t = setTimeout(() => {
            r.timers.delete(t);
            start();
          }, phase.at);
          r.timers.add(t);
        } else {
          start();
        }
        chain = chain
          .then(() => finished)
          .then(() => {
            if (!live()) return;
            if (el) {
              // Release the actor once none of its started phases is still owed an event.
              const n = (r.active.get(el) ?? 1) - 1;
              if (n > 0) r.active.set(el, n);
              else {
                r.active.delete(el);
                release(el);
              }
            }
            state = script.reduce(state, phase);
            paint(state);
            emit(phase, state);
          });
      }
      chain
        .then(() => {
          if (!live()) return;
          run = null;
          settle(to, resolve);
        })
        .catch(fail);
    } catch (err) {
      fail(err);
    }
  }

  return {
    show(to, o = {}) {
      if (destroyed) return Promise.resolve();
      const prev = stop();
      if (prev) paint(prev.target);
      return new Promise<void>((resolve) => {
        if (o.animate === false || o.from === undefined) settle(to, resolve);
        else play(o.from, to, resolve);
      });
    },
    onPhase(cb) {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    destroy() {
      if (destroyed) return;
      stop();
      destroyed = true;
      listeners.clear();
    },
  };
}
