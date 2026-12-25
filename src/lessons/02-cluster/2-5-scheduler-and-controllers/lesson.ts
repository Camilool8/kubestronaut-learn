import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "2.5",
  chapter: "02",
  slug: "scheduler-and-controllers",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Kubernetes Fundamentals", weight: 44, source: "kcna-curriculum" },
  sources: [
    { id: "scheduler", title: "Kubernetes Scheduler", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/", publisher: "Kubernetes Documentation" },
    { id: "assign-node", title: "Assigning Pods to Nodes", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/", publisher: "Kubernetes Documentation" },
    { id: "pod-lifecycle", title: "Pod Lifecycle", url: "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/", publisher: "Kubernetes Documentation" },
    { id: "resources", title: "Resource Management for Pods and Containers", url: "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/", publisher: "Kubernetes Documentation" },
    { id: "debug-pods", title: "Debug Pods", url: "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/", publisher: "Kubernetes Documentation" },
    { id: "components", title: "Kubernetes Components", url: "https://kubernetes.io/docs/concepts/overview/components/", publisher: "Kubernetes Documentation" },
    { id: "architecture", title: "Cluster Architecture", url: "https://kubernetes.io/docs/concepts/architecture/", publisher: "Kubernetes Documentation" },
    { id: "ccm", title: "Cloud Controller Manager", url: "https://kubernetes.io/docs/concepts/architecture/cloud-controller/", publisher: "Kubernetes Documentation" },
    { id: "leases", title: "Leases", url: "https://kubernetes.io/docs/concepts/architecture/leases/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "big.yaml",
    language: "yaml",
    lines: [
      "apiVersion: v1",
      "kind: Pod",
      "metadata:",
      "  name: big",
      "spec:",
      "  containers:",
      "  - name: app",
      "    image: nginx:1.27",
      "    resources:",
      "      requests:",
      "        cpu: \"64\"",
    ],
  },
  steps: [
    { id: "filter", state: STATES["filter"], lines: [], sources: ["scheduler", "resources"] },
    { id: "score", state: STATES["score"], lines: [], sources: ["scheduler", "assign-node", "pod-lifecycle"] },
    { id: "pending", state: STATES["pending"], lines: [11], sources: ["scheduler", "resources", "debug-pods"] },
    { id: "controllers", state: STATES["controllers"], lines: [], sources: ["components", "architecture"] },
    { id: "cloud", state: STATES["cloud"], lines: [], sources: ["ccm", "components"] },
    { id: "one-active", state: STATES["one-active"], lines: [], sources: ["leases"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["scheduler", "components", "leases"] },
  ],
  scene,
  facts,
});
