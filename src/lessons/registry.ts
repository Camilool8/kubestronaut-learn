import { loadFrom, type LessonRegistry } from "./load";
import { LessonError } from "./define";

/** Every lesson folder, keyed by lesson id. Built from `lesson.ts` (structure) and the sibling `en.yaml` (text). */
export const registry: LessonRegistry = loadFrom(
  import.meta.glob("./**/lesson.ts") as Parameters<typeof loadFrom>[0],
  import.meta.glob("./**/en.yaml", { query: "?raw", import: "default" }) as Parameters<typeof loadFrom>[1],
);

/** Loads a lesson and runs both validators. */
export async function loadLesson(id: string) {
  const load = registry[id];
  if (!load) throw new LessonError(`lesson ${id} not found`, [`no lesson folder for id "${id}"`]);
  return load();
}
