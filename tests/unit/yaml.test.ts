// @vitest-environment jsdom
/*
 * The code panel's YAML tokenizer (src/client/yaml.ts): every line comes back whole, 4.4's manifest gets the roles the
 * panel colours, and each coloured token lies inside a token of the same kind in the `yaml` package's own lexer (a
 * test-only reference; the client bundle never imports it).
 */
import { CST, Lexer } from "yaml";
import { tokensFor } from "../../src/client/syntax";
import { writeTokens, yamlLines, type Token, type YamlTok } from "../../src/client/yaml";
import { paintLines } from "../../src/client/lesson/cards/code";
import lesson from "../../src/lessons/04-workloads/4-4-replicasets-deployments/lesson";

const manifest = lesson.code!.lines;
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

/** Kubernetes-shaped YAML beyond 4.4's manifest: the forms a later lesson's manifest is likely to use. */
const CORPUS = [
  "apiVersion: v1",
  "kind: ConfigMap",
  "metadata:",
  "  name: app-config # the config's name",
  "  labels:",
  "    app.kubernetes.io/name: web",
  '    app.kubernetes.io/part-of: "shop"',
  "  annotations:",
  "    example.com/note: 'a # inside quotes'",
  '    checksum/config: "abc#123"',
  "data:",
  "  version: 1.28",
  '  quoted: "1.28"',
  "  ratio: .5",
  "  offset: -.5",
  "  enabled: true",
  "  empty: null",
  '  nested: {a: [1, two, {b: c}], d: "e"}',
  "  list: [x, 'y', 3]",
  "  script: |-",
  '    echo "start" # not a comment',
  "    exit 0",
  "  folded: >",
  "    one long",
  "    line",
  "  next: value",
  "--- # c",
  "base: &base",
  "  cpu: 100m",
  "  memory: 128Mi",
  "limits:",
  "  <<: *base",
  "  memory: 256Mi",
  "containers:",
  "- name: app",
  "  command:",
  "  - |",
  "    run --flag",
  "  - sh",
  '  args: ["-c", "echo hi"]',
  "tag: !!str 123",
  "...",
];

/** A line's tokens as [tok, text] pairs, whitespace-only null tokens left out. */
const pairs = (toks: Token[]) => toks.filter((t) => t.tok || t.text.trim()).map((t) => [t.tok, t.text]);
const one = (line: string) => yamlLines([line])[0]!;

