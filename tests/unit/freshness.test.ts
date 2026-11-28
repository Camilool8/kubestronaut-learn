import { checkFreshness } from "../../src/lessons/freshness";

const today = new Date("2026-11-25T12:00:00Z");
const lesson = (over: object) => ({ id: "4.4", status: "ready" as const, ...over });

describe("checkFreshness", () => {
  it("flags a lesson verified against an older minor, naming it", () => {
    const p = checkFreshness([lesson({ verifiedAgainst: "1.36" })], "1.37", today);
    expect(p).toHaveLength(1);
    expect(p[0]).toContain("4.4");
  });

  it("passes a lesson verified against the target", () => {
    expect(checkFreshness([lesson({ verifiedAgainst: "1.37" })], "1.37", today)).toEqual([]);
  });

  it("compares minors numerically", () => {
    expect(checkFreshness([lesson({ verifiedAgainst: "1.9" })], "1.37", today)).toHaveLength(1);
    expect(checkFreshness([lesson({ verifiedAgainst: "1.37" })], "1.9", today)).toEqual([]);
  });

  it("flags a calendar check older than maxAgeDays", () => {
    const p = checkFreshness([lesson({ checkedOn: "2026-07-01", maxAgeDays: 60 })], "1.37", today);
    expect(p).toHaveLength(1);
    expect(p[0]).toContain("4.4");
  });

  it("passes a calendar check inside maxAgeDays", () => {
    expect(checkFreshness([lesson({ checkedOn: "2026-10-01", maxAgeDays: 60 })], "1.37", today)).toEqual([]);
  });

  it("flags a checkedOn in the future, and accepts today", () => {
    const p = checkFreshness([lesson({ checkedOn: "2026-11-26", maxAgeDays: 90 })], "1.37", today);
    expect(p).toEqual(["lesson 4.4: checkedOn 2026-11-26 is in the future (today is 2026-11-25); use the date of the last check"]);
    expect(checkFreshness([lesson({ checkedOn: "2026-11-25", maxAgeDays: 90 })], "1.37", today)).toEqual([]);
  });

  it("ignores lessons that are not ready", () => {
    expect(checkFreshness([lesson({ status: "soon", verifiedAgainst: "1.0" })], "1.37", today)).toEqual([]);
  });
});
