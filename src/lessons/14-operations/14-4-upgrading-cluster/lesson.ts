import { defineLesson } from "../../define";
import { facts, scene, STATES, type UpgradeState } from "./scene";

export default defineLesson<UpgradeState>({
  id: "14.4",
  chapter: "14",
  slug: "upgrading-cluster",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Cluster Architecture, Installation and Configuration", weight: 25, source: "cka-curriculum" },
  sources: [
    { id: "skew", title: "Version Skew Policy", url: "https://kubernetes.io/releases/version-skew-policy/", publisher: "Kubernetes Documentation" },
    { id: "upgrade", title: "Upgrading kubeadm clusters", url: "https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/", publisher: "Kubernetes Documentation" },
    { id: "nodes", title: "Upgrading Linux nodes", url: "https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/upgrading-linux-nodes/", publisher: "Kubernetes Documentation" },
    { id: "drain", title: "Safely Drain a Node", url: "https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "order", state: STATES["order"], lines: [], sources: ["upgrade", "skew"] },
    { id: "one", state: STATES["one"], lines: [], sources: ["upgrade", "skew"] },
    { id: "plane", state: STATES["plane"], lines: [], sources: ["upgrade"] },
    { id: "skew", state: STATES["skew"], lines: [], sources: ["skew"] },
    { id: "drain", state: STATES["drain"], lines: [], sources: ["drain", "nodes"] },
    { id: "node", state: STATES["node"], lines: [], sources: ["nodes"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["upgrade"] },
  ],
  scene,
  facts,
});
