import { defineLesson } from "../../define";
import { facts, scene, STATES, type NativeState } from "./scene";

export default defineLesson<NativeState>({
  id: "17.1",
  chapter: "17",
  slug: "what-cloud-native-means",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Architecture", weight: 12, source: "kcna-curriculum" },
  sources: [
    { id: "definition", title: "CNCF Cloud Native Definition v1.1", url: "https://github.com/cncf/toc/blob/main/DEFINITION.md", publisher: "CNCF" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "word", state: STATES["word"], lines: [], sources: ["definition"] },
    { id: "way", state: STATES["way"], lines: [], sources: ["definition"] },
    { id: "loose", state: STATES["loose"], lines: [], sources: ["definition"] },
    { id: "five", state: STATES["five"], lines: [], sources: ["definition"] },
    { id: "tools", state: STATES["tools"], lines: [], sources: ["definition"] },
    { id: "often", state: STATES["often"], lines: [], sources: ["definition"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["definition"] },
  ],
  scene,
  facts,
});
