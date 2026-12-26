import { defineLesson } from "../../define";
import { facts, scene, STATES, type MaturityState } from "./scene";

export default defineLesson<MaturityState>({
  id: "17.3",
  chapter: "17",
  slug: "project-maturity",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Architecture", weight: 12, source: "kcna-curriculum" },
  sources: [
    { id: "process", title: "Project Lifecycle & Process", url: "https://github.com/cncf/toc/blob/main/process/README.md", publisher: "CNCF" },
    { id: "projects", title: "Graduated and Incubating Projects", url: "https://www.cncf.io/projects/", publisher: "CNCF" },
    { id: "graduation", title: "Graduation Application", url: "https://github.com/cncf/toc/blob/main/.github/ISSUE_TEMPLATE/template-graduation-application.md", publisher: "CNCF" },
    { id: "archiving", title: "Project Archiving Process", url: "https://github.com/cncf/toc/blob/main/process/archiving.md", publisher: "CNCF" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "why", state: STATES["why"], lines: [], sources: ["process"] },
    { id: "sandbox", state: STATES["sandbox"], lines: [], sources: ["process"] },
    { id: "incubating", state: STATES["incubating"], lines: [], sources: ["process", "projects"] },
    { id: "graduated", state: STATES["graduated"], lines: [], sources: ["process", "graduation"] },
    { id: "vote", state: STATES["vote"], lines: [], sources: ["process"] },
    { id: "archived", state: STATES["archived"], lines: [], sources: ["archiving"] },
    { id: "choose", state: STATES["choose"], lines: [], sources: ["process"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["process"] },
  ],
  scene,
  facts,
});
