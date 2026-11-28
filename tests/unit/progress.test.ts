import type { ChapterDef } from "../../src/curriculum/chapters";
import { chapterStatus, nextLesson, readyLessons } from "../../src/curriculum/progress";
import { tn } from "../../src/i18n/t";
import { markDone, PROGRESS_KEY, readDone } from "../../src/client/progress";

const ch = (id: string, slug: string, lessons: [string, string, "ready" | "soon"][]): ChapterDef => ({
  id,
  slug,
  lessons: lessons.map(([lid, lslug, status]) => ({ id: lid, slug: lslug, status })),
  checkpoint: [],
});

const stub: ChapterDef[] = [
  ch("00", "why", [
    ["0.1", "servers", "soon"],
    ["0.2", "chroot", "soon"],
  ]),
  ch("04", "workloads", [
    ["4.3", "pods", "soon"],
    ["4.4", "deployments", "ready"],
    ["4.5", "statefulsets", "ready"],
  ]),
  ch("05", "config", [["5.1", "configmaps", "soon"]]),
];

describe("chapterStatus", () => {
  it("is soon while no lesson of the chapter is ready, ready once one is", () => {
    expect(chapterStatus(stub[0]!)).toBe("soon");
    expect(chapterStatus(stub[1]!)).toBe("ready");
  });
});

describe("readyLessons", () => {
  it("lists every ready lesson in curriculum order with its chapter", () => {
    expect(readyLessons(stub).map((e) => `${e.chapter.id}/${e.lesson.id}`)).toEqual(["04/4.4", "04/4.5"]);
    expect(readyLessons([stub[0]!])).toEqual([]);
  });
});

describe("nextLesson", () => {
  const base = "/kubestronaut-learn/";
  it("links a ready next lesson with BASE_URL + lessonPath", () => {
    expect(nextLesson(stub, "4.4", base)).toEqual({ status: "ready", id: "4.5", href: "/kubestronaut-learn/04-workloads/4-5-statefulsets/" });
  });
  it("crosses into the next chapter and reports a lesson that is not ready without a link", () => {
    expect(nextLesson(stub, "4.5", base)).toEqual({ status: "soon", id: "5.1" });
    expect(nextLesson(stub, "0.2", base)).toEqual({ status: "soon", id: "4.3" });
  });
  it("is null after the last lesson, and throws for an unknown id", () => {
    expect(nextLesson(stub, "5.1", base)).toBeNull();
    expect(() => nextLesson(stub, "9.9", base)).toThrow(/9\.9/);
  });
});

describe("tn (plural UI strings)", () => {
  it("picks the English plural form for the count", () => {
    expect(tn("home.ready", 1)).toBe("Jump to the ready lesson");
    expect(tn("home.ready", 2)).toBe("Jump to the ready lessons");
    expect(tn("home.ready", 0)).toBe("Jump to the ready lessons");
  });
});

describe("lesson progress in browser storage (ks-progress)", () => {
  /** A Storage stand-in backed by a Map. */
  const memory = (): Storage => {
    const m = new Map<string, string>();
    return {
      get length() {
        return m.size;
      },
      clear: () => m.clear(),
      getItem: (k) => m.get(k) ?? null,
      key: (i) => [...m.keys()][i] ?? null,
      removeItem: (k) => void m.delete(k),
      setItem: (k, v) => void m.set(k, String(v)),
    };
  };
  const throwing = (): Storage =>
    ({
      ...memory(),
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    }) as Storage;

  it("reads no storage as empty", () => {
    expect(readDone(null)).toEqual(new Set());
  });

  it("marks a lesson done and reads it back under ks-progress", () => {
    const store = memory();
    expect(markDone(store, "4.4")).toEqual(new Set(["4.4"]));
    expect(readDone(store)).toEqual(new Set(["4.4"]));
    expect(JSON.parse(store.getItem(PROGRESS_KEY)!)).toEqual(["4.4"]);
    markDone(store, "4.5");
    markDone(store, "4.4");
    expect(JSON.parse(store.getItem(PROGRESS_KEY)!)).toEqual(["4.4", "4.5"]);
  });

  it("reads a store that throws as empty and still returns the in-memory set from markDone", () => {
    const store = throwing();
    expect(readDone(store)).toEqual(new Set());
    let out: Set<string> | undefined;
    expect(() => (out = markDone(store, "4.4"))).not.toThrow();
    expect(out).toEqual(new Set(["4.4"]));
    expect(markDone(null, "4.4")).toEqual(new Set(["4.4"]));
  });

  it("reads anything unparsable as empty, and keeps only the string ids of an array", () => {
    for (const raw of ["{not json", '{"4.4":true}', '"4.4"', "42", "null"]) {
      const store = memory();
      store.setItem(PROGRESS_KEY, raw);
      expect(readDone(store), raw).toEqual(new Set());
    }
    const store = memory();
    store.setItem(PROGRESS_KEY, '[1, "4.4", null]');
    expect(readDone(store)).toEqual(new Set(["4.4"]));
  });
});
