/*
 * Build time only: a page's cover, the picture that goes with a shared link. Words on the left, a wordless scene on the
 * right, always dark, as the simulator's own cover is.
 *
 * The words are drawn as outlines, taken from the course's own font files. A picture of text would otherwise use
 * whatever fonts the building machine has, and GitHub's has not got ours.
 */
import plexSans400 from "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff?inline";
import plexSans600 from "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff?inline";
import opentype from "opentype.js";
import sharp from "sharp";
import { COVER } from "../curriculum/covers";
import type { LoadedLesson } from "../lessons/load";
import { artFile } from "./art";
import { staticScene } from "./static";

/** A font file, which the bundler hands over as a data: address. */
const font = (address: string) => opentype.parse(Uint8Array.from(atob(address.slice(address.indexOf(",") + 1)), (ch) => ch.charCodeAt(0)).buffer);
const fonts = { title: font(plexSans600), body: font(plexSans400) };
type Face = keyof typeof fonts;

const COLOR = { ground: "#101728", glow: "#24345f", text: "#e6ebf5", soft: "#b4bfd4", accent: "#8fb2fb", blue: "#6f9cf8", green: "#8fd6a8", yellow: "#e8c46a" };
const MARGIN = 72;
/** The words' column, and the box the scene is fitted in. */
const COLUMN = 548;
const ART = { x: 648, y: 64, w: 500, h: 502 };

interface Line {
  text: string;
  width: number;
}

const widthOf = (face: Face, text: string, size: number) => fonts[face].getAdvanceWidth(text, size);

/** Text broken into lines no wider than `max`, at spaces. */
export function wrap(face: Face, text: string, size: number, max: number): Line[] {
  const lines: Line[] = [];
  let now = "";
  for (const word of text.split(/\s+/)) {
    const next = now === "" ? word : `${now} ${word}`;
    if (now !== "" && widthOf(face, next, size) > max) {
      lines.push({ text: now, width: widthOf(face, now, size) });
      now = word;
    } else now = next;
  }
  if (now !== "") lines.push({ text: now, width: widthOf(face, now, size) });
  return lines;
}

/** One line of text as a path, its baseline at `y`. */
function draw(face: Face, text: string, size: number, x: number, y: number, fill: string): string {
  const missing = [...text].find((letter) => fonts[face].charToGlyphIndex(letter) === 0);
  if (missing) throw new Error(`cover: the font has no "${missing}", in "${text}"`);
  return `<path fill="${fill}" d="${fonts[face].getPath(text, x, y, size).toPathData(1)}"/>`;
}

export interface CoverWords {
  /** The small line over the title: where the page is in the course. */
  label: string;
  title: string;
  text: string;
}

/** The largest title size whose longest word fits the column and that takes at most `lines` lines. */
function titleSize(title: string): { size: number; lines: Line[] } {
  for (const [size, max] of [[76, 2], [68, 3], [60, 3], [54, 4], [48, 5], [44, 5]] as const) {
    const lines = wrap("title", title, size, COLUMN);
    if (lines.length <= max && lines.every((l) => l.width <= COLUMN)) return { size, lines };
  }
  throw new Error(`cover: the title "${title}" does not fit`);
}

/** The cover's words. Throws when they do not fit, so a build never publishes a cover with cut text. */
export function words({ label, title, text }: CoverWords): string {
  const head = titleSize(title);
  const body = wrap("body", text, 28, COLUMN);
  const lead = head.size * 1.12;
  const height = 30 + 22 + head.lines.length * lead + 22 + body.length * 39;
  // Centred in the space under the course's name.
  let y = 132 + (COVER.height - 132 - MARGIN * 0.75 - height) / 2;
  if (y < 128) throw new Error(`cover: the words of "${title}" do not fit`);
  const out = [draw("title", label, 25, MARGIN, y + 24, COLOR.accent)];
  y += 52;
  for (const l of head.lines) out.push(draw("title", l.text, head.size, MARGIN - head.size * 0.05, (y += lead) - head.size * 0.26, COLOR.text));
  y += 22;
  for (const l of body) out.push(draw("body", l.text, 28, MARGIN, (y += 39) - 10, COLOR.soft));
  return out.join("");
}

/** The course's mark and name, as in the page's top bar. */
function brand(): string {
  const first = "kubestronaut";
  const x = MARGIN + 46;
  return (
    `<g transform="translate(${MARGIN - 5} 55) scale(1.25)"><circle cx="16" cy="16" r="8.3" fill="none" stroke="${COLOR.blue}" stroke-width="1.8"/><circle cx="25.1" cy="6.9" r="3.2" fill="${COLOR.green}"/><circle cx="6.9" cy="25.1" r="2.1" fill="${COLOR.yellow}"/></g>` +
    draw("title", first, 28, x, 85, COLOR.text) +
    draw("title", "-learn", 28, x + widthOf("title", first, 28), 85, COLOR.accent)
  );
}

