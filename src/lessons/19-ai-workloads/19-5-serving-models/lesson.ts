import { defineLesson } from "../../define";
import { facts, scene, STATES, type ServeState } from "./scene";

export default defineLesson<ServeState>({
  id: "19.5",
  chapter: "19",
  slug: "serving-models",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "vllm", title: "Welcome to vLLM", url: "https://docs.vllm.ai/en/latest/", publisher: "vLLM" },
    { id: "vllm-k8s", title: "vLLM: Using Kubernetes", url: "https://docs.vllm.ai/en/latest/deployment/k8s/", publisher: "vLLM" },
    { id: "vllm-metrics", title: "vLLM: Production Metrics", url: "https://docs.vllm.ai/en/latest/usage/metrics/", publisher: "vLLM" },
    { id: "kserve", title: "Welcome to KServe", url: "https://kserve.github.io/website/docs/intro", publisher: "KServe" },
    { id: "kserve-res", title: "KServe: Resources", url: "https://kserve.github.io/website/docs/concepts/resources", publisher: "KServe" },
    { id: "lws", title: "LeaderWorkerSet: Overview", url: "https://lws.sigs.k8s.io/docs/overview/", publisher: "Kubernetes SIGs" },
    { id: "hpa", title: "Horizontal Pod Autoscaling", url: "https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/", publisher: "Kubernetes Documentation" },
  ],
  code: {
    file: "llm.yaml",
    language: "yaml",
    lines: ["apiVersion: leaderworkerset.x-k8s.io/v1", "kind: LeaderWorkerSet", "metadata:", "  name: llm", "spec:", "  replicas: 2", "  leaderWorkerTemplate:", "    size: 3", "    workerTemplate:", "      spec:", "        containers:", "        - name: server", "          image: nginx:1.27"],
  },
  steps: [
    { id: "server", state: STATES["server"], lines: [], sources: ["vllm", "vllm-k8s"] },
    { id: "kserve", state: STATES["kserve"], lines: [], sources: ["kserve", "kserve-res"] },
    { id: "big", state: STATES["big"], lines: [8], sources: ["lws"] },
    { id: "group", state: STATES["group"], lines: [2, 6, 8], sources: ["lws"] },
    { id: "together", state: STATES["together"], lines: [8], sources: ["lws"] },
    { id: "signal", state: STATES["signal"], lines: [], sources: ["vllm-metrics", "hpa"] },
    { id: "zero", state: STATES["zero"], lines: [], sources: ["kserve"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["vllm", "kserve", "lws"] },
  ],
  scene,
  facts,
});
