/*
 * What the course has for each exam: its domains, heaviest first, and for each the chapters whose checkpoint names it.
 * A domain's weight comes from the lessons that name it (their `exam`), so it has one source.
 */
import { loadLesson } from "../lessons/registry";
import { chapters, type ChapterDef, type CheckpointEntry } from "./chapters";
import { c } from "./text";

export type Cert = CheckpointEntry["cert"];
/** The order a new reader takes them in. */
export const CERTS: readonly Cert[] = ["KCNA", "CKA", "CKAD"];

export interface DomainPlan {
  name: string;
  /** Percent of the exam. */
  weight: number;
  chapters: { chapter: ChapterDef; questions: number }[];
}

export async function examPlan(): Promise<Record<Cert, DomainPlan[]>> {
  const weights = new Map<string, number>();
  const questions = new Map<string, number>();
  for (const ch of chapters) {
    let n = 0;
    for (const l of ch.lessons.filter((x) => x.status === "ready")) {
      const { def, text } = await loadLesson(l.id);
      n += text.examDetails?.length ?? 0;
      if (def.exam) weights.set(`${def.exam.cert}/${def.exam.domain}`, def.exam.weight);
    }
    questions.set(ch.id, n);
  }
  const plan = (cert: Cert): DomainPlan[] => {
    const codes = [...new Set(chapters.flatMap((ch) => ch.checkpoint.filter((e) => e.cert === cert).flatMap((e) => e.domains)))];
    return codes
      .map((code) => {
        const name = c(`exams.${cert}.domains.${code}`);
        const weight = weights.get(`${cert}/${name}`);
        if (weight === undefined) throw new Error(`no lesson gives the weight of ${cert}'s "${name}"`);
        const list = chapters.filter((ch) => ch.checkpoint.some((e) => e.cert === cert && e.domains.includes(code)));
        return { name, weight, chapters: list.map((chapter) => ({ chapter, questions: questions.get(chapter.id)! })) };
      })
      .sort((a, b) => b.weight - a.weight);
  };
  return { KCNA: plan("KCNA"), CKA: plan("CKA"), CKAD: plan("CKAD") };
}
