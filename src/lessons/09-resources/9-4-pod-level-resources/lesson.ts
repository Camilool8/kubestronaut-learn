import { defineLesson } from "../../define";
import { facts, scene, STATES, type BudgetState } from "./scene";

export default defineLesson<BudgetState>({
  id: "9.4",
  chapter: "09",
  slug: "pod-level-resources",
  verifiedAgainst: "1.37",
  maturity: [{ api: "Pod spec.resources (Pod-level resources)", stage: "Beta", since: "1.34", source: "pod-level-blog" }],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Environment, Configuration and Security", weight: 25, source: "ckad-curriculum" },
  sources: [
    { id: "pod-level", title: "Assign Pod-level CPU and memory resources", url: "https://kubernetes.io/docs/tasks/configure-pod-container/assign-pod-level-resources/", publisher: "Kubernetes Documentation" },
    { id: "pod-level-blog", title: "Kubernetes v1.34: Pod Level Resources Graduated to Beta", url: "https://kubernetes.io/blog/2025/09/22/kubernetes-v1-34-pod-level-resources/", publisher: "Kubernetes Blog" },
    { id: "resources", title: "Resource Management for Pods and Containers", url: "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/", publisher: "Kubernetes Documentation" },
    { id: "qos", title: "Pod Quality of Service Classes", url: "https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/", publisher: "Kubernetes Documentation" },
    { id: "ckad-curriculum", title: "CKAD Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "shop.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Pod", "metadata:", "  name: shop", "spec:", "  resources:", "    requests: { cpu: 500m, memory: 128Mi }", "    limits: { cpu: \"1\", memory: 256Mi }", "  containers:", "  - name: app", "    image: nginx:1.27", "  - name: logs", "    image: busybox:1.36", "    command: [\"sleep\", \"infinity\"]"],
  },
  steps: [
    { id: "each", state: STATES["each"], lines: [], sources: ["resources"] },
    { id: "shared", state: STATES["shared"], lines: [6, 7, 8], sources: ["pod-level", "pod-level-blog"] },
    { id: "reserved", state: STATES["reserved"], lines: [7], sources: ["pod-level-blog", "resources"] },
    { id: "both", state: STATES["both"], lines: [8, 12], sources: ["pod-level", "qos"] },
    { id: "recap", state: STATES["recap"], lines: [6], sources: ["pod-level"] },
  ],
  scene,
  facts,
});
