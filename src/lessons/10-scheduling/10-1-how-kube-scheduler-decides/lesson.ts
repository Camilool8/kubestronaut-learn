import { defineLesson } from "../../define";
import { facts, scene, STATES, type PickState } from "./scene";

export default defineLesson<PickState>({
  id: "10.1",
  chapter: "10",
  slug: "how-kube-scheduler-decides",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Kubernetes Fundamentals", weight: 44, source: "kcna-curriculum" },
  sources: [
    { id: "scheduler", title: "Kubernetes Scheduler", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/", publisher: "Kubernetes Documentation" },
    { id: "config", title: "Scheduler Configuration", url: "https://kubernetes.io/docs/reference/scheduling/config/", publisher: "Kubernetes Documentation" },
    { id: "framework", title: "Scheduling Framework", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/scheduling-framework/", publisher: "Kubernetes Documentation" },
    { id: "debug-pods", title: "Debug Pods", url: "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "web.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Pod", "metadata:", "  name: web", "spec:", "  containers:", "  - name: web", "    image: nginx:1.27", "    resources:", "      requests: { cpu: 500m, memory: 128Mi }"],
  },
  steps: [
    { id: "waiting", state: STATES["waiting"], lines: [], sources: ["scheduler"] },
    { id: "filter", state: STATES["filter"], lines: [10], sources: ["scheduler"] },
    { id: "score", state: STATES["score"], lines: [], sources: ["scheduler", "config"] },
    { id: "bind", state: STATES["bind"], lines: [], sources: ["scheduler"] },
    { id: "nobody", state: STATES["nobody"], lines: [10], sources: ["scheduler", "framework", "debug-pods"] },
    { id: "recap", state: STATES["recap"], lines: [10], sources: ["scheduler"] },
  ],
  scene,
  facts,
});
