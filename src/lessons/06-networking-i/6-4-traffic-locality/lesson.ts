import { defineLesson } from "../../define";
import { codeLines, facts, scene, STATES, type LocalityState } from "./scene";

export default defineLesson<LocalityState>({
  id: "6.4",
  chapter: "06",
  slug: "traffic-locality",
  verifiedAgainst: "1.37",
  maturity: [{ api: "PreferSameZone and PreferSameNode", stage: "GA", since: "1.35", source: "release-1-35" }],
  exam: null,
  sources: [
    { id: "service", title: "Service", url: "https://kubernetes.io/docs/concepts/services-networking/service/", publisher: "Kubernetes Documentation" },
    { id: "virtual-ips", title: "Virtual IPs and Service Proxies", url: "https://kubernetes.io/docs/reference/networking/virtual-ips/", publisher: "Kubernetes Documentation" },
    { id: "release-1-35", title: "Kubernetes v1.35 release", url: "https://kubernetes.io/blog/2025/12/17/kubernetes-v1-35-release/", publisher: "Kubernetes Blog" },
    { id: "daemonset", title: "DaemonSet", url: "https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/", publisher: "Kubernetes Documentation" },
    { id: "internal-policy", title: "Service Internal Traffic Policy", url: "https://kubernetes.io/docs/concepts/services-networking/service-traffic-policy/", publisher: "Kubernetes Documentation" },
  ],
  code: {
    file: "web-svc.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Service", "metadata:", "  name: web", "spec:", "  selector:", "    app: web", "  ports:", "  - port: 80", "  # the choice goes here"],
  },
  steps: [
    { id: "any", state: STATES["any"], lines: [10], sources: ["virtual-ips"] },
    { id: "zone", state: STATES["zone"], lines: [10], sources: ["service", "virtual-ips"] },
    { id: "node", state: STATES["node"], lines: [10], sources: ["service", "virtual-ips", "release-1-35"] },
    { id: "strict", state: STATES["strict"], lines: [10], sources: ["internal-policy", "daemonset"] },
    { id: "recap", state: STATES["recap"], lines: [10], sources: ["service", "internal-policy"] },
  ],
  scene,
  facts,
  codeLines,
});