/** A few stars, always the same ones. */
const stars = Array.from({ length: 34 }, (_, i) => {
  const x = Math.round(((i * 0.7548776662 + 0.31) % 1) * COVER.width);
  const y = Math.round(((i * 0.5698402909 + 0.17) % 1) * COVER.height);
  return `<circle cx="${x}" cy="${y}" r="${i % 5 === 0 ? 1.7 : 1.1}" fill="#cfdcff" opacity="${0.18 + (i % 4) * 0.09}"/>`;
}).join("");

/** The parts of a selector list, or of what `:is()` holds. */
function parts(list: string): string[] {
  const out = [""];
  let depth = 0;
  for (const ch of list) {
    depth += ch === "(" ? 1 : ch === ")" ? -1 : 0;
    if (ch === "," && depth === 0) out.push("");
    else out[out.length - 1] += ch;
  }
  return out.map((s) => s.trim());
}
const withoutIs = (selector: string): string[] => {
  const is = /:is\(([^()]*)\)/.exec(selector);
  return is ? parts(is[1]!).flatMap((one) => withoutIs(selector.replace(is[0], () => one))) : [selector];
};

/**
 * A picture's stylesheet for the program that turns the cover into pixels. A browser knows `:is()` and `calc()`; librsvg
 * drops every rule that uses them, and the blocks come out black.
 */
export function plainCss(css: string): string {
  return css
    .replace(/([^{}]+)\{/g, (_, list: string) => `${parts(list).flatMap(withoutIs).join(",")}{`)
    .replace(/calc\(([^()]*)\)/g, (whole, sum: string) => {
      const px = sum.split("+").map((term) => term.split("*").reduce((n, f) => n * Number.parseFloat(f), 1));
      const total = px.reduce((a, b) => a + b, 0);
      if (!Number.isFinite(total)) throw new Error(`cover: cannot work out ${whole}`);
      return `${total}px`;
    });
}

/** An SVG file placed in the cover: fitted in the box, its middle on the box's middle. */
function placed(file: string): string {
  if (!file.includes("viewBox")) return file;
  return file.replace(/(<style>)([\s\S]*?)(<\/style>)/, (_, open: string, css: string, close: string) => open + plainCss(css) + close).replace("<svg ", `<svg x="${ART.x}" y="${ART.y}" width="${ART.w}" height="${ART.h}" preserveAspectRatio="xMidYMid meet" `);
}

/** A screenshot as a picture for the cover: a framed window that runs off the right edge. */
export async function screenshotArt(file: string): Promise<string> {
  const { width: w, height: h } = await sharp(file).metadata();
  const png = (await sharp(file).png().toBuffer()).toString("base64");
  const [x, y, tall] = [664, 118, 420];
  const wide = (tall * w!) / h!;
  return `<svg xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="shot"><rect x="${x}" y="${y}" width="${wide}" height="${tall}" rx="14"/></clipPath></defs><image x="${x}" y="${y}" width="${wide}" height="${tall}" href="data:image/png;base64,${png}" clip-path="url(#shot)"/><rect x="${x}" y="${y}" width="${wide}" height="${tall}" rx="14" fill="none" stroke="#5b6b92" stroke-width="2"/></svg>`;
}

/** The cover as a JPEG. `art` is a picture of artFile's kind, or a screenshot (drawn where it stands). */
export async function cover(text: CoverWords, art: string): Promise<Uint8Array<ArrayBuffer>> {
  const { width, height } = COVER;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<defs><radialGradient id="glow" cx="${ART.x + ART.w / 2}" cy="${ART.y + ART.h / 2}" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${COLOR.glow}"/><stop offset="1" stop-color="${COLOR.ground}"/></radialGradient></defs>` +
    `<rect width="${width}" height="${height}" fill="${COLOR.ground}"/><rect width="${width}" height="${height}" fill="url(#glow)"/>${stars}${placed(art)}${brand()}${words(text)}</svg>`;
  return new Uint8Array(await sharp(new TextEncoder().encode(svg)).jpeg({ quality: 86, chromaSubsampling: "4:4:4", mozjpeg: true }).toBuffer());
}

const bareScene = ({ def, text }: LoadedLesson, step: number) => staticScene(def.scene, def.steps[step - 1]!.state, text.sceneLabels, undefined, { bare: true });

/**
 * The step that makes the best cover: many objects, drawn large. A scene of one block says little and a long row comes
 * out tiny, so the score is the scale the scene gets in its box, times how many actors it shows (four is enough).
 */
export function bestStep(lesson: LoadedLesson): number {
  const scores = lesson.def.steps.map((_, i) => {
    const { viewBox, markup } = bareScene(lesson, i + 1);
    const [, , w, h] = viewBox.split(" ").map(Number) as [number, number, number, number];
    const shown = (markup.match(/data-actor=/g) ?? []).length;
    return Math.min(ART.w / w, ART.h / h, 2) * Math.min(shown, 4);
  });
  return scores.indexOf(Math.max(...scores)) + 1;
}

/** One step of a lesson as a dark, wordless picture. */
export const lessonArt = (lesson: LoadedLesson, step: number) => artFile(bareScene(lesson, step), "dark");
