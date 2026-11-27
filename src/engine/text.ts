/*
 * Text widths without layout: a 2D canvas's measureText, cached per font and text, so a sticker is sized (drawSticker)
 * and the camera frames it (bounds.ts contentOf) without reading the DOM. The canvas needs the web fonts loaded, as
 * the SVG text does: the lesson starts its scene after the font wait (client/lesson/boot.ts).
 * Where there is no canvas (the build-time scene in Node, jsdom in tests) a width is estimated at 0.6 x the font size
 * per character. (After Algo Lab's `textWidth`, scene-engine.js: one canvas, measureText, a cache.)
 */

/** The CSS fonts of a sticker's title and sub lines, as canvas `font` strings. */
export type StickerFonts = { title: string; sub: string };

/** scene.css: `.sticker-title` is Plex Sans 700 13px, `.sticker-sub` Plex Mono 400 12px. */
export const STICKER_FONTS: StickerFonts = {
  title: '700 13px "IBM Plex Sans", sans-serif',
  sub: '400 12px "IBM Plex Mono", monospace',
};

const ESTIMATE = 0.6;

/** The page's one 2D context; null where there is no canvas. Created on the first measurement. */
let ctx: CanvasRenderingContext2D | null | undefined;
function context(): CanvasRenderingContext2D | null {
  if (ctx !== undefined) return ctx;
  ctx = null;
  // jsdom defines no CanvasRenderingContext2D (and only reports getContext as unimplemented): estimate there.
  if (typeof document === "undefined" || typeof CanvasRenderingContext2D === "undefined") return ctx;
  try {
    ctx = document.createElement("canvas").getContext("2d");
  } catch {
    ctx = null;
  }
  return ctx;
}

const cache = new Map<string, Map<string, number>>();

/** The advance width of `text` in `font` (a CSS font shorthand), in px; measured once per font and text. */
export function textWidth(text: string, font: string): number {
  let widths = cache.get(font);
  if (!widths) cache.set(font, (widths = new Map()));
  const known = widths.get(text);
  if (known !== undefined) return known;
  const c = context();
  let w: number;
  if (c) {
    c.font = font;
    w = c.measureText(text).width;
  } else {
    const size = Number(/([\d.]+)px/.exec(font)?.[1] ?? 0);
    w = text.length * size * ESTIMATE;
  }
  widths.set(text, w);
  return w;
}

/**
 * Forgets every measured width: the next textWidth measures again. For web fonts that load after the stage measured
 * its stickers (client/lesson/stage/fonts.ts), whose canvas widths were taken in a fallback font.
 */
export function clearTextWidths(): void {
  cache.clear();
}

/** A canvas font from an element's computed style, or null when it has none (no stylesheet, as under jsdom). */
function fontOf(el: Element | null): string | null {
  if (!el) return null;
  const s = getComputedStyle(el);
  if (!s.fontSize || !s.fontFamily) return null;
  return `${s.fontStyle || "normal"} ${s.fontWeight || "400"} ${s.fontSize} ${s.fontFamily}`;
}

/**
 * The fonts of one sticker title and one sub line in `svg`, from their computed style (read once, at start-up); a
 * missing one keeps STICKER_FONTS'.
 */
export function stickerFonts(svg: SVGSVGElement): StickerFonts {
  return {
    title: fontOf(svg.querySelector(".sticker-title")) ?? STICKER_FONTS.title,
    sub: fontOf(svg.querySelector(".sticker-sub")) ?? STICKER_FONTS.sub,
  };
}

let current: StickerFonts = STICKER_FONTS;

/** The fonts drawSticker sizes stickers with from now on (the page sets what stickerFonts read before it builds). */
export function setStickerFonts(fonts: StickerFonts): void {
  current = fonts;
}

export function currentStickerFonts(): StickerFonts {
  return current;
}
