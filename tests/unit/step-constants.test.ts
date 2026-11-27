// @ts-expect-error node types are not installed; vitest runs in node
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { CARD_UNDER_STAGE, FADE_MS, SWAP_MS } from "../../src/client/lesson/cards/steps";
import { CARD_MIN_SHOWN } from "../../src/client/steps";
import { declarations } from "./helpers/css-source";

declare const process: { cwd(): string };

/**
 * The step card's timing and spacing constants are the tokens of learn.css, written out for script: a token that
 * changes must change its constant too.
 */
const FILE = "src/styles/learn.css";
const decls = declarations(readFileSync(`${process.cwd()}/${FILE}`, "utf8") as string, FILE);
function token(name: string): string {
  const d = decls.filter((x) => x.prop === name);
  expect(d, `${name} in ${FILE}`).toHaveLength(1);
  return d[0]!.value;
}
function ms(name: string): number {
  const m = /^(\d+(?:\.\d+)?)(ms|s)$/.exec(token(name));
  expect(m, `${name} is a duration`).not.toBeNull();
  return Number(m![1]) * (m![2] === "s" ? 1000 : 1);
}
function px(name: string): number {
  const m = /^(\d+(?:\.\d+)?)px$/.exec(token(name));
  expect(m, `${name} is a length in px`).not.toBeNull();
  return Number(m![1]);
}

describe("step card constants follow the tokens", () => {
  test("SWAP_MS is --delay-swap + --dur-3", () => expect(SWAP_MS).toBe(ms("--delay-swap") + ms("--dur-3")));
  test("FADE_MS is --dur-1", () => expect(FADE_MS).toBe(ms("--dur-1")));
  test("CARD_UNDER_STAGE is --sp-8", () => expect(CARD_UNDER_STAGE).toBe(px("--sp-8")));
  test("CARD_MIN_SHOWN is --sp-64", () => expect(CARD_MIN_SHOWN).toBe(px("--sp-64")));
});
