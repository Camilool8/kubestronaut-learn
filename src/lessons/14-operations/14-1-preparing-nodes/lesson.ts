import { defineLesson } from "../../define";
import { facts, scene, STATES, type MachineState } from "./scene";

export default defineLesson<MachineState>({
  id: "14.1",
  chapter: "14",
  slug: "preparing-nodes",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Cluster Architecture, Installation and Configuration", weight: 25, source: "cka-curriculum" },
  sources: [
    { id: "install", title: "Installing kubeadm", url: "https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/install-kubeadm/", publisher: "Kubernetes Documentation" },
    { id: "runtimes", title: "Container Runtimes", url: "https://kubernetes.io/docs/setup/production-environment/container-runtimes/", publisher: "Kubernetes Documentation" },
    { id: "cgroups", title: "About cgroup v2", url: "https://kubernetes.io/docs/concepts/architecture/cgroups/", publisher: "Kubernetes Documentation" },
    { id: "swap", title: "Swap memory management", url: "https://kubernetes.io/docs/concepts/cluster-administration/swap-memory-management/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "bare", state: STATES["bare"], lines: [], sources: ["install"] },
    { id: "runtime", state: STATES["runtime"], lines: [], sources: ["install", "runtimes"] },
    { id: "cgroups", state: STATES["cgroups"], lines: [], sources: ["runtimes", "cgroups"] },
    { id: "forward", state: STATES["forward"], lines: [], sources: ["runtimes"] },
    { id: "swap", state: STATES["swap"], lines: [], sources: ["install", "swap"] },
    { id: "tools", state: STATES["tools"], lines: [], sources: ["install"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["install", "runtimes"] },
  ],
  scene,
  facts,
});
