import { defineLesson } from "../../define";
import { facts, scene, STATES, type PipelineState } from "./scene";

export default defineLesson<PipelineState>({
  id: "16.3",
  chapter: "16",
  slug: "ci-cd-pipelines-for-kubernetes",
  verifiedAgainst: "1.38",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Application Delivery", weight: 16, source: "kcna-curriculum" },
  sources: [
    { id: "ci", title: "Continuous Integration", url: "https://martinfowler.com/articles/continuousIntegration.html", publisher: "Martin Fowler" },
    { id: "cd", title: "Continuous Delivery", url: "https://martinfowler.com/bliki/ContinuousDelivery.html", publisher: "Martin Fowler" },
    { id: "images", title: "Images", url: "https://kubernetes.io/docs/concepts/containers/images/", publisher: "Kubernetes Documentation" },
    { id: "rollout", title: "kubectl rollout status", url: "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/kubectl_rollout_status/", publisher: "Kubernetes Documentation" },
    { id: "kubectl-apply", title: "kubectl apply", url: "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_apply/", publisher: "Kubernetes Documentation" },
    { id: "deployment", title: "Deployments", url: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "hand", state: STATES["hand"], lines: [], sources: ["deployment"] },
    { id: "test", state: STATES["test"], lines: [], sources: ["ci"] },
    { id: "image", state: STATES["image"], lines: [], sources: ["images"] },
    { id: "line", state: STATES["line"], lines: [], sources: ["cd"] },
    { id: "change", state: STATES["change"], lines: [], sources: ["deployment", "kubectl-apply"] },
    { id: "check", state: STATES["check"], lines: [], sources: ["rollout"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["cd"] },
  ],
  scene,
  facts,
});
