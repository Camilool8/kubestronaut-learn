import { defineLesson } from "../../define";
import { facts, scene, STATES, type GuardState } from "./scene";

export default defineLesson<GuardState>({
  id: "9.2",
  chapter: "09",
  slug: "limitranges-resourcequotas-pid-limits",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Environment, Configuration and Security", weight: 25, source: "ckad-curriculum" },
  sources: [
    { id: "limitrange", title: "Limit Ranges", url: "https://kubernetes.io/docs/concepts/policy/limit-range/", publisher: "Kubernetes Documentation" },
    { id: "quota", title: "Resource Quotas", url: "https://kubernetes.io/docs/concepts/policy/resource-quotas/", publisher: "Kubernetes Documentation" },
    { id: "pid", title: "Process ID Limits And Reservations", url: "https://kubernetes.io/docs/concepts/policy/pid-limiting/", publisher: "Kubernetes Documentation" },
    { id: "ckad-curriculum", title: "CKAD Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "guard.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: LimitRange", "metadata:", "  name: each-container", "spec:", "  limits:", "  - type: Container", "    defaultRequest: { cpu: 100m, memory: 64Mi }", "    default: { cpu: 500m, memory: 256Mi }", "    max: { cpu: \"1\", memory: 512Mi }", "---", "apiVersion: v1", "kind: ResourceQuota", "metadata:", "  name: team-budget", "spec:", "  hard:", "    requests.cpu: \"1\"", "    requests.memory: 1Gi", "    pods: \"5\""],
  },
  steps: [
    { id: "shared", state: STATES["shared"], lines: [2, 13], sources: ["limitrange", "quota"] },
    { id: "defaults", state: STATES["defaults"], lines: [8, 9], sources: ["limitrange"] },
    { id: "max", state: STATES["max"], lines: [10], sources: ["limitrange"] },
    { id: "quota", state: STATES["quota"], lines: [18, 19, 20], sources: ["quota"] },
    { id: "over", state: STATES["over"], lines: [18], sources: ["quota"] },
    { id: "pids", state: STATES["pids"], lines: [], sources: ["pid"] },
    { id: "recap", state: STATES["recap"], lines: [2, 13], sources: ["limitrange", "quota"] },
  ],
  scene,
  facts,
});
