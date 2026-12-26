import { JSDOM } from "jsdom";
import { contentOf, sceneBounds } from "./bounds";
import { num2 } from "./num";
import { createScene, restingOf, type SceneScript } from "./scene";
import { stickerSub } from "./shapes";
import { currentStickerFonts } from "./text";
import { transformAttr } from "./tween";

export interface StaticScene {
  /**
   * The whole scene (bounds.ts sceneBounds over `steps`, sticker widths estimated: there is no canvas at build time):
   * what the page without JavaScript shows.
   */
  viewBox: string;
  /**
   * Outer HTML of the `<g class="scene-actors">` group the runner built and painted at `state`, each actor carrying its
   * resting `opacity` (and `transform`, when render placed it elsewhere) as attributes, as the live engine draws it.
   */
  markup: string;
  /** The scene's stickers in drawing order, with the actor each rides on (for the HTML caption list). `sub` joins
   * a sticker's sub lines. */
  stickers: { actor: string; title: string; sub: string }[];
}

/** Room round a bare picture for outlines and shadows, in scene units. */
const BARE_PAD = 10;

const NS = "http://www.w3.org/2000/svg";

/**
 * Build time only (the lesson page's frontmatter): draws a scene at one state with the real scene runner, so the
 * page works without JavaScript. Every node is created in the svg's own (jsdom) document through
 * `parent.ownerDocument`, so no global `document` is needed or touched. `steps` are the states the whole-scene viewBox
 * covers (every step's, on the lesson page); `state` alone when left out. `bare` leaves out what only makes sense in a
 * lesson: the labels, the floor and the actors this state does not show (art.ts, the home page's chapter pictures).
 */
export function staticScene<S>(
  script: SceneScript<S>,
  state: S,
  labels: Record<string, string>,
  steps: readonly S[] = [state],
  { bare = false }: { bare?: boolean } = {},
): StaticScene {
  const dom = new JSDOM("<!doctype html><body></body>");
  const doc = dom.window.document;
  const svg = doc.createElementNS(NS, "svg") as SVGSVGElement;
  doc.body.appendChild(svg);

  const scene = createScene(svg, script, { labels, reducedMotion: () => true, effects: false });
  void scene.show(state, { animate: false }); // settles synchronously
  scene.destroy();

  const root = svg.querySelector(".scene-actors");
  if (!root) throw new Error("staticScene: the runner built no actors group");
  if (bare) {
    for (const el of root.querySelectorAll(".sticker, .caption-marker, .ground, .stamp")) el.remove();
    for (const el of root.querySelectorAll("[data-actor]")) if (restingOf(el).o === 0) el.remove();
  }
  const actors = new Map([...root.querySelectorAll<SVGGElement>("[data-actor]")].map((el) => [el.getAttribute("data-actor")!, el]));
  const fonts = currentStickerFonts();
  const objects = bare ? contentOf(actors, script.view(state), { labelScale: 1, fonts })?.objects : undefined;
  const full = objects
    ? { x: objects.x - BARE_PAD, y: objects.y - BARE_PAD, w: objects.w + 2 * BARE_PAD, h: objects.h + 2 * BARE_PAD }
    : sceneBounds(actors, steps.map((s) => script.view(s)), { fonts });
  // Render only records where actors rest; write it, so the page without JavaScript shows the same scene.
  for (const el of root.querySelectorAll("[data-actor]")) {
    const rest = restingOf(el);
    el.setAttribute("opacity", String(rest.o));
    const transform = transformAttr({ ...rest, s: 1, sx: 1, sy: 1 }, [0, 0]);
    if (transform) el.setAttribute("transform", transform);
    else el.removeAttribute("transform");
  }
  const stickers = [...root.querySelectorAll(".sticker")].map((s) => ({
    actor: s.closest("[data-actor]")?.getAttribute("data-actor") ?? "",
    title: s.querySelector(".sticker-title")?.textContent ?? "",
    sub: stickerSub(s),
  }));
  const viewBox = full ? [full.x, full.y, full.w, full.h].map(num2).join(" ") : "0 0 100 100";
  const out = { viewBox, markup: root.outerHTML, stickers };
  dom.window.close();
  return out;
}
