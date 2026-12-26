import { defineLesson } from "../../define";
import { facts, scene, STATES, type QueueState } from "./scene";

export default defineLesson<QueueState>({
  id: "11.2",
  chapter: "11",
  slug: "scale-to-zero-event-driven",
  verifiedAgainst: "1.37",
  maturity: [{ api: "HorizontalPodAutoscaler minReplicas: 0 (HPAScaleToZero)", stage: "Beta", since: "1.37", source: "hpa" }],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Architecture", weight: 12, source: "kcna-curriculum" },
  sources: [
    { id: "hpa", title: "Horizontal Pod Autoscaling", url: "https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/", publisher: "Kubernetes Documentation" },
    { id: "keda", title: "KEDA Concepts", url: "https://keda.sh/docs/2.21/concepts/", publisher: "KEDA" },
    { id: "deployments", title: "Scaling Deployments with KEDA", url: "https://keda.sh/docs/2.21/concepts/scaling-deployments/", publisher: "KEDA" },
    { id: "spec", title: "ScaledObject specification", url: "https://keda.sh/docs/2.21/reference/scaledobject-spec/", publisher: "KEDA" },
    { id: "redis", title: "Redis Lists scaler", url: "https://keda.sh/docs/2.21/scalers/redis-lists/", publisher: "KEDA" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "worker-scale.yaml",
    language: "yaml",
    lines: ["apiVersion: keda.sh/v1alpha1", "kind: ScaledObject", "metadata:", "  name: worker", "spec:", "  scaleTargetRef:", "    name: worker", "  minReplicaCount: 0", "  maxReplicaCount: 5", "  cooldownPeriod: 60", "  triggers:", "  - type: redis", "    metadata:", "      address: redis.default.svc.cluster.local:6379", "      listName: jobs", "      listLength: \"5\""],
  },
  steps: [
    { id: "idle", state: STATES["idle"], lines: [], sources: ["hpa"] },
    { id: "count", state: STATES["count"], lines: [], sources: ["hpa"] },
    { id: "keda", state: STATES["keda"], lines: [7, 12, 15], sources: ["keda"] },
    { id: "wake", state: STATES["wake"], lines: [8], sources: ["deployments"] },
    { id: "many", state: STATES["many"], lines: [9, 16], sources: ["deployments", "redis"] },
    { id: "sleep", state: STATES["sleep"], lines: [10], sources: ["spec"] },
    { id: "recap", state: STATES["recap"], lines: [8, 9], sources: ["keda"] },
  ],
  scene,
  facts,
});
