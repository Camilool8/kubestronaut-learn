import { describe, expect, it } from "vitest";
import { nextUp } from "../../src/client/continue";
import { matches } from "../../src/client/nav";
import { systemOf } from "../../src/client/practice";
import { CHAPTER_ART } from "../../src/curriculum/art";
import { chapters } from "../../src/curriculum/chapters";
import { resolve, rulesOf } from "../../src/engine/art";

describe("nextUp (the home page's Continue)", () => {
  const order = ["0.1", "0.2", "0.3", "1.1"];
  const up = (done: string[], resume = {}) => nextUp(order, new Set(done), resume);
  it("is null for a new reader, and when all is done", () => {
    expect(up([])).toBeNull();
    expect(up(order)).toBeNull();
  });
  it("is the lesson after the one finished last, and wraps to what was skipped", () => {
    expect(up(["0.1"])).toBe("0.2");
    expect(up(["0.3", "1.1"])).toBe("0.1");
  });
  it("is the unfinished lesson the reader was in last", () => {
    expect(up(["0.1"], { "0.2": { step: 2, at: 1 }, "1.1": { step: 2, at: 5 } })).toBe("1.1");
    expect(up(["0.1", "1.1"], { "1.1": { step: 2, at: 5 } })).toBe("0.2");
  });
  it("ignores lessons that no longer exist", () => {
    expect(up(["9.9"], { "8.8": { step: 1, at: 1 } })).toBeNull();
  });
});

describe("matches (the course search)", () => {
  const text = "4.4 ReplicaSets and Deployments Workloads";
  it.each(["4.4", "replica", "DEPLOY", "deployments replica", "sets"])("finds %s", (q) => expect(matches(text, q)).toBe(true));
  it.each(["4.5", "service", "replica service", "ets"])("does not find %s", (q) => expect(matches(text, q)).toBe(false));
});

describe("systemOf (the simulator guide)", () => {
  it.each([
    ["Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", "mac"],
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "win"],
    ["Mozilla/5.0 (X11; Linux x86_64)", "linux"],
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", null],
    ["Mozilla/5.0 (Linux; Android 15; Pixel 9) Mobile", null],
    ["", null],
  ])("%s", (agent, os) => expect(systemOf(agent)).toBe(os));
});

describe("chapter pictures", () => {
  it("every chapter has one, from one of its own lessons", () => {
    expect(Object.keys(CHAPTER_ART).sort()).toEqual(chapters.map((c) => c.id).sort());
    for (const c of chapters) expect(c.lessons.map((l) => l.id)).toContain(CHAPTER_ART[c.id]!.lesson);
  });
  it("works tokens out for one theme, and refuses one it does not know", () => {
    const [light, dark] = [resolve("var(--edge)", "light"), resolve("var(--edge)", "dark")];
    expect(light).not.toMatch(/var\(|light-dark\(/);
    expect(light).not.toBe(dark);
    expect(() => resolve("var(--no-such-token)", "dark")).toThrow(/no-such-token/);
  });
  it("reads top-level rules and leaves at-rules out", () => {
    expect(rulesOf("/* a */ .x { fill: red } @media (width > 1px) { .y { fill: blue } } .z { }").map((r) => r.selector)).toEqual([".x", ".z"]);
  });
});
