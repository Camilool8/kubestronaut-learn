import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "3.6",
  chapter: "03",
  slug: "alpha-beta-ga-feature-gates",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: null,
  sources: [
    { id: "api-overview", title: "API Overview", url: "https://kubernetes.io/docs/reference/using-api/", publisher: "Kubernetes Documentation" },
    { id: "feature-gates", title: "Feature Gates", url: "https://kubernetes.io/docs/reference/command-line-tools-reference/feature-gates/", publisher: "Kubernetes Documentation" },
    { id: "deprecation-policy", title: "Kubernetes Deprecation Policy", url: "https://kubernetes.io/docs/reference/deprecation-policy/", publisher: "Kubernetes Documentation" },
    { id: "metrics", title: "Kubernetes Metrics Reference", url: "https://kubernetes.io/docs/reference/instrumentation/metrics/", publisher: "Kubernetes Documentation" },
  ],
  code: null,
  steps: [
    { id: "stages", state: STATES["stages"], lines: [], sources: ["api-overview", "feature-gates"] },
    { id: "alpha", state: STATES["alpha"], lines: [], sources: ["api-overview", "feature-gates"] },
    { id: "beta", state: STATES["beta"], lines: [], sources: ["api-overview", "feature-gates"] },
    { id: "stable", state: STATES["stable"], lines: [], sources: ["feature-gates", "deprecation-policy"] },
    { id: "names", state: STATES["names"], lines: [], sources: ["api-overview"] },
    { id: "gates", state: STATES["gates"], lines: [], sources: ["feature-gates", "metrics"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["api-overview", "feature-gates"] },
  ],
  scene,
  facts,
});
