import { defineLesson } from "../../define";
import { facts, scene, STATES, type ProgressiveState } from "./scene";

export default defineLesson<ProgressiveState>({
  id: "16.5",
  chapter: "16",
  slug: "progressive-delivery",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Application Delivery", weight: 16, source: "kcna-curriculum" },
  sources: [
    { id: "rollouts", title: "Argo Rollouts", url: "https://argoproj.github.io/argo-rollouts/", publisher: "Argo Rollouts" },
    { id: "canary", title: "Canary", url: "https://argoproj.github.io/argo-rollouts/features/canary/", publisher: "Argo Rollouts" },
    { id: "analysis", title: "Analysis & Progressive Delivery", url: "https://argoproj.github.io/argo-rollouts/features/analysis/", publisher: "Argo Rollouts" },
    { id: "bluegreen", title: "BlueGreen Deployment Strategy", url: "https://argoproj.github.io/argo-rollouts/features/bluegreen/", publisher: "Argo Rollouts" },
    { id: "traffic", title: "Traffic Management", url: "https://argoproj.github.io/argo-rollouts/features/traffic-management/", publisher: "Argo Rollouts" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "web-rollout.yaml",
    language: "yaml",
    lines: ["apiVersion: argoproj.io/v1alpha1", "kind: Rollout", "metadata:", "  name: web", "spec:", "  replicas: 5", "  selector:", "    matchLabels: { app: web }", "  strategy:", "    canary:", "      steps:", "      - setWeight: 20", "      - pause: { duration: 10m }", "      - analysis:", "          templates:", "          - templateName: errors", "      - setWeight: 60", "      - pause: { duration: 10m }", "  template:", "    metadata:", "      labels: { app: web }", "    spec:", "      containers:", "      - { name: web, image: \"shop:a1b2c3d\" }"],
  },
  steps: [
    { id: "all", state: STATES["all"], lines: [], sources: ["rollouts"] },
    { id: "rollout", state: STATES["rollout"], lines: [2, 10], sources: ["rollouts"] },
    { id: "few", state: STATES["few"], lines: [12, 13], sources: ["canary"] },
    { id: "more", state: STATES["more"], lines: [17, 18], sources: ["canary"] },
    { id: "judge", state: STATES["judge"], lines: [14, 16], sources: ["analysis"] },
    { id: "share", state: STATES["share"], lines: [], sources: ["traffic"] },
    { id: "both", state: STATES["both"], lines: [], sources: ["bluegreen"] },
    { id: "recap", state: STATES["recap"], lines: [10], sources: ["rollouts"] },
  ],
  scene,
  facts,
});
