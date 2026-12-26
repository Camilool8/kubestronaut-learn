/*
 * Build time only: a lesson's scene as a picture of its own, a standalone SVG file with no words in it. The home page
 * shows one per chapter (src/curriculum/art.ts says which, src/pages/art/[file].svg.ts writes the files), so a
 * chapter's picture is always drawn from the lesson it comes from and never goes stale.
 *
 * An <img> cannot see the page's stylesheet, so the file carries the rules of scene.css that its own markup uses, with
 * every token already worked out for one theme: one file per theme. Path numbers keep one decimal, which at the size
 * these are shown is finer than a pixel.
 */
import learnCss from "../styles/learn.css?raw";
import sceneCss from "../styles/scene.css?raw";
import { iconSymbols, usedIcons } from "./icons";
import { sceneDefs } from "./shapes";
import type { StaticScene } from "./static";

export type ArtTheme = "light" | "dark";

const bare = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** The top-level rules of a stylesheet, at-rules left out. */
export function rulesOf(css: string): { selector: string; body: string }[] {
  const text = bare(css);
  const out: { selector: string; body: string }[] = [];
  for (let i = 0; i < text.length; ) {
    const open = text.indexOf("{", i);
    if (open < 0) break;
    let depth = 1;
    let end = open + 1;
    for (; end < text.length && depth > 0; end++) depth += text[end] === "{" ? 1 : text[end] === "}" ? -1 : 0;
    const selector = text.slice(i, open).trim();
    if (!selector.startsWith("@")) out.push({ selector, body: text.slice(open + 1, end - 1).trim() });
    i = end;
  }
  return out;
}

const declarations = (body: string) =>
  body
    .split(";")
    .map((d) => d.trim())
    .filter(Boolean)
    .map((d) => [d.slice(0, d.indexOf(":")).trim(), d.slice(d.indexOf(":") + 1).trim()] as const);

const scene = rulesOf(sceneCss);
const tokens = new Map<string, string>();
for (const { selector, body } of [...rulesOf(learnCss), ...scene]) {
  if (selector !== ":root" && !/^\.scene,\s*\.k8s-palette$/.test(selector)) continue;
  for (const [name, value] of declarations(body)) if (name.startsWith("--") && !tokens.has(name)) tokens.set(name, value);
}

/** `value` with every var() and light-dark() worked out for `theme`. */
export function resolve(value: string, theme: ArtTheme): string {
  let out = value;
  for (let i = 0; i < 12 && /var\(|light-dark\(/.test(out); i++) {
    out = out
      .replace(/light-dark\(((?:[^(),]|\([^()]*\))*),((?:[^(),]|\([^()]*\))*)\)/g, (_, l: string, d: string) => (theme === "light" ? l : d).trim())
      .replace(/var\((--[\w-]+)(?:,\s*([^()]*))?\)/g, (whole, name: string, fallback?: string) => tokens.get(name) ?? fallback ?? whole);
  }
  if (/var\(--(?!font)/.test(out)) throw new Error(`scene art: cannot work out "${value}"`);
  return out;
}

/** The picture as a file. `art` is staticScene(..., { bare: true }). */
export function artFile(art: Pick<StaticScene, "viewBox" | "markup">, theme: ArtTheme): string {
  const used = new Set([...art.markup.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1]!.split(/\s+/)));
  const css = scene
    .filter(({ selector }) => selector.startsWith(".scene "))
    .filter(({ selector }) => {
      const classes = [...selector.matchAll(/\.([a-z][\w-]*)/g)].map((m) => m[1]!).filter((c) => c !== "scene");
      return classes.length === 0 ? /#ks-sh|^\.scene :is\(polygon/.test(selector) : classes.some((c) => used.has(c));
    })
    .map(({ selector, body }) => {
      const list = declarations(body).filter(([name]) => name !== "transition" && !name.startsWith("font"));
      return `${selector.replace(/\.scene /g, "").replace(/\s+/g, " ")}{${list.map(([n, v]) => `${n}:${resolve(v, theme)}`).join(";")}}`;
    })
    .join("");
  const kinds = [...art.markup.matchAll(/url\(#(ks-[\w-]+)\)/g)].map((m) => m[1]!);
  const defs = resolve(sceneDefs(), theme).replace(/<linearGradient id="(ks-turn-[\w-]+)">.*?<\/linearGradient>/g, (whole, id: string) => (kinds.includes(id) || css.includes(`#${id})`) ? whole : ""));
  // The icons keep their editor's attributes (inkscape:, sodipodi:): harmless in a page, an error in a file of its own.
  const icons = iconSymbols(usedIcons(art.markup)).replace(/\s(?:inkscape|sodipodi|xml|xmlns):[\w-]+="[^"]*"/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${art.viewBox}"><style>${css}</style><defs>${icons}${defs}</defs>${art.markup}</svg>`.replace(/ d="[^"]*"/g, (d) => d.replace(/(\.\d)\d+/g, "$1"));
}
