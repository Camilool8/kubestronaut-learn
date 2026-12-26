import { createTweenAnimator, pivotOf, REDUCED_MS, REDUCED_STEP_MS, UNSEEN } from "./motion";
import { report } from "./report";
import { MAX_STEP_MS, sortTimeline, timelineEnd, type Phase, type Timeline } from "./timeline";
import { createLoop, REST, restingOf, setResting, type Loop, type Props } from "./tween";

export { restingOf };

/**
 * A lesson's scene. `render` is a pure state-to-DOM function and the source of truth: the runner calls it
 * with the start state, after every phase (with the reduced state) and with the settled target. It must be
 * idempotent and record every actor's opacity with `setOpacity` (and any move with `place`), never writing
 * `opacity`, `transform` or `display` itself and never removing nodes: render records where each actor rests, the
 * engine owns what is on screen. A hidden actor carries `data-hidden`, which the page reads (an actor's caption is
 * listed only while the actor is shown). tests/unit/lesson-contract.test.ts holds every lesson to this.
 * `view` says the same without the DOM: the camera frames a state from it (bounds.ts contentOf) and the caption list
 * follows it. `render` and `view` must agree (the contract test checks it): `data-hidden` exactly when `o` is 0, a
 * placed actor's `at`, and a sticker's sub lines.
 */
export interface SceneScript<S> {
  /** Keys `build` reads from `labels`; the lesson's en.yaml `sceneLabels` must define every one. */
  labelKeys: readonly string[];
  /** Placeholders `build` / `render` fill in a label, e.g. `{ stamp: ["n"] }` for "rev {n}". */
  labelParams?: Readonly<Record<string, readonly string[]>>;
  /** Draws the scene into `root`. `labels` is the lesson's `sceneLabels`: scene text is copy, not code. */
  build(root: SVGGElement, labels: Record<string, string>): Map<string, SVGGElement>;
  render(actors: Map<string, SVGGElement>, state: S): void;
  /** Every actor's resting look at `state`, as render records it; one entry per actor `build` returned. */
  view(state: S): Record<string, ActorView>;
  plan(from: S, to: S): Timeline;
  /**
   * `plan` can go between any two states, not only neighbouring steps: a click that arrives mid-play goes straight from
   * what is on screen to its target, without passing through the steps between (storyboard.ts pictures).
   */
  free?: boolean;
  /** The camera keeps one frame that holds every step, so nothing but the scene moves. */
  still?: boolean;
  reduce(state: S, phase: Phase): S;
  /**
   * Runtime effects that are not actors (builders.ts `flow` beads, a `spot` highlight): called with every phase event
   * (the phase and the reduced state) and every `(null, state)` event, before the page's listeners. Start them on
   * `fx.loop` (the scene's own tween loop) in `fx.root`, and pass `fx.reduced` on. A played step leaves running effects
   * alone (the hook decides what to stop); a jump (a show without `from`, or `animate: false`) and the scene's end stop
   * every effect started on `fx.loop`, at once, before the jump's settled event reaches the hook. The build-time scene
   * (static.ts) never calls it.
   */
  effects?(fx: SceneEffects, phase: Phase | null, state: S): void;
}

/** What a scene's `effects` hook runs with. */
export interface SceneEffects {
  /** The scene's tween loop, as seen by effects: what is started on it stops with a jump and with the scene. */
  loop: Loop;
  /** The group `build` drew into (the scene's actors root). */
  root: SVGGElement;
  /** Whether the reader asks for reduced motion, read now. */
  reduced(): boolean;
}

/** An actor at a state, as `render` leaves it. */
export interface ActorView {
  /** Resting opacity (setOpacity); 0 is hidden. */
  o: number;
  /** Where `place` puts it, in tiles from where `build` drew it; omitted when it stays there. */
  at?: { x: number; y: number; z: number };
  /** Its sticker's sub lines, when render writes them (the drawn ones otherwise). */
  sub?: string[];
  /** Its sticker's title, when render writes it (shapes.ts stickerText; the drawn one otherwise). */
  title?: string;
  /** Whether it is lit (builders.ts lit). */
  lit?: boolean;
}

