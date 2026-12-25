import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "2.7",
  chapter: "02",
  slug: "highly-available-control-plane",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Cluster Architecture, Installation and Configuration", weight: 25, source: "cka-curriculum" },
  sources: [
    { id: "debug-cluster", title: "Troubleshooting Clusters", url: "https://kubernetes.io/docs/tasks/debug/debug-cluster/", publisher: "Kubernetes Documentation" },
    { id: "ha-topology", title: "Options for Highly Available Topology", url: "https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/ha-topology/", publisher: "Kubernetes Documentation" },
    { id: "ha-kubeadm", title: "Creating Highly Available Clusters with kubeadm", url: "https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/high-availability/", publisher: "Kubernetes Documentation" },
    { id: "kubeadm-overview", title: "Kubeadm", url: "https://kubernetes.io/docs/reference/setup-tools/kubeadm/", publisher: "Kubernetes Documentation" },
    { id: "kubeadm-config", title: "kubeadm Configuration (v1beta4)", url: "https://kubernetes.io/docs/reference/config-api/kubeadm-config.v1beta4/", publisher: "Kubernetes Documentation" },
    { id: "etcd-faq", title: "Frequently Asked Questions (FAQ)", url: "https://etcd.io/docs/v3.6/faq/", publisher: "etcd" },
    { id: "cka-curriculum", title: "Certified Kubernetes Administrator (CKA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "kubeadm-config.yaml",
    language: "yaml",
    lines: ["apiVersion: kubeadm.k8s.io/v1beta4", "kind: ClusterConfiguration", "kubernetesVersion: v1.37.0", "controlPlaneEndpoint: \"cp.example.com:6443\""],
  },
  steps: [
    { id: "one", state: STATES["one"], lines: [], sources: ["debug-cluster"] },
    { id: "three", state: STATES["three"], lines: [], sources: ["ha-topology", "ha-kubeadm"] },
    { id: "stacked", state: STATES["stacked"], lines: [], sources: ["ha-topology", "etcd-faq"] },
    { id: "external", state: STATES["external"], lines: [], sources: ["ha-topology"] },
    { id: "build", state: STATES["build"], lines: [4], sources: ["kubeadm-overview", "ha-kubeadm", "kubeadm-config"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["ha-topology", "ha-kubeadm", "etcd-faq"] },
  ],
  scene,
  facts,
});
