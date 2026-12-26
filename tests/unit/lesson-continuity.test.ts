// @vitest-environment jsdom
/*
 * Every lesson builds on the ones before it (docs/visual-vocabulary.md, "Every lesson builds on the ones before it").
 * The published lessons are read in course order, as a learner meets them, so publishing an earlier lesson after a
 * later one checks the later one against it again.
 */
import { READY } from "../../src/curriculum/ready";
import { loadLesson } from "../../src/lessons/registry";
import type { LoadedLesson } from "../../src/lessons/load";

const NS = "http://www.w3.org/2000/svg";

/**
 * The steps where the Pod changes between open (a tray, seen from inside) and closed (a block), by lesson and step id.
 * Each one says so in its text. Add a step here only after writing that sentence and showing the change.
 */
const POD_CHANGES = ["4.1 one-container", "4.4 closed", "5.1 variable", "6.1 addresses", "7.5 sidecar", "7.5 ambient", "8.1 lost", "8.2 outside", "8.4 helpers", "8.4 way", "9.4 each", "9.5 promised", "12.6 plain", "12.7 pods", "18.2 why", "18.3 copies", "18.5 vm", "18.5 recap", "19.7 mount", "19.7 once"];

/** Drawings that share an icon with another object on purpose, by lesson and actor. */
const ICON_EXCEPTIONS: Record<string, string> = {
  "2.1 way-managed": "a control plane on a provider's machines: the provider's cloud, with the control plane's icon",
};

const lessons: LoadedLesson[] = await Promise.all(READY.map((id) => loadLesson(id)));

/** One drawn block: what it is, and what tells it apart. */
interface Look {
  where: string;
  kind: string;
  icon: string | undefined;
  /** Its icon and the details on its faces: a block is recognised by at least one of them. */
  signs: string[];
  title: string | undefined;
}

const build = ({ def, text }: LoadedLesson) => def.scene.build(document.createElementNS(NS, "g") as SVGGElement, text.sceneLabels);
/** pod-alt is a Pod too: it only differs from its neighbours. */
const kindOf = (box: Element) => (/box--([a-z-]+)/.exec(box.getAttribute("class")!)?.[1] ?? "").replace("pod-alt", "pod");

function looks(lesson: LoadedLesson): Look[] {
  const out: Look[] = [];
  for (const [actor, el] of build(lesson)) {
    for (const box of el.querySelectorAll(".box:not(.box--ghost)")) {
      const g = box.parentElement!;
      const icon = /decal--([\w-]+)/.exec(g.querySelector(":scope > .decal")?.getAttribute("class") ?? "")?.[1];
      const details = ["door", "mark", "ribs", "rim"].filter((c) => g.querySelector(`:scope > .${c}`));
      const title = g.querySelector(":scope > .sticker .sticker-title")?.textContent || undefined;
      out.push({ where: `${lesson.def.id} ${actor}`, kind: kindOf(box), icon, signs: [...(icon ? [icon] : []), ...details], title });
    }
  }
  return out;
}

const all = lessons.flatMap(looks);

test("there are lessons and drawings to compare", () => {
  expect(lessons.length).toBeGreaterThan(1);
  expect(all.some((l) => l.icon === "pod")).toBe(true);
});

test("an icon stands on the same kind of block as in the lesson that showed it first", () => {
  const first = new Map<string, Look>();
  for (const look of all) {
    if (!look.icon || ICON_EXCEPTIONS[look.where]) continue;
    const seen = first.get(look.icon);
    if (!seen) first.set(look.icon, look);
    else expect(look.kind, `${look.where}: the ${look.icon} icon, first drawn at ${seen.where}`).toBe(seen.kind);
  }
});

test("a name stands for the same thing as in the lesson that used it first: the same kind, with a sign in common", () => {
  const first = new Map<string, Look>();
  for (const look of all) {
    if (!look.title) continue;
    const seen = first.get(look.title);
    if (!seen) {
      first.set(look.title, look);
      continue;
    }
    const what = `${look.where}: "${look.title}", first drawn at ${seen.where}`;
    expect(look.kind, what).toBe(seen.kind);
    if (seen.signs.length) expect(look.signs.some((s) => seen.signs.includes(s)), `${what}: ${look.signs} against ${seen.signs}`).toBe(true);
  }
});

test("the Pod opens or closes only at a step that says so", () => {
  const changes: string[] = [];
  let last: string | undefined;
  for (const lesson of lessons) {
    const actors = build(lesson);
    for (const step of lesson.def.steps) {
      const view = lesson.def.scene.view(step.state);
      const forms = new Set<string>();
      for (const [id, el] of actors) {
        if (!view[id]!.o) continue;
        for (const box of el.querySelectorAll(".box--pod, .box--pod-alt")) forms.add(box.parentElement!.querySelector(":scope > .rim") ? "open" : "closed");
      }
      if (!forms.size) continue;
      const form = [...forms].sort().join(" and ");
      if (last && form !== last) {
        changes.push(`${lesson.def.id} ${step.id}`);
        const { label, body } = lesson.text.steps[step.id]!;
        for (const word of form.split(" and ")) expect([label, ...body].join(" "), `${lesson.def.id} ${step.id}: the Pod is now ${form}, and the text does not say it`).toMatch(new RegExp(`\\b${word}\\b`, "i"));
      }
      last = form;
    }
  }
  expect(changes).toEqual(POD_CHANGES);
});