/**
 * Records the opacity an actor rests at (0 hides it). The one way `render` sets visibility: the engine eases the actor
 * there, and a hidden actor gets `data-hidden` at once, so the page never reads styles to know what the scene shows.
 */
export function setOpacity(el: SVGElement, opacity: number): void {
  setResting(el, { o: opacity });
  el.toggleAttribute("data-hidden", opacity === 0);
}

/** Records where an actor rests, in tiles from where `build` drew it (a `move` phase ends there). */
export function place(el: SVGGElement, at: { x: number; y: number; z: number }): void {
  setResting(el, { x: at.x, y: at.y, z: at.z });
}

/** How long an interrupted scene takes to ease from what is on screen to the new start's resting values. */
export const REST_MS = 180;

export interface Animator {
  /** Starts the phase's motion from the actor's current values; resolves when it ends or is halted; null: no motion. */
  play(el: SVGGElement, phase: Phase, reduced: boolean): Promise<void> | null;
  /** Stops the actor's motion where it is (its values stay on screen). */
  halt(el: SVGGElement): void;
  /**
   * Moves the actor to the resting values render recorded, over `ms` (0 snaps). `reduced`: place and scale snap, and
   * only the opacity eases.
   */
  rest(el: SVGGElement, ms: number, reduced?: boolean): Promise<void>;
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
   * `phase = null` event also fires when an interrupt moves the scene onto a new start state: treat null as "the
   * scene now shows (or is easing into) exactly this state".
   */
  onPhase(cb: PhaseListener<S>): () => void;
  /** The scene's tween loop, for runtime effects that move with the scene. */
  readonly loop: Loop;
  destroy(): void;
}

export interface SceneOptions {
  /** Defaults to a tween animator (motion.ts) on the scene's own loop; one without a `loop` gets a fresh loop. */
  animator?: Animator & { loop?: Loop };
  /** Read at every `show`, so a change of the OS setting mid-lesson is honoured. */
  reducedMotion?: () => boolean;
  /** Passed to `script.build`; the page gives the lesson's `sceneLabels`. */
  labels?: Record<string, string>;
  /** Run the script's `effects` hook (default true); the build-time scene turns it off. */
  effects?: boolean;
}

const NS = "http://www.w3.org/2000/svg";

