import { defineLesson } from "../../define";
import { codeLines, facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "3.1",
  chapter: "03",
  slug: "objects-spec-status",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Kubernetes Fundamentals", weight: 44, source: "kcna-curriculum" },
  sources: [
    { id: "objects", title: "Objects In Kubernetes", url: "https://kubernetes.io/docs/concepts/overview/working-with-objects/", publisher: "Kubernetes Documentation" },
    { id: "deployment", title: "Deployments", url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/", publisher: "Kubernetes Documentation" },
    { id: "deployment-api", title: "Deployment (API reference)", url: "https://kubernetes.io/docs/reference/kubernetes-api/workload-resources/deployment-v1/", publisher: "Kubernetes Documentation" },
    { id: "api-conventions", title: "API Conventions", url: "https://github.com/kubernetes/community/blob/master/contributors/devel/sig-architecture/api-conventions.md", publisher: "Kubernetes" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "web.yaml",
    language: "yaml",
    lines: [
      "apiVersion: apps/v1",
      "kind: Deployment",
      "metadata:",
      "  name: web",
      "spec:",
      "  replicas: 3",
      "  selector:",
      "    matchLabels:",
      "      app: web",
      "  template:",
      "    metadata:",
      "      labels:",
      "        app: web",
      "    spec:",
      "      containers:",
      "      - name: nginx",
      "        image: nginx:1.27",
    ],
  },
  steps: [
    { id: "object", state: STATES["object"], lines: [1, 2, 4], sources: ["objects"] },
    { id: "parts", state: STATES["parts"], lines: [1, 2, 3, 5, 6], sources: ["objects"] },
    { id: "stored", state: STATES["stored"], lines: [], sources: ["api-conventions", "deployment-api"] },
    { id: "halves", state: STATES["halves"], lines: [6], sources: ["objects", "deployment"] },
    { id: "generation", state: STATES["generation"], lines: [6], sources: ["api-conventions", "deployment"] },
    { id: "seen", state: STATES["seen"], lines: [6], sources: ["api-conventions", "deployment"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["objects", "api-conventions"] },
  ],
  scene,
  facts,
  codeLines,
});
