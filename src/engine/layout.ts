/*
 * Placing things the way they look. The grid's axes run diagonally on screen, so a scene laid out in x and y is hard to
 * picture; these place a block by how far right and how far down it stands from the scene's centre, as the reader
 * sees it. Every picture of a scene is drawn about the same centre, so the camera can hold still.
 */
import type { Pt3 } from "./tween";

export type Offset = [number, number];
export type Size = { w: number; d: number; h: number };
export type Box = Size & { x: number; y: number; z: number };

/** The point every picture is drawn about, on both axes. */
export const CENTRE = 5;

/** A block whose centre stands `across` tiles to the right and `down` tiles below the centre, as seen on screen, at `z`. */
export const seen = (across: number, down: number, { w, d, h }: Size, z = 0): Box => ({
  x: CENTRE + (down + across) / 2 - w / 2,
  y: CENTRE + (down - across) / 2 - d / 2,
  z,
  w,
  d,
  h,
});

/** A block's top corners as they look: the leftmost, the rightmost, the one at the back and the one in front. */
export const leftOf = (b: Box): Pt3 => [b.x, b.y + b.d, b.z + b.h];
export const rightOf = (b: Box): Pt3 => [b.x + b.w, b.y, b.z + b.h];
export const backOf = (b: Box): Pt3 => [b.x, b.y, b.z + b.h];
export const frontOf = (b: Box): Pt3 => [b.x + b.w, b.y + b.d, b.z + b.h];
