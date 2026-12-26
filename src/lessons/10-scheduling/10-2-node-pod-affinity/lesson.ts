import { defineLesson } from "../../define";
import { facts, scene, STATES, type RuleState } from "./scene";

export default defineLesson<RuleState>({
  id: "10.2",
  chapter: "10",
  slug: "node-pod-affinity",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Workloads and Scheduling", weight: 15, source: "cka-curriculum" },
  sources: [
    { id: "assign", title: "Assigning Pods to Nodes", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "cache.yaml",
    language: "yaml",
    lines: ["apiVersion: apps/v1", "kind: Deployment", "metadata:", "  name: cache", "spec:", "  replicas: 2", "  selector:", "    matchLabels: { app: cache }", "  template:", "    metadata:", "      labels: { app: cache }", "    spec:", "      affinity:", "        nodeAffinity:", "          requiredDuringSchedulingIgnoredDuringExecution:", "            nodeSelectorTerms:", "            - matchExpressions:", "              - { key: disk, operator: In, values: [ssd] }", "        podAntiAffinity:", "          requiredDuringSchedulingIgnoredDuringExecution:", "          - topologyKey: kubernetes.io/hostname", "            labelSelector:", "              matchLabels: { app: cache }", "      containers:", "      - name: cache", "        image: redis:7"],
  },
  steps: [
    { id: "labels", state: STATES["labels"], lines: [], sources: ["assign"] },
    { id: "must", state: STATES["must"], lines: [14, 15, 18], sources: ["assign"] },
    { id: "once", state: STATES["once"], lines: [15], sources: ["assign"] },
    { id: "apart", state: STATES["apart"], lines: [19, 21, 23], sources: ["assign"] },
    { id: "pending", state: STATES["pending"], lines: [15, 20], sources: ["assign"] },
    { id: "prefer", state: STATES["prefer"], lines: [15, 20], sources: ["assign"] },
    { id: "recap", state: STATES["recap"], lines: [14, 19], sources: ["assign"] },
  ],
  scene,
  facts,
});
