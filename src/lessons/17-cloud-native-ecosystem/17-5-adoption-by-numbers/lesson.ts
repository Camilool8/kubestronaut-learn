import { defineLesson } from "../../define";
import { facts, scene, STATES, type NumbersState } from "./scene";

export default defineLesson<NumbersState>({
  id: "17.5",
  chapter: "17",
  slug: "adoption-by-numbers",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "survey", title: "CNCF Annual Cloud Native Survey", url: "https://www.cncf.io/wp-content/uploads/2026/01/CNCF_Annual_Survey_Report_final.pdf", publisher: "CNCF" },
    { id: "devstats", title: "Kubernetes DevStats", url: "https://k8s.devstats.cncf.io/", publisher: "CNCF" },
    { id: "conformance", title: "Certified Kubernetes Software Conformance", url: "https://www.cncf.io/training/certification/software-conformance/", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "head", state: STATES["head"], lines: [], sources: ["survey"] },
    { id: "who", state: STATES["who"], lines: [], sources: ["survey"] },
    { id: "what", state: STATES["what"], lines: [], sources: ["survey"] },
    { id: "small", state: STATES["small"], lines: [], sources: ["survey"] },
    { id: "time", state: STATES["time"], lines: [], sources: ["survey"] },
    { id: "bad", state: STATES["bad"], lines: [], sources: ["survey"] },
    { id: "other", state: STATES["other"], lines: [], sources: ["devstats", "conformance"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["survey"] },
  ],
  scene,
  facts,
});
