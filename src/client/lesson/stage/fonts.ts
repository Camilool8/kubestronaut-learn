/*
 * Web fonts that arrive late. The lesson waits for them only so long (boot.ts fontsSettled) before it builds the live
 * scene, and a sticker is sized by canvas text widths (engine/text.ts) in whatever font the canvas had then: on a slow
 * connection, the fallback. When a font finishes loading (document.fonts `loadingdone`), the widths are measured again:
 * the text-width cache is cleared, every sticker's drawn box takes its new width, and the stage refits (framing.ts),
 * as a resize does.
 */
import { fitList } from "../../../engine/builders";
import { STICKER, stickerFace, stickerLayoutOf, stickerLayoutWidth } from "../../../engine/bounds";
import { clearTextWidths, type StickerFonts } from "../../../engine/text";
import { num2 } from "../../../engine/num";
import { all, fellBack, type LessonCtx } from "../context";

/**
 * Runs `refit` after the text widths are cleared, each time a web font finishes loading, until the lesson ends. Not
 * once the page has fallen back to the no-JavaScript reading.
 */
export function onLateFonts(ctx: LessonCtx, refit: () => void): void {
  const fonts = typeof document === "undefined" ? undefined : (document.fonts as EventTarget | undefined);
  fonts?.addEventListener?.(
    "loadingdone",
    () => {
      if (fellBack(ctx.root)) return;
      clearTextWidths();
      refit();
    },
    { signal: ctx.signal },
  );
}

/**
 * Sizes every sticker's drawn box again from its own layout (bounds.ts, as shapes.ts drawSticker sized it), in
 * `fonts` as the canvas measures them now: the face, the shadow and a list sticker's kept room take the new width,
 * and a box drawn left of its anchor keeps its anchor-side edge. True when any box changed. Attribute reads only.
 */
export function refitStickers(actors: SVGGElement, fonts: StickerFonts): boolean {
  let changed = false;
  for (const st of all<SVGGElement>(actors, ".sticker")) {
    // The layout drawSticker drew this sticker with (every sticker keeps its own, also two in one group).
    const s = stickerLayoutOf(st);
    const face = st.querySelector(".sticker-face");
    if (!s || !face) continue;
    const width = stickerLayoutWidth(s, fonts);
    // A list sticker is drawn as wide as its widest list and fitted to the lines it shows: its room has the full width.
    const room = st.querySelector(".sticker-room");
    const drawn = room ? Number(room.getAttribute("width")) - STICKER.shadow : Number(face.getAttribute("width"));
    if (Math.abs(width - drawn) < 0.01) continue;
    changed = true;
    const x = stickerFace(s.anchor, s.offset, width, s.lines).x;
    const set = (sel: string, at: number, w?: number) => {
      for (const el of all(st, sel)) {
        el.setAttribute("x", num2(at));
        if (w !== undefined) el.setAttribute("width", num2(w));
      }
    };
    set(".sticker-face", x, width);
    set(".sticker-shadow", x + STICKER.shadow, width);
    set(".sticker-room", x, width + STICKER.shadow);
    set(".sticker-title, .sticker-sub", x + STICKER.pad);
    fitList(st);
  }
  return changed;
}
