import { defineLesson } from "../../define";
import { facts, scene, STATES, type GangState } from "./scene";

export default defineLesson<GangState>({
  id: "10.6",
  chapter: "10",
  slug: "gang-workload-aware-scheduling",
  verifiedAgainst: "1.37",
  maturity: [{ api: "scheduling.k8s.io Workload and PodGroup (gang scheduling)", stage: "Beta", since: "1.37", source: "gang" }],
  exam: null,
  sources: [
    { id: "gang", title: "Gang Scheduling", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/gang-scheduling/", publisher: "Kubernetes Documentation" },
    { id: "workload", title: "Workload API", url: "https://kubernetes.io/docs/concepts/workloads/workload-api/", publisher: "Kubernetes Documentation" },
    { id: "podgroup", title: "PodGroup Scheduling", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/podgroup-scheduling/", publisher: "Kubernetes Documentation" },
    { id: "volcano", title: "Volcano Documentation", url: "https://volcano.sh/en/docs/", publisher: "Volcano" },
    { id: "kueue", title: "Kueue Overview", url: "https://kueue.sigs.k8s.io/docs/overview/", publisher: "Kueue" },
  ],
  code: null,
  steps: [
    { id: "need", state: STATES["need"], lines: [], sources: ["gang"] },
    { id: "stuck", state: STATES["stuck"], lines: [], sources: ["gang"] },
    { id: "gang", state: STATES["gang"], lines: [], sources: ["gang"] },
    { id: "objects", state: STATES["objects"], lines: [], sources: ["workload"] },
    { id: "together", state: STATES["together"], lines: [], sources: ["gang", "podgroup"] },
    { id: "today", state: STATES["today"], lines: [], sources: ["gang", "workload", "volcano", "kueue"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["gang"] },
  ],
  scene,
  facts,
});
