import { defineLesson } from "../../define";
import { facts, scene, STATES, type CountState } from "./scene";

export default defineLesson<CountState>({
  id: "19.2",
  chapter: "19",
  slug: "gpus-device-plugins",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "devplug", title: "Device Plugins", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/compute-storage-net/device-plugins/", publisher: "Kubernetes Documentation" },
    { id: "gpus", title: "Schedule GPUs", url: "https://kubernetes.io/docs/tasks/manage-gpus/scheduling-gpus/", publisher: "Kubernetes Documentation" },
    { id: "nvidia-plugin", title: "NVIDIA device plugin for Kubernetes", url: "https://github.com/NVIDIA/k8s-device-plugin", publisher: "NVIDIA" },
    { id: "ext", title: "Advertise Extended Resources for a Node", url: "https://kubernetes.io/docs/tasks/administer-cluster/extended-resource-node/", publisher: "Kubernetes Documentation" },
    { id: "mig-guide", title: "NVIDIA Multi-Instance GPU User Guide", url: "https://docs.nvidia.com/datacenter/tesla/mig-user-guide/", publisher: "NVIDIA" },
  ],
  code: {
    file: "infer.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Pod", "metadata:", "  name: infer", "spec:", "  restartPolicy: Never", "  containers:", "  - name: model", "    image: nginx:1.27", "    resources:", "      limits:", "        nvidia.com/gpu: 1"],
  },
  steps: [
    { id: "blind", state: STATES["blind"], lines: [], sources: ["devplug", "ext"] },
    { id: "plugin", state: STATES["plugin"], lines: [], sources: ["devplug", "nvidia-plugin"] },
    { id: "ask", state: STATES["ask"], lines: [11, 12], sources: ["gpus", "devplug"] },
    { id: "alone", state: STATES["alone"], lines: [12], sources: ["devplug"] },
    { id: "share", state: STATES["share"], lines: [], sources: ["nvidia-plugin", "mig-guide"] },
    { id: "which", state: STATES["which"], lines: [12], sources: ["gpus"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["devplug", "nvidia-plugin"] },
  ],
  scene,
  facts,
});
