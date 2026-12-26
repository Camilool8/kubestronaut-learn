import { defineLesson } from "../../define";
import { codeLines, facts, scene, STATES, type FixState } from "./scene";

export default defineLesson<FixState>({
  id: "6.6",
  chapter: "06",
  slug: "debugging-service-traffic",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Troubleshooting", weight: 30, source: "cka-curriculum" },
  sources: [
    { id: "debug-service", title: "Debug Services", url: "https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/", publisher: "Kubernetes Documentation" },
    { id: "service", title: "Service", url: "https://kubernetes.io/docs/concepts/services-networking/service/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "Certified Kubernetes Administrator (CKA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "web-svc.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Service", "metadata:", "  name: web", "spec:", "  selector:", "    app: wbe", "  ports:", "  - port: 80", "    targetPort: 8080"],
  },
  steps: [
    { id: "fails", state: STATES["fails"], lines: [], sources: ["debug-service"] },
    { id: "name", state: STATES["name"], lines: [4], sources: ["debug-service"] },
    { id: "list", state: STATES["list"], lines: [7], sources: ["debug-service"] },
    { id: "labels", state: STATES["labels"], lines: [7], sources: ["debug-service", "service"] },
    { id: "direct", state: STATES["direct"], lines: [10], sources: ["debug-service"] },
    { id: "works", state: STATES["works"], lines: [7, 10], sources: ["debug-service", "service"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["debug-service"] },
  ],
  scene,
  facts,
  codeLines,
});
