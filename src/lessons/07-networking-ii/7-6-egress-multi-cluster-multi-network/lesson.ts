import { defineLesson } from "../../define";
import { facts, scene, STATES, type EgressState } from "./scene";

export default defineLesson<EgressState>({
  id: "7.6",
  chapter: "07",
  slug: "egress-multi-cluster-multi-network",
  checkedOn: "2026-12-25",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "ip-masq", title: "IP Masquerade Agent User Guide", url: "https://kubernetes.io/docs/tasks/administer-cluster/ip-masq-agent/", publisher: "Kubernetes Documentation" },
    { id: "netpol", title: "Network Policies", url: "https://kubernetes.io/docs/concepts/services-networking/network-policies/", publisher: "Kubernetes Documentation" },
    { id: "cilium-egress", title: "Egress Gateway", url: "https://docs.cilium.io/en/stable/network/egress-gateway/egress-gateway/", publisher: "Cilium Documentation" },
    { id: "service", title: "Service", url: "https://kubernetes.io/docs/concepts/services-networking/service/", publisher: "Kubernetes Documentation" },
    { id: "mcs", title: "Multicluster Services API Overview", url: "https://multicluster.sigs.k8s.io/concepts/multicluster-services-api/", publisher: "Kubernetes SIG Multicluster" },
    { id: "multus", title: "Multus CNI", url: "https://github.com/k8snetworkplumbingwg/multus-cni/blob/master/README.md", publisher: "Kubernetes Network Plumbing Working Group" },
  ],
  code: {
    file: "api-out.yaml",
    language: "yaml",
    lines: ["apiVersion: networking.k8s.io/v1", "kind: NetworkPolicy", "metadata:", "  name: api-out", "spec:", "  podSelector:", "    matchLabels: { app: api }", "  policyTypes: [Egress]", "  egress:", "  - ports:", "    - { protocol: UDP, port: 53 }", "    - { protocol: TCP, port: 53 }", "  - to:", "    - ipBlock: { cidr: 203.0.113.0/24 }", "    ports:", "    - { protocol: TCP, port: 443 }"],
  },
  steps: [
    { id: "leaving", state: STATES["leaving"], lines: [], sources: ["ip-masq"] },
    { id: "limit", state: STATES["limit"], lines: [8, 11, 14, 16], sources: ["netpol"] },
    { id: "fixed", state: STATES["fixed"], lines: [], sources: ["cilium-egress"] },
    { id: "name", state: STATES["name"], lines: [], sources: ["service"] },
    { id: "clusters", state: STATES["clusters"], lines: [], sources: ["mcs"] },
    { id: "network", state: STATES["network"], lines: [], sources: ["multus"] },
    { id: "recap", state: STATES["recap"], lines: [8, 14], sources: ["ip-masq", "netpol", "cilium-egress"] },
  ],
  scene,
  facts,
});
