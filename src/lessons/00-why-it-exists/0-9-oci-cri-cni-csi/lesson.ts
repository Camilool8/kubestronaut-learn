import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "0.9",
  chapter: "00",
  slug: "oci-cri-cni-csi",
  checkedOn: "2026-12-25",
  maxAgeDays: 90,
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Architecture", weight: 12, source: "kcna-curriculum" },
  sources: [
    { id: "oci-overview", title: "About the Open Container Initiative", url: "https://opencontainers.org/about/overview/", publisher: "Open Container Initiative" },
    { id: "dont-panic", title: "Don't Panic: Kubernetes and Docker", url: "https://kubernetes.io/blog/2020/12/02/dont-panic-kubernetes-and-docker/", publisher: "Kubernetes Blog (2020)" },
    { id: "components", title: "Kubernetes Components", url: "https://kubernetes.io/docs/concepts/overview/components/", publisher: "Kubernetes Documentation" },
    { id: "cri-intro", title: "Introducing Container Runtime Interface (CRI) in Kubernetes", url: "https://kubernetes.io/blog/2016/12/container-runtime-interface-cri-in-kubernetes/", publisher: "Kubernetes Blog (2016)" },
    { id: "network-plugins", title: "Network Plugins", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/network-plugins/", publisher: "Kubernetes Documentation" },
    { id: "csi-ga", title: "Container Storage Interface (CSI) for Kubernetes GA", url: "https://kubernetes.io/blog/2019/01/15/container-storage-interface-ga/", publisher: "Kubernetes Blog (2019)" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "Cloud Native Computing Foundation" },
  ],
  code: null,
  steps: [
    { id: "oci", state: STATES["oci"], lines: [], sources: ["oci-overview", "dont-panic"] },
    { id: "built-in", state: STATES["built-in"], lines: [], sources: ["components", "cri-intro"] },
    { id: "cri", state: STATES["cri"], lines: [], sources: ["cri-intro"] },
    { id: "cni-csi", state: STATES["cni-csi"], lines: [], sources: ["network-plugins", "csi-ga"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["oci-overview", "dont-panic", "cri-intro", "network-plugins", "csi-ga"] },
  ],
  scene,
  facts,
});
