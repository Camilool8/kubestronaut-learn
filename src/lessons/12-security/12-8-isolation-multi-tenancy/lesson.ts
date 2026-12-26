import { defineLesson } from "../../define";
import { facts, scene, STATES, type ShareState } from "./scene";

export default defineLesson<ShareState>({
  id: "12.8",
  chapter: "12",
  slug: "isolation-multi-tenancy",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Container Orchestration", weight: 28, source: "kcna-curriculum" },
  sources: [
    { id: "tenancy", title: "Multi-tenancy", url: "https://kubernetes.io/docs/concepts/security/multi-tenancy/", publisher: "Kubernetes Documentation" },
    { id: "runtime", title: "Runtime Class", url: "https://kubernetes.io/docs/concepts/containers/runtime-class/", publisher: "Kubernetes Documentation" },
    { id: "gvisor", title: "What is gVisor?", url: "https://gvisor.dev/docs/", publisher: "gVisor" },
    { id: "node", title: "Using Node Authorization", url: "https://kubernetes.io/docs/reference/access-authn-authz/node/", publisher: "Kubernetes Documentation" },
    { id: "quota", title: "Resource Quotas", url: "https://kubernetes.io/docs/concepts/policy/resource-quotas/", publisher: "Kubernetes Documentation" },
    { id: "psa", title: "Pod Security Admission", url: "https://kubernetes.io/docs/concepts/security/pod-security-admission/", publisher: "Kubernetes Documentation" },
    { id: "netpol", title: "Network Policies", url: "https://kubernetes.io/docs/concepts/services-networking/network-policies/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "sandbox.yaml",
    language: "yaml",
    lines: ["apiVersion: node.k8s.io/v1", "kind: RuntimeClass", "metadata:", "  name: sandboxed", "handler: runsc", "---", "apiVersion: v1", "kind: Pod", "metadata:", "  name: untrusted", "spec:", "  runtimeClassName: sandboxed", "  containers:", "  - name: untrusted", "    image: nginx:1.27"],
  },
  steps: [
    { id: "shared", state: STATES["shared"], lines: [], sources: ["tenancy"] },
    { id: "namespaces", state: STATES["namespaces"], lines: [], sources: ["tenancy", "quota", "psa"] },
    { id: "network", state: STATES["network"], lines: [], sources: ["tenancy", "netpol"] },
    { id: "sandbox", state: STATES["sandbox"], lines: [4, 5, 12], sources: ["tenancy", "runtime", "gvisor"] },
    { id: "nodes", state: STATES["nodes"], lines: [], sources: ["tenancy", "node"] },
    { id: "clusters", state: STATES["clusters"], lines: [], sources: ["tenancy"] },
    { id: "recap", state: STATES["recap"], lines: [12], sources: ["tenancy"] },
  ],
  scene,
  facts,
});
