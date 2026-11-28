import { parse } from "yaml";
import { course } from "../../course.config";
import { chapters, type ChapterDef } from "../curriculum/chapters";
import { c as curriculumText } from "../curriculum/text";
import { lessonPath } from "../curriculum/urls";
import { LessonError, defineLesson, parseLessonText, validateLessonText, type LessonDef, type LessonText } from "./define";

export type LoadedLesson = { def: LessonDef<unknown>; text: LessonText };
export type LessonRegistry = Record<string, () => Promise<LoadedLesson>>;

type StructureEntries = Record<string, () => Promise<{ default?: LessonDef<any> }>>;
type TextEntries = Record<string, () => Promise<string>>;

const PATH = /^\.\/\d+-[^/]+\/(\d+)-(\d+)-[^/]+\/lesson\.ts$/;

/** "./04-workloads/4-4-replicasets-deployments/lesson.ts" -> "4.4"; null when the folder is not named that way. */
export function lessonKey(path: string): string | null {
  const m = /\/(\d+)-(\d+)-[^/]+\/[^/]+$/.exec(path);
  return m ? `${m[1]}.${m[2]}` : null;
}

const dirOf = (path: string) => path.replace(/^\.\//, "").replace(/\/[^/]+$/, "");

/** The one path a lesson may live at, from its chapter and slug: ./<chapter>/<lesson>/lesson.ts. */
function expectedPath(chapter: string, slug: string): string | null {
  const c = chapters.find((x) => x.id === chapter);
  const l = c?.lessons.find((x) => x.slug === slug);
  return c && l ? `./${lessonPath(c, l)}lesson.ts` : null;
}

/**
 * Problems with a lesson's exam against the practice links: its bank must be the cert's bank in course.config.ts,
 * and its domain one of the domains the chapter's checkpoint lists for the cert. Empty when consistent.
 */
export function checkPractice(def: LessonDef<unknown>, chapter: ChapterDef): string[] {
  const exam = def.exam;
  if (!exam) return [];
  const problems: string[] = [];
  const bank = course.banks[exam.cert];
  if (exam.bank !== bank) problems.push(`exam.bank "${exam.bank}" is not the ${exam.cert} bank "${bank}"`);
  const entry = chapter.checkpoint.find((e) => e.cert === exam.cert);
  if (!entry) problems.push(`chapter ${chapter.id} has no ${exam.cert} checkpoint`);
  else {
    const names = entry.domains.map((code) => curriculumText(`exams.${exam.cert}.domains.${code}`));
    if (!names.includes(exam.domain)) problems.push(`exam domain "${exam.domain}" is not in chapter ${chapter.id}'s ${exam.cert} checkpoint`);
  }
  return problems;
}

/** Pairs each lesson.ts with its sibling en.yaml. Throws at once when folders are incomplete; validation runs on load. */
export function loadFrom(structure: StructureEntries, texts: TextEntries): LessonRegistry {
  const out: LessonRegistry = {};
  const problems: string[] = [];
  const textByDir = new Map(Object.entries(texts).map(([p, fn]) => [dirOf(p), fn]));
  const structureDirs = new Set(Object.keys(structure).map(dirOf));
  const pathOf = new Map<string, string>();

  for (const dir of textByDir.keys()) {
    if (!structureDirs.has(dir)) problems.push(`${dir} has en.yaml but no lesson.ts`);
  }

  for (const [path, load] of Object.entries(structure)) {
    const dir = dirOf(path);
    const key = lessonKey(path);
    const readText = textByDir.get(dir);
    if (!key || !PATH.test(path)) {
      problems.push(`${path} must be ./<chapterId>-<chapterSlug>/<n>-<m>-<lessonSlug>/lesson.ts`);
      continue;
    }
    if (!readText) {
      problems.push(`${dir} has lesson.ts but no en.yaml`);
      continue;
    }
    const other = pathOf.get(key);
    if (other) {
      problems.push(`lesson ${key} is declared twice: ${other} and ${path}`);
      continue;
    }
    pathOf.set(key, path);
    out[key] = async () => {
      const mod = await load();
      if (!mod.default) throw new LessonError(`lesson ${key} is invalid`, [`${path} has no default export (use export default defineLesson(...))`]);
      const def = defineLesson(mod.default) as LessonDef<unknown>;
      if (def.id !== key) throw new LessonError(`lesson ${def.id} is invalid`, [`id "${def.id}" does not match its directory (${dir})`]);
      const want = expectedPath(def.chapter, def.slug);
      if (!want) {
        // defineLesson already rejects an unknown chapter/slug, so this is a guard, not a normal path.
        throw new LessonError(`lesson ${def.id} is invalid`, [`chapter "${def.chapter}" with slug "${def.slug}" is not in the curriculum`]);
      }
      if (want !== path) throw new LessonError(`lesson ${def.id} is invalid`, [`lesson is at ${path} but its chapter and slug put it at ${want}`]);
      const practice = checkPractice(def, chapters.find((x) => x.id === def.chapter)!);
      if (practice.length) throw new LessonError(`lesson ${def.id} is invalid`, practice);
      let parsed: unknown;
      try {
        parsed = parse(await readText());
      } catch (e) {
        throw new LessonError(`lesson ${def.id} text is invalid`, [`${dir}/en.yaml is not valid YAML: ${e instanceof Error ? e.message : String(e)}`]);
      }
      const text = parseLessonText(def.id, parsed);
      validateLessonText(def, text);
      return { def, text };
    };
  }
  if (problems.length) throw new LessonError("lesson folders are incomplete", problems);
  return out;
}
