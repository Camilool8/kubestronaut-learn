import { parse } from "yaml";
import raw from "./en.yaml?raw";

export type Tree = { [key: string]: string | Tree };

let cache: Tree | undefined;

function load(): Tree {
  cache ??= parse(raw) as Tree;
  return cache;
}

function find(node: string | Tree | undefined, parts: string[]): string | Tree | undefined {
  if (parts.length === 0) return node;
  if (typeof node !== "object") return undefined;
  // Keys may themselves contain dots (lesson ids like "4.4"): try the shortest key first,
  // then join more path parts into one key.
  for (let i = 1; i <= parts.length; i++) {
    const hit = find(node[parts.slice(0, i).join(".")], parts.slice(i));
    if (hit !== undefined) return hit;
  }
  return undefined;
}

/** Look up a string in a parsed YAML tree by dot path; `{name}` placeholders come from `vars`. Throws on a missing key. */
export function lookup(doc: Tree, key: string, vars: Record<string, string | number> = {}): string {
  const node = find(doc, key.split("."));
  if (typeof node !== "string") throw new Error(`i18n: missing string "${key}"`);
  return node.replace(/\{(\w+)\}/g, (_, name: string) => {
    if (!(name in vars)) throw new Error(`i18n: "${key}" needs variable "${name}"`);
    return String(vars[name]);
  });
}

/** Look up a UI string by dot path. */
export function t(key: string, vars: Record<string, string | number> = {}): string {
  return lookup(load(), key, vars);
}

const plural = new Intl.PluralRules("en");

/**
 * A UI string that depends on a count: `key` names a mapping of plural forms (`one`, `other`, ...) and the form
 * for `count` is picked by the locale's plural rules, falling back to `other`. `{count}` is available to the text.
 */
export function tn(key: string, count: number, vars: Record<string, string | number> = {}): string {
  const all = { count, ...vars };
  const form = plural.select(count);
  try {
    return t(`${key}.${form}`, all);
  } catch (e) {
    if (form === "other") throw e;
    return t(`${key}.other`, all);
  }
}

/** A UI string with its `{name}` placeholders left in, for templates the browser fills (e.g. the live announcement). */
export function template(key: string, ...names: string[]): string {
  return t(key, Object.fromEntries(names.map((n) => [n, `{${n}}`])));
}
