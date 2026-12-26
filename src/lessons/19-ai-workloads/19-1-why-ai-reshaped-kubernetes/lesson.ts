import { defineLesson } from "../../define";
import { facts, scene, STATES, type AiState } from "./scene";

export default defineLesson<AiState>({
  id: "19.1",
  chapter: "19",
  slug: "why-ai-reshaped-kubernetes",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "gpus", title: "Schedule GPUs", url: "https://kubernetes.io/docs/tasks/manage-gpus/scheduling-gpus/", publisher: "Kubernetes Documentation" },
    { id: "dra", title: "Dynamic Resource Allocation", url: "https://kubernetes.io/docs/concepts/resource-management/dynamic-resource-allocation/", publisher: "Kubernetes Documentation" },
    { id: "gang", title: "Gang Scheduling", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/gang-scheduling/", publisher: "Kubernetes Documentation" },
    { id: "gaie-blog", title: "Introducing Gateway API Inference Extension", url: "https://kubernetes.io/blog/2025/06/05/introducing-gateway-api-inference-extension/", publisher: "Kubernetes Blog" },
    { id: "aiconf", title: "Kubernetes AI Conformance", url: "https://github.com/cncf/k8s-ai-conformance", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "web", state: STATES["web"], lines: [], sources: ["gaie-blog"] },
    { id: "device", state: STATES["device"], lines: [], sources: ["gpus"] },
    { id: "group", state: STATES["group"], lines: [], sources: ["gang"] },
    { id: "session", state: STATES["session"], lines: [], sources: ["gaie-blog"] },
    { id: "answers", state: STATES["answers"], lines: [], sources: ["dra", "gang", "gaie-blog"] },
    { id: "kinds", state: STATES["kinds"], lines: [], sources: ["aiconf"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["dra", "gang", "gaie-blog"] },
  ],
  scene,
  facts,
});
