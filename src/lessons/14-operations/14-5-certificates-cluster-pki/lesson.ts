import { defineLesson } from "../../define";
import { facts, scene, STATES, type PkiState } from "./scene";

export default defineLesson<PkiState>({
  id: "14.5",
  chapter: "14",
  slug: "certificates-cluster-pki",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Cluster Architecture, Installation and Configuration", weight: 25, source: "cka-curriculum" },
  sources: [
    { id: "pki", title: "PKI certificates and requirements", url: "https://kubernetes.io/docs/setup/best-practices/certificates/", publisher: "Kubernetes Documentation" },
    { id: "certs", title: "Certificate Management with kubeadm", url: "https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/", publisher: "Kubernetes Documentation" },
    { id: "rotate", title: "Configure Certificate Rotation for the Kubelet", url: "https://kubernetes.io/docs/tasks/tls/certificate-rotation/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "both", state: STATES["both"], lines: [], sources: ["pki"] },
    { id: "ca", state: STATES["ca"], lines: [], sources: ["pki"] },
    { id: "key", state: STATES["key"], lines: [], sources: ["pki", "certs"] },
    { id: "three", state: STATES["three"], lines: [], sources: ["pki"] },
    { id: "year", state: STATES["year"], lines: [], sources: ["certs"] },
    { id: "late", state: STATES["late"], lines: [], sources: ["certs", "rotate"] },
    { id: "renew", state: STATES["renew"], lines: [], sources: ["certs"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["certs"] },
  ],
  scene,
  facts,
});
