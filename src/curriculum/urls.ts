import type { ChapterDef, LessonRef } from "./chapters";

/** Chapter folder, relative to the site base, with a trailing slash. */
export function chapterPath(c: ChapterDef): string {
  return `${c.id}-${c.slug}/`;
}

/** Lesson folder, relative to the site base, with a trailing slash. */
export function lessonPath(c: ChapterDef, l: LessonRef): string {
  return `${c.id}-${c.slug}/${l.id.replace(".", "-")}-${l.slug}/`;
}
