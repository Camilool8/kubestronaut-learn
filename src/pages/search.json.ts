import type { APIRoute } from "astro";
import type { Entry } from "../client/search";
import { places } from "../components/places";
import { chapters } from "../curriculum/chapters";
import { questionId } from "../curriculum/questions";
import { c } from "../curriculum/text";
import { chapterPath, lessonPath } from "../curriculum/urls";
import { t } from "../i18n/t";
import { loadLesson } from "../lessons/registry";

/** The lesson text's markup is <b> and <code> only (validated at build time); the search reads and shows plain words. */
const words = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** What a lesson's text marks as a term (<b>) or as code, each once: kube-apiserver, CrashLoopBackOff. */
const terms = (html: string) => [...new Set([...html.matchAll(/<(b|code)>(.*?)<\/\1>/gs)].map((m) => words(m[2]!)))];

/** Everything the site's search can find (src/client/search.ts), in the course's order. */
export const GET: APIRoute = async () => {
  const entries: Entry[] = places.map((p) => ({ kind: "page", name: t(`bar.places.${p.id}`), about: t(`search.pages.${p.id}`), path: p.href.slice(import.meta.env.BASE_URL.length) }));
  for (const ch of chapters) {
    const chapter = t("lesson.chapterCrumb", { number: Number(ch.id), title: c(`chapters.${ch.id}.title`) });
    entries.push({ kind: "chapter", name: chapter, about: c(`chapters.${ch.id}.purpose`), path: chapterPath(ch) });
    for (const l of ch.lessons.filter((x) => x.status === "ready")) {
      const { def, text } = await loadLesson(l.id);
      entries.push({ kind: "lesson", name: `${l.id} ${text.title}`, about: text.summary, path: lessonPath(ch, l), more: [chapter, ...def.steps.map((s) => text.steps[s.id]!.label), ...Object.values(text.sceneLabels ?? {}), ...terms(def.steps.flatMap((s) => text.steps[s.id]!.body).join(" "))].join(" ") });
      (text.examDetails ?? []).forEach((d, i) =>
        entries.push({ kind: "question", name: words(d.question), about: t("search.questionOf", { id: l.id, title: text.title }), path: `${chapterPath(ch)}#${questionId(l.id, i)}`, more: words(d.answer) }),
      );
    }
  }
  return new Response(JSON.stringify(entries), { headers: { "Content-Type": "application/json" } });
};
