import { defineLesson } from "../../define";
import { facts, scene, STATES, type TellState } from "./scene";

export default defineLesson<TellState>({
  id: "15.4",
  chapter: "15",
  slug: "events-conditions-health",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Observability and Maintenance", weight: 15, source: "ckad-curriculum" },
  sources: [
    { id: "event", title: "Event", url: "https://kubernetes.io/docs/reference/kubernetes-api/cluster-resources/event-v1/", publisher: "Kubernetes Documentation" },
    { id: "kevents", title: "kubectl events", url: "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_events/", publisher: "Kubernetes Documentation" },
    { id: "apiserver", title: "kube-apiserver", url: "https://kubernetes.io/docs/reference/command-line-tools-reference/kube-apiserver/", publisher: "Kubernetes Documentation" },
    { id: "lifecycle", title: "Pod Lifecycle", url: "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/", publisher: "Kubernetes Documentation" },
    { id: "deploy", title: "Deployments", url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/", publisher: "Kubernetes Documentation" },
    { id: "kwait", title: "kubectl wait", url: "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_wait/", publisher: "Kubernetes Documentation" },
    { id: "ckad-curriculum", title: "CKAD Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "events", state: STATES["events"], lines: [], sources: ["event", "kevents"] },
    { id: "warnings", state: STATES["warnings"], lines: [], sources: ["kevents", "event"] },
    { id: "hour", state: STATES["hour"], lines: [], sources: ["apiserver"] },
    { id: "conditions", state: STATES["conditions"], lines: [], sources: ["lifecycle"] },
    { id: "ready", state: STATES["ready"], lines: [], sources: ["lifecycle"] },
    { id: "others", state: STATES["others"], lines: [], sources: ["deploy", "kwait"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["event", "lifecycle"] },
  ],
  scene,
  facts,
});
