import { defineLesson } from "../../define";
import { facts, scene, STATES, type CertState } from "./scene";

export default defineLesson<CertState>({
  id: "7.3",
  chapter: "07",
  slug: "tls-cert-manager",
  checkedOn: "2026-12-25",
  maxAgeDays: 90,
  maturity: [],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Services and Networking", weight: 20, source: "ckad-curriculum" },
  sources: [
    { id: "ingress-tls", title: "Ingress", url: "https://kubernetes.io/docs/concepts/services-networking/ingress/", publisher: "Kubernetes Documentation" },
    { id: "cm-intro", title: "cert-manager", url: "https://cert-manager.io/docs/", publisher: "cert-manager (CNCF)" },
    { id: "cm-issuer", title: "Issuer", url: "https://cert-manager.io/docs/concepts/issuer/", publisher: "cert-manager (CNCF)" },
    { id: "cm-acme", title: "ACME", url: "https://cert-manager.io/docs/configuration/acme/", publisher: "cert-manager (CNCF)" },
    { id: "cm-cert", title: "Certificate resource", url: "https://cert-manager.io/docs/usage/certificate/", publisher: "cert-manager (CNCF)" },
    { id: "le-guide", title: "Integration Guide", url: "https://letsencrypt.org/docs/integration-guide/", publisher: "Let's Encrypt" },
    { id: "le-about", title: "About Let's Encrypt", url: "https://letsencrypt.org/about/", publisher: "Let's Encrypt" },
    { id: "le-faq", title: "FAQ", url: "https://letsencrypt.org/docs/faq/", publisher: "Let's Encrypt" },
    { id: "cm-trouble", title: "Troubleshooting Problems with ACME", url: "https://cert-manager.io/docs/troubleshooting/acme/", publisher: "cert-manager (CNCF)" },
    { id: "cm-ingress", title: "Annotated Ingress resource", url: "https://cert-manager.io/docs/usage/ingress/", publisher: "cert-manager (CNCF)" },
    { id: "ckad-curriculum", title: "Certified Kubernetes Application Developer (CKAD) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "shop-cert.yaml",
    language: "yaml",
    lines: ["apiVersion: cert-manager.io/v1", "kind: Issuer", "metadata:", "  name: lets-encrypt", "spec:", "  acme:", "    server: https://acme-v02.api.letsencrypt.org/directory", "    privateKeySecretRef: { name: lets-encrypt-key }", "    solvers:", "    - http01: { ingress: { ingressClassName: traefik } }", "---", "apiVersion: cert-manager.io/v1", "kind: Certificate", "metadata:", "  name: shop", "spec:", "  secretName: shop-tls", "  dnsNames: [shop.example.com]", "  issuerRef: { name: lets-encrypt }"],
  },
  steps: [
    { id: "expires", state: STATES["expires"], lines: [], sources: ["ingress-tls", "le-guide"] },
    { id: "manager", state: STATES["manager"], lines: [2, 13], sources: ["cm-intro"] },
    { id: "issuer", state: STATES["issuer"], lines: [2, 7, 10], sources: ["cm-issuer", "cm-acme", "le-about", "le-faq"] },
    { id: "certificate", state: STATES["certificate"], lines: [17, 18, 19], sources: ["cm-cert"] },
    { id: "renews", state: STATES["renews"], lines: [17], sources: ["cm-cert"] },
    { id: "ingress", state: STATES["ingress"], lines: [], sources: ["cm-ingress"] },
    { id: "recap", state: STATES["recap"], lines: [2, 13, 17], sources: ["cm-cert", "cm-issuer", "cm-trouble"] },
  ],
  scene,
  facts,
});
