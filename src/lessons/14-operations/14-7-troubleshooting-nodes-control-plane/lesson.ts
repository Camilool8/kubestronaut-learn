import { defineLesson } from "../../define";
import { facts, scene, STATES, type SickState } from "./scene";

export default defineLesson<SickState>({
  id: "14.7",
  chapter: "14",
  slug: "troubleshooting-nodes-control-plane",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Troubleshooting", weight: 30, source: "cka-curriculum" },
  sources: [
    { id: "cluster", title: "Troubleshooting Clusters", url: "https://kubernetes.io/docs/tasks/debug/debug-cluster/", publisher: "Kubernetes Documentation" },
    { id: "status", title: "Node Status", url: "https://kubernetes.io/docs/reference/node/node-status/", publisher: "Kubernetes Documentation" },
    { id: "nodes", title: "Nodes", url: "https://kubernetes.io/docs/concepts/architecture/nodes/", publisher: "Kubernetes Documentation" },
    { id: "crictl", title: "Debugging Kubernetes nodes with crictl", url: "https://kubernetes.io/docs/tasks/debug/debug-cluster/crictl/", publisher: "Kubernetes Documentation" },
    { id: "static", title: "Create static Pods", url: "https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "look", state: STATES["look"], lines: [], sources: ["cluster"] },
    { id: "silent", state: STATES["silent"], lines: [], sources: ["nodes", "status"] },
    { id: "kubelet", state: STATES["kubelet"], lines: [], sources: ["cluster"] },
    { id: "runtime", state: STATES["runtime"], lines: [], sources: ["crictl"] },
    { id: "api", state: STATES["api"], lines: [], sources: ["crictl", "static"] },
    { id: "others", state: STATES["others"], lines: [], sources: ["cluster"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["cluster"] },
  ],
  scene,
  facts,
});
