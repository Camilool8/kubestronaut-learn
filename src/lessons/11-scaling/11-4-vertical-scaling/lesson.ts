import { defineLesson } from "../../define";
import { facts, scene, STATES, type SizeState } from "./scene";

export default defineLesson<SizeState>({
  id: "11.4",
  chapter: "11",
  slug: "vertical-scaling",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Workloads and Scheduling", weight: 15, source: "cka-curriculum" },
  sources: [
    { id: "vpa", title: "Vertical Pod Autoscaling", url: "https://kubernetes.io/docs/concepts/workloads/autoscaling/vertical-pod-autoscale/", publisher: "Kubernetes Documentation" },
    { id: "features", title: "VPA features", url: "https://github.com/kubernetes/autoscaler/blob/master/vertical-pod-autoscaler/docs/features.md", publisher: "Kubernetes Autoscaler" },
    { id: "limits", title: "VPA known limitations", url: "https://github.com/kubernetes/autoscaler/blob/master/vertical-pod-autoscaler/docs/known-limitations.md", publisher: "Kubernetes Autoscaler" },
    { id: "hpa", title: "Horizontal Pod Autoscaling", url: "https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "vpa.yaml",
    language: "yaml",
    lines: ["apiVersion: autoscaling.k8s.io/v1", "kind: VerticalPodAutoscaler", "metadata:", "  name: api", "spec:", "  targetRef:", "    apiVersion: apps/v1", "    kind: Deployment", "    name: api", "  updatePolicy:", "    updateMode: \"Off\"", "  resourcePolicy:", "    containerPolicies:", "    - containerName: \"*\"", "      minAllowed: { cpu: 50m, memory: 64Mi }", "      maxAllowed: { cpu: \"1\", memory: 1Gi }"],
  },
  steps: [
    { id: "guess", state: STATES["guess"], lines: [], sources: ["vpa"] },
    { id: "vpa", state: STATES["vpa"], lines: [2, 9], sources: ["vpa"] },
    { id: "advice", state: STATES["advice"], lines: [11, 15, 16], sources: ["vpa"] },
    { id: "replace", state: STATES["replace"], lines: [11], sources: ["vpa"] },
    { id: "inplace", state: STATES["inplace"], lines: [11], sources: ["vpa", "features"] },
    { id: "two", state: STATES["two"], lines: [], sources: ["limits", "hpa"] },
    { id: "recap", state: STATES["recap"], lines: [2, 11], sources: ["vpa"] },
  ],
  scene,
  facts,
});
