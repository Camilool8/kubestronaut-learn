import { defineLesson } from "../../define";
import { facts, scene, STATES, type ConformState } from "./scene";

export default defineLesson<ConformState>({
  id: "19.8",
  chapter: "19",
  slug: "ai-conformance",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "aiconf", title: "Kubernetes AI Conformance", url: "https://github.com/cncf/k8s-ai-conformance", publisher: "CNCF" },
    { id: "aic", title: "AI Conformance checklist, v1.37", url: "https://github.com/cncf/k8s-ai-conformance/blob/main/docs/AIConformance-1.37.yaml", publisher: "CNCF" },
    { id: "announce", title: "CNCF launches the AI Conformance Program", url: "https://www.cncf.io/announcements/2025/11/11/cncf-launches-certified-kubernetes-ai-conformance-program-to-standardize-ai-workloads-on-kubernetes/", publisher: "CNCF" },
    { id: "tests", title: "Kubernetes AI Conformance (SIG Architecture)", url: "https://github.com/kubernetes-sigs/ai-conformance", publisher: "Kubernetes SIGs" },
  ],
  code: null,
  steps: [
    { id: "gap", state: STATES["gap"], lines: [], sources: ["aiconf", "announce"] },
    { id: "parts", state: STATES["parts"], lines: [], sources: ["aic"] },
    { id: "must", state: STATES["must"], lines: [], sources: ["aic"] },
    { id: "should", state: STATES["should"], lines: [], sources: ["aic"] },
    { id: "way", state: STATES["way"], lines: [], sources: ["aiconf", "tests"] },
    { id: "read", state: STATES["read"], lines: [], sources: ["aiconf"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["aic", "aiconf"] },
  ],
  scene,
  facts,
});
