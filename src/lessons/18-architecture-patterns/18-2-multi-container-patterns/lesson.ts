import { defineLesson } from "../../define";
import { facts, scene, STATES, type PatternsState } from "./scene";

export default defineLesson<PatternsState>({
  id: "18.2",
  chapter: "18",
  slug: "multi-container-patterns",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Design and Build", weight: 20, source: "ckad-curriculum" },
  sources: [
    { id: "patterns", title: "The Distributed System ToolKit: Patterns for Composite Containers", url: "https://kubernetes.io/blog/2015/06/the-distributed-system-toolkit-patterns/", publisher: "Kubernetes Blog" },
    { id: "pods", title: "Pods", url: "https://kubernetes.io/docs/concepts/workloads/pods/", publisher: "Kubernetes Documentation" },
    { id: "sidecar", title: "Sidecar Containers", url: "https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/", publisher: "Kubernetes Documentation" },
    { id: "ckad-curriculum", title: "CKAD Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "report.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Pod", "metadata:", "  name: report", "spec:", "  initContainers:", "  - name: adapter", "    image: busybox:1.36", "    restartPolicy: Always", "    command: [\"sh\", \"-c\"]", "    args:", "    - |", "      while true; do", "        sed 's/^rows: /report_rows /' /work/out.txt > /work/metrics.txt", "        sleep 2", "      done", "    volumeMounts:", "    - name: work", "      mountPath: /work", "  containers:", "  - name: app", "    image: busybox:1.36", "    command: [\"sh\", \"-c\", \"echo 'rows: 42' > /work/out.txt; sleep infinity\"]", "    volumeMounts:", "    - name: work", "      mountPath: /work", "  volumes:", "  - name: work", "    emptyDir: {}"],
  },
  steps: [
    { id: "why", state: STATES["why"], lines: [], sources: ["patterns"] },
    { id: "sidecar", state: STATES["sidecar"], lines: [], sources: ["patterns", "sidecar"] },
    { id: "adapter", state: STATES["adapter"], lines: [7, 9, 14, 23], sources: ["patterns"] },
    { id: "ambassador", state: STATES["ambassador"], lines: [], sources: ["patterns"] },
    { id: "together", state: STATES["together"], lines: [28, 29], sources: ["pods"] },
    { id: "apart", state: STATES["apart"], lines: [], sources: ["pods"] },
    { id: "recap", state: STATES["recap"], lines: [7, 21], sources: ["patterns"] },
  ],
  scene,
  facts,
});
