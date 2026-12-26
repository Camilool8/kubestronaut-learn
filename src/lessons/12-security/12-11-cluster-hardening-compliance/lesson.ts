import { defineLesson } from "../../define";
import { facts, scene, STATES, type DoorsState } from "./scene";

export default defineLesson<DoorsState>({
  id: "12.11",
  chapter: "12",
  slug: "cluster-hardening-compliance",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Container Orchestration", weight: 28, source: "kcna-curriculum" },
  sources: [
    { id: "bypass", title: "Kubernetes API Server Bypass Risks", url: "https://kubernetes.io/docs/concepts/security/api-server-bypass-risks/", publisher: "Kubernetes Documentation" },
    { id: "securing", title: "Securing a Cluster", url: "https://kubernetes.io/docs/tasks/administer-cluster/securing-a-cluster/", publisher: "Kubernetes Documentation" },
    { id: "authn", title: "Authenticating", url: "https://kubernetes.io/docs/reference/access-authn-authz/authentication/", publisher: "Kubernetes Documentation" },
    { id: "kubelet", title: "Kubelet authentication/authorization", url: "https://kubernetes.io/docs/reference/access-authn-authz/kubelet-authn-authz/", publisher: "Kubernetes Documentation" },
    { id: "etcd", title: "Operating etcd clusters for Kubernetes", url: "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/", publisher: "Kubernetes Documentation" },
    { id: "cis", title: "CIS Kubernetes Benchmarks", url: "https://www.cisecurity.org/benchmark/kubernetes", publisher: "Center for Internet Security" },
    { id: "bench", title: "kube-bench", url: "https://github.com/aquasecurity/kube-bench", publisher: "Aqua Security" },
    { id: "skew", title: "Version Skew Policy", url: "https://kubernetes.io/releases/version-skew-policy/", publisher: "Kubernetes Documentation" },
    { id: "checklist", title: "Security Checklist", url: "https://kubernetes.io/docs/concepts/security/security-checklist/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "doors", state: STATES["doors"], lines: [], sources: ["bypass", "securing"] },
    { id: "api", state: STATES["api"], lines: [], sources: ["authn", "securing"] },
    { id: "kubelet", state: STATES["kubelet"], lines: [], sources: ["kubelet", "securing"] },
    { id: "etcd", state: STATES["etcd"], lines: [], sources: ["etcd", "securing"] },
    { id: "bench", state: STATES["bench"], lines: [], sources: ["cis", "bench"] },
    { id: "versions", state: STATES["versions"], lines: [], sources: ["skew"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["securing", "checklist"] },
  ],
  scene,
  facts,
});
