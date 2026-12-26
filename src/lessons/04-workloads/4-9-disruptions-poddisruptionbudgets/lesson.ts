import { defineLesson } from "../../define";
import { facts, scene, STATES, type DrainState } from "./scene";

export default defineLesson<DrainState>({
  id: "4.9",
  chapter: "04",
  slug: "disruptions-poddisruptionbudgets",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: null,
  sources: [
    { id: "disruptions", title: "Disruptions", url: "https://kubernetes.io/docs/concepts/workloads/pods/disruptions/", publisher: "Kubernetes Documentation" },
    { id: "pdb-task", title: "Specifying a Disruption Budget for your Application", url: "https://kubernetes.io/docs/tasks/run-application/configure-pdb/", publisher: "Kubernetes Documentation" },
    { id: "drain", title: "Safely Drain a Node", url: "https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/", publisher: "Kubernetes Documentation" },
    { id: "eviction", title: "API-initiated Eviction", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/api-eviction/", publisher: "Kubernetes Documentation" },
  ],
  code: {
    file: "pdb.yaml",
    language: "yaml",
    lines: ["apiVersion: policy/v1", "kind: PodDisruptionBudget", "metadata:", "  name: web", "spec:", "  minAvailable: 2", "  selector:", "    matchLabels:", "      app: web"],
  },
  steps: [
    { id: "before", state: STATES["before"], lines: [], sources: ["disruptions", "drain"] },
    { id: "together", state: STATES["together"], lines: [], sources: ["drain", "disruptions"] },
    { id: "budget", state: STATES["budget"], lines: [2, 6, 9], sources: ["pdb-task", "disruptions"] },
    { id: "first", state: STATES["first"], lines: [6], sources: ["eviction", "drain"] },
    { id: "refused", state: STATES["refused"], lines: [6], sources: ["eviction", "disruptions"] },
    { id: "moved", state: STATES["moved"], lines: [], sources: ["drain", "disruptions"] },
    { id: "recap", state: STATES["recap"], lines: [2, 6], sources: ["drain", "disruptions"] },
  ],
  scene,
  facts,
});
