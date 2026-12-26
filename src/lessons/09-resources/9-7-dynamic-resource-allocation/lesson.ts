import { defineLesson } from "../../define";
import { facts, scene, STATES, type DeviceState } from "./scene";

export default defineLesson<DeviceState>({
  id: "9.7",
  chapter: "09",
  slug: "dynamic-resource-allocation",
  verifiedAgainst: "1.37",
  maturity: [{ api: "Dynamic Resource Allocation (resource.k8s.io/v1)", stage: "GA", since: "1.34", source: "feature-gates" }],
  exam: null,
  sources: [
    { id: "dra", title: "Dynamic Resource Allocation", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/", publisher: "Kubernetes Documentation" },
    { id: "device-plugins", title: "Device Plugins", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/device-plugins/", publisher: "Kubernetes Documentation" },
    { id: "feature-gates", title: "Feature Gates", url: "https://kubernetes.io/docs/reference/command-line-tools-reference/feature-gates/", publisher: "Kubernetes Documentation" },
  ],
  code: {
    file: "gpu.yaml",
    language: "yaml",
    lines: ["apiVersion: resource.k8s.io/v1", "kind: ResourceClaimTemplate", "metadata:", "  name: big-gpu", "spec:", "  spec:", "    devices:", "      requests:", "      - name: gpu", "        exactly:", "          deviceClassName: gpu.example.com", "          selectors:", "          - cel:", "              expression: device.capacity[\"gpu.example.com\"].memory.compareTo(quantity(\"16Gi\")) >= 0", "---", "apiVersion: v1", "kind: Pod", "metadata:", "  name: train", "spec:", "  resourceClaims:", "  - name: gpu", "    resourceClaimTemplateName: big-gpu", "  containers:", "  - name: train", "    image: nginx:1.27", "    resources:", "      claims:", "      - name: gpu"],
  },
  steps: [
    { id: "count", state: STATES["count"], lines: [], sources: ["device-plugins"] },
    { id: "slices", state: STATES["slices"], lines: [], sources: ["dra"] },
    { id: "claim", state: STATES["claim"], lines: [2, 11, 14], sources: ["dra"] },
    { id: "fits", state: STATES["fits"], lines: [21, 22, 23, 27, 28, 29], sources: ["dra"] },
    { id: "share", state: STATES["share"], lines: [23], sources: ["dra", "feature-gates"] },
    { id: "recap", state: STATES["recap"], lines: [2, 11], sources: ["dra"] },
  ],
  scene,
  facts,
});
