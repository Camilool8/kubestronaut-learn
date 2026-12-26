import { defineLesson } from "../../define";
import { facts, scene, STATES, type OperatorState } from "./scene";

export default defineLesson<OperatorState>({
  id: "13.3",
  chapter: "13",
  slug: "controllers-operators",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Cluster Architecture, Installation and Configuration", weight: 25, source: "cka-curriculum" },
  sources: [
    { id: "operator", title: "Operator pattern", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/operator/", publisher: "Kubernetes Documentation" },
    { id: "controller", title: "Controllers", url: "https://kubernetes.io/docs/concepts/architecture/controller/", publisher: "Kubernetes Documentation" },
    { id: "cert", title: "Certificate resource", url: "https://cert-manager.io/docs/usage/certificate/", publisher: "cert-manager" },
    { id: "rbacgood", title: "Role Based Access Control Good Practices", url: "https://kubernetes.io/docs/concepts/security/rbac-good-practices/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "certificate.yaml",
    language: "yaml",
    lines: ["apiVersion: cert-manager.io/v1", "kind: Issuer", "metadata:", "  name: self", "spec:", "  selfSigned: {}", "---", "apiVersion: cert-manager.io/v1", "kind: Certificate", "metadata:", "  name: web", "spec:", "  secretName: web-tls", "  dnsNames: [\"web.example.com\"]", "  issuerRef: { name: self }"],
  },
  steps: [
    { id: "missing", state: STATES["missing"], lines: [], sources: ["controller"] },
    { id: "operator", state: STATES["operator"], lines: [1, 2, 9], sources: ["operator"] },
    { id: "declare", state: STATES["declare"], lines: [9, 13, 14], sources: ["cert"] },
    { id: "heals", state: STATES["heals"], lines: [13], sources: ["cert", "controller"] },
    { id: "stopped", state: STATES["stopped"], lines: [], sources: ["operator"] },
    { id: "knows", state: STATES["knows"], lines: [], sources: ["operator", "rbacgood"] },
    { id: "recap", state: STATES["recap"], lines: [9], sources: ["operator"] },
  ],
  scene,
  facts,
});
