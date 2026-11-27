import { clearStep, readJSON, readResume, RESUME_KEY, saveStep, writeJSON } from "../../src/client/store";

const isNum = (v: unknown): v is number => typeof v === "number";
const memory = () => {
  const m = new Map<string, string>();
  return {
    m,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
};
const throwing = {
  getItem: () => {
    throw new Error("blocked");
  },
  setItem: () => {
    throw new DOMException("full", "QuotaExceededError");
  },
  removeItem: () => {
    throw new Error("blocked");
  },
};

describe("readJSON / writeJSON", () => {
  it("round-trips a value of the right shape", () => {
    const s = memory();
    expect(writeJSON(s, "k", 4)).toBe(true);
    expect(readJSON(s, "k", isNum, 0)).toBe(4);
  });
  it("reads the fallback from no store, a throwing store, missing, unparsable or wrong-shaped data", () => {
    expect(readJSON(null, "k", isNum, 7)).toBe(7);
    expect(readJSON(throwing, "k", isNum, 7)).toBe(7);
    const s = memory();
    expect(readJSON(s, "k", isNum, 7)).toBe(7);
    s.m.set("k", "{");
    expect(readJSON(s, "k", isNum, 7)).toBe(7);
    s.m.set("k", '"four"');
    expect(readJSON(s, "k", isNum, 7)).toBe(7);
  });
  it("returns false, never throws, when the write fails or there is no store", () => {
    expect(writeJSON(throwing, "k", 1)).toBe(false);
    expect(writeJSON(null, "k", 1)).toBe(false);
  });
});

describe("the resume record", () => {
  it("saves and reads a step per lesson", () => {
    const s = memory();
    saveStep(s, "4.4", 3, 100);
    saveStep(s, "4.5", 2, 200);
    saveStep(s, "4.4", 5, 300);
    expect(readResume(s)).toEqual({ "4.4": { step: 5, at: 300 }, "4.5": { step: 2, at: 200 } });
    expect(s.m.has(RESUME_KEY)).toBe(true);
  });
  it("keeps at most 50 lessons, dropping the oldest", () => {
    const s = memory();
    for (let i = 0; i < 50; i++) saveStep(s, `l${i}`, 2, 1000 + i);
    saveStep(s, "new", 4, 5000);
    const r = readResume(s);
    expect(Object.keys(r)).toHaveLength(50);
    expect(r["l0"]).toBeUndefined();
    expect(r["l1"]).toBeDefined();
    expect(r["new"]).toEqual({ step: 4, at: 5000 });
  });
  it("clearStep removes one entry and leaves the rest", () => {
    const s = memory();
    saveStep(s, "a", 2, 1);
    saveStep(s, "b", 3, 2);
    clearStep(s, "a");
    expect(readResume(s)).toEqual({ b: { step: 3, at: 2 } });
  });
  it("reads empty from blocked, corrupt or wrong-shaped storage and never throws", () => {
    expect(readResume(null)).toEqual({});
    expect(readResume(throwing)).toEqual({});
    for (const raw of ["{", "[]", "null", '{"a":1}', '{"a":{"step":"2","at":1}}', '{"a":{"step":0,"at":1}}']) {
      const s = memory();
      s.m.set(RESUME_KEY, raw);
      expect(readResume(s), raw).toEqual({});
    }
    expect(() => saveStep(throwing, "a", 2, 1)).not.toThrow();
    expect(() => clearStep(throwing, "a")).not.toThrow();
  });
});
