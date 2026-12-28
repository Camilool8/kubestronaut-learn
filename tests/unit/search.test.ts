// @vitest-environment node
import { describe, expect, it } from "vitest";
import { matches, search, type Entry } from "../../src/client/search";
import { chapters } from "../../src/curriculum/chapters";
import { loadLesson } from "../../src/lessons/registry";
import { GET } from "../../src/pages/search.json";

describe("matches (the site's search)", () => {
  const text = "4.4 ReplicaSets and Deployments Workloads";
  it.each(["4.4", "replica", "DEPLOY", "deployments replica", "sets", "deployments.", "rs", "réplica"])("finds %s", (q) => expect(matches(text, q)).toBe(true));
  it.each(["4.5", "service", "replica service", "ets"])("does not find %s", (q) => expect(matches(text, q)).toBe(false));
});

describe("search", () => {
  const e = (name: string, about = "", more = ""): Entry => ({ kind: "lesson", name, about, path: "", more });
  const list = [e("Pods", "", "probe"), e("Kubelet", "It runs each probe"), e("Probes")];
  it("puts a match in the name first, then the line under it, then the rest", () => {
    expect(search(list, "probe").map((x) => x.name)).toEqual(["Probes", "Kubelet", "Pods"]);
  });
  it("finds nothing for no words", () => {
    expect(search(list, "")).toEqual([]);
    expect(search(list, "?!")).toEqual([]);
  });
});

describe("search.json", async () => {
  const entries = (await (await GET({} as never)).json()) as Entry[];
  const of = (kind: string) => entries.filter((x) => x.kind === kind);
  it("has every published lesson, chapter and exam question, each at its own address", async () => {
    const ready = chapters.flatMap((ch) => ch.lessons.filter((l) => l.status === "ready"));
    const texts = await Promise.all(ready.map((l) => loadLesson(l.id)));
    expect(of("lesson")).toHaveLength(ready.length);
    expect(of("chapter")).toHaveLength(chapters.length);
    expect(of("question")).toHaveLength(texts.reduce((n, l) => n + (l.text.examDetails?.length ?? 0), 0));
    expect(new Set(entries.map((x) => x.path)).size).toBe(entries.length);
  });
  it("finds the terms a lesson teaches, and kubectl's short names", () => {
    for (const q of ["kube-apiserver", "pvc", "CrashLoopBackOff", "netpol"]) expect(search(entries, q).filter((x) => x.kind === "lesson"), q).not.toEqual([]);
  });
  it.each([["svc", "6.2"], ["sa", "5.4"], ["sc", "8.3"], ["po", "4.1"], ["netpol", ""], ["pvc", "8.2"], ["pv", "8.2"], ["ns", ""]])("%s finds what it is short for first", (q, id) => {
    const [first] = search(entries, q).filter((x) => x.kind === "lesson");
    expect(first).toBeDefined();
    if (id) expect(first!.name).toMatch(new RegExp(`^${id.replace(".", "\\.")} `));
  });
  it("is plain words", () => {
    for (const x of entries) expect(`${x.name} ${x.about} ${x.more ?? ""}`).not.toMatch(/<\/?(b|code)>|&(lt|gt|amp);/);
  });
  it("finds a question by a word in its answer only", () => {
    const [q] = of("question").filter((x) => x.more);
    const word = q!.more!.split(/\W+/).filter((w) => w.length > 5 && !matches(`${q!.name} ${q!.about}`, w))[0]!;
    expect(search(entries, word)).toContain(q);
  });
});
