import { defineLesson } from "../../define";
import { facts, scene, STATES, type NetworkState } from "./scene";

export default defineLesson<NetworkState>({
  id: "6.1",
  chapter: "06",
  slug: "kubernetes-network-model-cni",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Services and Networking", weight: 20, source: "cka-curriculum" },
  sources: [
    { id: "net-overview", title: "Services, Load Balancing, and Networking", url: "https://kubernetes.io/docs/concepts/services-networking/", publisher: "Kubernetes Documentation" },
    { id: "network-plugins", title: "Network Plugins", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/network-plugins/", publisher: "Kubernetes Documentation" },
    { id: "create-cluster", title: "Creating a cluster with kubeadm", url: "https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "Certified Kubernetes Administrator (CKA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "addresses", state: STATES["addresses"], lines: [], sources: ["net-overview"] },
    { id: "near", state: STATES["near"], lines: [], sources: ["net-overview"] },
    { id: "far", state: STATES["far"], lines: [], sources: ["net-overview"] },
    { id: "plugin", state: STATES["plugin"], lines: [], sources: ["network-plugins"] },
    { id: "without", state: STATES["without"], lines: [], sources: ["create-cluster", "network-plugins"] },
    { id: "changes", state: STATES["changes"], lines: [], sources: ["net-overview"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["net-overview", "network-plugins"] },
  ],
  scene,
  facts,
});
