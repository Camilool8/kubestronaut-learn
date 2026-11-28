import { course } from "../../course.config";
import { chapters } from "../../src/curriculum/chapters";
import { TRACKS, groupChaptersByTrack, trackForChapter } from "../../src/curriculum/tracks";

test("course pins", () => {
  expect(course.kubernetes).toBe("1.37");
  expect(course.base).toBe("/kubestronaut-learn/");
  expect(course.drill("ckad-mock-01", "Application Deployment")).toBe(
    "http://localhost:8080/#/exams/ckad-mock-01/mode?domain=Application%20Deployment",
  );
});

test("landing anchors", () => {
  expect(course.landingAnchors).toEqual({
    grading: "#grading",
    examCkad: "#exam-ckad",
    examCka: "#exam-cka",
    examKcna: "#exam-kcna",
  });
});

test("exam banks per cert", () => {
  expect(course.banks).toEqual({ CKA: "cka-mock-01", CKAD: "ckad-mock-01", KCNA: "kcna-mock" });
});

test("curriculum tracks partition all 21 chapters in order", () => {
  expect(TRACKS.map((t) => t.id)).toEqual(["foundations", "workloads-net", "ops-security", "ecosystem-ai"]);
  const grouped = groupChaptersByTrack(chapters);
  expect(grouped.flatMap((t) => t.chapters.map((c) => c.id))).toEqual(chapters.map((c) => c.id));
  expect(grouped.reduce((sum, t) => sum + t.lessonCount, 0)).toBe(148);
  expect(trackForChapter("00")?.id).toBe("foundations");
  expect(trackForChapter("04")?.id).toBe("workloads-net");
  expect(trackForChapter("12")?.id).toBe("ops-security");
  expect(trackForChapter("20")?.id).toBe("ecosystem-ai");
});
