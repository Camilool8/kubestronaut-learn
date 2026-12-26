/*
 * What each page is, in schema.org words, for search engines. It says only what the page itself says.
 */
import { t } from "../i18n/t";
import { course } from "../../course.config";
import type { ChapterDef } from "./chapters";
import { c } from "./text";
import { chapterPath } from "./urls";

const root = `${course.site}${course.base}`;
const site = () => ({ "@type": "Organization", name: t("site.name"), url: root });
const free = { inLanguage: "en", isAccessibleForFree: true } as const;

export const courseData = () => ({
  "@type": "Course",
  name: t("home.heading"),
  description: t("home.description"),
  url: root,
  provider: site(),
  ...free,
});

export const lessonData = (o: { title: string; summary: string; path: string }) => ({
  "@type": "LearningResource",
  name: o.title,
  description: o.summary,
  url: `${root}${o.path}`,
  learningResourceType: "Lesson",
  isPartOf: { "@type": "Course", name: t("home.heading"), url: root },
  provider: site(),
  ...free,
});

/** The way to a page: the course, its chapter, and the lesson when there is one. */
export function trail(chapter: ChapterDef, lesson?: { title: string; path: string }) {
  const places = [
    { title: t("site.name"), path: "" },
    { title: c(`chapters.${chapter.id}.title`), path: chapterPath(chapter) },
    ...(lesson ? [lesson] : []),
  ];
  return {
    "@type": "BreadcrumbList",
    itemListElement: places.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.title, item: `${root}${p.path}` })),
  };
}
