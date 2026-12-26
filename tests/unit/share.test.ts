// @vitest-environment node
import { chapters } from "../../src/curriculum/chapters";
import { COVER, COVER_STEP, coverPath } from "../../src/curriculum/covers";
import { trail } from "../../src/curriculum/structured";
import { c } from "../../src/curriculum/text";
import { cover, plainCss, screenshotArt, words, wrap } from "../../src/engine/cover";
import { t } from "../../src/i18n/t";
import { loadLesson, registry } from "../../src/lessons/registry";
import { GET as sitemap } from "../../src/pages/sitemap.xml";

const ready = chapters.flatMap((ch) => ch.lessons.filter((l) => l.status === "ready").map((l) => l.id));

describe("covers", () => {
  it("name a file for each page", () => {
    expect(coverPath("")).toBe("cover/home.jpg");
    expect(coverPath("02-cluster/")).toBe("cover/02-cluster.jpg");
    expect(coverPath("02-cluster/2-1-anatomy/")).toBe("cover/02-cluster/2-1-anatomy.jpg");
  });

  it("choose a step that the lesson has", async () => {
    for (const [id, step] of Object.entries(COVER_STEP)) {
      expect(registry, id).toHaveProperty([id]);
      expect(step, id).toBeLessThanOrEqual((await loadLesson(id)).def.steps.length);
    }
  });

  it("have room for the words of every lesson and chapter", async () => {
    for (const id of ready) {
      const { text } = await loadLesson(id);
      expect(() => words({ label: t("cover.lesson", { id }), title: text.title, text: text.summary }), id).not.toThrow();
    }
    for (const { id } of chapters) expect(() => words({ label: "Chapter", title: c(`chapters.${id}.title`), text: c(`chapters.${id}.purpose`) }), id).not.toThrow();
  });

  it("refuse words that do not fit or have no letters in the font", () => {
    expect(() => words({ label: "x", title: "Donaudampfschifffahrtsgesellschaft", text: "x" })).toThrow(/does not fit/);
    expect(() => words({ label: "x", title: "学ぶ", text: "x" })).toThrow(/has no/);
  });

  it("break lines at spaces, inside the width", () => {
    const lines = wrap("body", "one two three four five six seven", 28, 160);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.map((l) => l.text).join(" ")).toBe("one two three four five six seven");
    for (const l of lines) expect(l.width).toBeLessThanOrEqual(160);
  });

  it("give the pixel program only the CSS it knows", () => {
    expect(plainCss(".box :is(.outline, .edges){stroke-width:calc(2 * 1.5px)}")).toBe(".box .outline,.box .edges{stroke-width:3px}");
    expect(plainCss(":is(.a, .b) .c, .d{stroke-width:calc(3px + 2 * 1px)}")).toBe(".a .c,.b .c,.d{stroke-width:5px}");
  });

  it("are JPEG files of the declared size", async () => {
    const { default: sharp } = await import("sharp");
    const file = await cover({ label: "Label", title: "Title", text: "Text" }, await screenshotArt("src/assets/sim/exam-dark.webp"));
    expect(await sharp(file).metadata()).toMatchObject({ format: "jpeg", width: COVER.width, height: COVER.height });
  });
});

describe("search engines", () => {
  it("get every published page in the sitemap, once", async () => {
    const xml = await (await sitemap({} as never)).text();
    const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]!);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls).toHaveLength(2 + chapters.length + ready.length);
    for (const url of urls) expect(url).toMatch(/^https:\/\/camilool8\.github\.io\/kubestronaut-learn\/([\w-]+\/){0,2}$/);
  });

  it("get the way to a lesson: course, chapter, lesson", () => {
    const { itemListElement } = trail(chapters[2]!, { title: "Anatomy", path: "02-x/2-1-y/" });
    expect(itemListElement.map((i) => i.position)).toEqual([1, 2, 3]);
    expect(itemListElement[2]).toMatchObject({ name: "Anatomy", item: "https://camilool8.github.io/kubestronaut-learn/02-x/2-1-y/" });
  });
});
