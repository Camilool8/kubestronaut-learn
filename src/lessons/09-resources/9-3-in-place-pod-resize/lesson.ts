import { defineLesson } from "../../define";
import { facts, scene, STATES, type ResizeState } from "./scene";

export default defineLesson<ResizeState>({
  id: "9.3",
  chapter: "09",
  slug: "in-place-pod-resize",
  verifiedAgainst: "1.37",
  maturity: [{ api: "Pod resize subresource (in-place resize of CPU and memory)", stage: "GA", since: "1.35", source: "resize" }],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Workloads and Scheduling", weight: 15, source: "cka-curriculum" },
  sources: [
    { id: "resize", title: "Resize CPU and Memory Resources assigned to Containers", url: "https://kubernetes.io/docs/tasks/configure-pod-container/resize-container-resources/", publisher: "Kubernetes Documentation" },
    { id: "blog", title: "Kubernetes 1.35: In-Place Pod Resize Graduates to Stable", url: "https://kubernetes.io/blog/2025/12/19/kubernetes-v1-35-in-place-pod-resize-ga/", publisher: "Kubernetes Blog" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "api.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Pod", "metadata:", "  name: api", "spec:", "  containers:", "  - name: api", "    image: nginx:1.27", "    resizePolicy:", "    - { resourceName: cpu, restartPolicy: NotRequired }", "    - { resourceName: memory, restartPolicy: RestartContainer }", "    resources:", "      requests: { cpu: 250m, memory: 64Mi }", "      limits: { cpu: 250m, memory: 64Mi }"],
  },
  steps: [
    { id: "before", state: STATES["before"], lines: [], sources: ["blog"] },
    { id: "ask", state: STATES["ask"], lines: [13, 14], sources: ["resize"] },
    { id: "status", state: STATES["status"], lines: [], sources: ["resize"] },
    { id: "memory", state: STATES["memory"], lines: [9, 10, 11], sources: ["resize"] },
    { id: "room", state: STATES["room"], lines: [], sources: ["resize"] },
    { id: "recap", state: STATES["recap"], lines: [9, 13], sources: ["resize"] },
  ],
  scene,
  facts,
});
