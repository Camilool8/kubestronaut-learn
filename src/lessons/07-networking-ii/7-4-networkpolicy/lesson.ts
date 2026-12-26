import { defineLesson } from "../../define";
import { facts, scene, STATES, type PolicyState } from "./scene";

export default defineLesson<PolicyState>({
  id: "7.4",
  chapter: "07",
  slug: "networkpolicy",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Services and Networking", weight: 20, source: "cka-curriculum" },
  sources: [
    { id: "netpol", title: "Network Policies", url: "https://kubernetes.io/docs/concepts/services-networking/network-policies/", publisher: "Kubernetes Documentation" },
    { id: "declare", title: "Declare Network Policy", url: "https://kubernetes.io/docs/tasks/administer-cluster/declare-network-policy/", publisher: "Kubernetes Documentation" },
    { id: "dns-debug", title: "Debugging DNS Resolution", url: "https://kubernetes.io/docs/tasks/administer-cluster/dns-debugging-resolution/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "Certified Kubernetes Administrator (CKA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "db-policy.yaml",
    language: "yaml",
    lines: ["apiVersion: networking.k8s.io/v1", "kind: NetworkPolicy", "metadata:", "  name: db-from-api", "spec:", "  podSelector:", "    matchLabels: { app: db }", "  policyTypes: [Ingress]", "  ingress:", "  - from:", "    - podSelector:", "        matchLabels: { app: api }", "    ports:", "    - { protocol: TCP, port: 5432 }"],
  },
  steps: [
    { id: "open", state: STATES["open"], lines: [], sources: ["netpol"] },
    { id: "closed", state: STATES["closed"], lines: [7, 8, 12, 14], sources: ["netpol", "declare"] },
    { id: "more", state: STATES["more"], lines: [12], sources: ["netpol"] },
    { id: "all", state: STATES["all"], lines: [6, 7], sources: ["netpol"] },
    { id: "out", state: STATES["out"], lines: [8], sources: ["netpol", "dns-debug"] },
    { id: "plugin", state: STATES["plugin"], lines: [2], sources: ["netpol"] },
    { id: "recap", state: STATES["recap"], lines: [7, 8, 12], sources: ["netpol"] },
  ],
  scene,
  facts,
});
