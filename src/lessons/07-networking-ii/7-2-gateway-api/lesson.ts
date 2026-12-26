import { defineLesson } from "../../define";
import { codeLines, facts, scene, STATES, type GatewayState } from "./scene";

export default defineLesson<GatewayState>({
  id: "7.2",
  chapter: "07",
  slug: "gateway-api",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Services and Networking", weight: 20, source: "cka-curriculum" },
  sources: [
    { id: "gateway-k8s", title: "Gateway API", url: "https://kubernetes.io/docs/concepts/services-networking/gateway/", publisher: "Kubernetes Documentation" },
    { id: "gw-overview", title: "API Overview", url: "https://gateway-api.sigs.k8s.io/docs/concepts/api-overview/", publisher: "Kubernetes Gateway API" },
    { id: "httproute", title: "HTTPRoute", url: "https://gateway-api.sigs.k8s.io/reference/api-types/httproute/", publisher: "Kubernetes Gateway API" },
    { id: "split", title: "HTTP traffic splitting", url: "https://gateway-api.sigs.k8s.io/guides/user-guides/traffic-splitting/", publisher: "Kubernetes Gateway API" },
    { id: "gatewayclass", title: "GatewayClass", url: "https://gateway-api.sigs.k8s.io/reference/api-types/gatewayclass/", publisher: "Kubernetes Gateway API" },
    { id: "cka-curriculum", title: "Certified Kubernetes Administrator (CKA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "shop-gateway.yaml",
    language: "yaml",
    lines: ["apiVersion: gateway.networking.k8s.io/v1", "kind: Gateway", "metadata:", "  name: shop", "spec:", "  gatewayClassName: eg", "  listeners:", "  - name: http", "    protocol: HTTP", "    port: 80", "---", "apiVersion: gateway.networking.k8s.io/v1", "kind: HTTPRoute", "metadata:", "  name: web", "spec:", "  parentRefs:", "  - name: shop", "  rules:", "  - matches:", "    - path: { type: PathPrefix, value: / }", "    backendRefs:", "    - { name: web, port: 80, weight: 100 }", "    - { name: web-v2, port: 80, weight: 0 }"],
  },
  steps: [
    { id: "split", state: STATES["split"], lines: [2, 13], sources: ["gateway-k8s", "gw-overview"] },
    { id: "install", state: STATES["install"], lines: [6], sources: ["gateway-k8s", "gatewayclass"] },
    { id: "gateway", state: STATES["gateway"], lines: [2, 6, 8, 9, 10], sources: ["gateway-k8s"] },
    { id: "route", state: STATES["route"], lines: [13, 18, 21, 23], sources: ["gateway-k8s", "httproute"] },
    { id: "weights", state: STATES["weights"], lines: [23, 24], sources: ["split"] },
    { id: "recap", state: STATES["recap"], lines: [6, 18], sources: ["gateway-k8s", "gw-overview"] },
  ],
  scene,
  facts,
  codeLines,
});
