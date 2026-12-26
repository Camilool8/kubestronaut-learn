import { defineLesson } from "../../define";
import { facts, scene, STATES, type ExamsState } from "./scene";

export default defineLesson<ExamsState>({
  id: "17.6",
  chapter: "17",
  slug: "certifications-kubestronaut-path",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "kcna", title: "Kubernetes and Cloud Native Associate", url: "https://www.cncf.io/training/certification/kcna/", publisher: "CNCF" },
    { id: "kcsa", title: "Kubernetes and Cloud Native Security Associate", url: "https://www.cncf.io/training/certification/kcsa/", publisher: "CNCF" },
    { id: "ckad", title: "Certified Kubernetes Application Developer", url: "https://www.cncf.io/training/certification/ckad/", publisher: "CNCF" },
    { id: "cka", title: "Certified Kubernetes Administrator", url: "https://www.cncf.io/training/certification/cka/", publisher: "CNCF" },
    { id: "cks", title: "Certified Kubernetes Security Specialist", url: "https://www.cncf.io/training/certification/cks/", publisher: "CNCF" },
    { id: "allowed", title: "Certification Resources Allowed", url: "https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed", publisher: "The Linux Foundation" },
    { id: "curriculum", title: "Open Source Curriculum", url: "https://github.com/cncf/curriculum", publisher: "CNCF" },
    { id: "kubestronaut", title: "Kubestronaut Program", url: "https://www.cncf.io/training/kubestronaut/", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "choose", state: STATES["choose"], lines: [], sources: ["kcna", "kcsa"] },
    { id: "work", state: STATES["work"], lines: [], sources: ["ckad", "cka", "cks"] },
    { id: "order", state: STATES["order"], lines: [], sources: ["cks"] },
    { id: "clock", state: STATES["clock"], lines: [], sources: ["cka", "allowed"] },
    { id: "learn", state: STATES["learn"], lines: [], sources: ["curriculum"] },
    { id: "star", state: STATES["star"], lines: [], sources: ["kubestronaut", "cks"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["kubestronaut"] },
  ],
  scene,
  facts,
});
