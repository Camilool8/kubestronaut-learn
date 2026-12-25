import {
  announcement,
  CARD_MIN_SHOWN,
  cardJumps,
  changedFacts,
  CODE_HEADROOM,
  codeIndent,
  codeScrollTop,
  factBound,
  firstStep,
  fill,
  nextLabel,
  readerPast,
  parseStepHash,
  request,
  stepDirection,
  stepHash,
  summaryItems,
} from "../../src/client/steps";

describe("parseStepHash", () => {
  test.each([
    ["#step-1", 1],
    ["#step-4", 4],
    ["#step-04", 4],
    ["#step-8", 8],
    ["#step-0", 1],
    ["#step-99", 8],
    ["#step-99999999999999999999", 8],
    ["#step-abc", 1],
    ["#step-", 1],
    ["#step--2", 1],
    ["#step-2.5", 1],
    ["#step-%32", 1],
  ])("%s -> %i of 8", (hash, want) => {
    expect(parseStepHash(hash, 8)).toBe(want);
  });

  test("hashes that are not step hashes are ignored (null)", () => {
    expect(parseStepHash("", 8)).toBeNull();
    expect(parseStepHash("#", 8)).toBeNull();
    expect(parseStepHash("#main", 8)).toBeNull();
    expect(parseStepHash("#steps", 8)).toBeNull();
  });

  test("a lesson with one step always opens it", () => {
    expect(parseStepHash("#step-5", 1)).toBe(1);
  });

  test("stepHash writes the form parseStepHash reads", () => {
    expect(stepHash(3)).toBe("#step-3");
    expect(parseStepHash(stepHash(3), 8)).toBe(3);
  });
});

describe("request", () => {
  test("one step either way plays the timeline", () => {
    expect(request(3, 4, 8)).toEqual({ to: 4, animate: true });
    expect(request(4, 3, 8)).toEqual({ to: 3, animate: true });
  });

  test("a jump of several steps still plays the timeline", () => {
    expect(request(1, 5, 8)).toEqual({ to: 5, animate: true });
    expect(request(8, 1, 8)).toEqual({ to: 1, animate: true });
  });

  test("out-of-range requests clamp, and asking for the current step does nothing", () => {
    expect(request(1, 0, 8)).toBeNull();
    expect(request(8, 9, 8)).toBeNull();
    expect(request(2, -5, 8)).toEqual({ to: 1, animate: true });
    expect(request(1, 50, 8)).toEqual({ to: 8, animate: true });
    expect(request(4, 4, 8)).toBeNull();
    expect(request(4, Number.NaN, 8)).toBeNull();
  });
});

describe("announcement", () => {
  const template = "Step {n} of {total}: {label}. {alt}";

  test("fills the i18n template", () => {
    expect(announcement(template, { n: 2, total: 8, label: "Change the Pod template", alt: "A new ReplicaSet exists." })).toBe(
      "Step 2 of 8: Change the Pod template. A new ReplicaSet exists.",
    );
  });

  test("does not re-expand braces that come from the values", () => {
    expect(fill("{a} {b}", { a: "{b}", b: "x" })).toBe("{b} x");
  });

  test("a missing variable is an error, not a silent blank", () => {
    expect(() => fill("{n} of {total}", { n: 1 })).toThrow(/total/);
  });
});

describe("facts text", () => {
  const t = { limit: "limit {n}", floor: "floor {n}" };

  test("a max is a limit and a floor is a floor, never swapped", () => {
    expect(factBound({ id: "running", value: 4, max: 4 }, t)).toBe("limit 4");
    expect(factBound({ id: "available", value: 3, floor: 3 }, t)).toBe("floor 3");
    expect(factBound({ id: "terminating", value: 1 }, t)).toBe("");
  });

  test("the one-line summary lists only facts with a short label, in order", () => {
    const line = summaryItems(
      [
        { id: "running", value: 4, max: 4 },
        { id: "available", value: 3, floor: 3 },
        { id: "terminating", value: 0 },
        { id: "rsA", value: 3, max: 3 },
      ],
      { running: "running", available: "available", terminating: "terminating" },
      { ...t, item: "{value} {label}", sep: " · " },
    ).join(" · ");
    expect(line).toBe("4 running · limit 4 · 3 available · floor 3 · 0 terminating");
  });

  test("a countable name takes its singular at one and its plural otherwise", () => {
    const line = (value: number) => summaryItems([{ id: "machines", value }, { id: "os", value: 3 }], { machines: "server|servers", os: "up" }, { ...t, item: "{value} {label}", sep: " · " });
    expect(line(1)).toEqual(["1 server", "3 up"]);
    expect(line(3)).toEqual(["3 servers", "3 up"]);
    expect(line(0)).toEqual(["0 servers", "3 up"]);
  });

  test("summaryItems keeps each count with its bound, so a line never breaks between them", () => {
    const items = summaryItems(
      [
        { id: "running", value: 4, max: 4 },
        { id: "available", value: 3, floor: 3 },
        { id: "rsA", value: 3, max: 3 },
      ],
      { running: "running", available: "available", rsA: "web-7d9c4" },
      { ...t, item: "{value} {label}", sep: " · " },
    );
    expect(items).toEqual(["4 running · limit 4", "3 available · floor 3", "3 web-7d9c4 · limit 3"]);
  });
});

