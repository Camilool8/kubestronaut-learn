import { defineLesson } from "../../define";
import { facts, scene, STATES, type FoundationState } from "./scene";

export default defineLesson<FoundationState>({
  id: "17.2",
  chapter: "17",
  slug: "how-cncf-works",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Architecture", weight: 12, source: "kcna-curriculum" },
  sources: [
    { id: "charter", title: "CNCF Charter", url: "https://github.com/cncf/foundation/blob/main/charter.md", publisher: "CNCF" },
    { id: "toc", title: "Technical Oversight Committee", url: "https://github.com/cncf/toc/blob/main/README.md", publisher: "CNCF" },
    { id: "enduser", title: "CNCF End User Community", url: "https://www.cncf.io/enduser/", publisher: "CNCF" },
    { id: "desk", title: "CNCF Service Desk", url: "https://github.com/cncf/servicedesk", publisher: "CNCF" },
    { id: "events", title: "KubeCon + CloudNativeCon", url: "https://www.cncf.io/kubecon-cloudnativecon-events/", publisher: "CNCF" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "gift", state: STATES["gift"], lines: [], sources: ["charter"] },
    { id: "money", state: STATES["money"], lines: [], sources: ["charter"] },
    { id: "seats", state: STATES["seats"], lines: [], sources: ["charter"] },
    { id: "tags", state: STATES["tags"], lines: [], sources: ["toc"] },
    { id: "users", state: STATES["users"], lines: [], sources: ["enduser", "charter"] },
    { id: "code", state: STATES["code"], lines: [], sources: ["charter", "desk", "events"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["charter"] },
  ],
  scene,
  facts,
});
