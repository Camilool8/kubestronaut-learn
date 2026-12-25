import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "2.6",
  chapter: "02",
  slug: "node",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Kubernetes Fundamentals", weight: 44, source: "kcna-curriculum" },
  sources: [
    { id: "nodes", title: "Nodes", url: "https://kubernetes.io/docs/concepts/architecture/nodes/", publisher: "Kubernetes Documentation" },
    { id: "leases", title: "Leases", url: "https://kubernetes.io/docs/concepts/architecture/leases/", publisher: "Kubernetes Documentation" },
    { id: "node-status", title: "Node Status", url: "https://kubernetes.io/docs/reference/node/node-status/", publisher: "Kubernetes Documentation" },
    { id: "taints", title: "Taints and Tolerations", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/", publisher: "Kubernetes Documentation" },
    { id: "pods", title: "Pods", url: "https://kubernetes.io/docs/concepts/workloads/pods/", publisher: "Kubernetes Documentation" },
    { id: "debug-cluster", title: "Troubleshooting Clusters", url: "https://kubernetes.io/docs/tasks/debug/debug-cluster/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "node-lease.yaml",
    language: "yaml",
    lines: [
      "apiVersion: coordination.k8s.io/v1",
      "kind: Lease",
      "metadata:",
      "  name: node-1",
      "  namespace: kube-node-lease",
      "spec:",
      "  holderIdentity: node-1",
      "  leaseDurationSeconds: 40",
      "  renewTime: \"2026-11-29T10:15:20.000000Z\"",
    ],
  },
  steps: [
    { id: "joins", state: STATES["joins"], lines: [], sources: ["nodes", "node-status"] },
    { id: "heartbeat", state: STATES["heartbeat"], lines: [4, 9], sources: ["node-status", "leases"] },
    { id: "status", state: STATES["status"], lines: [], sources: ["node-status"] },
    { id: "silence", state: STATES["silence"], lines: [9], sources: ["node-status", "debug-cluster"] },
    { id: "not-ready", state: STATES["not-ready"], lines: [], sources: ["nodes", "node-status", "taints"] },
    { id: "replaced", state: STATES["replaced"], lines: [], sources: ["nodes", "taints", "pods"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["nodes", "leases", "node-status"] },
  ],
  scene,
  facts,
});
