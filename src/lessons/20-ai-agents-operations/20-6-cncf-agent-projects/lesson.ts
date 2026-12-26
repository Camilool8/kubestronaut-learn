import { defineLesson } from "../../define";
import { facts, scene, STATES, type JobsState } from "./scene";

export default defineLesson<JobsState>({
  id: "20.6",
  chapter: "20",
  slug: "cncf-agent-projects",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "k8sgpt", title: "K8sGPT", url: "https://github.com/k8sgpt-ai/k8sgpt", publisher: "K8sGPT (GitHub)" },
    { id: "holmes", title: "HolmesGPT", url: "https://github.com/HolmesGPT/holmesgpt", publisher: "HolmesGPT (GitHub)" },
    { id: "kagent", title: "What is kagent?", url: "https://kagent.dev/docs/kagent/introduction/what-is-kagent", publisher: "kagent" },
    { id: "sandbox", title: "Agent Sandbox", url: "https://github.com/kubernetes-sigs/agent-sandbox", publisher: "Kubernetes SIGs" },
    { id: "kagent-api", title: "kagent API reference", url: "https://kagent.dev/docs/kagent/0.x/resources/api-ref/", publisher: "kagent" },
    { id: "cncf-projects", title: "CNCF Sandbox Projects", url: "https://www.cncf.io/sandbox-projects/", publisher: "CNCF" },
    { id: "multi", title: "Multi-tenancy: Sandboxing containers", url: "https://kubernetes.io/docs/concepts/security/multi-tenancy/", publisher: "Kubernetes Documentation" },
    { id: "runtimeclass", title: "Runtime Class", url: "https://kubernetes.io/docs/concepts/containers/runtime-class/", publisher: "Kubernetes Documentation" },
  ],
  code: {
    file: "scratch.yaml",
    language: "yaml",
    lines: ["apiVersion: agents.x-k8s.io/v1beta1", "kind: Sandbox", "metadata:", "  name: scratch", "spec:", "  podTemplate:", "    spec:", "      containers:", "      - name: main", "        image: busybox:1.36", "        command: [\"sleep\", \"3600\"]"],
  },
  steps: [
    { id: "jobs", state: STATES["jobs"], lines: [], sources: ["cncf-projects", "sandbox"] },
    { id: "find", state: STATES["find"], lines: [], sources: ["k8sgpt"] },
    { id: "why", state: STATES["why"], lines: [], sources: ["holmes"] },
    { id: "build", state: STATES["build"], lines: [], sources: ["kagent", "kagent-api"] },
    { id: "code", state: STATES["code"], lines: [], sources: ["multi", "sandbox"] },
    { id: "sandbox", state: STATES["sandbox"], lines: [1, 2, 4, 6], sources: ["sandbox"] },
    { id: "wall", state: STATES["wall"], lines: [6, 7], sources: ["sandbox", "runtimeclass"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["k8sgpt", "holmes", "kagent", "sandbox"] },
  ],
  scene,
  facts,
});
