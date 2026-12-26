import { defineLesson } from "../../define";
import { facts, scene, STATES, type NodesState } from "./scene";

export default defineLesson<NodesState>({
  id: "11.5",
  chapter: "11",
  slug: "node-autoscaling",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Container Orchestration", weight: 28, source: "kcna-curriculum" },
  sources: [
    { id: "nodes", title: "Node Autoscaling", url: "https://kubernetes.io/docs/concepts/cluster-administration/node-autoscaling/", publisher: "Kubernetes Documentation" },
    { id: "faq", title: "Cluster Autoscaler FAQ", url: "https://github.com/kubernetes/autoscaler/blob/master/cluster-autoscaler/FAQ.md", publisher: "Kubernetes Autoscaler" },
    { id: "karpenter", title: "Karpenter Concepts", url: "https://karpenter.sh/docs/concepts/", publisher: "Karpenter" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "full", state: STATES["full"], lines: [], sources: ["nodes"] },
    { id: "signal", state: STATES["signal"], lines: [], sources: ["nodes", "faq"] },
    { id: "add", state: STATES["add"], lines: [], sources: ["nodes"] },
    { id: "kinds", state: STATES["kinds"], lines: [], sources: ["nodes", "karpenter"] },
    { id: "remove", state: STATES["remove"], lines: [], sources: ["nodes", "faq"] },
    { id: "blocked", state: STATES["blocked"], lines: [], sources: ["faq"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["nodes"] },
  ],
  scene,
  facts,
});
