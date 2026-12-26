import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "3.9",
  chapter: "03",
  slug: "how-kubernetes-changes",
  checkedOn: "2026-12-25",
  maxAgeDays: 90,
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Architecture", weight: 12, source: "kcna-curriculum" },
  sources: [
    { id: "governance", title: "Kubernetes Community Governance", url: "https://github.com/kubernetes/community/blob/main/governance.md", publisher: "Kubernetes" },
    { id: "sig-list", title: "Community Groups", url: "https://github.com/kubernetes/community/blob/main/sig-list.md", publisher: "Kubernetes" },
    { id: "keps", title: "Kubernetes Enhancement Proposals", url: "https://github.com/kubernetes/enhancements/blob/master/keps/README.md", publisher: "Kubernetes" },
    { id: "release-cycle", title: "Kubernetes Release Cycle", url: "https://kubernetes.io/releases/release/", publisher: "Kubernetes" },
    { id: "patch-releases", title: "Patch Releases", url: "https://kubernetes.io/releases/patch-releases/", publisher: "Kubernetes" },
    { id: "releases", title: "Releases", url: "https://kubernetes.io/releases/", publisher: "Kubernetes" },
    { id: "skew", title: "Version Skew Policy", url: "https://kubernetes.io/releases/version-skew-policy/", publisher: "Kubernetes" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "groups", state: STATES["groups"], lines: [], sources: ["governance", "sig-list"] },
    { id: "plan", state: STATES["plan"], lines: [], sources: ["keps"] },
    { id: "releases", state: STATES["releases"], lines: [], sources: ["release-cycle", "patch-releases"] },
    { id: "support", state: STATES["support"], lines: [], sources: ["releases", "patch-releases"] },
    { id: "skew", state: STATES["skew"], lines: [], sources: ["skew"] },
    { id: "order", state: STATES["order"], lines: [], sources: ["skew"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["governance", "keps", "releases", "skew"] },
  ],
  scene,
  facts,
});
