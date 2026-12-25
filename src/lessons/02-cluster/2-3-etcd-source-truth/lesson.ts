import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "2.3",
  chapter: "02",
  slug: "etcd-source-truth",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Kubernetes Fundamentals", weight: 44, source: "kcna-curriculum" },
  sources: [
    { id: "components", title: "Kubernetes Components", url: "https://kubernetes.io/docs/concepts/overview/components/", publisher: "Kubernetes Documentation" },
    { id: "cp-node", title: "Communication between Nodes and the Control Plane", url: "https://kubernetes.io/docs/concepts/architecture/control-plane-node-communication/", publisher: "Kubernetes Documentation" },
    { id: "etcd-k8s", title: "Operating etcd clusters for Kubernetes", url: "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/", publisher: "Kubernetes Documentation" },
    { id: "kubeadm-details", title: "Implementation details", url: "https://kubernetes.io/docs/reference/setup-tools/kubeadm/implementation-details/", publisher: "Kubernetes Documentation" },
    { id: "etcd-faq", title: "Frequently Asked Questions (FAQ)", url: "https://etcd.io/docs/v3.6/faq/", publisher: "etcd" },
    { id: "etcd-failures", title: "Failure modes", url: "https://etcd.io/docs/v3.6/op-guide/failures/", publisher: "etcd" },
    { id: "debug-cluster", title: "Troubleshooting Clusters", url: "https://kubernetes.io/docs/tasks/debug/debug-cluster/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "store", state: STATES["store"], lines: [], sources: ["components", "cp-node", "etcd-k8s", "kubeadm-details"] },
    { id: "three", state: STATES["three"], lines: [], sources: ["etcd-k8s", "etcd-faq"] },
    { id: "write", state: STATES["write"], lines: [], sources: ["etcd-faq", "etcd-failures"] },
    { id: "lose-one", state: STATES["lose-one"], lines: [], sources: ["etcd-faq", "etcd-failures"] },
    { id: "lose-two", state: STATES["lose-two"], lines: [], sources: ["etcd-failures", "debug-cluster"] },
    { id: "odd", state: STATES["odd"], lines: [], sources: ["etcd-faq", "etcd-k8s"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["components", "etcd-faq", "etcd-k8s"] },
  ],
  scene,
  facts,
});
