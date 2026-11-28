import { parse } from "yaml";
import { lookup, type Tree } from "../i18n/t";
import raw from "./en.yaml?raw";

let cache: Tree | undefined;

/** Look up a curriculum string (chapters, lessons, exams) by dot path. Lesson ids such as "4.4" work as keys. */
export function c(key: string, vars: Record<string, string | number> = {}): string {
  cache ??= parse(raw) as Tree;
  return lookup(cache, key, vars);
}
