import { JSDOM } from "jsdom";
import { createScene, type SceneScript } from "./scene";
import { stickerSub } from "./shapes";

export interface StaticScene {
  /** The fallback viewBox the script set (jsdom cannot measure, so fitViewBox leaves it). */
  viewBox: string;
  /** Outer HTML of the `<g class="scene-actors">` group the runner built and painted at `state`. */
  markup: string;
  /** The scene's stickers in drawing order, with the actor each rides on (for the HTML caption list). `sub` joins
   * a sticker's sub lines. */
  stickers: { actor: string; title: string; sub: string }[];
}

const NS = "http://www.w3.org/2000/svg";


/**
 * Build time only (the lesson page's frontmatter): draws a scene at one state with the real scene runner, so the
 * page works without JavaScript. Every node is created in the svg's own (jsdom) document through
 * `parent.ownerDocument`, so no global `document` is needed or touched.
 */
export function staticScene<S>(script: SceneScript<S>, state: S, labels: Record<string, string>): StaticScene {
  const dom = new JSDOM("<!doctype html><body></body>");
  const doc = dom.window.document;
  const svg = doc.createElementNS(NS, "svg") as SVGSVGElement;
  doc.body.appendChild(svg);

  const scene = createScene(svg, script, { labels, reducedMotion: () => true });
  void scene.show(state, { animate: false }); // settles synchronously
  scene.destroy();

  const root = svg.querySelector(".scene-actors");
  if (!root) throw new Error("staticScene: the runner built no actors group");
  const stickers = [...root.querySelectorAll(".sticker")].map((s) => ({
    actor: s.closest("[data-actor]")?.getAttribute("data-actor") ?? "",
    title: s.querySelector(".sticker-title")?.textContent ?? "",
    sub: stickerSub(s),
  }));
  const out = { viewBox: svg.getAttribute("viewBox") ?? "0 0 100 100", markup: root.outerHTML, stickers };
  dom.window.close();
  return out;
}
