import { parse } from "yaml";
import { LessonError, defineLesson, validateLessonText, type LessonDef, type LessonText } from "./define";

export type LoadedLesson = { def: LessonDef<unknown>; text: LessonText };
export type LessonRegistry = Record<string, () => Promise<LoadedLesson>>;

type StructureEntries = Record<string, () => Promise<{ default: LessonDef<any> }>>;
type TextEntries = Record<string, () => Promise<string>>;

/** "./04-workloads/4-4-replicasets-deployments/lesson.ts" -> "4.4"; null when the folder is not named that way. */
export function lessonKey(path: string): string | null {
  const m = /\/(\d+)-(\d+)-[^/]+\/[^/]+$/.exec(path);
  return m ? `${m[1]}.${m[2]}` : null;
}

const dirOf = (path: string) => path.replace(/^\.\//, "").replace(/\/[^/]+$/, "");

/** Pairs each lesson.ts with its sibling en.yaml. Throws at once when a pair is incomplete; validation runs on load. */
export function loadFrom(structure: StructureEntries, texts: TextEntries): LessonRegistry {
  const out: LessonRegistry = {};
  const problems: string[] = [];
  const textByDir = new Map(Object.entries(texts).map(([p, fn]) => [dirOf(p), fn]));

  for (const [path, load] of Object.entries(structure)) {
    const dir = dirOf(path);
    const key = lessonKey(path);
    const readText = textByDir.get(dir);
    if (!key) {
      problems.push(`${dir} is not named like 4-4-slug inside a chapter folder`);
      continue;
    }
    if (!readText) {
      problems.push(`${dir} has lesson.ts but no en.yaml`);
      continue;
    }
    out[key] = async () => {
      const def = defineLesson((await load()).default) as LessonDef<unknown>;
      if (def.id !== key) throw new LessonError(`lesson ${def.id} is invalid`, [`id "${def.id}" does not match its directory (${dir})`]);
      const text = parse(await readText()) as LessonText;
      validateLessonText(def, text);
      return { def, text };
    };
  }
  if (problems.length) throw new LessonError("lesson folders are incomplete", problems);
  return out;
}
