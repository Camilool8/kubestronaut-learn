import { defineLesson } from "../../define";
import { facts, scene, STATES, type ScaleState } from "./scene";

export default defineLesson<ScaleState>({
  id: "11.1",
  chapter: "11",
  slug: "horizontalpodautoscaler",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Workloads and Scheduling", weight: 15, source: "cka-curriculum" },
  sources: [
    { id: "hpa", title: "Horizontal Pod Autoscaling", url: "https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/", publisher: "Kubernetes Documentation" },
    { id: "walkthrough", title: "HorizontalPodAutoscaler Walkthrough", url: "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale-walkthrough/", publisher: "Kubernetes Documentation" },
    { id: "pipeline", title: "Resource metrics pipeline", url: "https://kubernetes.io/docs/tasks/debug/debug-cluster/resource-metrics-pipeline/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "hpa.yaml",
    language: "yaml",
    lines: ["apiVersion: autoscaling/v2", "kind: HorizontalPodAutoscaler", "metadata:", "  name: web", "spec:", "  scaleTargetRef:", "    apiVersion: apps/v1", "    kind: Deployment", "    name: web", "  minReplicas: 2", "  maxReplicas: 6", "  metrics:", "  - type: Resource", "    resource:", "      name: cpu", "      target:", "        type: Utilization", "        averageUtilization: 50"],
  },
  steps: [
    { id: "hand", state: STATES["hand"], lines: [], sources: ["hpa"] },
    { id: "hpa", state: STATES["hpa"], lines: [6, 9, 10, 11], sources: ["hpa"] },
    { id: "metrics", state: STATES["metrics"], lines: [13, 15], sources: ["hpa", "pipeline"] },
    { id: "target", state: STATES["target"], lines: [17, 18], sources: ["hpa"] },
    { id: "up", state: STATES["up"], lines: [11, 18], sources: ["hpa", "walkthrough"] },
    { id: "down", state: STATES["down"], lines: [10], sources: ["hpa"] },
    { id: "recap", state: STATES["recap"], lines: [10, 11, 18], sources: ["hpa"] },
  ],
  scene,
  facts,
});
