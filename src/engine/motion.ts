import type { Animator } from "./scene";
import { MAX_STEP_MS, type Phase, type PhaseAction } from "./timeline";

/*
 * Web Animations keyframes for each phase action. Only `transform` and `opacity` are animated, so every
 * phase stays on the compositor. Actor groups pivot on their base (`transform-box: fill-box;
 * transform-origin: center bottom` in scene.css), so they must not carry a `transform` attribute of
 * their own: a CSS transform from an animation replaces it. Position children instead (the primitives
 * in shapes.ts already draw in absolute coordinates).
 *
 * Fills hold the end of a phase only until the runner releases the actor (`finish`), which it does in the
 * same task as `render(actors, state)`: after a phase, the script's render is the source of truth.
 * Opacity targets that render must match (so release causes no jump) are exported below.
 */

/** Opacity of a dimmed actor and of a terminating Pod. Use the same values in render / scene.css. */
export const DIM_OPACITY = 0.4;
export const TERMINATING_OPACITY = 0.55;

/**
 * Each action's `duration` in scene scripts' plans: a calm default of 560ms, short pop-ins, and a Pod's 940ms fall
 * (480ms drop, 460ms squash). Values and curves are tabled in docs/visual-vocabulary.md ("Motion").
 */
export const ACTION_MS: Record<PhaseAction, number> = {
  enter: 940,
  ready: 520,
  terminate: 560,
  remove: 560,
  pulse: 560,
  show: 560,
  hide: 420,
  dim: 420,
  undim: 420,
  stamp: 400,
};

/** Sequential beats in a plan start this long after the previous beat ends, so each reads on its own. */
export const BEAT_GAP_MS = 120;

/**
 * Reduced motion: every action becomes an opacity change of this length. Phases keep their order and relative spacing,
 * but the runner (scene.ts) scales their `at` so that a whole step ends within REDUCED_STEP_MS.
 */
export const REDUCED_MS = 150;
export const REDUCED_STEP_MS = 1200;

/** Falling: slow at the top, fastest on landing. */
const GRAVITY = "cubic-bezier(.55,0,1,.45)";
/** Settling after an impact or into place. */
const EASE_OUT = "cubic-bezier(.2,.8,.2,1)";
/** The default tween: cubic in-out. */
const IN_OUT = "cubic-bezier(.65,0,.35,1)";
const OVERSHOOT = "cubic-bezier(.34,1.56,.64,1)";

/*
 * A Pod's fall, as fractions of the enter phase: the drop lands at 480ms of 940, opacity is full within the first 40%
 * of the drop, and the squash (stretch, a smaller squash, rest) takes the remaining 460ms in shrinking swings.
 */
const ENTER = { land: 480 / 940, opaque: (0.4 * 480) / 940, stretch: 630 / 940, rebound: 790 / 940 };
/** Opacity is full by this fraction of a pop-in or a reveal, so the eye has the object before it settles. */
const OPAQUE_BY = 0.4;

/*
 * Keyframes that carry their own `easing` (one curve per segment, Web Animations) run under a linear effect easing;
 * the others use the effect easing given beside them. Opacity and transform keyframes at the same offset are written
 * separately where they need different curves: each property interpolates only between keyframes that set it.
 *
 * Single-keyframe lists, and opacity lists without an offset 0, use an implicit "from": the animation starts at the
 * actor's current value, so a phase never snaps an actor to a guessed start before moving it.
 */
