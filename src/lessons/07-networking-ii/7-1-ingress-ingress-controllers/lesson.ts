import { defineLesson } from "../../define";
import { facts, scene, STATES, type IngressState } from "./scene";

export default defineLesson<IngressState>({
  id: "7.1",
  chapter: "07",
  slug: "ingress-ingress-controllers",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Services and Networking", weight: 20, source: "cka-curriculum" },
  sources: [
    { id: "ingress", title: "Ingress", url: "https://kubernetes.io/docs/concepts/services-networking/ingress/", publisher: "Kubernetes Documentation" },
    { id: "controllers", title: "Ingress Controllers", url: "https://kubernetes.io/docs/concepts/services-networking/ingress-controllers/", publisher: "Kubernetes Documentation" },
    { id: "service", title: "Service", url: "https://kubernetes.io/docs/concepts/services-networking/service/", publisher: "Kubernetes Documentation" },
    { id: "k3s-net", title: "Networking Services", url: "https://docs.k3s.io/networking/networking-services", publisher: "K3s Documentation" },
    { id: "cka-curriculum", title: "Certified Kubernetes Administrator (CKA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "shop-ingress.yaml",
    language: "yaml",
    lines: ["apiVersion: networking.k8s.io/v1", "kind: Ingress", "metadata:", "  name: shop", "spec:", "  ingressClassName: traefik", "  tls:", "  - hosts: [shop.example.com]", "    secretName: shop-tls", "  rules:", "  - host: shop.example.com", "    http:", "      paths:", "      - path: /", "        pathType: Prefix", "        backend:", "          service: { name: web, port: { number: 80 } }", "      - path: /api", "        pathType: Prefix", "        backend:", "          service: { name: api, port: { number: 80 } }"],
  },
  steps: [
    { id: "doors", state: STATES["doors"], lines: [], sources: ["service"] },
    { id: "rules", state: STATES["rules"], lines: [11, 14, 17, 18, 21], sources: ["ingress"] },
    { id: "controller", state: STATES["controller"], lines: [6], sources: ["ingress", "controllers", "k3s-net"] },
    { id: "https", state: STATES["https"], lines: [7, 8, 9], sources: ["ingress"] },
    { id: "frozen", state: STATES["frozen"], lines: [2], sources: ["ingress"] },
    { id: "recap", state: STATES["recap"], lines: [6, 11], sources: ["ingress", "controllers"] },
  ],
  scene,
  facts,
});
