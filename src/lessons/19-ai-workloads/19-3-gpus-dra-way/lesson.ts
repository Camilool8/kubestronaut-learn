import { defineLesson } from "../../define";
import { facts, scene, STATES, type ClaimState } from "./scene";

export default defineLesson<ClaimState>({
  id: "19.3",
  chapter: "19",
  slug: "gpus-dra-way",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [{ api: "resource.k8s.io/v1 (DeviceClass, ResourceClaim, ResourceClaimTemplate, ResourceSlice)", stage: "GA", since: "1.34", source: "k8s-134" }],
  exam: null,
  sources: [
    { id: "dra", title: "Dynamic Resource Allocation", url: "https://kubernetes.io/docs/concepts/resource-management/dynamic-resource-allocation/", publisher: "Kubernetes Documentation" },
    { id: "dra-api", title: "DRA API Objects", url: "https://kubernetes.io/docs/concepts/resource-management/dynamic-resource-allocation/dra-api/", publisher: "Kubernetes Documentation" },
    { id: "dra-features", title: "DRA Features", url: "https://kubernetes.io/docs/concepts/resource-management/dynamic-resource-allocation/dra-features/", publisher: "Kubernetes Documentation" },
    { id: "how", title: "How resource allocation with DRA works", url: "https://kubernetes.io/docs/concepts/resource-management/dynamic-resource-allocation/how-dra-works/", publisher: "Kubernetes Documentation" },
    { id: "example-driver", title: "DRA example driver", url: "https://github.com/kubernetes-sigs/dra-example-driver", publisher: "Kubernetes SIGs" },
    { id: "k8s-134", title: "Kubernetes v1.34: Of Wind & Will", url: "https://kubernetes.io/blog/2025/08/27/kubernetes-v1-34-release/", publisher: "Kubernetes Blog" },
    { id: "nvidia-dra", title: "DRA Driver for NVIDIA GPUs", url: "https://github.com/kubernetes-sigs/dra-driver-nvidia-gpu", publisher: "Kubernetes SIGs" },
  ],
  code: {
    file: "train.yaml",
    language: "yaml",
    lines: ["apiVersion: resource.k8s.io/v1", "kind: ResourceClaimTemplate", "metadata:", "  name: one-gpu", "spec:", "  spec:", "    devices:", "      requests:", "      - name: gpu", "        exactly:", "          deviceClassName: gpu.example.com", "          selectors:", "          - cel:", "              expression: device.capacity[\"gpu.example.com\"].memory.compareTo(quantity(\"40Gi\")) >= 0", "---", "apiVersion: v1", "kind: Pod", "metadata:", "  name: train", "spec:", "  restartPolicy: Never", "  resourceClaims:", "  - name: gpu", "    resourceClaimTemplateName: one-gpu", "  containers:", "  - name: main", "    image: busybox:1.36", "    command: [\"sh\", \"-c\", \"env | grep GPU_DEVICE; sleep 3600\"]", "    resources:", "      claims:", "      - name: gpu", "---", "apiVersion: v1", "kind: Pod", "metadata:", "  name: legacy", "spec:", "  restartPolicy: Never", "  containers:", "  - name: main", "    image: busybox:1.36", "    command: [\"sh\", \"-c\", \"env | grep GPU_DEVICE; sleep 3600\"]", "    resources:", "      limits:", "        deviceclass.resource.kubernetes.io/gpu.example.com: 1"],
  },
  steps: [
    { id: "say", state: STATES["say"], lines: [], sources: ["dra"] },
    { id: "driver", state: STATES["driver"], lines: [], sources: ["dra-api", "how", "example-driver"] },
    { id: "template", state: STATES["template"], lines: [2, 11, 14, 24], sources: ["dra-api"] },
    { id: "found", state: STATES["found"], lines: [24, 31], sources: ["how"] },
    { id: "or", state: STATES["or"], lines: [], sources: ["dra-features"] },
    { id: "old", state: STATES["old"], lines: [45], sources: ["dra-api"] },
    { id: "limits", state: STATES["limits"], lines: [], sources: ["dra", "nvidia-dra", "k8s-134"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["dra-api", "how"] },
  ],
  scene,
  facts,
});
