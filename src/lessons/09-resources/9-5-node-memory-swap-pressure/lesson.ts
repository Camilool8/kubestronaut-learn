import { defineLesson } from "../../define";
import { facts, scene, STATES, type MemoryState } from "./scene";

export default defineLesson<MemoryState>({
  id: "9.5",
  chapter: "09",
  slug: "node-memory-swap-pressure",
  verifiedAgainst: "1.37",
  maturity: [{ api: "NodeSwap feature gate (swap on Linux nodes)", stage: "GA", since: "1.34", source: "feature-gates" }],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Troubleshooting", weight: 30, source: "cka-curriculum" },
  sources: [
    { id: "eviction", title: "Node-pressure Eviction", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/node-pressure-eviction/", publisher: "Kubernetes Documentation" },
    { id: "resources", title: "Resource Management for Pods and Containers", url: "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/", publisher: "Kubernetes Documentation" },
    { id: "swap", title: "Swap memory management", url: "https://kubernetes.io/docs/concepts/cluster-administration/swap-memory-management/", publisher: "Kubernetes Documentation" },
    { id: "swap-blog", title: "Fresh Swap Features for Linux Users in Kubernetes 1.32", url: "https://kubernetes.io/blog/2025/03/25/swap-linux-improvements/", publisher: "Kubernetes Blog" },
    { id: "feature-gates", title: "Feature Gates", url: "https://kubernetes.io/docs/reference/command-line-tools-reference/feature-gates/", publisher: "Kubernetes Documentation" },
    { id: "taints", title: "Taints and Tolerations", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "kubelet.yaml",
    language: "yaml",
    lines: ["apiVersion: kubelet.config.k8s.io/v1beta1", "kind: KubeletConfiguration", "evictionHard:", "  memory.available: 100Mi", "evictionSoft:", "  memory.available: 300Mi", "evictionSoftGracePeriod:", "  memory.available: 1m", "mergeDefaultEvictionSettings: true", "failSwapOn: false", "memorySwap:", "  swapBehavior: LimitedSwap"],
  },
  steps: [
    { id: "promised", state: STATES["promised"], lines: [], sources: ["resources"] },
    { id: "pressure", state: STATES["pressure"], lines: [3, 4, 5, 6], sources: ["eviction", "taints"] },
    { id: "evict", state: STATES["evict"], lines: [4, 6, 8], sources: ["eviction"] },
    { id: "order", state: STATES["order"], lines: [], sources: ["eviction"] },
    { id: "kernel", state: STATES["kernel"], lines: [], sources: ["eviction"] },
    { id: "swap", state: STATES["swap"], lines: [10, 11, 12], sources: ["swap", "swap-blog", "feature-gates"] },
    { id: "recap", state: STATES["recap"], lines: [4, 6], sources: ["eviction"] },
  ],
  scene,
  facts,
});
