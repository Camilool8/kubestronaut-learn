import { defineLesson } from "../../define";
import { facts, scene, STATES, type RequestState } from "./scene";

export default defineLesson<RequestState>({
  id: "9.1",
  chapter: "09",
  slug: "requests-limits-qos-classes",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Environment, Configuration and Security", weight: 25, source: "ckad-curriculum" },
  sources: [
    { id: "resources", title: "Resource Management for Pods and Containers", url: "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/", publisher: "Kubernetes Documentation" },
    { id: "qos", title: "Pod Quality of Service Classes", url: "https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/", publisher: "Kubernetes Documentation" },
    { id: "mem-task", title: "Assign Memory Resources to Containers and Pods", url: "https://kubernetes.io/docs/tasks/configure-pod-container/assign-memory-resource/", publisher: "Kubernetes Documentation" },
    { id: "ckad-curriculum", title: "CKAD Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "web.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Pod", "metadata:", "  name: web", "spec:", "  containers:", "  - name: web", "    image: nginx:1.27", "    resources:", "      requests:", "        cpu: 250m", "        memory: 64Mi", "      limits:", "        cpu: 500m", "        memory: 128Mi"],
  },
  steps: [
    { id: "numbers", state: STATES["numbers"], lines: [10, 11, 12, 13, 14, 15], sources: ["resources"] },
    { id: "scheduler", state: STATES["scheduler"], lines: [11, 12], sources: ["resources"] },
    { id: "full", state: STATES["full"], lines: [11, 12], sources: ["resources"] },
    { id: "cpu", state: STATES["cpu"], lines: [14], sources: ["resources"] },
    { id: "memory", state: STATES["memory"], lines: [15], sources: ["resources", "mem-task"] },
    { id: "qos", state: STATES["qos"], lines: [10, 13], sources: ["qos"] },
    { id: "recap", state: STATES["recap"], lines: [10, 13], sources: ["resources", "qos"] },
  ],
  scene,
  facts,
});
