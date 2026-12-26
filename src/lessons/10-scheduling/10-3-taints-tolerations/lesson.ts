import { defineLesson } from "../../define";
import { facts, scene, STATES, type FenceState } from "./scene";

export default defineLesson<FenceState>({
  id: "10.3",
  chapter: "10",
  slug: "taints-tolerations",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Workloads and Scheduling", weight: 15, source: "cka-curriculum" },
  sources: [
    { id: "taints", title: "Taints and Tolerations", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "batch.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Pod", "metadata:", "  name: batch", "spec:", "  tolerations:", "  - { key: workload, operator: Equal, value: batch, effect: NoSchedule }", "  nodeSelector:", "    workload: batch", "  containers:", "  - name: batch", "    image: busybox:1.36", "    command: [\"sleep\", \"infinity\"]"],
  },
  steps: [
    { id: "taint", state: STATES["taint"], lines: [], sources: ["taints"] },
    { id: "refused", state: STATES["refused"], lines: [], sources: ["taints"] },
    { id: "toleration", state: STATES["toleration"], lines: [6, 7], sources: ["taints"] },
    { id: "both", state: STATES["both"], lines: [7, 8, 9], sources: ["taints"] },
    { id: "execute", state: STATES["execute"], lines: [], sources: ["taints"] },
    { id: "sick", state: STATES["sick"], lines: [], sources: ["taints"] },
    { id: "recap", state: STATES["recap"], lines: [7, 9], sources: ["taints"] },
  ],
  scene,
  facts,
});
