import { defineLesson } from "../../define";
import { codeLines, facts, scene, STATES, type ReleaseState } from "./scene";

export default defineLesson<ReleaseState>({
  id: "4.5",
  chapter: "04",
  slug: "deployment-strategies",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Deployment", weight: 20, source: "ckad-curriculum" },
  sources: [
    { id: "deployment", title: "Deployments", url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/", publisher: "Kubernetes Documentation" },
    { id: "management", title: "Managing Workloads", url: "https://kubernetes.io/docs/concepts/workloads/management/", publisher: "Kubernetes Documentation" },
    { id: "service", title: "Service", url: "https://kubernetes.io/docs/concepts/services-networking/service/", publisher: "Kubernetes Documentation" },
    { id: "glossary-bg", title: "Blue Green Deployment", url: "https://glossary.cncf.io/blue-green-deployment/", publisher: "CNCF Glossary" },
    { id: "glossary-canary", title: "Canary Deployment", url: "https://glossary.cncf.io/canary-deployment/", publisher: "CNCF Glossary" },
    { id: "gw-split", title: "HTTP traffic splitting", url: "https://gateway-api.sigs.k8s.io/guides/user-guides/traffic-splitting/", publisher: "Gateway API" },
    { id: "ckad-curriculum", title: "Certified Kubernetes Application Developer (CKAD) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "service.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Service", "metadata:", "  name: web", "spec:", "  selector:", "    app: web", "    version: v1", "  ports:", "  - port: 80"],
  },
  steps: [
    { id: "rolling", state: STATES["rolling"], lines: [], sources: ["deployment"] },
    { id: "recreate", state: STATES["recreate"], lines: [], sources: ["deployment"] },
    { id: "beside", state: STATES["beside"], lines: [6, 7, 8], sources: ["glossary-bg", "service"] },
    { id: "switch", state: STATES["switch"], lines: [8], sources: ["glossary-bg", "service"] },
    { id: "canary", state: STATES["canary"], lines: [6, 7], sources: ["glossary-canary", "management"] },
    { id: "wider", state: STATES["wider"], lines: [6, 7], sources: ["management", "gw-split"] },
    { id: "recap", state: STATES["recap"], lines: [6, 7], sources: ["deployment", "glossary-bg", "glossary-canary"] },
  ],
  scene,
  facts,
  codeLines,
});