describe("Next and step changes", () => {
  test("nextLabel names the next step, then the next lesson or the chapter", () => {
    const tpl = { step: "Next: {label}", lesson: "Next lesson: {title}", chapter: "Back to Chapter {n}" };
    const shorts = ["Before", "Service", "Recap"];
    expect(nextLabel(1, 3, shorts, { kind: "chapter", n: 4 }, tpl)).toBe("Next: Service");
    expect(nextLabel(3, 3, shorts, { kind: "lesson", title: "Deployment strategies" }, tpl)).toBe("Next lesson: Deployment strategies");
    expect(nextLabel(3, 3, shorts, { kind: "chapter", n: 4 }, tpl)).toBe("Back to Chapter 4");
  });

  test("stepDirection", () => {
    expect(stepDirection(2, 5)).toBe("forward");
    expect(stepDirection(5, 2)).toBe("back");
  });
});

describe("facts that changed", () => {
  test("lists the facts whose shown value differs, in order", () => {
    const shown = { running: "3", available: "3", terminating: "0" };
    const next = [
      { id: "running", value: 4, max: 4 },
      { id: "available", value: 3, floor: 3 },
      { id: "terminating", value: 1 },
    ];
    expect(changedFacts(shown, next)).toEqual(["running", "terminating"]);
  });

  test("a fact with nothing shown yet is not a change (the first paint never pops)", () => {
    expect(changedFacts({}, [{ id: "running", value: 3 }])).toEqual([]);
    expect(changedFacts({ running: "" }, [{ id: "running", value: 3 }])).toEqual([]);
  });

  test("the same value is not a change", () => {
    expect(changedFacts({ running: "3" }, [{ id: "running", value: 3 }])).toEqual([]);
  });
});

describe("code panel", () => {
  test("the live lines keep 30px of headroom (FirstPaint.astro reads the same constant)", () => {
    expect(CODE_HEADROOM).toBe(30);
  });

  test("codeIndent: where a wrapped line and its note hang, in characters", () => {
    expect(codeIndent("apiVersion: apps/v1")).toBe(0);
    expect(codeIndent("  replicas: 3")).toBe(2);
    expect(codeIndent("        image: nginx:1.27")).toBe(8);
    // A YAML list item hangs after its dash.
    expect(codeIndent("      - name: nginx")).toBe(8);
    expect(codeIndent("  - port: 80")).toBe(4);
    expect(codeIndent("---")).toBe(0);
    expect(codeIndent("")).toBe(0);
  });
});

describe("codeScrollTop", () => {
  test("the first live line sits CODE_HEADROOM below the top when the run fits that way", () => {
    expect(codeScrollTop(200, 260, 150)).toBe(170);
  });

  test("a run that fits only with less headroom ends at the bottom", () => {
    // 130px of live lines in a 140px panel: 10px above them, not 30.
    expect(codeScrollTop(200, 330, 140)).toBe(190);
  });

  test("a run longer than the panel starts at its first line, with the headroom", () => {
    expect(codeScrollTop(200, 700, 140)).toBe(170);
  });

  test("never above the top", () => {
    expect(codeScrollTop(10, 40, 140)).toBe(0);
  });
});

describe("cardJumps", () => {
  const edge = 371;
  test("the card's top under the pinned edge with 64px or more of it below: the page jumps", () => {
    expect(CARD_MIN_SHOWN).toBe(64);
    expect(cardJumps(-500, edge + 64, edge)).toBe(true);
    expect(cardJumps(-500, edge + 65, edge)).toBe(true);
    expect(cardJumps(edge - 1, edge + 900, edge)).toBe(true);
  });

  test("a sliver under 64px below the edge (a reader scrolled to the code panel) does not move the page", () => {
    expect(cardJumps(-500, edge + 63, edge)).toBe(false);
    expect(cardJumps(-500, edge + 6, edge)).toBe(false);
    expect(cardJumps(-500, edge - 20, edge)).toBe(false);
  });

  test("a card whose top is at or below the edge is in view already", () => {
    expect(cardJumps(edge, edge + 900, edge)).toBe(false);
    expect(cardJumps(edge + 40, edge + 900, edge)).toBe(false);
  });
});

describe("readerPast", () => {
  const edge = 371;
  test("a sliver under 64px below the edge, or none, with the card's top above it: past the card", () => {
    expect(readerPast(-500, edge + 63, edge)).toBe(true);
    expect(readerPast(-500, edge + 6, edge)).toBe(true);
    expect(readerPast(-500, edge - 300, edge)).toBe(true);
  });

  test("64px or more below the edge, or the card's top in view: on the card (never both past and a jump)", () => {
    for (const [top, bottom] of [[-500, edge + 64], [-500, edge + 400], [edge, edge + 900], [edge + 40, edge + 900]]) {
      expect(readerPast(top!, bottom!, edge)).toBe(false);
      expect(readerPast(top!, bottom!, edge) && cardJumps(top!, bottom!, edge)).toBe(false);
    }
  });
});

describe("firstStep", () => {
  test.each([
    ["#step-5", 8, 3, 5],
    ["#step-0", 8, 3, 1],
    ["#step-99", 8, 3, 8],
    ["#step-abc", 8, 3, 1],
    ["", 8, 3, 3],
    ["#main", 8, 3, 3],
    ["", 8, 99, 8],
    ["", 8, 0, 1],
    ["", 8, -2, 1],
    ["", 8, null, 1],
    ["#main", 8, null, 1],
  ])("hash %j of %i steps, resumed %j opens step %i", (hash, total, resumed, want) => {
    expect(firstStep(hash, total, resumed)).toBe(want);
  });
});
