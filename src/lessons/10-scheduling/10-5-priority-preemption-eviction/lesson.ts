import { defineLesson } from "../../define";
import { facts, scene, STATES, type RankState } from "./scene";

export default defineLesson<RankState>({
  id: "10.5",
  chapter: "10",
  slug: "priority-preemption-eviction",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Workloads and Scheduling", weight: 15, source: "cka-curriculum" },
  sources: [
    { id: "priority", title: "Pod Priority and Preemption", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/pod-priority-preemption/", publisher: "Kubernetes Documentation" },
    { id: "node-pressure", title: "Node-pressure Eviction", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/", publisher: "Kubernetes Documentation" },
    { id: "api-eviction", title: "API-initiated Eviction", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/api-eviction/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "priority.yaml",
    language: "yaml",
    lines: ["apiVersion: scheduling.k8s.io/v1", "kind: PriorityClass", "metadata:", "  name: critical", "value: 1000000", "preemptionPolicy: PreemptLowerPriority", "description: \"Apps that customers use.\"", "---", "apiVersion: v1", "kind: Pod", "metadata:", "  name: checkout", "spec:", "  priorityClassName: critical", "  containers:", "  - name: checkout", "    image: nginx:1.27", "    resources:", "      requests: { cpu: 250m, memory: 64Mi }"],
  },
  steps: [
    { id: "full", state: STATES["full"], lines: [], sources: ["priority"] },
    { id: "number", state: STATES["number"], lines: [2, 4, 5, 14], sources: ["priority"] },
    { id: "line", state: STATES["line"], lines: [14], sources: ["priority"] },
    { id: "room", state: STATES["room"], lines: [6], sources: ["priority"] },
    { id: "runs", state: STATES["runs"], lines: [6, 14], sources: ["priority"] },
    { id: "ways", state: STATES["ways"], lines: [], sources: ["priority", "node-pressure", "api-eviction"] },
    { id: "recap", state: STATES["recap"], lines: [5, 6], sources: ["priority"] },
  ],
  scene,
  facts,
});
