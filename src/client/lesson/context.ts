/*
 * What every part of the lesson runtime shares: the lesson's context (its root, definition, templates, layout and
 * the one AbortSignal its listeners and observers go with) and the card contract. The controller (controller.ts) is
 * the one writer of the current step; each card follows it through update() and ends with destroy().
 */
import type { LessonDef } from "../../lessons/define";

/** Helpers FirstPaint.astro defines on the root. */
export type LessonRoot = HTMLElement & { ksFallback?: () => void };

/** The page's layout as the lesson reads it: one matchMedia(RAIL_LAYOUT), read on demand and on change. */
export interface LessonLayout {
  /** The rail layout (layout-queries.ts RAIL_LAYOUT): 900px and wider, the step card and code in the rail. */
  rail(): boolean;
  /** Runs `fn` when the window enters or leaves the rail layout, until the lesson ends. */
  onChange(fn: (rail: boolean) => void): void;
}

export interface LessonCtx {
  root: LessonRoot;
  def: LessonDef<unknown>;
  total: number;
  tpl: { announce: string; limit: string; floor: string; item: string; sep: string };
  /** Aborted when the lesson ends (controller.destroy): every listener is added with it, every observer ends on it. */
  signal: AbortSignal;
  reduceMotion(): boolean;
  layout: LessonLayout;
}

/** A step change as the cards see it: the step it came from, whether it plays, and whether it is the first render. */
export interface StepChange {
  from: number;
  animate: boolean;
  first: boolean;
}

export interface Card {
  el?: HTMLElement;
  update(n: number, change: StepChange): void;
  destroy(): void;
}

export type CardFactory = (ctx: LessonCtx) => Card;

const owners = new WeakMap<AbortSignal, AbortController>();

/** A new lesson's signal; endLesson(signal) aborts it. */
export function lessonSignal(): AbortSignal {
  const c = new AbortController();
  owners.set(c.signal, c);
  return c.signal;
}

/**
 * Aborts a signal from lessonSignal: every listener and observer registered with it goes. Throws on any other signal:
 * nothing here could abort it, so the lesson's listeners would silently outlive it.
 */
export function endLesson(signal: AbortSignal): void {
  const owner = owners.get(signal);
  if (!owner) throw new Error("endLesson: the signal does not come from lessonSignal()");
  owner.abort();
}

/**
 * Disconnects `observer` when the lesson ends. Called after the lesson has ended, it disconnects in a microtask, after
 * the caller's `untilEnd(signal, observer).observe(...)` on the same line.
 */
export function untilEnd<T extends { disconnect(): void }>(signal: AbortSignal, observer: T): T {
  if (signal.aborted) queueMicrotask(() => observer.disconnect());
  else signal.addEventListener("abort", () => observer.disconnect(), { once: true });
  return observer;
}

export const all = <T extends Element>(root: ParentNode, sel: string) => [...root.querySelectorAll<T>(sel)];

/** The fallback reading (every step shown, the build-time scene) is final: nothing may step or redraw it again. */
export const fellBack = (root: HTMLElement): boolean => root.hasAttribute("data-fallback");
