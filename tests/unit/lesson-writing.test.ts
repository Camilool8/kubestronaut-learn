/* The limits of docs/WRITING.md, held on every published lesson. */
import { READY } from "../../src/curriculum/ready";
import type { StepText } from "../../src/lessons/define";
import { loadLesson } from "../../src/lessons/registry";

const MAX = { body: 45, sentence: 20, paragraphs: 3, bold: 2, recapBold: 3, boldWords: 5, note: 35, answer: 30, detail: 40, trySteps: 5, tryCommands: 4 };
const LESSON = { min: 170, max: 400 };

const plain = (s: string) => s.replace(/<[^>]+>/g, "");
const count = (s: string) => plain(s).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const sentences = (s: string) => plain(s).split(/(?<=[.!?])\s+/);
const bolds = (s: string) => [...s.matchAll(/<b>(.*?)<\/b>/g)].map((m) => m[1]!);
const prose = (t: StepText) => [...t.body, t.note?.text ?? "", t.check?.question ?? "", t.check?.answer ?? "", t.leadsTo ?? ""].filter(Boolean);
/** Reminders, pointers ahead, and words that blame a stuck reader. */
const BANNED = /\b(lesson \d+\.\d+|as we saw|as you saw|go back to|in this lesson|next lesson|simply|just|easy|easily|obviously|utili[sz]e)\b/i;

for (const id of READY) {
  describe(`lesson ${id} follows docs/WRITING.md`, async () => {
    const { text } = await loadLesson(id);
    const steps = Object.entries(text.steps);
    test.each(steps)("step %s keeps to the limits", (_, t) => {
      const recap = t.kind === "Recap";
      expect(count(t.body.join(" ")), "words").toBeLessThanOrEqual(MAX.body);
      expect(t.body.length, "paragraphs").toBeLessThanOrEqual(MAX.paragraphs);
      const bold = t.body.flatMap(bolds);
      expect(bold.length, "bold phrases").toBeGreaterThanOrEqual(1);
      expect(bold.length, "bold phrases").toBeLessThanOrEqual(recap ? MAX.recapBold : MAX.bold);
      for (const b of bold) expect(count(b), `bold: ${b}`).toBeLessThanOrEqual(MAX.boldWords);
      for (const s of prose(t).flatMap(sentences)) expect(count(s), s).toBeLessThanOrEqual(MAX.sentence);
      for (const p of prose(t)) expect(p.match(BANNED)?.[0], p).toBeUndefined();
      if (t.note) expect(count(t.note.text), "note").toBeLessThanOrEqual(MAX.note);
      if (t.check) expect(count(t.check.answer), "answer").toBeLessThanOrEqual(MAX.answer);
    });
    test("the recap asks one question, and no other step does", () => {
      expect(steps.filter(([, t]) => t.check).map(([step]) => step)).toEqual([steps.at(-1)![0]]);
    });
    test("only the last step says what question comes next", () => {
      expect(steps.filter(([, t]) => t.leadsTo).map(([step]) => step)).toEqual([steps.at(-1)![0]]);
    });
    test("exam details are short, one fact each, and never asked twice", () => {
      const details = text.examDetails ?? [];
      expect(details.length).toBeLessThanOrEqual(6);
      expect(new Set(details.map((d) => d.question)).size).toBe(details.length);
      for (const d of details) {
        expect(count(d.question), d.question).toBeLessThanOrEqual(MAX.sentence);
        expect(count(d.answer), d.answer).toBeLessThanOrEqual(MAX.detail);
        for (const s of sentences(d.answer)) expect(count(s), s).toBeLessThanOrEqual(MAX.sentence);
        expect(`${d.question} ${d.answer}`.match(BANNED)?.[0], d.question).toBeUndefined();
      }
    });
    test("the exercise never opens a secure address with busybox 1.36", () => {
      // Its Intel and AMD build fails on every https address: "TLS error from peer (alert code 47)".
      const all = (text.tryIt?.steps ?? []).flatMap((s) => [s.file && "text" in s.file ? s.file.text : "", ...s.run]).join("\n");
      expect(all.includes("busybox:1.36") && /wget[^\n]*https:/.test(all)).toBe(false);
    });
    test("the exercise is short, and every sentence of it", () => {
      if (!text.tryIt) return;
      const { lead, needs, steps: todo } = text.tryIt;
      expect(todo.length).toBeLessThanOrEqual(MAX.trySteps);
      for (const p of [lead, needs ?? "", ...todo.flatMap((s) => [s.do, s.see ?? ""])].filter(Boolean)) {
        for (const s of sentences(p)) expect(count(s), s).toBeLessThanOrEqual(MAX.sentence);
        expect(p.match(BANNED)?.[0], p).toBeUndefined();
      }
      for (const s of todo) expect(s.run.length, s.do).toBeLessThanOrEqual(MAX.tryCommands);
    });
    test("the lesson is one to two minutes of reading", () => {
      const total = steps.flatMap(([, t]) => prose(t)).reduce((n, p) => n + count(p), 0);
      expect(total).toBeGreaterThanOrEqual(LESSON.min);
      expect(total).toBeLessThanOrEqual(LESSON.max);
    });
  });
}
