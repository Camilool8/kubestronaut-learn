import { defineLesson } from "../../define";
import { facts, scene, STATES, type RouteState } from "./scene";

export default defineLesson<RouteState>({
  id: "19.6",
  chapter: "19",
  slug: "model-aware-routing",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [{ api: "InferencePool (inference.networking.k8s.io/v1)", stage: "GA", since: "Inference Extension v1.0.0", source: "gaie-pool" }],
  exam: null,
  sources: [
    { id: "gaie-blog", title: "Introducing Gateway API Inference Extension", url: "https://kubernetes.io/blog/2025/06/05/introducing-gateway-api-inference-extension/", publisher: "Kubernetes Blog" },
    { id: "gaie", title: "Gateway API Inference Extension", url: "https://gateway-api-inference-extension.sigs.k8s.io/", publisher: "Kubernetes SIGs" },
    { id: "gaie-api", title: "Inference Extension: API Overview", url: "https://gateway-api-inference-extension.sigs.k8s.io/concepts/api-overview/", publisher: "Kubernetes SIGs" },
    { id: "gaie-pool", title: "InferencePool", url: "https://gateway-api-inference-extension.sigs.k8s.io/api-types/inferencepool/", publisher: "Kubernetes SIGs" },
    { id: "gaie-impl", title: "Inference Extension: Gateways", url: "https://gateway-api-inference-extension.sigs.k8s.io/implementations/gateways/", publisher: "Kubernetes SIGs" },
    { id: "vips", title: "Virtual IPs and Service Proxies", url: "https://kubernetes.io/docs/reference/networking/virtual-ips/", publisher: "Kubernetes Documentation" },
    { id: "vllm-apc", title: "vLLM: Automatic Prefix Caching", url: "https://docs.vllm.ai/en/latest/features/automatic_prefix_caching.html", publisher: "vLLM" },
    { id: "vllm-lora", title: "vLLM: LoRA Adapters", url: "https://docs.vllm.ai/en/latest/features/lora.html", publisher: "vLLM" },
  ],
  code: {
    file: "llm-route.yaml",
    language: "yaml",
    lines: ["apiVersion: inference.networking.k8s.io/v1", "kind: InferencePool", "metadata:", "  name: llm-pool", "spec:", "  selector:", "    matchLabels:", "      app: vllm", "  targetPorts:", "  - number: 8000", "  endpointPickerRef:", "    name: llm-pool-epp", "    port:", "      number: 9002", "---", "apiVersion: gateway.networking.k8s.io/v1", "kind: HTTPRoute", "metadata:", "  name: llm", "spec:", "  parentRefs:", "  - name: inference-gateway", "  rules:", "  - backendRefs:", "    - group: inference.networking.k8s.io", "      kind: InferencePool", "      name: llm-pool"],
  },
  steps: [
    { id: "turns", state: STATES["turns"], lines: [], sources: ["vips", "gaie-blog"] },
    { id: "uneven", state: STATES["uneven"], lines: [], sources: ["gaie-blog"] },
    { id: "look", state: STATES["look"], lines: [], sources: ["gaie", "vllm-apc", "vllm-lora"] },
    { id: "pool", state: STATES["pool"], lines: [2, 6, 7, 8, 25, 26, 27], sources: ["gaie-pool", "gaie-api"] },
    { id: "picker", state: STATES["picker"], lines: [11, 12, 13, 14], sources: ["gaie-pool", "gaie"] },
    { id: "model", state: STATES["model"], lines: [], sources: ["gaie-blog", "gaie-impl"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["gaie", "gaie-pool"] },
  ],
  scene,
  facts,
});
