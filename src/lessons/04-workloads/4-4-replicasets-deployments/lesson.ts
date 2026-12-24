import { defineLesson } from "../../define";
import {
  AVAILABLE_FLOOR,
  RUNNING_LIMIT,
  countAvailable,
  countRs,
  countRunning,
  countTerminating,
  deployScene,
  type DeployState,
  type PodState,
} from "./scene";

const R: PodState = "ready";
const S: PodState = "starting";
const T: PodState = "terminating";
const _: PodState = "absent";

const base = { image: "1.28", current: "b", bVisible: true, rev: { a: 1, b: 2 }, svc: true, closer: null } as const;

const oneRs: DeployState = { image: "1.27", current: "a", a: [R, R, R], b: [_, _, _], bVisible: false, rev: { a: 1, b: 0 }, svc: false, closer: null };
/** One of the three, drawn large: open as in lessons 4.1 to 4.3, then closed. */
const inside: DeployState = { ...oneRs, a: [R, _, _], b: [...oneRs.b], rev: { ...oneRs.rev }, closer: "open" };
const closed: DeployState = { ...inside, a: [...inside.a], b: [...inside.b], rev: { ...inside.rev }, closer: "closed" };
const service: DeployState = { ...oneRs, a: [...oneRs.a], b: [...oneRs.b], rev: { ...oneRs.rev }, svc: true };
const rollback: DeployState = { image: "1.27", current: "a", a: [R, R, R], b: [_, _, _], bVisible: true, rev: { a: 3, b: 2 }, svc: true, closer: null };

export default defineLesson<DeployState>({
  id: "4.4",
  chapter: "04",
  slug: "replicasets-deployments",
  verifiedAgainst: "1.37",
  maturity: [{ api: "apps/v1", stage: "GA", since: "1.9", source: "release-1-9" }],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Deployment", weight: 20, source: "ckad-curriculum" },
  sources: [
    { id: "pods", title: "Pods", url: "https://kubernetes.io/docs/concepts/workloads/pods/", publisher: "Kubernetes Documentation" },
    { id: "deployments", title: "Deployments", url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/", publisher: "Kubernetes Documentation" },
    { id: "replicaset", title: "ReplicaSet", url: "https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/", publisher: "Kubernetes Documentation" },
    { id: "service", title: "Service", url: "https://kubernetes.io/docs/concepts/services-networking/service/", publisher: "Kubernetes Documentation" },
    { id: "endpointslices", title: "EndpointSlices", url: "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/", publisher: "Kubernetes Documentation" },
    { id: "pod-lifecycle", title: "Pod Lifecycle", url: "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/", publisher: "Kubernetes Documentation" },
    {
      id: "probes",
      title: "Liveness, Readiness, and Startup Probes",
      url: "https://kubernetes.io/docs/concepts/workloads/pods/probes/",
      publisher: "Kubernetes Documentation",
    },
    {
      id: "deployment-api",
      title: "Deployment API reference (apps/v1)",
      url: "https://kubernetes.io/docs/reference/kubernetes-api/workload-resources/deployment-v1/",
      publisher: "Kubernetes Documentation",
    },
    {
      id: "release-1-35",
      title: "Kubernetes v1.35 release: Deployment status count of terminating replicas",
      url: "https://kubernetes.io/blog/2025/12/17/kubernetes-v1-35-release/",
      publisher: "Kubernetes Blog",
    },
    {
      id: "release-1-9",
      title: "Kubernetes 1.9: Apps Workloads GA and Expanded Ecosystem",
      url: "https://kubernetes.io/blog/2017/12/kubernetes-19-workloads-expanded-ecosystem/",
      publisher: "Kubernetes Blog",
    },
    { id: "ckad-curriculum", title: "CKAD Curriculum v1.37", url: "https://github.com/cncf/curriculum/blob/master/CKAD_Curriculum_v1.37.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "web.yaml",
    language: "yaml",
    lines: [
      "apiVersion: apps/v1",
      "kind: Deployment",
      "metadata:",
      "  name: web",
      "spec:",
      "  replicas: 3",
      "  revisionHistoryLimit: 10",
      "  strategy:",
      "    type: RollingUpdate",
      "    rollingUpdate:",
      "      maxSurge: 25%",
      "      maxUnavailable: 25%",
      "  selector:",
      "    matchLabels:",
      "      app: web",
      "  template:",
      "    metadata:",
      "      labels:",
      "        app: web",
      "    spec:",
      "      containers:",
      "      - name: nginx",
      "        image: nginx:1.27",
      "        ports:",
      "        - containerPort: 80",
      "        readinessProbe:",
      "          httpGet:",
      "            path: /",
      "            port: 80",
      "---",
      "apiVersion: v1",
      "kind: Service",
      "metadata:",
      "  name: web",
      "spec:",
      "  selector:",
      "    app: web",
      "  ports:",
      "  - port: 80",
      "    targetPort: 80",
    ],
  },
  // The image line follows the Pod template: `kubectl set image` and `kubectl rollout undo` edit it.
  codeLines: (s) => ({ 23: `        image: nginx:${s.image}` }),
  steps: [
    { id: "inside", state: inside, lines: [21, 22, 23], sources: ["pods"] },
    { id: "closed", state: closed, lines: [16], sources: ["pods", "deployments"] },
    { id: "one-rs", state: oneRs, lines: [6], sources: ["deployments", "replicaset"] },
    { id: "service", state: service, lines: [19, 36, 37], sources: ["service", "endpointslices"] },
    { id: "new-template", state: { ...base, a: [R, R, R], b: [_, _, _] }, lines: [16, 23], sources: ["deployments"] },
    { id: "surge", state: { ...base, a: [R, R, R], b: [S, _, _] }, lines: [11, 12], sources: ["deployments", "deployment-api", "probes"] },
    { id: "ready-retire", state: { ...base, a: [T, R, R], b: [R, _, _] }, lines: [26, 27, 28, 29], sources: ["probes", "deployments", "endpointslices", "pod-lifecycle", "release-1-35"] },
    { id: "cycle-2", state: { ...base, a: [_, T, R], b: [R, R, _] }, lines: [11, 12], sources: ["deployments"] },
    { id: "cycle-3", state: { ...base, a: [_, _, _], b: [R, R, R] }, lines: [7], sources: ["deployments", "deployment-api"] },
    { id: "rollback", state: rollback, lines: [7, 23], sources: ["deployments", "pod-lifecycle", "service"] },
    { id: "recap", state: { ...rollback, a: [...rollback.a], b: [...rollback.b], rev: { ...rollback.rev } }, lines: [6, 11, 12, 26], sources: ["deployments", "replicaset", "service", "endpointslices", "probes"] },
  ],
  scene: deployScene,
  // The opening shows one Pod on its own: the rollout's limit and floor come with the Deployment.
  facts: (s) => [
    { id: "running", value: countRunning(s), ...(s.closer ? {} : { max: RUNNING_LIMIT }) },
    { id: "available", value: countAvailable(s), ...(s.closer ? {} : { floor: AVAILABLE_FLOOR }) },
    { id: "terminating", value: countTerminating(s) },
    { id: "rsA", value: countRs(s, "a"), max: 3 },
    // Always listed (0 before ReplicaSet b exists), so the facts strip keeps the same rows on every step.
    { id: "rsB", value: countRs(s, "b"), max: 3 },
  ],
});
