import { defineLesson } from "../../define";
import { facts, scene, STATES, type SpreadState } from "./scene";

export default defineLesson<SpreadState>({
  id: "10.4",
  chapter: "10",
  slug: "topology-spread-constraints",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Workloads and Scheduling", weight: 15, source: "cka-curriculum" },
  sources: [
    { id: "spread", title: "Pod Topology Spread Constraints", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/topology-spread-constraints/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "web.yaml",
    language: "yaml",
    lines: ["apiVersion: apps/v1", "kind: Deployment", "metadata:", "  name: web", "spec:", "  replicas: 4", "  selector:", "    matchLabels: { app: web }", "  template:", "    metadata:", "      labels: { app: web }", "    spec:", "      topologySpreadConstraints:", "      - maxSkew: 1", "        topologyKey: topology.kubernetes.io/zone", "        whenUnsatisfiable: DoNotSchedule", "        labelSelector:", "          matchLabels: { app: web }", "      containers:", "      - name: web", "        image: nginx:1.27"],
  },
  steps: [
    { id: "zones", state: STATES["zones"], lines: [15], sources: ["spread"] },
    { id: "skew", state: STATES["skew"], lines: [14, 15, 18], sources: ["spread"] },
    { id: "next", state: STATES["next"], lines: [14], sources: ["spread"] },
    { id: "hard", state: STATES["hard"], lines: [16], sources: ["spread"] },
    { id: "soft", state: STATES["soft"], lines: [16], sources: ["spread"] },
    { id: "later", state: STATES["later"], lines: [], sources: ["spread"] },
    { id: "recap", state: STATES["recap"], lines: [14, 15, 16], sources: ["spread"] },
  ],
  scene,
  facts,
});
