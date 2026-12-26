import { defineLesson } from "../../define";
import { facts, scene, STATES, type BuildState } from "./scene";

export default defineLesson<BuildState>({
  id: "14.2",
  chapter: "14",
  slug: "building-cluster-with-kubeadm",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Cluster Architecture, Installation and Configuration", weight: 25, source: "cka-curriculum" },
  sources: [
    { id: "create", title: "Creating a cluster with kubeadm", url: "https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/", publisher: "Kubernetes Documentation" },
    { id: "init", title: "kubeadm init", url: "https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-init/", publisher: "Kubernetes Documentation" },
    { id: "join", title: "kubeadm join", url: "https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-join/", publisher: "Kubernetes Documentation" },
    { id: "token", title: "kubeadm token", url: "https://kubernetes.io/docs/reference/setup-tools/kubeadm/kubeadm-token/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "kubeadm.yaml",
    language: "yaml",
    lines: ["apiVersion: kubeadm.k8s.io/v1beta4", "kind: ClusterConfiguration", "kubernetesVersion: v1.37.0", "controlPlaneEndpoint: \"k8s.example.com:6443\"", "networking:", "  podSubnet: 10.244.0.0/16"],
  },
  steps: [
    { id: "init", state: STATES["init"], lines: [3, 4, 6], sources: ["init"] },
    { id: "files", state: STATES["files"], lines: [], sources: ["init"] },
    { id: "admin", state: STATES["admin"], lines: [], sources: ["create"] },
    { id: "network", state: STATES["network"], lines: [6], sources: ["create"] },
    { id: "join", state: STATES["join"], lines: [], sources: ["join"] },
    { id: "token", state: STATES["token"], lines: [], sources: ["token"] },
    { id: "recap", state: STATES["recap"], lines: [2], sources: ["create"] },
  ],
  scene,
  facts,
});
