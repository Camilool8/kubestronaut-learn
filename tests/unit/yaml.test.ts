// @vitest-environment jsdom
/*
 * The code panel's YAML tokenizer (src/client/yaml.ts): every line comes back whole, 4.4's manifest gets the roles the
 * panel colours, and each coloured token lies inside a token of the same kind in the `yaml` package's own lexer (a
 * test-only reference; the client bundle never imports it).
 */
import { CST, Lexer } from "yaml";
import { tokensFor, writeTokens, yamlLines, type Token, type YamlTok } from "../../src/client/yaml";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

const manifest = lesson.code.lines;
const EXTRAS = [
  "  # a comment",
  "key: 'quoted # not a comment'",
  "anchors: &base",
  "merge: *base",
  "tagged: !!str 3",
  "list: [a, 1, true]",
  "map: {a: 1}",
  "script: |",
  "empty:",
  "...",
  "url: http://x/#frag",
  "null: ~",
];

/** A line's tokens as [tok, text] pairs, whitespace-only null tokens left out. */
const pairs = (toks: Token[]) => toks.filter((t) => t.tok || t.text.trim()).map((t) => [t.tok, t.text]);
const one = (line: string) => yamlLines([line])[0]!;

test("joining the tokens gives the line back", () => {
  for (const lines of [manifest, EXTRAS]) {
    const out = yamlLines(lines);
    expect(out).toHaveLength(lines.length);
    out.forEach((toks, i) => expect(toks.map((t) => t.text).join(""), lines[i]).toBe(lines[i]));
    // No empty tokens: a span with no text would be noise in the markup.
    for (const toks of out) for (const t of toks) expect(t.text).not.toBe("");
  }
});

test("4.4's manifest", () => {
  const out = yamlLines(manifest);
  expect(out[0]).toEqual([
    { text: "apiVersion", tok: "key" },
    { text: ": ", tok: null },
    { text: "apps/v1", tok: "string" },
  ]);
  expect(out[5]!.at(-1)).toEqual({ text: "3", tok: "literal" });
  expect(out[10]!.at(-1)).toEqual({ text: "25%", tok: "string" });
  expect(pairs(out[21]!).slice(0, 2)).toEqual([
    ["dash", "-"],
    ["key", "name"],
  ]);
  expect(out[22]!.at(-1)).toEqual({ text: "nginx:1.27", tok: "string" });
  expect(out[29]).toEqual([{ text: "---", tok: "doc" }]);
});

describe("the extra lines", () => {
  test("a comment line is its indent, then the comment", () => {
    expect(one("  # a comment")).toEqual([
      { text: "  ", tok: null },
      { text: "# a comment", tok: "comment" },
    ]);
  });
  test("a # inside quotes stays in the string", () => {
    expect(pairs(one("key: 'quoted # not a comment'"))).toEqual([
      ["key", "key"],
      [null, ": "],
      ["string", "'quoted # not a comment'"],
    ]);
  });
  test("anchors, aliases and tags", () => {
    expect(one("anchors: &base").at(-1)).toEqual({ text: "&base", tok: "anchor" });
    expect(one("merge: *base").at(-1)).toEqual({ text: "*base", tok: "anchor" });
    expect(pairs(one("tagged: !!str 3")).slice(1)).toEqual([
      [null, ": "],
      ["anchor", "!!str"],
      ["literal", "3"],
    ]);
  });
  test("a flow sequence's items and a flow map's key", () => {
    expect(pairs(one("list: [a, 1, true]")).filter(([t]) => t)).toEqual([
      ["key", "list"],
      ["string", "a"],
      ["literal", "1"],
      ["literal", "true"],
    ]);
    expect(pairs(one("map: {a: 1}")).filter(([t]) => t)).toEqual([
      ["key", "map"],
      ["key", "a"],
      ["literal", "1"],
    ]);
  });
  test("a block scalar's lines are strings", () => {
    const [head, body, after] = yamlLines(["script: |", "    echo hi", "next: 1"]);
    expect(pairs(head!)).toEqual([
      ["key", "script"],
      [null, ": |"],
    ]);
    expect(body).toEqual([
      { text: "    ", tok: null },
      { text: "echo hi", tok: "string" },
    ]);
    expect(pairs(after!)[0]).toEqual(["key", "next"]);
  });
  test("a key with no value, a document end, a # inside a word, a ~", () => {
    expect(one("empty:")).toEqual([
      { text: "empty", tok: "key" },
      { text: ":", tok: null },
    ]);
    expect(one("...")).toEqual([{ text: "...", tok: "doc" }]);
    expect(one("url: http://x/#frag").at(-1)).toEqual({ text: "http://x/#frag", tok: "string" });
    expect(pairs(one("null: ~"))).toEqual([
      ["key", "null"],
      [null, ": "],
      ["literal", "~"],
    ]);
  });
});

