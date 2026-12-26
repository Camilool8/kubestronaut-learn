import { defineLesson } from "../../define";
import { facts, scene, STATES, type RoadState } from "./scene";

export default defineLesson<RoadState>({
  id: "14.8",
  chapter: "14",
  slug: "troubleshooting-applications",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Observability and Maintenance", weight: 15, source: "ckad-curriculum" },
  sources: [
    { id: "debugpods", title: "Debug Pods", url: "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/", publisher: "Kubernetes Documentation" },
    { id: "lifecycle", title: "Pod Lifecycle", url: "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/", publisher: "Kubernetes Documentation" },
    { id: "images", title: "Images", url: "https://kubernetes.io/docs/concepts/containers/images/", publisher: "Kubernetes Documentation" },
    { id: "running", title: "Debug Running Pods", url: "https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/", publisher: "Kubernetes Documentation" },
    { id: "services", title: "Debug Services", url: "https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/", publisher: "Kubernetes Documentation" },
    { id: "ckad-curriculum", title: "CKAD Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "road", state: STATES["road"], lines: [], sources: ["debugpods", "lifecycle"] },
    { id: "pending", state: STATES["pending"], lines: [], sources: ["debugpods"] },
    { id: "image", state: STATES["image"], lines: [], sources: ["images"] },
    { id: "crash", state: STATES["crash"], lines: [], sources: ["lifecycle", "debugpods"] },
    { id: "ready", state: STATES["ready"], lines: [], sources: ["lifecycle"] },
    { id: "service", state: STATES["service"], lines: [], sources: ["services"] },
    { id: "order", state: STATES["order"], lines: [], sources: ["running"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["debugpods"] },
  ],
  scene,
  facts,
});
