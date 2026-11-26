import { REDUCED_MS, REDUCED_STEP_MS, waapiAnimator } from "./motion";
import { MAX_STEP_MS, sortTimeline, timelineEnd, type Phase, type Timeline } from "./timeline";

/**
 * A lesson's scene. `render` is a pure state-to-DOM function and the source of truth: the runner calls it
 * with the start state, after every phase (with the reduced state) and with the settled target. It must be
 * idempotent and set every actor's opacity with `setOpacity` (never `display: none` or removing nodes), so a
 * phase's animation can reveal or fade it and a hidden actor carries `data-hidden`, which the page reads (an
 * actor's caption is listed only while the actor is shown). tests/unit/lesson-contract.test.ts holds every
 * lesson to this.
 */
export interface SceneScript<S> {
  /** Keys `build` reads from `labels`; the lesson's en.yaml `sceneLabels` must define every one. */
  labelKeys: readonly string[];
  /** Placeholders `build` / `render` fill in a label, e.g. `{ stamp: ["n"] }` for "rev {n}". */
  labelParams?: Readonly<Record<string, readonly string[]>>;
  /** Draws the scene into `root`. `labels` is the lesson's `sceneLabels`: scene text is copy, not code. */
  build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement>;
  render(actors: Map<string, SVGGElement>, state: S): void;
  plan(from: S, to: S): Timeline;
  reduce(state: S, phase: Phase): S;
}

/**
 * Shows an actor at `opacity` (0 hides it). The one way `render` sets visibility: a hidden actor also gets
 * `data-hidden`, so the page never has to read inline styles to know what the scene shows.
 */
export function setOpacity(el: SVGElement, opacity: number): void {
  el.style.opacity = String(opacity);
  el.toggleAttribute("data-hidden", opacity === 0);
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
  /**
   * Fires after each phase with the reduced state, then once with `phase = null` and the settled target. A
   * `phase = null` event also fires when an interrupt snaps the scene to a new start state: treat null as "the
   * scene now shows exactly this state".
   */
  onPhase(cb: PhaseListener<S>): () => void;
  destroy(): void;
}

export interface SceneOptions {
  animator?: Animator;
  /** Read at every `show`, so a change of the OS setting mid-lesson is honoured. */
  reducedMotion?: () => boolean;
  /** Passed to `script.build`; the page gives the lesson's `sceneLabels`. */
  labels?: Record<string, string>;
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

interface Run {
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
 * animations finished and its promise resolved. The new call then paints in the same task, so the old run's state
 * never shows: a jump paints and settles its target; a played step paints `from` and, because the scene just
 * snapped, emits `(null, from)` synchronously so the facts and highlight never contradict the scene.
 * No `show` promise rejects: a script error is reported and the scene jumps to the target. A plan longer than
 * MAX_STEP_MS is reported the same way and still plays.
 *
 * Reduced motion: every phase is a REDUCED_MS opacity change (the animator's part), and the runner scales every `at`
 * by one factor, min(1, (REDUCED_STEP_MS - REDUCED_MS) / last at), so the step keeps its order and spacing and ends
 * within REDUCED_STEP_MS. Phase events still carry the plan's own phases.
 */
export function createScene<S>(svg: SVGSVGElement, script: SceneScript<S>, opts: SceneOptions = {}): SceneHandle<S> {
  const animator = opts.animator ?? waapiAnimator;
  const reducedMotion = opts.reducedMotion ?? prefersReducedMotion;
  const root = svg.ownerDocument.createElementNS(NS, "g") as SVGGElement;
  root.setAttribute("class", "scene-actors");
  svg.appendChild(root);
  const labels = opts.labels ?? {};
  for (const key of script.labelKeys) {
    const label = labels[key];
    if (typeof label !== "string" || label.trim() === "") report(new Error(`scene label "${key}" is missing`));
  }
  const actors = guard(() => script.build(root, labels)) ?? new Map<string, SVGGElement>();
  for (const [id, el] of actors) el.setAttribute("data-actor", id);

  const listeners = new Set<PhaseListener<S>>();
  let gen = 0;
  let run: Run | null = null;
  let destroyed = false;

  const paint = (state: S) => guard(() => script.render(actors, state));
  const release = (el: SVGGElement) => guard(() => animator.finish(el));
  /** Stops early when a listener starts a new show: the remaining listeners must not get a stale event. */
  const emit = (phase: Phase | null, state: S) => {
    const g = gen;
    for (const cb of [...listeners]) {
      if (gen !== g) return;
      guard(() => cb(phase, state));
    }
  };
  const settle = (to: S, resolve: () => void) => {
    paint(to);
    emit(null, to);
    resolve();
  };

  /** Ends the run in progress (no more timers or events; its animations jump to their end); true if there was one. */
  function stop(): boolean {
    gen++;
    const r = run;
    run = null;
    if (!r) return false;
    for (const t of r.timers) clearTimeout(t);
    for (const el of r.active.keys()) release(el);
    r.resolve();
    return true;
  }

  /** `interrupted`: a run was just stopped, so the scene snaps to `from` and listeners must hear it at once. */
  function play(from: S, to: S, resolve: () => void, interrupted: boolean): void {
    const my = gen;
    const live = () => gen === my;
    const r: Run = { timers: new Set(), active: new Map(), resolve };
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
      const end = timelineEnd(timeline);
      if (end > MAX_STEP_MS) report(new RangeError(`scene plan runs ${end}ms, over MAX_STEP_MS (${MAX_STEP_MS}ms)`));
      const lastAt = Math.max(0, ...timeline.map((p) => p.at));
      const pace = reduced && lastAt > 0 ? Math.min(1, (REDUCED_STEP_MS - REDUCED_MS) / lastAt) : 1;
      paint(from);
      if (interrupted) {
        emit(null, from);
        if (!live()) return; // a listener started another show
      }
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
        const at = phase.at * pace;
        if (at > 0) {
          const t = setTimeout(() => {
            r.timers.delete(t);
            start();
          }, at);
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
      // The interrupted run's actors are released by stop(); the paint below (to, or from) is the new truth.
      const interrupted = stop();
      return new Promise<void>((resolve) => {
        if (o.animate === false || o.from === undefined) settle(to, resolve);
        else play(o.from, to, resolve, interrupted);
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
