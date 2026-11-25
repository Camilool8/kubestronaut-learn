import type { ChapterDef, LessonRef } from "./chapters";
import { lessonPath } from "./urls";

export type Status = LessonRef["status"];

/** "ready" once at least one lesson of the chapter is ready, "soon" before that. */
export function chapterStatus(chapter: ChapterDef): Status {
  return chapter.lessons.some((l) => l.status === "ready") ? "ready" : "soon";
}

/** Every ready lesson with its chapter, in curriculum order. */
export function readyLessons(chapters: ChapterDef[]): { chapter: ChapterDef; lesson: LessonRef }[] {
  return chapters.flatMap((chapter) => chapter.lessons.filter((l) => l.status === "ready").map((lesson) => ({ chapter, lesson })));
}

export type NextLesson = { status: "ready"; id: string; href: string } | { status: "soon"; id: string };

/**
 * The lesson after `id` in curriculum order, across chapters: a link (`base` + lessonPath) when it is ready, its id
 * alone when it is not, null after the last lesson. Throws for an id that is not in the curriculum.
 */
export function nextLesson(chapters: ChapterDef[], id: string, base: string): NextLesson | null {
  const order = chapters.flatMap((chapter) => chapter.lessons.map((lesson) => ({ chapter, lesson })));
  const here = order.findIndex((e) => e.lesson.id === id);
  if (here < 0) throw new Error(`nextLesson: lesson ${id} is not in the curriculum`);
  const next = order[here + 1];
  if (!next) return null;
  return next.lesson.status === "ready"
    ? { status: "ready", id: next.lesson.id, href: `${base}${lessonPath(next.chapter, next.lesson)}` }
    : { status: "soon", id: next.lesson.id };
}