const FULL: Record<PhaseAction, { keyframes: Keyframe[]; easing: string }> = {
  // Fall in from above on a gravity curve, then a damped squash on landing.
  enter: {
    keyframes: [
      { offset: 0, opacity: 0, easing: "linear" },
      { offset: 0, transform: "translateY(-40px) scale(1, 1)", easing: GRAVITY },
      { offset: ENTER.opaque, opacity: 1 },
      // Two keyframes at the landing: the Pod keeps its shape all the way down and squashes on impact.
      { offset: ENTER.land, transform: "translateY(0) scale(1, 1)" },
      { offset: ENTER.land, transform: "translateY(0) scale(1.08, 0.88)", easing: EASE_OUT },
      { offset: ENTER.stretch, transform: "translateY(0) scale(0.97, 1.04)", easing: EASE_OUT },
      { offset: ENTER.rebound, transform: "translateY(0) scale(1.01, 0.99)", easing: EASE_OUT },
      { offset: 1, opacity: 1, transform: "translateY(0) scale(1, 1)" },
    ],
    easing: "linear",
  },
  // Pop on the status light (the light turns green through render; the ring is drawn by the script).
  ready: {
    keyframes: [{ transform: "scale(1)" }, { transform: "scale(1.45)", offset: 0.4 }, { transform: "scale(1)" }],
    easing: EASE_OUT,
  },
  // Fade towards the terminating look; the class change comes from render after the phase.
  terminate: { keyframes: [{ opacity: TERMINATING_OPACITY }], easing: IN_OUT },
  // Lift and fade.
  remove: { keyframes: [{ opacity: 0, transform: "translateY(-18px)" }], easing: IN_OUT },
  // Brief scale on the owner link while the controller acts.
  pulse: {
    keyframes: [{ transform: "scale(1)" }, { transform: "scale(1.06)", offset: 0.45 }, { transform: "scale(1)" }],
    easing: IN_OUT,
  },
  // A reveal of a hidden actor: fade in early and rise 6px into place. (One already in view: SHOW_IN_VIEW.)
  show: {
    keyframes: [
      { offset: 0, opacity: 0, transform: "translateY(6px)", easing: IN_OUT },
      { offset: OPAQUE_BY, opacity: 1 },
      { offset: 1, opacity: 1, transform: "translateY(0)" },
    ],
    easing: "linear",
  },
  hide: { keyframes: [{ opacity: 0 }], easing: IN_OUT },
  dim: { keyframes: [{ opacity: DIM_OPACITY }], easing: IN_OUT },
  undim: { keyframes: [{ opacity: 1 }], easing: IN_OUT },
  // Pop in from 30% with an overshoot, like a rubber stamp; fully visible early.
  stamp: {
    keyframes: [
      { offset: 0, opacity: 0, easing: "linear" },
      { offset: 0, transform: "scale(0.3)", easing: OVERSHOOT },
      { offset: OPAQUE_BY, opacity: 1 },
      { offset: 1, opacity: 1, transform: "scale(1)" },
    ],
    easing: "linear",
  },
};

/**
 * `show` on an actor that is already in view (a terminating Pod coming back, the Deployment's template restored on a
 * rewind): the rise would first drop it 6px, so it only brings the opacity up from where it is. The fade starts at the
 * actor's current opacity (an implicit "from"), so its curve is the effect easing, cubic in-out.
 */
const SHOW_IN_VIEW: Keyframe[] = [
  { offset: OPAQUE_BY, opacity: 1 },
  { offset: 1, opacity: 1 },
];

/** No translation or scaling: the same beat as a short opacity change, so order stays visible. */
const REDUCED: Record<PhaseAction, Keyframe[]> = {
  enter: [{ opacity: 0 }, { opacity: 1 }],
  ready: [{ opacity: 0.35 }, { opacity: 1 }],
  terminate: [{ opacity: TERMINATING_OPACITY }],
  remove: [{ opacity: 0 }],
  pulse: [{ opacity: 1 }, { opacity: 0.55, offset: 0.5 }, { opacity: 1 }],
  show: [{ opacity: 1 }],
  hide: [{ opacity: 0 }],
  dim: [{ opacity: DIM_OPACITY }],
  undim: [{ opacity: 1 }],
  stamp: [{ opacity: 0 }, { opacity: 1 }],
};

/** Animations started per actor (including those on its status light), until the actor is released. */
const running = new WeakMap<SVGGElement, Set<Animation>>();

function target(el: SVGGElement, phase: Phase): Element {
  if (phase.action === "ready") return el.querySelector(".status-light") ?? el;
  return el;
}

export const waapiAnimator: Animator = {
  play(el, phase, reduced) {
    const node = target(el, phase);
    if (typeof node.animate !== "function") return null;
    const inView = phase.action === "show" && !el.hasAttribute("data-hidden");
    const keyframes = reduced ? REDUCED[phase.action] : inView ? SHOW_IN_VIEW : FULL[phase.action].keyframes;
    const duration = reduced ? REDUCED_MS : Math.min(Math.max(phase.duration, 0), MAX_STEP_MS);
    const anim = node.animate(keyframes, {
      duration,
      easing: reduced ? "linear" : inView ? IN_OUT : FULL[phase.action].easing,
      fill: "forwards",
    });
    let set = running.get(el);
    if (!set) running.set(el, (set = new Set()));
    set.add(anim);
    return anim;
  },

  /** Jumps every animation of the actor to its end and drops the fills. Render the settled state right after. */
  finish(el) {
    const set = running.get(el);
    if (!set) return;
    running.delete(el);
    for (const anim of set) {
      try {
        anim.finish();
      } catch {
        // finish() throws only for infinite or zero-rate animations; cancel below still drops it.
      }
      anim.cancel();
    }
  },
};