test("joining the tokens gives the line back", () => {
  for (const lines of [manifest, EXTRAS, CORPUS]) {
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

describe("the Kubernetes corpus", () => {
  const out = yamlLines(CORPUS);
  const at = (line: string) => pairs(out[CORPUS.indexOf(line)]!);
  test("dotted and slashed keys are whole keys", () => {
    expect(at("    app.kubernetes.io/name: web")[0]).toEqual(["key", "app.kubernetes.io/name"]);
    expect(at('    checksum/config: "abc#123"')).toEqual([
      ["key", "checksum/config"],
      [null, ": "],
      ["string", '"abc#123"'],
    ]);
  });
  test("a trailing comment after a value; a # in quotes or a block scalar is not one", () => {
    expect(at("  name: app-config # the config's name").slice(-2)).toEqual([
      ["string", "app-config"],
      ["comment", "# the config's name"],
    ]);
    expect(at("    example.com/note: 'a # inside quotes'").at(-1)).toEqual(["string", "'a # inside quotes'"]);
    expect(at('    echo "start" # not a comment')).toEqual([["string", 'echo "start" # not a comment']]);
  });
  test("1.28 is a number, \"1.28\" a string; .5 and -.5 are numbers", () => {
    expect(at("  version: 1.28").at(-1)).toEqual(["literal", "1.28"]);
    expect(at('  quoted: "1.28"').at(-1)).toEqual(["string", '"1.28"']);
    expect(at("  ratio: .5").at(-1)).toEqual(["literal", ".5"]);
    expect(at("  offset: -.5").at(-1)).toEqual(["literal", "-.5"]);
  });
  test("nested flow collections", () => {
    expect(at('  nested: {a: [1, two, {b: c}], d: "e"}').filter(([t]) => t)).toEqual([
      ["key", "nested"],
      ["key", "a"],
      ["literal", "1"],
      ["string", "two"],
      ["key", "b"],
      ["string", "c"],
      ["key", "d"],
      ["string", '"e"'],
    ]);
  });
  test("|-, > and - | open block scalars that end at the next shallower line", () => {
    expect(at("    exit 0")).toEqual([["string", "exit 0"]]);
    expect(at("    one long")).toEqual([["string", "one long"]]);
    expect(at("    run --flag")).toEqual([["string", "run --flag"]]);
    expect(at("  next: value")[0]).toEqual(["key", "next"]);
    expect(at("  - sh")).toEqual([
      ["dash", "-"],
      ["string", "sh"],
    ]);
  });
  test("a document start with a comment, a merge key and its alias", () => {
    expect(at("--- # c")).toEqual([
      ["doc", "---"],
      ["comment", "# c"],
    ]);
    expect(at("  <<: *base")).toEqual([
      ["key", "<<"],
      [null, ": "],
      ["anchor", "*base"],
    ]);
  });
});

test("tokensFor gives YAML its tokenizer and plain text one token per line", () => {
  expect(tokensFor("yaml", ["a: 1"])).toEqual(yamlLines(["a: 1"]));
  expect(tokensFor("text", ["a: 1", ""])).toEqual([[{ text: "a: 1", tok: null }], [{ text: "", tok: null }]]);
});

/** Our kinds and the lexer token types each may lie inside. */
const LEXER_KINDS: Record<YamlTok, string[]> = {
  key: ["scalar", "single-quoted-scalar", "double-quoted-scalar"],
  string: ["scalar", "single-quoted-scalar", "double-quoted-scalar", "block-scalar"],
  literal: ["scalar", "single-quoted-scalar", "double-quoted-scalar"],
  comment: ["comment"],
  dash: ["seq-item-ind"],
  doc: ["doc-start", "doc-end"],
  anchor: ["anchor", "alias", "tag"],
};
/** Lexer control tokens that stand for no source text. */
const ZERO_WIDTH = new Set(["doc-mode", "flow-error-end", "byte-order-mark"]);

/**
 * Per line, the lexer's tokens as [start, end, type]. A scalar's text follows a zero-width "scalar" marker: a plain
 * scalar's text has no type of its own, and a block scalar's (after a block-scalar-header) reads as "space" by its first
 * character, so the marker names it ("scalar", or "block-scalar" after a header).
 */
function lexed(src: string): [number, number, string][][] {
  const lines: [number, number, string][][] = [[]];
  let col = 0;
  let marker = false;
  const seen: string[] = []; // the types before this token
  for (const tok of new Lexer().lex(src)) {
    const type = CST.tokenType(tok);
    if (type === "scalar") {
      marker = true;
      continue;
    }
    if (type && ZERO_WIDTH.has(type)) continue;
    // A block scalar's text comes right after its header's line break.
    const block = seen.at(-2) === "block-scalar-header" && seen.at(-1) === "newline";
    const kind = marker ? (block ? "block-scalar" : "scalar") : (type ?? "");
    seen.push(kind);
    marker = false;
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

test.each([
  ["4.4's manifest", manifest],
  ["the Kubernetes corpus", CORPUS],
])("agrees with the yaml package's lexer on %s", (_, lines) => {
  const lex = lexed(lines.join("\n") + "\n");
  yamlLines(lines).forEach((toks, i) => {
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

describe("paintLines (the code card's rewrite)", () => {
  const BASE = ["run: once", "  echo: hi", "next: 1"];
  /** The lines' text elements, each showing BASE's tokens as the markup does. */
  function panel() {
    return yamlLines(BASE).map((toks) => {
      const el = document.createElement("span");
      writeTokens(el, toks);
      return el;
    });
  }
  const shown = (el: Element) => [...el.childNodes].map((n) => [n instanceof Element ? n.className : "", n.textContent]);

  test("a rewrite to `key: |` recolours the deeper line below it, and only the lines whose tokens changed", () => {
    const texts = panel();
    const last = texts[2]!.firstChild;
    paintLines(texts, "yaml", ["run: |", "  echo: hi", "next: 1"]);
    expect(shown(texts[0]!)).toEqual([
      ["tok-key", "run"],
      ["", ": |"],
    ]);
    expect(shown(texts[1]!)).toEqual([
      ["", "  "],
      ["tok-string", "echo: hi"],
    ]);
    expect(texts[2]!.firstChild).toBe(last); // unchanged, not rewritten
  });

  test("rewriting it back closes the block scalar and restores the key below", () => {
    const texts = panel();
    paintLines(texts, "yaml", ["run: |", "  echo: hi", "next: 1"]);
    paintLines(texts, "yaml", BASE);
    expect(shown(texts[1]!)).toEqual([
      ["", "  "],
      ["tok-key", "echo"],
      ["", ": "],
      ["tok-string", "hi"],
    ]);
  });

  test("with every line's text in place, nothing is rewritten", () => {
    const texts = panel();
    const first = texts.map((t) => t.firstChild);
    paintLines(texts, "yaml", BASE);
    expect(texts.map((t) => t.firstChild)).toEqual(first);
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