function prefersReducedMotion(): boolean {
  return typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// report lives in a leaf module, so motion.ts, plan.ts and builders.ts can use it without importing this one.
export { report };

/**
 * The scene's loop as its effects see it: every node they add, run or snap is recorded (and dropped when they forget
 * it), so `stop()` can end them all at once (Loop.forget: their runs resolve, and each effect removes its own nodes).
 */
function effectsLoop(loop: Loop): Loop & { stop(): void } {
  const nodes = new Set<SVGGraphicsElement>();
  return {
    ...loop,
    add: (el, pivot) => (nodes.add(el), loop.add(el, pivot)),
    run: (el, segs) => (nodes.add(el), loop.run(el, segs)),
    snap: (el, p) => (nodes.add(el), loop.snap(el, p)),
    forget: (el) => (nodes.delete(el), loop.forget(el)),
    // The loop is the scene's: an effect ends what it started (forget), never the loop under every actor.
    setPaused() {
      if (import.meta.env.DEV) report(new Error("effects may not pause the scene's loop"));
    },
    destroy() {
      if (import.meta.env.DEV) report(new Error("effects may not destroy the scene's loop"));
    },
    stop() {
      for (const el of [...nodes]) loop.forget(el);
      nodes.clear();
    },
  };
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
  /** Phases each actor is still owed (not yet emitted): an actor owing none rests on what render recorded. */
  owes: Map<SVGGElement, number>;
  /**
   * Actors easing to rest, with the resting values they are heading for: from the start of a play, every actor whose
   * rest started a tween (it was off its resting values on screen), until a phase takes it over. An actor already at
   * rest is not in it.
   */
  easing: Map<SVGGElement, Props>;
  /** The rests the play started (and re-aimed): the play settles only after they end. */
  rests: Promise<unknown>[];
  /** Reduced motion, read once per play: the rests snap place and scale and ease only the opacity. */
  reduced: boolean;
  resolve: () => void;
}

/** How an actor that appears comes to rest: its place, when the view gives one, and its opacity. */
type Landing = { at?: { x: number; y: number; z: number }; o: number };

const PROPS = ["x", "y", "z", "o", "s", "sx", "sy"] as const;

const sameProps = (a: Props, b: Props) =>
  a.x === b.x && a.y === b.y && a.z === b.z && a.o === b.o && a.s === b.s && a.sx === b.sx && a.sy === b.sy;

/**
 * The one clock. Phases start at their `at` (setTimeout for gaps); each phase completes when its motion's promise
 * settles. Events are emitted strictly in timeline order: phase i waits for phases before it. After each phase the
 * runner renders the reduced state, and every actor that owes no more phases and is not easing rests on it at once.
 *
 * Interrupts: every `show` bumps a generation counter. Callbacks of an older generation do nothing, so an
 * interrupted show never emits after the new call starts. The interrupted run's timers are cleared and its promise
 * resolved; its actors stop where they are on screen. A jump (or a show without `from`) halts every actor, renders the
 * target and snaps to it. A played step after an interrupt renders `from` and eases every actor from what is on screen
 * to `from`'s resting values over REST_MS, while its phases start (a phase takes its actor over from where it is); it
 * emits `(null, from)` synchronously so the facts and highlight never contradict the scene. A played step with
 * nothing to interrupt eases the same way: a no-op when the scene already shows `from`, and no snap when the page
 * plays from a step the scene never showed (Next pressed twice before the first step's play began).
 * No `show` promise rejects: a script error is reported and the scene jumps to the target. A plan longer than
 * MAX_STEP_MS is reported the same way and still plays.
 *
 * Reduced motion: every phase is a REDUCED_MS opacity change (the animator's part), and the runner scales every `at`
 * by one factor, min(1, (REDUCED_STEP_MS - REDUCED_MS) / last at), so the step keeps its order and spacing and ends
 * within REDUCED_STEP_MS. Phase events still carry the plan's own phases.
 */
export function createScene<S>(svg: SVGSVGElement, script: SceneScript<S>, opts: SceneOptions = {}): SceneHandle<S> {
  const animator = opts.animator ?? createTweenAnimator();
  // The scene owns (and destroys) its loop unless the caller passed an animator that brings one.
  const ownLoop = !opts.animator?.loop;
  const loop = animator.loop ?? createLoop();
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

  // Pivots are measured once, here (never per frame); one that cannot be measured yet (a hidden svg) is measured on
  // its actor's first phase.
  const unmeasured = new Set<Element>();
  const measure = (node: Element) => {
    const p = pivotOf(node);
    loop.add(node as SVGGraphicsElement, p ?? [0, 0]);
    if (!p) unmeasured.add(node);
  };
  const nodesOf = (el: SVGGElement) => [el, ...el.querySelectorAll(".status-light")];
  for (const el of actors.values()) nodesOf(el).forEach(measure);
  const measureLate = (el: SVGGElement) => {
    for (const node of nodesOf(el)) {
      if (!unmeasured.delete(node)) continue;
      const p = pivotOf(node);
      if (p) loop.add(node as SVGGraphicsElement, p);
      // Still empty with a box to read (not jsdom): it keeps scaling about [0, 0], far from its base. Once per node.
      else if (import.meta.env.DEV && typeof (node as SVGGraphicsElement).getBBox === "function") {
        const what = node === el ? "" : " status light";
        report(new Error(`scene: actor "${el.getAttribute("data-actor")}"${what} has an empty box at its first phase; it scales about [0, 0]`));
      }
    }
  };

  const fxLoop = effectsLoop(loop);
  const fx: SceneEffects = { loop: fxLoop, root, reduced: () => guard(reducedMotion) ?? false };
  const effects = opts.effects !== false && script.effects ? script.effects.bind(script) : null;

  const listeners = new Set<PhaseListener<S>>();
  let gen = 0;
  let run: Run | null = null;
  let destroyed = false;

  const paint = (state: S) => guard(() => script.render(actors, state));
  const halt = (el: SVGGElement) => guard(() => animator.halt(el));
  const rest = (el: SVGGElement, ms: number, reduced = false) => guard(() => animator.rest(el, ms, reduced));
  const haltAll = () => actors.forEach(halt);
  /**
   * Whether the actor (or its status light) is off its resting values on screen, within the loop's 0.01 rounding: a
   * rest to them starts a tween. Under reduced motion a rest eases only the opacity.
   */
  const offRest = (el: SVGGElement, reduced: boolean) =>
    nodesOf(el).some((node) => {
      const [p, q] = [loop.props(node as SVGGraphicsElement), node === el ? restingOf(el) : REST];
      return (reduced ? (["o"] as const) : PROPS).some((k) => Math.abs(p[k] - q[k]) > 0.01);
    });
  /** A jump: everything stops (the effects too) and shows `to` at once. */
  const jump = (to: S, resolve: () => void) => {
    fxLoop.stop();
    haltAll();
    paint(to);
    for (const el of actors.values()) rest(el, 0);
    emit(null, to);
    resolve();
  };
  /**
   * After a render inside a play, for every actor that owes no more phases: one still easing from the play's start (in
   * `easing`: it was off its resting values then, and no phase has taken it over) keeps easing over REST_MS, re-aimed if
   * render moved its resting values, so an interrupted actor eases rather than snaps; any other (one a phase played, or
   * one already at rest when the play started) rests on what render recorded, at once.
   */
  const settleIdle = (r: Run) => {
    for (const el of actors.values()) {
      if ((r.owes.get(el) ?? 0) > 0) continue;
      const heading = r.easing.get(el);
      if (!heading) {
        rest(el, 0);
        continue;
      }
      const now = restingOf(el);
      if (!sameProps(heading, now)) {
        r.easing.set(el, now);
        const p = rest(el, REST_MS, r.reduced);
        if (p) r.rests.push(p);
      }
    }
  };
  /** Stops early when a listener starts a new show: the remaining listeners must not get a stale event. */
  const emit = (phase: Phase | null, state: S) => {
    const g = gen;
    if (effects) guard(() => effects(fx, phase, state));
    for (const cb of [...listeners]) {
      if (gen !== g) return;
      guard(() => cb(phase, state));
    }
  };

  /**
   * How each actor that appears during a plan comes to rest: its place and opacity once the phase that shows it has
   * been reduced. The state a phase carries is painted when it ends, so without this an actor that starts to appear
   * before then fades in at its old place, at full opacity, and jumps to the right ones at its end.
   */
  function landings(from: S, timeline: Timeline): Map<Phase, Landing> {
    const out = new Map<Phase, Landing>();
    const start = script.view(from);
    const hidden = new Map<string, boolean>();
    let state = from;
    for (const phase of timeline) {
      state = script.reduce(state, phase);
      const { actor, action } = phase;
      const away = hidden.get(actor) ?? !((start[actor]?.o ?? 0) > 0);
      const leaves = action === "hide" || action === "remove";
      if (away && !leaves && action !== "move") {
        const want = script.view(state)[actor];
        if (want && want.o > 0) out.set(phase, { o: want.o, ...(want.at ? { at: { x: want.at.x, y: want.at.y, z: want.at.z } } : {}) });
      }
      hidden.set(actor, leaves);
    }
    return out;
  }

  /** Ends the run in progress (no more timers or events; its actors stay where they are); true if there was one. */
  function stop(): boolean {
    gen++;
    const r = run;
    run = null;
    if (!r) return false;
    for (const t of r.timers) clearTimeout(t);
    r.resolve();
    return true;
  }

  /** `interrupted`: a run was just stopped, so the scene eases to `from` and listeners must hear it at once. */
  function play(from: S, to: S, resolve: () => void, interrupted: boolean): void {
    const my = gen;
    const live = () => gen === my;
    const r: Run = { timers: new Set(), owes: new Map(), easing: new Map(), rests: [], reduced: false, resolve };
    run = r;
    const fail = (err: unknown) => {
      report(err);
      if (!live()) return;
      stop();
      jump(to, resolve);
    };

    try {
      const reduced = guard(reducedMotion) ?? false;
      const timeline = sortTimeline(script.plan(from, to));
      const end = timelineEnd(timeline);
      if (end > MAX_STEP_MS) report(new RangeError(`scene plan runs ${end}ms, over MAX_STEP_MS (${MAX_STEP_MS}ms)`));
      const lastAt = Math.max(0, ...timeline.map((p) => p.at));
      const pace = reduced && lastAt > 0 ? Math.min(1, (REDUCED_STEP_MS - REDUCED_MS) / lastAt) : 1;
      for (const phase of timeline) {
        const el = actors.get(phase.actor);
        if (el) r.owes.set(el, (r.owes.get(el) ?? 0) + 1);
      }
      const landing = guard(() => landings(from, timeline)) ?? new Map<Phase, Landing>();
      haltAll();
      paint(from);
      // Ease from what is on screen to `from`: after an interrupt, or when the page plays from a step the scene never
      // showed (Next pressed again before the last step's play began). When the scene already shows `from`, every
      // actor is at its resting values and this does nothing. Only an actor this starts a tween on is easing.
      r.reduced = reduced;
      for (const el of actors.values()) {
        const target = restingOf(el);
        if (offRest(el, reduced)) r.easing.set(el, target);
        // One that had only begun to appear fades out where it is, instead of sliding back to where it was hidden.
        const { x, y, z, o } = loop.props(el);
        const leaving = target.o === 0 && o > UNSEEN;
        if (leaving) place(el, { x, y, z });
        const p = rest(el, REST_MS, reduced);
        if (leaving) place(el, target);
        if (p) r.rests.push(p);
      }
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
          r.easing.delete(el); // the phase takes the actor over from where it is
          measureLate(el);
          const land = landing.get(phase);
          if (land?.at) {
            // It appears where it belongs, not where it last was. One still fading out from there travels instead.
            place(el, land.at);
            if (loop.props(el).o <= UNSEEN) loop.snap(el, land.at);
          }
          // One that leaves in the middle of its way (after an interrupt) fades where it is.
          if (phase.action === "hide" || phase.action === "remove") {
            const { x, y, z } = loop.props(el);
            place(el, { x, y, z });
          }
          const motion = guard(() => animator.play(el, land && land.o < 1 ? { ...phase, o: land.o } : phase, reduced));
          if (motion) motion.then(done, done);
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
            if (el) r.owes.set(el, (r.owes.get(el) ?? 1) - 1);
            state = script.reduce(state, phase);
            paint(state);
            settleIdle(r);
            emit(phase, state);
          });
      }
      // The step settles when its last phase has been emitted and the rests the play started have ended (a step can
      // end inside REST_MS after an interrupt).
      chain
        .then(() => Promise.allSettled(r.rests))
        .then(() => {
          if (!live()) return;
          run = null;
          paint(to);
          settleIdle(r);
          emit(null, to);
          resolve();
        })
        .catch(fail);
    } catch (err) {
      fail(err);
    }
  }

  return {
    show(to, o = {}) {
      if (destroyed) return Promise.resolve();
      // The interrupted run's actors stay where they are; the jump or play below takes them from there.
      const interrupted = stop();
      return new Promise<void>((resolve) => {
        if (o.animate === false || o.from === undefined) jump(to, resolve);
        else play(o.from, to, resolve, interrupted);
      });
    },
    onPhase(cb) {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    loop,
    destroy() {
      if (destroyed) return;
      stop();
      fxLoop.stop();
      haltAll();
      destroyed = true;
      listeners.clear();
      if (ownLoop) loop.destroy();
    },
  };
}
