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

/** Suggested `duration` per action for scene scripts' plans (all within 200-450ms). */
export const ACTION_MS: Record<PhaseAction, number> = {
  enter: 450,
  ready: 300,
  terminate: 300,
  remove: 350,
  pulse: 400,
  show: 250,
  hide: 250,
  dim: 250,
  undim: 250,
  stamp: 350,
};

/** Reduced motion: every action becomes an opacity change of this length, at the same `at`. */
export const REDUCED_MS = 150;

const EASE_OUT = "cubic-bezier(.2,.8,.2,1)";
const OVERSHOOT = "cubic-bezier(.34,1.56,.64,1)";

/*
 * Single-keyframe lists use an implicit "from": the animation starts at the actor's current value, so a
 * phase never snaps an actor to a guessed start before moving it.
 */
const FULL: Record<PhaseAction, { keyframes: Keyframe[]; easing: string }> = {
  // Drop in from above, squash on landing, settle.
  enter: {
    keyframes: [
      { opacity: 0, transform: "translateY(-28px) scale(1, 1)" },
      { opacity: 1, transform: "translateY(0) scale(1.06, 0.9)", offset: 0.62 },
      { transform: "translateY(0) scale(0.98, 1.03)", offset: 0.82 },
      { opacity: 1, transform: "translateY(0) scale(1, 1)" },
    ],
    easing: EASE_OUT,
  },
  // Pop on the status light (the light turns green through render; the ring is drawn by the script).
  ready: {
    keyframes: [{ transform: "scale(1)" }, { transform: "scale(1.45)", offset: 0.4 }, { transform: "scale(1)" }],
    easing: EASE_OUT,
  },
  // Fade towards the terminating look; the class change comes from render after the phase.
  terminate: { keyframes: [{ opacity: TERMINATING_OPACITY }], easing: EASE_OUT },
  // Lift and fade.
  remove: { keyframes: [{ opacity: 0, transform: "translateY(-18px)" }], easing: EASE_OUT },
  // Brief scale on the owner link while the controller acts.
  pulse: {
    keyframes: [{ transform: "scale(1)" }, { transform: "scale(1.06)", offset: 0.45 }, { transform: "scale(1)" }],
    easing: EASE_OUT,
  },
  show: { keyframes: [{ opacity: 1 }], easing: EASE_OUT },
  hide: { keyframes: [{ opacity: 0 }], easing: EASE_OUT },
  dim: { keyframes: [{ opacity: DIM_OPACITY }], easing: EASE_OUT },
  undim: { keyframes: [{ opacity: 1 }], easing: EASE_OUT },
  // Scale in from slightly large, with a small overshoot, like a rubber stamp.
  stamp: {
    keyframes: [
      { opacity: 0, transform: "scale(1.5)" },
      { opacity: 1, transform: "scale(1)" },
    ],
    easing: OVERSHOOT,
  },
};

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
    const keyframes = reduced ? REDUCED[phase.action] : FULL[phase.action].keyframes;
    const duration = reduced ? REDUCED_MS : Math.min(Math.max(phase.duration, 0), MAX_STEP_MS);
    const anim = node.animate(keyframes, {
      duration,
      easing: reduced ? "linear" : FULL[phase.action].easing,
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
