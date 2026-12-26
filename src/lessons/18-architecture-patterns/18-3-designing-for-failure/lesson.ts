import { defineLesson } from "../../define";
import { facts, scene, STATES, type FailureState } from "./scene";

export default defineLesson<FailureState>({
  id: "18.3",
  chapter: "18",
  slug: "designing-for-failure",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Workloads and Scheduling", weight: 15, source: "cka-curriculum" },
  sources: [
    { id: "disruptions", title: "Disruptions", url: "https://kubernetes.io/docs/concepts/workloads/pods/disruptions/", publisher: "Kubernetes Documentation" },
    { id: "spread", title: "Pod Topology Spread Constraints", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/", publisher: "Kubernetes Documentation" },
    { id: "probes", title: "Liveness, Readiness, and Startup Probes", url: "https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/", publisher: "Kubernetes Documentation" },
    { id: "deployment", title: "Deployments", url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/", publisher: "Kubernetes Documentation" },
    { id: "chaos", title: "Principles of Chaos Engineering", url: "https://principlesofchaos.org/", publisher: "Principles of Chaos Engineering" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "web.yaml",
    language: "yaml",
    lines: ["apiVersion: apps/v1", "kind: Deployment", "metadata:", "  name: web", "spec:", "  replicas: 3", "  selector:", "    matchLabels:", "      app: web", "  strategy:", "    rollingUpdate:", "      maxUnavailable: 0", "  template:", "    metadata:", "      labels:", "        app: web", "    spec:", "      topologySpreadConstraints:", "      - maxSkew: 1", "        topologyKey: kubernetes.io/hostname", "        whenUnsatisfiable: ScheduleAnyway", "        labelSelector:", "          matchLabels:", "            app: web", "      containers:", "      - name: web", "        image: nginx:1.27", "        readinessProbe:", "          httpGet:", "            path: /", "            port: 80", "---", "apiVersion: policy/v1", "kind: PodDisruptionBudget", "metadata:", "  name: web", "spec:", "  minAvailable: 2", "  selector:", "    matchLabels:", "      app: web"],
  },
  steps: [
    { id: "one", state: STATES["one"], lines: [], sources: ["disruptions"] },
    { id: "copies", state: STATES["copies"], lines: [6], sources: ["disruptions", "deployment"] },
    { id: "spread", state: STATES["spread"], lines: [18, 19, 20, 21], sources: ["spread"] },
    { id: "ready", state: STATES["ready"], lines: [28, 29, 30, 31], sources: ["probes"] },
    { id: "planned", state: STATES["planned"], lines: [34, 38], sources: ["disruptions"] },
    { id: "version", state: STATES["version"], lines: [12], sources: ["deployment"] },
    { id: "test", state: STATES["test"], lines: [], sources: ["chaos", "deployment"] },
    { id: "recap", state: STATES["recap"], lines: [6, 18, 28, 38], sources: ["disruptions"] },
  ],
  scene,
  facts,
});
