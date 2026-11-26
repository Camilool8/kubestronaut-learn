// @ts-expect-error node types are not installed; vitest runs in node
import { readdirSync, readFileSync, statSync } from "node:fs";

declare const process: { cwd(): string };

export type CssSource = { file: string; css: string };
export type Declaration = { selector: string; prop: string; value: string; line: number };

const ROOT = process.cwd();

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(`${ROOT}/${dir}`) as string[]) {
    const rel = `${dir}/${name}`;
    if (statSync(`${ROOT}/${rel}`).isDirectory()) walk(rel, out);
    else out.push(rel);
  }
  return out;
}

/**
 * Every src/styles/*.css and every <style> block in src/**\/*.astro. For a block, the css is padded with newlines so
 * `declarations().line` is the line in the .astro file.
 */
export function cssSources(): CssSource[] {
  const sources: CssSource[] = [];
  for (const file of walk("src")) {
    const text = readFileSync(`${ROOT}/${file}`, "utf8") as string;
    if (file.startsWith("src/styles/") && file.endsWith(".css")) {
      sources.push({ file, css: text });
    } else if (file.endsWith(".astro")) {
      for (const m of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) {
        const start = (m.index ?? 0) + m[0].indexOf(">") + 1;
        const padding = "\n".repeat(text.slice(0, start).split("\n").length - 1);
        sources.push({ file, css: padding + m[1] });
      }
    }
  }
  return sources.sort((a, b) => a.file.localeCompare(b.file));
}

/** Comments become spaces (newlines kept) so line numbers survive. */
function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
}

/**
 * Flat list of declarations. Nested at-rules and nested rules are walked; `selector` is the innermost prelude
 * (`@media ...` for declarations directly inside an at-rule such as @font-face is its own prelude).
 */
export function declarations(css: string): Declaration[] {
  const text = stripComments(css);
  const out: Declaration[] = [];
  const stack: string[] = [];
  let buf = "";
  let bufStart = 0;
  let line = 1;
  let paren = 0;
  let quote = "";
  const flush = (): void => {
    const body = buf.trim();
    buf = "";
    if (!body) return;
    const colon = body.indexOf(":");
    if (colon < 1) return;
    const prop = body.slice(0, colon).trim();
    if (!/^(--)?[\w-]+$/.test(prop)) return;
    out.push({
      selector: stack[stack.length - 1] ?? "",
      prop,
      value: body.slice(colon + 1).trim().replace(/\s+/g, " "),
      line: bufStart,
    });
  };
  for (const ch of text) {
    if (quote) {
      if (ch === quote) quote = "";
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "(") paren++;
    else if (ch === ")") paren--;
    else if (!paren && ch === "{") {
      stack.push(buf.trim().replace(/\s+/g, " "));
      buf = "";
      continue;
    } else if (!paren && ch === "}") {
      flush();
      stack.pop();
      continue;
    } else if (!paren && ch === ";") {
      flush();
      continue;
    }
    if (!buf.trim() && ch !== "\n" && ch !== " " && ch !== "\t") bufStart = line;
    buf += ch;
    if (ch === "\n") line++;
  }
  flush();
  return out;
}
