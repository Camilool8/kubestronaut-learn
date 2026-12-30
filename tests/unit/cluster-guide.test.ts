import sharp from "sharp";
import { describe, expect, test } from "vitest";
import tried from "./fixtures/cluster-commands.txt?raw";
import { arrow, blocksOf, guide, marked, SYSTEMS, DISTROS, type Block } from "../../src/cluster/guide";

const all = [...blocksOf(guide)];
const words = (b: Block): string[] => [b.p, ...(b.list ?? []), ...(b.numbered ?? []), ...(b.legend ?? [])].filter((x): x is string => typeof x === "string");
const pictures = Object.entries(guide.pictures);

describe("the guide's data", () => {
  test("three ways, in this order, each with steps that have a title and something to do", () => {
    expect(guide.ways.map((w) => w.id)).toEqual(["clicks", "commands", "build"]);
    for (const w of guide.ways) for (const s of w.steps) expect([s.title.length > 0, s.blocks.length > 0], s.title).toEqual([true, true]);
  });
  test("every Linux installs with its own commands, and never sees another one's", () => {
    const own = { ubuntu: "apt-get", debian: "apt-get", fedora: "dnf", arch: "pacman" };
    for (const w of guide.ways) for (const d of DISTROS) {
      const runs = [...blocksOf({ ways: [{ ...w, after: [] }] })].filter((b) => (b.block.at ?? "host") === "host" && (!b.os || b.os.includes("linux")) && (!b.distro || b.distro.split(" ").includes(d))).flatMap((b) => b.block.run ?? []);
      for (const tool of new Set(Object.values(own))) expect(runs.some((c) => c.includes(tool)), `${w.id} ${d} ${tool}`).toBe(tool === own[d] && !(w.id === "build" && d === "ubuntu")); // Ubuntu has snap already.
    }
  });
  test("every system gets steps in every way", () => {
    for (const w of guide.ways) {
      for (const os of SYSTEMS) expect(w.steps.filter((s) => !s.os || s.os.split(" ").includes(os)).length, `${w.id} ${os}`).toBeGreaterThan(4);
    }
  });
  test("a system or a Linux is one the page knows, and a part for one Linux is never seen elsewhere", () => {
    for (const { block, os, distro } of all) {
      for (const x of os?.split(" ") ?? []) expect(SYSTEMS, JSON.stringify(block).slice(0, 80)).toContain(x);
      for (const x of distro?.split(" ") ?? []) expect(DISTROS, JSON.stringify(block).slice(0, 80)).toContain(x);
      if (distro) expect(os, JSON.stringify(block).slice(0, 80)).toBe("linux");
    }
  });
  test("a block has one kind, and only the markup the page draws", () => {
    const kinds = ["p", "list", "numbered", "run", "see", "shot", "windows", "help"] as const;
    for (const { block } of all) {
      expect(kinds.filter((k) => block[k] !== undefined), JSON.stringify(block).slice(0, 80)).toHaveLength(1);
      for (const w of words(block)) expect(w.replace(/<\/?(b|code)>|<a href="(https:\/\/[^"]+|http:\/\/localhost:8088)">|<\/a>/g, ""), w).not.toMatch(/[<>]/);
    }
  });
  test("a sentence has 20 words at most", () => {
    for (const { block } of all) for (const w of words(block)) for (const x of w.replace(/<[^>]+>/g, "").split(/[.?!:] /)) expect(x.split(" ").length, x).toBeLessThanOrEqual(20);
  });
  test("the words are plain", () => {
    for (const { block } of all) for (const w of words(block)) expect(w).not.toMatch(/\b(just|simply|easy|easily|obviously|utili[sz]e)\b/i);
  });
  test("a command inside a sentence fits on one line of a narrow phone", () => {
    for (const { block } of all) for (const w of words(block)) for (const [, code] of w.matchAll(/<code>(.*?)<\/code>/g)) expect(code!.length, code).toBeLessThanOrEqual(30);
  });
  test("no token, no hash, no path of a home folder", () => {
    const text = JSON.stringify(guide);
    expect(text).not.toMatch(/\/Users\/|\/home\/|[a-z0-9]{6}\.[a-z0-9]{16}\b|sha256:[0-9a-f]{8}/);
  });
});

describe("the commands", () => {
  const listed = tried.split("\n").filter((l) => /^[+-] /.test(l)).map((l) => l.slice(2).replace(/\\n/g, "\n"));
  const used = [...new Set(all.flatMap(({ block }) => block.run ?? []))];
  test("each one is on the list that says whether it ran", () => expect(used.filter((c) => !listed.includes(c))).toEqual([]));
  test("the list has nothing the page no longer uses", () => expect(listed.filter((c) => !used.includes(c))).toEqual([]));
  test("every one says where to type it", () => {
    for (const { block } of all) if (block.run) expect(["host", "cp", "worker", "both", "dd", "ps", "admin", "ubuntu"], block.run[0]).toContain(block.at);
  });
});

describe("the pictures", () => {
  test("their words are plain and short, with only the markup the page draws", () => {
    for (const [, pic] of pictures) for (const w of [pic.alt, ...pic.marks.map((m) => m.text)]) {
      expect(w).not.toMatch(/\b(just|simply|easy|easily|obviously|utili[sz]e)\b/i);
      expect(w.replace(/<\/?(b|code)>/g, "")).not.toMatch(/[<>]/);
      for (const sentence of w.split(/[.?!] /)) expect(sentence.split(" ").length, sentence).toBeLessThanOrEqual(20);
    }
  });
  test("each file has an entry that is used, and each entry a file", () => {
    const files = Object.keys(import.meta.glob("../../src/assets/cluster/*.webp")).map((f) => f.replace(/^.*\/|\.webp$/g, "")).sort();
    expect(pictures.map(([n]) => n).sort()).toEqual(files);
    expect([...new Set(all.flatMap(({ block }) => block.shot ?? []))].sort()).toEqual(files);
  });
  test.each(pictures)("%s: has words for it, and its squares and numbers are inside", async (name, pic) => {
    expect(pic.alt.length).toBeGreaterThan(20);
    expect(pic.marks.length).toBeGreaterThan(0);
    const { width, height } = await sharp(`src/assets/cluster/${name}.webp`).metadata();
    for (const m of pic.marks) {
      const [x, y, x2, y2] = m.box;
      expect([x >= 0, y >= 0, x2 <= width!, y2 <= height!, x < x2, y < y2], m.text).toEqual([true, true, true, true, true, true]);
      const [fx, fy] = m.from;
      expect(fx > 0 && fy > 0 && fx < width! && fy < height!, m.text).toBe(true);
      expect(fx >= x && fx <= x2 && fy >= y && fy <= y2, `${m.text}: the number covers what it points at`).toBe(false);
    }
  });
});

describe("arrow", () => {
  test("ends at the closest edge of the square, a little outside", () => {
    const a = arrow({ box: [100, 100, 200, 140], from: [400, 120] }, 1000);
    expect(a.tip[1]).toBeCloseTo(120);
    expect(a.tip[0]).toBeGreaterThan(200);
    expect(a.tip[0]).toBeLessThan(215);
  });
});

describe("marked", () => {
  test("cuts a drawn window's text into plain, numbered and hidden parts", () => {
    expect(marked("ubuntu@{1|cp}:~$ ")).toEqual([{ text: "ubuntu@" }, { n: 1, parts: [{ text: "cp" }] }, { text: ":~$ " }]);
    expect(marked("{2|join --token ~~}")).toEqual([{ n: 2, parts: [{ text: "join --token " }, { hidden: true }] }]);
  });
});
