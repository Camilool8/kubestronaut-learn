import { defineLesson } from "../../define";
import { codeLines, facts, scene, STATES, type ServiceState } from "./scene";

export default defineLesson<ServiceState>({
  id: "6.2",
  chapter: "06",
  slug: "services-endpointslices",
  verifiedAgainst: "1.37",
  maturity: [{ api: "v1 Endpoints", stage: "Deprecated", since: "1.33", source: "service" }],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Services and Networking", weight: 20, source: "cka-curriculum" },
  sources: [
    { id: "service", title: "Service", url: "https://kubernetes.io/docs/concepts/services-networking/service/", publisher: "Kubernetes Documentation" },
    { id: "endpointslices", title: "EndpointSlices", url: "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/", publisher: "Kubernetes Documentation" },
    { id: "connect", title: "Connecting Applications with Services", url: "https://kubernetes.io/docs/tutorials/services/connect-applications-service/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "Certified Kubernetes Administrator (CKA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "web-svc.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Service", "metadata:", "  name: web", "spec:", "  type: ClusterIP", "  selector:", "    app: web", "  ports:", "  - port: 80", "    targetPort: 80"],
  },
  steps: [
    { id: "moving", state: STATES["moving"], lines: [], sources: ["connect"] },
    { id: "service", state: STATES["service"], lines: [2, 4, 10, 11], sources: ["service"] },
    { id: "list", state: STATES["list"], lines: [8], sources: ["endpointslices", "service"] },
    { id: "follows", state: STATES["follows"], lines: [8], sources: ["endpointslices", "connect"] },
    { id: "nodeport", state: STATES["nodeport"], lines: [6], sources: ["service"] },
    { id: "balancer", state: STATES["balancer"], lines: [6], sources: ["service"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["service", "endpointslices"] },
  ],
  scene,
  facts,
  codeLines,
});
