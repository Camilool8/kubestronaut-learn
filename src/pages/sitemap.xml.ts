import type { APIRoute } from "astro";
import { course } from "../../course.config";
import { chapters } from "../curriculum/chapters";
import { chapterPath, lessonPath } from "../curriculum/urls";

/** Every page a search engine may list. It has no dates: nothing here knows when a page last changed. */
export const GET: APIRoute = () => {
  const pages = ["", "exams/", "cluster/", "practice/", ...chapters.flatMap((ch) => [chapterPath(ch), ...ch.lessons.filter((l) => l.status === "ready").map((l) => lessonPath(ch, l))])];
  const urls = pages.map((p) => `<url><loc>${course.site}${course.base}${p}</loc></url>`).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { "Content-Type": "application/xml" },
  });
};
