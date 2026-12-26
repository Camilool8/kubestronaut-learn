import { defineLesson } from "../../define";
import { facts, scene, STATES, type GovernState } from "./scene";

export default defineLesson<GovernState>({
  id: "17.4",
  chapter: "17",
  slug: "how-kubernetes-governs-itself",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Architecture", weight: 12, source: "kcna-curriculum" },
  sources: [
    { id: "governance", title: "Kubernetes Community Governance", url: "https://github.com/kubernetes/community/blob/main/governance.md", publisher: "Kubernetes" },
    { id: "groups", title: "Community Groups", url: "https://github.com/kubernetes/community/blob/main/sig-list.md", publisher: "Kubernetes" },
    { id: "steering", title: "Steering Committee", url: "https://github.com/kubernetes/steering", publisher: "Kubernetes" },
    { id: "elections", title: "Steering Committee Elections", url: "https://github.com/kubernetes/steering/blob/main/elections.md", publisher: "Kubernetes" },
    { id: "keps", title: "Kubernetes Enhancement Proposals", url: "https://github.com/kubernetes/enhancements/blob/master/keps/README.md", publisher: "Kubernetes" },
    { id: "cycle", title: "Kubernetes Release Cycle", url: "https://kubernetes.io/releases/release/", publisher: "Kubernetes Documentation" },
    { id: "gates", title: "Feature Gates", url: "https://kubernetes.io/docs/reference/command-line-tools-reference/feature-gates/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "own", state: STATES["own"], lines: [], sources: ["governance"] },
    { id: "cross", state: STATES["cross"], lines: [], sources: ["governance", "groups"] },
    { id: "steer", state: STATES["steer"], lines: [], sources: ["steering", "elections"] },
    { id: "idea", state: STATES["idea"], lines: [], sources: ["keps"] },
    { id: "freeze", state: STATES["freeze"], lines: [], sources: ["cycle"] },
    { id: "late", state: STATES["late"], lines: [], sources: ["cycle", "gates"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["governance", "keps"] },
  ],
  scene,
  facts,
});
