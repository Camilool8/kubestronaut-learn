import { defineLesson } from "../../define";
import { facts, scene, STATES, type CoreState } from "./scene";

export default defineLesson<CoreState>({
  id: "9.6",
  chapter: "09",
  slug: "resource-managers-numa",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: null,
  sources: [
    { id: "managers", title: "Node Resource Managers", url: "https://kubernetes.io/docs/concepts/policy/node-resource-managers/", publisher: "Kubernetes Documentation" },
    { id: "cpu-task", title: "Control CPU Management Policies on the Node", url: "https://kubernetes.io/docs/tasks/administer-cluster/cpu-management-policies/", publisher: "Kubernetes Documentation" },
    { id: "topo-task", title: "Control Topology Management Policies on a node", url: "https://kubernetes.io/docs/tasks/administer-cluster/topology-manager/", publisher: "Kubernetes Documentation" },
    { id: "kernel-numa", title: "What is NUMA?", url: "https://docs.kernel.org/mm/numa.html", publisher: "Linux Kernel" },
  ],
  code: {
    file: "node-and-pod.yaml",
    language: "yaml",
    lines: ["apiVersion: kubelet.config.k8s.io/v1beta1", "kind: KubeletConfiguration", "cpuManagerPolicy: static", "reservedSystemCPUs: \"0\"", "topologyManagerPolicy: single-numa-node", "---", "apiVersion: v1", "kind: Pod", "metadata:", "  name: trader", "spec:", "  containers:", "  - name: trader", "    image: nginx:1.27", "    resources:", "      requests: { cpu: \"2\", memory: 1Gi }", "      limits: { cpu: \"2\", memory: 1Gi }"],
  },
  steps: [
    { id: "shared", state: STATES["shared"], lines: [], sources: ["managers", "cpu-task"] },
    { id: "own", state: STATES["own"], lines: [3, 4, 16, 17], sources: ["cpu-task", "managers"] },
    { id: "halves", state: STATES["halves"], lines: [], sources: ["topo-task", "kernel-numa"] },
    { id: "near", state: STATES["near"], lines: [5], sources: ["topo-task"] },
    { id: "refused", state: STATES["refused"], lines: [5], sources: ["topo-task"] },
    { id: "recap", state: STATES["recap"], lines: [3, 5], sources: ["cpu-task", "topo-task"] },
  ],
  scene,
  facts,
});
