import { defineLesson } from "../../define";
import { facts, scene, STATES, type LogState } from "./scene";

export default defineLesson<LogState>({
  id: "15.1",
  chapter: "15",
  slug: "logs",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Observability and Maintenance", weight: 15, source: "ckad-curriculum" },
  sources: [
    { id: "logging", title: "Logging Architecture", url: "https://kubernetes.io/docs/concepts/cluster-administration/logging/", publisher: "Kubernetes Documentation" },
    { id: "klogs", title: "kubectl logs", url: "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_logs/", publisher: "Kubernetes Documentation" },
    { id: "ckad-curriculum", title: "CKAD Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "out", state: STATES["out"], lines: [], sources: ["logging"] },
    { id: "read", state: STATES["read"], lines: [], sources: ["logging", "klogs"] },
    { id: "before", state: STATES["before"], lines: [], sources: ["logging", "klogs"] },
    { id: "sidecar", state: STATES["sidecar"], lines: [], sources: ["logging"] },
    { id: "gone", state: STATES["gone"], lines: [], sources: ["logging"] },
    { id: "collect", state: STATES["collect"], lines: [], sources: ["logging"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["logging"] },
  ],
  scene,
  facts,
});
