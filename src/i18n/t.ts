import { parse } from "yaml";
import raw from "./en.yaml?raw";

type Tree = { [key: string]: string | Tree };

let cache: Tree | undefined;

function load(): Tree {
  cache ??= parse(raw) as Tree;
  return cache;
}

/** Look up a UI string by dot path; `{name}` placeholders come from `vars`. Throws on a missing key. */
export function t(key: string, vars: Record<string, string | number> = {}): string {
  let node: string | Tree | undefined = load();
  for (const part of key.split(".")) {
    node = typeof node === "object" ? node[part] : undefined;
  }
  if (typeof node !== "string") throw new Error(`i18n: missing string "${key}"`);
  return node.replace(/\{(\w+)\}/g, (_, name: string) => {
    if (!(name in vars)) throw new Error(`i18n: "${key}" needs variable "${name}"`);
    return String(vars[name]);
  });
}
