import { defineLesson } from "../../define";
import { facts, scene, STATES, type DnsState } from "./scene";

export default defineLesson<DnsState>({
  id: "6.5",
  chapter: "06",
  slug: "dns-coredns",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Services and Networking", weight: 20, source: "cka-curriculum" },
  sources: [
    { id: "dns", title: "DNS for Services and Pods", url: "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/", publisher: "Kubernetes Documentation" },
    { id: "dns-custom", title: "Customizing DNS Service", url: "https://kubernetes.io/docs/tasks/administer-cluster/dns-custom-nameservers/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "Certified Kubernetes Administrator (CKA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "Corefile",
    language: "text",
    lines: [
      ".:53 {",
      "    errors",
      "    health",
      "    ready",
      "    kubernetes cluster.local in-addr.arpa ip6.arpa {",
      "        pods insecure",
      "        fallthrough in-addr.arpa ip6.arpa",
      "    }",
      "    forward . /etc/resolv.conf",
      "    cache 30",
      "    loop",
      "    reload",
      "    loadbalance",
      "}",
    ],
  },
  steps: [
    { id: "asks", state: STATES["asks"], lines: [], sources: ["dns"] },
    { id: "file", state: STATES["file"], lines: [], sources: ["dns"] },
    { id: "spaces", state: STATES["spaces"], lines: [], sources: ["dns"] },
    { id: "outside", state: STATES["outside"], lines: [5, 9], sources: ["dns-custom"] },
    { id: "settings", state: STATES["settings"], lines: [9, 12], sources: ["dns-custom"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["dns", "dns-custom"] },
  ],
  scene,
  facts,
});
