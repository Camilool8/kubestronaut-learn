import type { APIRoute } from "astro";
import { CHAPTER_ART, chapterArtPath } from "../../curriculum/art";
import { artFile, type ArtTheme } from "../../engine/art";
import { staticScene } from "../../engine/static";
import { loadLesson } from "../../lessons/registry";

/** One wordless picture per chapter and theme, drawn at build time from the lesson step that CHAPTER_ART names. */
export function getStaticPaths() {
  return Object.keys(CHAPTER_ART).flatMap((chapter) =>
    (["light", "dark"] as const).map((theme) => ({
      params: { file: chapterArtPath(chapter, theme).replace(/^art\/|\.svg$/g, "") },
      props: { chapter, theme },
    })),
  );
}

export const GET: APIRoute<{ chapter: string; theme: ArtTheme }> = async ({ props }) => {
  const { lesson, step } = CHAPTER_ART[props.chapter]!;
  const { def, text } = await loadLesson(lesson);
  const art = staticScene(def.scene, def.steps[step - 1]!.state, text.sceneLabels, undefined, { bare: true });
  return new Response(artFile(art, props.theme), { headers: { "Content-Type": "image/svg+xml" } });
};
