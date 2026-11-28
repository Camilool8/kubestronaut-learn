import type { Pt } from "./iso";

/**
 * The engine's one number formatter. Every coordinate the engine writes into SVG markup (paths, transforms, the
 * static scene's viewBox) goes through these, so a drawing has two decimals everywhere and never a "-0".
 */

/** `n` rounded to 0.01, symmetrically (so -p mirrors p), with no negative zero. */
export const r2 = (n: number): number => (Math.sign(n) * Math.round(Math.abs(n) * 100)) / 100 || 0;

/** `r2(n)` as an attribute string. */
export const num2 = (n: number): string => String(r2(n));

/** A closed polyline through screen points, two decimals. */
export function ringPath(pts: readonly Pt[]): string {
  return `M${pts.map((p) => `${num2(p[0])} ${num2(p[1])}`).join("L")}Z`;
}
