import { defineLesson } from "../../define";
import { facts, scene, STATES, type MeshState } from "./scene";

export default defineLesson<MeshState>({
  id: "7.5",
  chapter: "07",
  slug: "service-mesh-encryption",
  checkedOn: "2026-12-25",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "netpol", title: "Network Policies", url: "https://kubernetes.io/docs/concepts/services-networking/network-policies/", publisher: "Kubernetes Documentation" },
    { id: "mtls", title: "Mutual Transport Layer Security (mTLS)", url: "https://glossary.cncf.io/mutual-transport-layer-security/", publisher: "CNCF Cloud Native Glossary" },
    { id: "mdn-tls", title: "Transport Layer Security", url: "https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Transport_Layer_Security", publisher: "MDN Web Docs" },
    { id: "mesh", title: "Service Mesh", url: "https://glossary.cncf.io/service-mesh/", publisher: "CNCF Cloud Native Glossary" },
    { id: "istio-security", title: "Security", url: "https://istio.io/latest/docs/concepts/security/", publisher: "Istio Documentation" },
    { id: "istio-modes", title: "Dataplane Modes", url: "https://istio.io/latest/docs/overview/dataplane-modes/", publisher: "Istio Documentation" },
    { id: "istio-ambient", title: "Ambient mode overview", url: "https://istio.io/latest/docs/ambient/overview/", publisher: "Istio Documentation" },
    { id: "istio-inject", title: "Installing the Sidecar", url: "https://istio.io/latest/docs/setup/additional-setup/sidecar-injection/", publisher: "Istio Documentation" },
    { id: "istio-add", title: "Add workloads to the mesh", url: "https://istio.io/latest/docs/ambient/usage/add-workloads/", publisher: "Istio Documentation" },
    { id: "linkerd-mtls", title: "Automatic mTLS", url: "https://linkerd.io/2/features/automatic-mtls/", publisher: "Linkerd Documentation" },
    { id: "cilium-wg", title: "WireGuard Transparent Encryption", url: "https://docs.cilium.io/en/stable/security/network/encryption-wireguard/", publisher: "Cilium Documentation" },
  ],
  code: null,
  steps: [
    { id: "plain", state: STATES["plain"], lines: [], sources: ["netpol", "mdn-tls"] },
    { id: "mtls", state: STATES["mtls"], lines: [], sources: ["mtls"] },
    { id: "mesh", state: STATES["mesh"], lines: [], sources: ["mesh", "istio-security", "linkerd-mtls"] },
    { id: "sidecar", state: STATES["sidecar"], lines: [], sources: ["istio-modes", "istio-inject"] },
    { id: "ambient", state: STATES["ambient"], lines: [], sources: ["istio-ambient", "istio-add"] },
    { id: "without", state: STATES["without"], lines: [], sources: ["cilium-wg"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["mtls", "mesh", "istio-modes"] },
  ],
  scene,
  facts,
});
