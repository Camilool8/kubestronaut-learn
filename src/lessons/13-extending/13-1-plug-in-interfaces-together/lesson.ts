import { defineLesson } from "../../define";
import { facts, scene, STATES, type SocketsState } from "./scene";

export default defineLesson<SocketsState>({
  id: "13.1",
  chapter: "13",
  slug: "plug-in-interfaces-together",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Cluster Architecture, Installation and Configuration", weight: 25, source: "cka-curriculum" },
  sources: [
    { id: "extend", title: "Extending Kubernetes", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/", publisher: "Kubernetes Documentation" },
    { id: "cri", title: "Container Runtime Interface (CRI)", url: "https://kubernetes.io/docs/concepts/architecture/cri/", publisher: "Kubernetes Documentation" },
    { id: "cni", title: "Network Plugins", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/network-plugins/", publisher: "Kubernetes Documentation" },
    { id: "csi", title: "Kubernetes CSI Developer Documentation", url: "https://kubernetes-csi.github.io/docs/", publisher: "Kubernetes CSI" },
    { id: "device", title: "Device Plugins", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/device-plugins/", publisher: "Kubernetes Documentation" },
    { id: "framework", title: "Scheduling Framework", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/scheduling-framework/", publisher: "Kubernetes Documentation" },
    { id: "ccm", title: "Cloud Controller Manager", url: "https://kubernetes.io/docs/concepts/architecture/cloud-controller/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "gaps", state: STATES["gaps"], lines: [], sources: ["extend"] },
    { id: "cri", state: STATES["cri"], lines: [], sources: ["cri"] },
    { id: "cni", state: STATES["cni"], lines: [], sources: ["cni"] },
    { id: "csi", state: STATES["csi"], lines: [], sources: ["csi"] },
    { id: "devices", state: STATES["devices"], lines: [], sources: ["device", "framework", "ccm"] },
    { id: "missing", state: STATES["missing"], lines: [], sources: ["cni", "device"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["extend"] },
  ],
  scene,
  facts,
});
