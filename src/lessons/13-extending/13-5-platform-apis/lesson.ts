import { defineLesson } from "../../define";
import { facts, scene, STATES, type PlatformState } from "./scene";

export default defineLesson<PlatformState>({
  id: "13.5",
  chapter: "13",
  slug: "platform-apis",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "platforms", title: "CNCF Platforms White Paper", url: "https://tag-app-delivery.cncf.io/whitepapers/platforms/", publisher: "CNCF" },
    { id: "cr", title: "Custom Resources", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/", publisher: "Kubernetes Documentation" },
    { id: "operator", title: "Operator pattern", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/operator/", publisher: "Kubernetes Documentation" },
    { id: "crossplane", title: "What's Crossplane?", url: "https://docs.crossplane.io/latest/whats-crossplane/", publisher: "Crossplane" },
    { id: "composition", title: "Compositions", url: "https://docs.crossplane.io/latest/composition/compositions/", publisher: "Crossplane" },
    { id: "capi", title: "Cluster API", url: "https://cluster-api.sigs.k8s.io/", publisher: "Kubernetes SIGs" },
  ],
  code: {
    file: "database.yaml",
    language: "yaml",
    lines: ["apiVersion: platform.example.com/v1", "kind: Database", "metadata:", "  name: orders", "  namespace: shop", "spec:", "  engine: postgres", "  size: small", "  backups: daily"],
  },
  steps: [
    { id: "tickets", state: STATES["tickets"], lines: [], sources: ["platforms"] },
    { id: "api", state: STATES["api"], lines: [2, 7, 8, 9], sources: ["platforms", "cr"] },
    { id: "controller", state: STATES["controller"], lines: [], sources: ["operator"] },
    { id: "compose", state: STATES["compose"], lines: [], sources: ["crossplane", "composition", "capi"] },
    { id: "free", state: STATES["free"], lines: [], sources: ["cr"] },
    { id: "cost", state: STATES["cost"], lines: [6], sources: ["platforms"] },
    { id: "recap", state: STATES["recap"], lines: [2], sources: ["platforms"] },
  ],
  scene,
  facts,
});
