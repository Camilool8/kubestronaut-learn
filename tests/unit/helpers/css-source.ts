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

export type Prelude = { prelude: string; line: number };

/**
 * Walks the css once: declarations and block preludes (selectors and at-rules), with their lines. Fails loudly, never
 * open: a stray `)` or `}`, or a source that ends inside parentheses, a string or a block, throws (naming `file`), so a
 * broken source cannot go silent and drop every declaration after the break. A backslash escapes the next character
 * (`content: "\""`).
 */
function parse(css: string, file: string): { decls: Declaration[]; preludes: Prelude[] } {
  const text = stripComments(css);
  const out: Declaration[] = [];
  const preludes: Prelude[] = [];
  const stack: string[] = [];
  let buf = "";
  let bufStart = 0;
  let line = 1;
  let paren = 0;
  let quote = "";
  let quoteLine = 0;
  let escaped = false;
  const fail = (why: string): never => {
    throw new Error(`css-source: ${file}:${line}: ${why}`);
  };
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
    if (escaped) escaped = false;
    else if (ch === "\\") escaped = true;
    else if (quote) {
      if (ch === quote) quote = "";
      else if (ch === "\n") fail(`newline inside the string opened on line ${quoteLine}`);
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      quoteLine = line;
    } else if (ch === "(") paren++;
    else if (ch === ")") {
      if (paren === 0) fail("a ) with no ( before it");
      paren--;
    } else if (!paren && ch === "{") {
      const prelude = buf.trim().replace(/\s+/g, " ");
      preludes.push({ prelude, line: bufStart });
      stack.push(prelude);
      buf = "";
      continue;
    } else if (!paren && ch === "}") {
      if (!stack.length) fail("a } with no block open");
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
  if (quote) fail(`the string opened on line ${quoteLine} never closes`);
  if (paren) fail(`${paren} ( never closed`);
  if (stack.length) fail(`${stack.length} block(s) never closed (innermost: ${stack[stack.length - 1]})`);
  flush();
  return { decls: out, preludes };
}

/**
 * Flat list of declarations. Nested at-rules and nested rules are walked; `selector` is the innermost prelude
 * (`@media ...` for declarations directly inside an at-rule such as @font-face is its own prelude). Throws on
 * unbalanced input (see parse); `file` names the source in the error.
 */
export function declarations(css: string, file = "<css>"): Declaration[] {
  return parse(css, file).decls;
}

/** Every block prelude in source order: selectors and at-rules (`@media ...`, `@supports ...`), whitespace collapsed. */
export function preludes(css: string, file = "<css>"): Prelude[] {
  return parse(css, file).preludes;
}
