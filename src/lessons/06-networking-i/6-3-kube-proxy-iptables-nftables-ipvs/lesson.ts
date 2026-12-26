import { defineLesson } from "../../define";
import { facts, scene, STATES, type ProxyState } from "./scene";

export default defineLesson<ProxyState>({
  id: "6.3",
  chapter: "06",
  slug: "kube-proxy-iptables-nftables-ipvs",
  verifiedAgainst: "1.37",
  maturity: [{ api: "kube-proxy ipvs mode", stage: "Deprecated", since: "1.35", source: "virtual-ips" }],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Container Orchestration", weight: 28, source: "kcna-curriculum" },
  sources: [
    { id: "virtual-ips", title: "Virtual IPs and Service Proxies", url: "https://kubernetes.io/docs/reference/networking/virtual-ips/", publisher: "Kubernetes Documentation" },
    { id: "nftables-blog", title: "NFTables mode for kube-proxy", url: "https://kubernetes.io/blog/2025/02/28/nftables-kube-proxy/", publisher: "Kubernetes Blog" },
    { id: "cilium-kpr", title: "Kubernetes Without kube-proxy", url: "https://docs.cilium.io/en/stable/network/kubernetes/kubeproxy-free/", publisher: "Cilium" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "nobody", state: STATES["nobody"], lines: [], sources: ["virtual-ips"] },
    { id: "writes", state: STATES["writes"], lines: [], sources: ["virtual-ips"] },
    { id: "changes", state: STATES["changes"], lines: [], sources: ["virtual-ips"] },
    { id: "iptables", state: STATES["iptables"], lines: [], sources: ["virtual-ips", "nftables-blog"] },
    { id: "nftables", state: STATES["nftables"], lines: [], sources: ["virtual-ips", "nftables-blog"] },
    { id: "plugin", state: STATES["plugin"], lines: [], sources: ["virtual-ips", "cilium-kpr"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["virtual-ips"] },
  ],
  scene,
  facts,
});
