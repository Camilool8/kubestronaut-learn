import { announcement, factBound, fill, nextLabel, parseStepHash, request, stepDirection, stepHash, summaryLine } from "../../src/client/steps";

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

  test("a jump renders the target directly", () => {
    expect(request(1, 5, 8)).toEqual({ to: 5, animate: false });
    expect(request(8, 1, 8)).toEqual({ to: 1, animate: false });
  });

  test("out-of-range requests clamp, and asking for the current step does nothing", () => {
    expect(request(1, 0, 8)).toBeNull();
    expect(request(8, 9, 8)).toBeNull();
    expect(request(2, -5, 8)).toEqual({ to: 1, animate: true });
    expect(request(1, 50, 8)).toEqual({ to: 8, animate: false });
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
    const line = summaryLine(
      [
        { id: "running", value: 4, max: 4 },
        { id: "available", value: 3, floor: 3 },
        { id: "terminating", value: 0 },
        { id: "rsA", value: 3, max: 3 },
      ],
      { running: "running", available: "available", terminating: "terminating" },
      { ...t, item: "{value} {label}", sep: " · " },
    );
    expect(line).toBe("4 running · limit 4 · 3 available · 0 terminating");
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
