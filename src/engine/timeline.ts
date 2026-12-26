import type { Pt3 } from "./tween";

/** What a phase does to its actor. The motion for each lives in motion.ts (PRESETS). */
export type PhaseAction =
  | "enter"
  | "ready"
  | "terminate"
  | "remove"
  | "pulse"
  | "show"
  | "hide"
  | "dim"
  | "undim"
  | "stamp"
  | "move"
  | "shake"
  | "hop";

/**
 * One beat of a step: `actor` starts `action` at `at` ms after the step starts and runs for `duration` ms. A `move`
 * travels to `to` (tiles, offsets from where `build` drew the actor), through `path` or lifted by `arc` on the way;
 * the script's render then `place`s the actor there. With `to.s` it also scales on the way, for an actor that hands over
 * to a smaller drawing of the same thing: render then hides it (an actor never rests scaled).
 */
export interface Phase {
  at: number;
  actor: string;
  action: PhaseAction;
  duration: number;
  to?: { x: number; y: number; z: number; s?: number };
  path?: Pt3[];
  arc?: number;
  /**
   * The opacity a `show`, `enter`, `stamp`, `dim`, `undim` or `move` ends at, when it is not the action's own (motion.ts
   * PRESETS). The runner fills it in for an actor that arrives dimmed.
   */
  o?: number;
  /**
   * The state change this beat makes: fields of the lesson's state and their new values. A scene written as a
   * storyboard (storyboard.ts) reduces a phase by applying it; other scenes leave it out.
   */
  set?: Readonly<Record<string, unknown>>;
}

export type Timeline = Phase[];

/** No step's plan may run longer than this (a scene never moves for more than 8s; the camera's moves come on top). */
export const MAX_STEP_MS = 8000;

/** Copy sorted by `at`; phases with equal `at` keep their order (Array.prototype.sort is stable). */
export function sortTimeline(t: Timeline): Timeline {
  return [...t].sort((a, b) => a.at - b.at);
}

/** When the last phase ends; 0 for an empty timeline. */
export function timelineEnd(t: Timeline): number {
  return t.reduce((end, p) => Math.max(end, p.at + p.duration), 0);
}
