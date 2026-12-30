import { parse } from "yaml";
import raw from "./en.yaml?raw";

export const SYSTEMS = ["mac", "win", "linux"] as const;
export const DISTROS = ["ubuntu", "debian", "fedora", "arch"] as const;

/** Where a command is typed: the reader's own terminal, one of the two small machines, Docker Desktop, or a named window. */
export type At = "host" | "cp" | "worker" | "both" | "dd" | "ps" | "admin" | "ubuntu";

/** Shown only for these systems, or these Linux distributions (names with spaces between them). */
export interface For {
  os?: string;
  distro?: string;
}

/** One part of a step. It has one of the kinds: p, list, numbered, run, see, shot, windows, help. */
export interface Block extends For {
  p?: string;
  list?: string[];
  numbered?: string[];
  run?: string[];
  at?: At;
  /** What came back when the commands ran. */
  see?: string;
  /** The name of one of the guide's pictures. */
  shot?: string;
  /** Two terminal windows, drawn: `marked` reads their text. */
  windows?: { name: "cp" | "worker"; text: string }[];
  legend?: string[];
  help?: Block[];
}

export interface Step extends For {
  title: string;
  blocks: Block[];
}

/** A square around a part of a picture, and where its number stands; both in the picture's own pixels. */
export interface Mark {
  box: [number, number, number, number];
  from: [number, number];
  text: string;
}

export interface Picture {
  alt: string;
  /** The widest it is drawn, in CSS pixels. */
  width: number;
  marks: Mark[];
}

export interface Way {
  id: "clicks" | "commands" | "build";
  title: string;
  lead?: Block[];
  steps: Step[];
  /** What comes after the steps. */
  after: { title: string; blocks?: Block[]; rows?: Step[] }[];
}

export const guide = parse(raw) as { ways: Way[]; pictures: Record<string, Picture> };

/** Every block of the guide, with the readers who see it: a block takes its step's limits, and adds its own. */
export function* blocksOf({ ways }: { ways: Way[] }): Generator<{ block: Block } & For> {
  function* walk(blocks: Block[] | undefined, up: For): Generator<{ block: Block } & For> {
    for (const block of blocks ?? []) {
      const own = { os: block.os ?? up.os, distro: block.distro ?? up.distro };
      yield { block, ...own };
      yield* walk(block.help, own);
    }
  }
  for (const w of ways) {
    yield* walk(w.lead, {});
    for (const s of w.steps) yield* walk(s.blocks, s);
    for (const a of w.after) {
      yield* walk(a.blocks, {});
      for (const r of a.rows ?? []) yield* walk(r.blocks, r);
    }
  }
}

/** The arrow from a mark's number to its square: it ends at the closest point of the square, `tip`, between two barbs. */
export function arrow({ box, from }: Pick<Mark, "box" | "from">, width: number) {
  const pad = width * 0.005;
  const square = { x: box[0] - pad, y: box[1] - pad, x2: box[2] + pad, y2: box[3] + pad };
  const [fx, fy] = from;
  const [cx, cy] = [Math.min(Math.max(fx, square.x), square.x2), Math.min(Math.max(fy, square.y), square.y2)];
  const far = Math.hypot(cx - fx, cy - fy) || 1;
  const [ux, uy] = [(cx - fx) / far, (cy - fy) / far];
  const tip = [cx - ux * width * 0.004, cy - uy * width * 0.004] as const;
  const long = width * 0.026;
  const barb = (side: 1 | -1) => [tip[0] - long * (ux * 0.86 - side * uy * 0.5), tip[1] - long * (uy * 0.86 + side * ux * 0.5)] as const;
  return { square, tip, barbs: [barb(1), barb(-1)] as const };
}

export type Part = { text: string } | { hidden: true } | { n: number; parts: Part[] };

/** The text of a drawn window: `{1|text}` is a numbered box, and `~~` stands for a secret that is not shown. */
export function marked(text: string): Part[] {
  const plain = (s: string): Part[] => s.split(/(~~)/).filter(Boolean).map((x) => (x === "~~" ? { hidden: true } : { text: x }));
  return text.split(/(\{\d\|[^}]*\})/).filter(Boolean).flatMap((x): Part[] => {
    const box = /^\{(\d)\|([^}]*)\}$/.exec(x);
    return box ? [{ n: Number(box[1]), parts: plain(box[2]!) }] : plain(x);
  });
}
