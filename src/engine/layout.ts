/*
 * Placing things the way they look. The grid's axes run diagonally on screen, so a scene laid out in x and y is hard to
 * picture; these place a block by how far right and how far down it stands from the scene's centre, as the reader
 * sees it. Every picture of a scene is drawn about the same centre, so the camera can hold still.
 */
import { rimPoint } from "./iso";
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

/** A block's top corners as they look, on its rounded rim: the leftmost, the rightmost, the back one and the front one. */
export const leftOf = (b: Box): Pt3 => rimPoint(b, "left");
export const rightOf = (b: Box): Pt3 => rimPoint(b, "right");
export const backOf = (b: Box): Pt3 => rimPoint(b, "back");
export const frontOf = (b: Box): Pt3 => rimPoint(b, "front");
