import type { APIRoute } from "astro";
import { CHAPTER_ART } from "../../curriculum/art";
import { chapters } from "../../curriculum/chapters";
import { COVER_STEP, coverPath } from "../../curriculum/covers";
import { c } from "../../curriculum/text";
import { chapterPath, lessonPath } from "../../curriculum/urls";
import { bestStep, cover, lessonArt, screenshotArt, type CoverWords } from "../../engine/cover";
import { t, tn } from "../../i18n/t";
import { loadLesson } from "../../lessons/registry";

/** One cover per page a reader may share: home, the exams, the cluster guide, the simulator guide, every chapter and every published lesson. */
interface Props {
  words: CoverWords;
  /** The lesson the picture comes from, and its step (chosen when left out). The simulator guide shows the simulator. */
  art: { lesson: string; step?: number } | "simulator";
}

export async function getStaticPaths() {
  const pages: { page: string; props: Props }[] = [
    { page: "", props: { words: { label: t("cover.home"), title: t("home.heading"), text: t("cover.homeText") }, art: CHAPTER_ART["02"]! } },
    { page: "exams/", props: { words: { label: t("cover.exams"), title: t("exams.title"), text: t("cover.examsText") }, art: { lesson: "17.6" } } },
    { page: "cluster/", props: { words: { label: t("cover.cluster"), title: t("cluster.title"), text: t("cover.clusterText") }, art: { lesson: "2.1" } } },
    { page: "practice/", props: { words: { label: t("cover.practice"), title: t("practice.title"), text: t("cover.practiceText") }, art: "simulator" } },
  ];
  for (const chapter of chapters) {
    const number = Number(chapter.id);
    const ready = chapter.lessons.filter((l) => l.status === "ready");
    pages.push({
      page: chapterPath(chapter),
      props: {
        words: { label: t("cover.chapter", { number, lessons: tn("cover.lessons", ready.length) }), title: c(`chapters.${chapter.id}.title`), text: c(`chapters.${chapter.id}.purpose`) },
        art: CHAPTER_ART[chapter.id]!,
      },
    });
    for (const ref of ready) {
      const { text } = await loadLesson(ref.id);
      const step = COVER_STEP[ref.id];
      pages.push({
        page: lessonPath(chapter, ref),
        props: { words: { label: t("cover.lesson", { id: ref.id }), title: text.title, text: text.summary }, art: { lesson: ref.id, ...(step ? { step } : {}) } },
      });
    }
  }
  return pages.map(({ page, props }) => ({ params: { file: coverPath(page).replace(/^cover\/|\.jpg$/g, "") }, props }));
}

export const GET: APIRoute<Props> = async ({ props: { words, art } }) => {
  const picture = async () => {
    if (art === "simulator") return screenshotArt("src/assets/sim/exam-dark.webp");
    const lesson = await loadLesson(art.lesson);
    return lessonArt(lesson, art.step ?? bestStep(lesson));
  };
  return new Response(await cover(words, await picture()), { headers: { "Content-Type": "image/jpeg" } });
};
