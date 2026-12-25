import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "2.4",
  chapter: "02",
  slug: "api-server-its-watchers",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Kubernetes Fundamentals", weight: 44, source: "kcna-curriculum" },
  sources: [
    { id: "k8s-api", title: "The Kubernetes API", url: "https://kubernetes.io/docs/concepts/overview/kubernetes-api/", publisher: "Kubernetes Documentation" },
    { id: "api-concepts", title: "Kubernetes API Concepts", url: "https://kubernetes.io/docs/reference/using-api/api-concepts/", publisher: "Kubernetes Documentation" },
    { id: "cp-node", title: "Communication between Nodes and the Control Plane", url: "https://kubernetes.io/docs/concepts/architecture/control-plane-node-communication/", publisher: "Kubernetes Documentation" },
    { id: "controllers", title: "Controllers", url: "https://kubernetes.io/docs/concepts/architecture/controller/", publisher: "Kubernetes Documentation" },
    { id: "kube-scheduler", title: "Kubernetes Scheduler", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/", publisher: "Kubernetes Documentation" },
    { id: "pod-lifecycle", title: "Pod Lifecycle", url: "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/", publisher: "Kubernetes Documentation" },
    { id: "kubelet-source", title: "kubelet source code: apiserver.go", url: "https://github.com/kubernetes/kubernetes/blob/v1.37.0/pkg/kubelet/config/apiserver.go", publisher: "Kubernetes" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "front", state: STATES["front"], lines: [], sources: ["k8s-api"] },
    { id: "watch", state: STATES["watch"], lines: [], sources: ["api-concepts", "controllers"] },
    { id: "create", state: STATES["create"], lines: [], sources: ["k8s-api", "kube-scheduler"] },
    { id: "schedule", state: STATES["schedule"], lines: [], sources: ["kube-scheduler", "kubelet-source"] },
    { id: "start", state: STATES["start"], lines: [], sources: ["pod-lifecycle", "cp-node"] },
    { id: "resume", state: STATES["resume"], lines: [], sources: ["api-concepts"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["k8s-api", "api-concepts"] },
  ],
  scene,
  facts,
});
