import { defineLesson } from "../../define";
import { facts, scene, STATES, type HelpersState } from "./scene";

export default defineLesson<HelpersState>({
  id: "13.4",
  chapter: "13",
  slug: "api-aggregation-webhooks",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: null,
  sources: [
    { id: "agg", title: "Kubernetes API Aggregation Layer", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/apiserver-aggregation/", publisher: "Kubernetes Documentation" },
    { id: "cr", title: "Custom Resources", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/", publisher: "Kubernetes Documentation" },
    { id: "metrics", title: "Resource metrics pipeline", url: "https://kubernetes.io/docs/tasks/debug/debug-cluster/resource-metrics-pipeline/", publisher: "Kubernetes Documentation" },
    { id: "hooks", title: "Dynamic Admission Control", url: "https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/", publisher: "Kubernetes Documentation" },
    { id: "versions", title: "Versions in CustomResourceDefinitions", url: "https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definition-versioning/", publisher: "Kubernetes Documentation" },
  ],
  code: {
    file: "metrics-apiservice.yaml",
    language: "yaml",
    lines: ["apiVersion: apiregistration.k8s.io/v1", "kind: APIService", "metadata:", "  name: v1beta1.metrics.k8s.io", "spec:", "  group: metrics.k8s.io", "  version: v1beta1", "  service:", "    name: metrics-server", "    namespace: kube-system", "  groupPriorityMinimum: 100", "  versionPriority: 100"],
  },
  steps: [
    { id: "live", state: STATES["live"], lines: [], sources: ["metrics"] },
    { id: "aggregation", state: STATES["aggregation"], lines: [2, 6, 7, 9], sources: ["agg", "metrics"] },
    { id: "down", state: STATES["down"], lines: [9], sources: ["agg"] },
    { id: "admission", state: STATES["admission"], lines: [], sources: ["hooks"] },
    { id: "conversion", state: STATES["conversion"], lines: [], sources: ["versions"] },
    { id: "choose", state: STATES["choose"], lines: [], sources: ["cr"] },
    { id: "recap", state: STATES["recap"], lines: [2], sources: ["agg", "hooks", "versions"] },
  ],
  scene,
  facts,
});
