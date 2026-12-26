import { defineLesson } from "../../define";
import { facts, scene, STATES, type AttackState } from "./scene";

export default defineLesson<AttackState>({
  id: "12.1",
  chapter: "12",
  slug: "4cs-kubernetes-threat-model",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Container Orchestration", weight: 28, source: "kcna-curriculum" },
  sources: [
    { id: "fourc", title: "Overview of Cloud Native Security (v1.28)", url: "https://github.com/kubernetes/website/blob/release-1.28/content/en/docs/concepts/security/overview.md", publisher: "Kubernetes Documentation" },
    { id: "cns", title: "Cloud Native Security and Kubernetes", url: "https://kubernetes.io/docs/concepts/security/cloud-native-security/", publisher: "Kubernetes Documentation" },
    { id: "bypass", title: "Kubernetes API Server Bypass Risks", url: "https://kubernetes.io/docs/concepts/security/api-server-bypass-risks/", publisher: "Kubernetes Documentation" },
    { id: "access", title: "Controlling Access to the Kubernetes API", url: "https://kubernetes.io/docs/concepts/security/controlling-access/", publisher: "Kubernetes Documentation" },
    { id: "sa", title: "Service Accounts", url: "https://kubernetes.io/docs/concepts/security/service-accounts/", publisher: "Kubernetes Documentation" },
    { id: "checklist", title: "Security Checklist", url: "https://kubernetes.io/docs/concepts/security/security-checklist/", publisher: "Kubernetes Documentation" },
    { id: "tenancy", title: "Multi-tenancy", url: "https://kubernetes.io/docs/concepts/security/multi-tenancy/", publisher: "Kubernetes Documentation" },
    { id: "netpol", title: "Network Policies", url: "https://kubernetes.io/docs/concepts/services-networking/network-policies/", publisher: "Kubernetes Documentation" },
    { id: "kubeconfig", title: "Organizing Cluster Access Using kubeconfig Files", url: "https://kubernetes.io/docs/concepts/configuration/organize-cluster-access-kubeconfig/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "layers", state: STATES["layers"], lines: [], sources: ["fourc"] },
    { id: "outside", state: STATES["outside"], lines: [], sources: ["access", "checklist"] },
    { id: "pod", state: STATES["pod"], lines: [], sources: ["sa", "netpol"] },
    { id: "key", state: STATES["key"], lines: [], sources: ["kubeconfig", "access"] },
    { id: "node", state: STATES["node"], lines: [], sources: ["bypass", "tenancy"] },
    { id: "image", state: STATES["image"], lines: [], sources: ["cns", "fourc"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["fourc", "cns"] },
  ],
  scene,
  facts,
});
