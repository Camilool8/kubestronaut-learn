import { defineLesson } from "../../define";
import { facts, scene, STATES, type TrainState } from "./scene";

export default defineLesson<TrainState>({
  id: "19.4",
  chapter: "19",
  slug: "training-at-scale",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "jobset", title: "JobSet: Overview", url: "https://jobset.sigs.k8s.io/docs/overview/", publisher: "Kubernetes SIGs" },
    { id: "jobset-concepts", title: "JobSet: Concepts", url: "https://jobset.sigs.k8s.io/docs/concepts/", publisher: "Kubernetes SIGs" },
    { id: "kueue", title: "Kueue: Overview", url: "https://kueue.sigs.k8s.io/docs/overview/", publisher: "Kubernetes SIGs" },
    { id: "kueue-cq", title: "Kueue: Cluster Queue", url: "https://kueue.sigs.k8s.io/docs/concepts/cluster_queue/", publisher: "Kubernetes SIGs" },
    { id: "kueue-lq", title: "Kueue: Local Queue", url: "https://kueue.sigs.k8s.io/docs/concepts/local_queue/", publisher: "Kubernetes SIGs" },
    { id: "kueue-wl", title: "Kueue: Workload", url: "https://kueue.sigs.k8s.io/docs/concepts/workload/", publisher: "Kubernetes SIGs" },
    { id: "gang", title: "Gang Scheduling", url: "https://kubernetes.io/docs/concepts/scheduling-eviction/gang-scheduling/", publisher: "Kubernetes Documentation" },
    { id: "trainer", title: "Kubeflow Trainer: Overview", url: "https://trainer.kubeflow.org/en/latest/overview/", publisher: "Kubeflow" },
  ],
  code: {
    file: "train.yaml",
    language: "yaml",
    lines: ["apiVersion: jobset.x-k8s.io/v1alpha2", "kind: JobSet", "metadata:", "  generateName: train-", "  labels:", "    kueue.x-k8s.io/queue-name: team", "spec:", "  replicatedJobs:", "  - name: leader", "    replicas: 1", "    template:", "      spec:", "        template:", "          spec:", "            restartPolicy: Never", "            containers:", "            - name: main", "              image: busybox:1.36", "              command: [\"sleep\", \"60\"]", "              resources:", "                requests: { cpu: 200m, memory: 64Mi }", "  - name: workers", "    replicas: 1", "    template:", "      spec:", "        parallelism: 2", "        completions: 2", "        template:", "          spec:", "            restartPolicy: Never", "            containers:", "            - name: main", "              image: busybox:1.36", "              command: [\"sleep\", \"60\"]", "              resources:", "                requests: { cpu: 200m, memory: 64Mi }"],
  },
  steps: [
    { id: "roles", state: STATES["roles"], lines: [9, 22, 26], sources: ["jobset"] },
    { id: "jobset", state: STATES["jobset"], lines: [2, 8, 9, 22], sources: ["jobset", "jobset-concepts"] },
    { id: "scarce", state: STATES["scarce"], lines: [], sources: ["kueue"] },
    { id: "queue", state: STATES["queue"], lines: [6], sources: ["kueue-cq", "kueue-lq"] },
    { id: "admit", state: STATES["admit"], lines: [21, 36], sources: ["kueue-wl"] },
    { id: "place", state: STATES["place"], lines: [], sources: ["gang", "kueue"] },
    { id: "trainer", state: STATES["trainer"], lines: [], sources: ["trainer"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["jobset", "kueue", "gang"] },
  ],
  scene,
  facts,
});
