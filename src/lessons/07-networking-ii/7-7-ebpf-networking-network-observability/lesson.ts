import { defineLesson } from "../../define";
import { facts, scene, STATES, type EbpfState } from "./scene";

export default defineLesson<EbpfState>({
  id: "7.7",
  chapter: "07",
  slug: "ebpf-networking-network-observability",
  checkedOn: "2026-12-25",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "ebpf", title: "What is eBPF?", url: "https://ebpf.io/what-is-ebpf/", publisher: "eBPF.io" },
    { id: "nft", title: "NFTables mode for kube-proxy", url: "https://kubernetes.io/blog/2025/02/28/nftables-kube-proxy/", publisher: "Kubernetes Blog" },
    { id: "proxy", title: "Virtual IPs and Service Proxies", url: "https://kubernetes.io/docs/reference/networking/virtual-ips/", publisher: "Kubernetes Documentation" },
    { id: "cilium-intro", title: "Introduction to Cilium & Hubble", url: "https://docs.cilium.io/en/stable/overview/intro/", publisher: "Cilium Documentation" },
    { id: "cilium-component", title: "Component Overview", url: "https://docs.cilium.io/en/stable/overview/component-overview/", publisher: "Cilium Documentation" },
    { id: "kpr", title: "Kubernetes Without kube-proxy", url: "https://docs.cilium.io/en/stable/network/kubernetes/kubeproxy-free/", publisher: "Cilium Documentation" },
    { id: "identity", title: "Terminology", url: "https://docs.cilium.io/en/stable/gettingstarted/terminology/", publisher: "Cilium Documentation" },
    { id: "hubble-cli", title: "Inspecting Network Flows with the CLI", url: "https://docs.cilium.io/en/stable/observability/hubble/hubble-cli/", publisher: "Cilium Documentation" },
  ],
  code: null,
  steps: [
    { id: "path", state: STATES["path"], lines: [], sources: ["proxy", "nft"] },
    { id: "ebpf", state: STATES["ebpf"], lines: [], sources: ["ebpf"] },
    { id: "agent", state: STATES["agent"], lines: [], sources: ["cilium-component", "kpr"] },
    { id: "lookup", state: STATES["lookup"], lines: [], sources: ["ebpf", "kpr"] },
    { id: "identity", state: STATES["identity"], lines: [], sources: ["cilium-intro", "identity"] },
    { id: "hubble", state: STATES["hubble"], lines: [], sources: ["cilium-intro", "hubble-cli"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["ebpf", "cilium-intro", "hubble-cli"] },
  ],
  scene,
  facts,
});
