import { parse } from "yaml";
import { course } from "../../course.config";
import { lessonKey } from "./load";

/** The hands-on tasks of one exam topic that practise a lesson, from its practice.yaml. */
export interface SimTopic {
  cert: string;
  bank: string;
  domain: string;
  titles: string[];
}

const files = import.meta.glob("./**/practice.yaml", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;
const fileOf = new Map(Object.entries(files).map(([path, load]) => [lessonKey(path), load]));

/** One entry per exam and topic, in the file's order. KCNA is left out: its questions are multiple choice, answered on the chapter's page. */
export async function simTopics(lessonId: string): Promise<SimTopic[]> {
  const raw = await fileOf.get(lessonId)?.();
  if (!raw) return [];
  const questions: { bank: string; title: string; domain: string }[] = parse(raw).simulator?.questions ?? [];
  const topics: SimTopic[] = [];
  for (const { bank, title, domain } of questions) {
    const cert = Object.entries(course.banks).find(([, b]) => b === bank)?.[0];
    if (!cert) throw new Error(`practice.yaml of lesson ${lessonId} names the bank "${bank}", which course.config.ts does not have`);
    if (cert === "KCNA") continue;
    const topic = topics.find((x) => x.bank === bank && x.domain === domain);
    if (topic) topic.titles.push(title);
    else topics.push({ cert, bank, domain, titles: [title] });
  }
  return topics;
}
