import { defineLesson } from "../../define";
import { codeLines, facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "3.3",
  chapter: "03",
  slug: "imperative-declarative-apply",
  verifiedAgainst: "1.37",
  maturity: [{ api: "Server-Side Apply", stage: "GA", since: "1.22", source: "ssa" }],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Kubernetes Fundamentals", weight: 44, source: "kcna-curriculum" },
  sources: [
    { id: "object-management", title: "Kubernetes Object Management", url: "https://kubernetes.io/docs/concepts/overview/working-with-objects/object-management/", publisher: "Kubernetes Documentation" },
    { id: "declarative-config", title: "Declarative Management of Kubernetes Objects Using Configuration Files", url: "https://kubernetes.io/docs/tasks/manage-kubernetes-objects/declarative-config/", publisher: "Kubernetes Documentation" },
    { id: "ssa", title: "Server-Side Apply", url: "https://kubernetes.io/docs/reference/using-api/server-side-apply/", publisher: "Kubernetes Documentation" },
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
    { id: "order", state: STATES["order"], lines: [], sources: ["object-management"] },
    { id: "apply", state: STATES["apply"], lines: [6], sources: ["object-management"] },
    { id: "difference", state: STATES["difference"], lines: [17], sources: ["object-management", "declarative-config"] },
    { id: "second", state: STATES["second"], lines: [6], sources: ["declarative-config", "ssa"] },
    { id: "managers", state: STATES["managers"], lines: [], sources: ["ssa"] },
    { id: "conflict", state: STATES["conflict"], lines: [6], sources: ["ssa"] },
    { id: "ways-out", state: STATES["ways-out"], lines: [6], sources: ["ssa"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["object-management", "ssa"] },
  ],
  scene,
  facts,
  codeLines,
});
