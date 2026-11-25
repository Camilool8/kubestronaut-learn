import { course } from "../../course.config";
import { chapters } from "../../src/curriculum/chapters";
import { checkFreshness } from "../../src/lessons/freshness";
import { registry, loadLesson } from "../../src/lessons/registry";

describe("freshness gate", () => {
  it("every ready lesson is current for the course's Kubernetes version", async () => {
    const status = new Map(chapters.flatMap((c) => c.lessons.map((l) => [l.id, l.status] as const)));
    const lessons = await Promise.all(
      Object.keys(registry).map(async (id) => {
        const { def } = await loadLesson(id);
        return { id, status: status.get(id) ?? "soon", verifiedAgainst: def.verifiedAgainst, checkedOn: def.checkedOn, maxAgeDays: def.maxAgeDays };
      }),
    );
    const problems = checkFreshness(lessons, course.kubernetes, new Date());
    expect(problems, problems.join("\n")).toEqual([]);
  });
});