test("tokensFor colours YAML only", () => {
  expect(tokensFor("yaml", ["a: 1"])).toEqual(yamlLines(["a: 1"]));
  expect(tokensFor("text", ["a: 1", ""])).toEqual([[{ text: "a: 1", tok: null }], [{ text: "", tok: null }]]);
});

/** Our kinds and the lexer token types each may lie inside. */
const LEXER_KINDS: Record<YamlTok, string[]> = {
  key: ["scalar", "single-quoted-scalar", "double-quoted-scalar"],
  string: ["scalar", "single-quoted-scalar", "double-quoted-scalar"],
  literal: ["scalar", "single-quoted-scalar", "double-quoted-scalar"],
  comment: ["comment"],
  dash: ["seq-item-ind"],
  doc: ["doc-start", "doc-end"],
  anchor: ["anchor", "alias", "tag"],
};
/** Lexer control tokens that stand for no source text. */
const ZERO_WIDTH = new Set(["doc-mode", "flow-error-end", "byte-order-mark"]);

/** Per line, the lexer's tokens as [start, end, type]; a plain scalar's text follows a "scalar" marker. */
function lexed(src: string): [number, number, string][][] {
  const lines: [number, number, string][][] = [[]];
  let col = 0;
  let pending = "";
  for (const tok of new Lexer().lex(src)) {
    const type = CST.tokenType(tok);
    if (type === "scalar") {
      pending = "scalar";
      continue;
    }
    if (type && ZERO_WIDTH.has(type)) continue;
    const kind = type ?? pending;
    pending = "";
    // A token may span lines (a newline, a block scalar): split it at each newline.
    const parts = tok.split("\n");
    parts.forEach((part, i) => {
      if (i > 0) {
        lines.push([]);
        col = 0;
      }
      if (part) lines.at(-1)!.push([col, col + part.length, kind]);
      col += part.length;
    });
  }
  return lines;
}

test("agrees with the yaml package's lexer on 4.4's manifest", () => {
  const lex = lexed(manifest.join("\n") + "\n");
  yamlLines(manifest).forEach((toks, i) => {
    let col = 0;
    for (const t of toks) {
      const [start, end] = [col, col + t.text.length];
      col = end;
      if (!t.tok) continue;
      const host = lex[i]!.find(([s, e]) => s <= start && end <= e);
      expect(host, `line ${i + 1} "${t.text}" (${t.tok}) lies inside one lexer token`).toBeDefined();
      expect(LEXER_KINDS[t.tok], `line ${i + 1} "${t.text}": ${t.tok} inside ${host![2]}`).toContain(host![2]);
    }
  });
});

test("writeTokens builds spans, not markup", () => {
  const el = document.createElement("span");
  el.textContent = "old";
  writeTokens(el, yamlLines(["a: '<b>'"])[0]!);
  expect(el.textContent).toBe("a: '<b>'");
  const spans = [...el.children];
  expect(spans.map((s) => s.tagName)).toEqual(["SPAN", "SPAN"]);
  expect(spans.map((s) => s.className)).toEqual(["tok-key", "tok-string"]);
  expect(el.querySelector("b")).toBeNull();
});
