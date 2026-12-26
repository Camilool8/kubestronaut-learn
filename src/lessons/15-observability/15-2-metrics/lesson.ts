import { defineLesson } from "../../define";
import { facts, scene, STATES, type MetricState } from "./scene";

export default defineLesson<MetricState>({
  id: "15.2",
  chapter: "15",
  slug: "metrics",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Troubleshooting", weight: 30, source: "cka-curriculum" },
  sources: [
    { id: "pipeline", title: "Resource Metrics Pipeline", url: "https://kubernetes.io/docs/tasks/debug/debug-cluster/resource-metrics-pipeline/", publisher: "Kubernetes Documentation" },
    { id: "system", title: "Metrics For Kubernetes System Components", url: "https://kubernetes.io/docs/concepts/cluster-administration/system-metrics/", publisher: "Kubernetes Documentation" },
    { id: "ksm", title: "Metrics for Kubernetes Object States", url: "https://kubernetes.io/docs/concepts/cluster-administration/kube-state-metrics/", publisher: "Kubernetes Documentation" },
    { id: "overview", title: "Overview", url: "https://prometheus.io/docs/introduction/overview/", publisher: "Prometheus" },
    { id: "types", title: "Metric Types", url: "https://prometheus.io/docs/concepts/metric_types/", publisher: "Prometheus" },
    { id: "naming", title: "Metric and Label Naming", url: "https://prometheus.io/docs/practices/naming/", publisher: "Prometheus" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "now", state: STATES["now"], lines: [], sources: ["pipeline"] },
    { id: "history", state: STATES["history"], lines: [], sources: ["pipeline", "overview"] },
    { id: "scrape", state: STATES["scrape"], lines: [], sources: ["overview", "system"] },
    { id: "rate", state: STATES["rate"], lines: [], sources: ["types"] },
    { id: "state", state: STATES["state"], lines: [], sources: ["ksm"] },
    { id: "labels", state: STATES["labels"], lines: [], sources: ["naming"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["overview"] },
  ],
  scene,
  facts,
});
