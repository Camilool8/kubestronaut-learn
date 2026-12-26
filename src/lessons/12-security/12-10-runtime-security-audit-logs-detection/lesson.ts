import { defineLesson } from "../../define";
import { facts, scene, STATES, type TraceState } from "./scene";

export default defineLesson<TraceState>({
  id: "12.10",
  chapter: "12",
  slug: "runtime-security-audit-logs-detection",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Container Orchestration", weight: 28, source: "kcna-curriculum" },
  sources: [
    { id: "audit", title: "Auditing", url: "https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/", publisher: "Kubernetes Documentation" },
    { id: "falco", title: "The Falco Project", url: "https://falco.org/docs/", publisher: "Falco" },
    { id: "netpol", title: "Network Policies", url: "https://kubernetes.io/docs/concepts/services-networking/network-policies/", publisher: "Kubernetes Documentation" },
    { id: "checklist", title: "Security Checklist", url: "https://kubernetes.io/docs/concepts/security/security-checklist/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "audit-policy.yaml",
    language: "yaml",
    lines: ["apiVersion: audit.k8s.io/v1", "kind: Policy", "omitStages: [\"RequestReceived\"]", "rules:", "- level: None", "  users: [\"system:kube-proxy\"]", "  verbs: [\"watch\"]", "- level: Metadata", "  resources:", "  - group: \"\"", "    resources: [\"secrets\"]", "- level: Request", "  resources:", "  - group: \"\"", "    resources: [\"pods\"]", "- level: Metadata"],
  },
  steps: [
    { id: "assume", state: STATES["assume"], lines: [], sources: ["audit"] },
    { id: "audit", state: STATES["audit"], lines: [2, 4], sources: ["audit"] },
    { id: "levels", state: STATES["levels"], lines: [5, 8, 12, 16], sources: ["audit"] },
    { id: "blind", state: STATES["blind"], lines: [], sources: ["audit"] },
    { id: "runtime", state: STATES["runtime"], lines: [], sources: ["falco"] },
    { id: "respond", state: STATES["respond"], lines: [], sources: ["netpol", "checklist"] },
    { id: "recap", state: STATES["recap"], lines: [8, 12], sources: ["audit", "falco"] },
  ],
  scene,
  facts,
});
