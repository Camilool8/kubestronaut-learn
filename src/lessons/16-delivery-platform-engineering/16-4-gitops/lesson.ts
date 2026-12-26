import { defineLesson } from "../../define";
import { facts, scene, STATES, type GitopsState } from "./scene";

export default defineLesson<GitopsState>({
  id: "16.4",
  chapter: "16",
  slug: "gitops",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Application Delivery", weight: 16, source: "kcna-curriculum" },
  sources: [
    { id: "principles", title: "OpenGitOps", url: "https://opengitops.dev/", publisher: "OpenGitOps" },
    { id: "argocd", title: "Overview", url: "https://argo-cd.readthedocs.io/en/stable/", publisher: "Argo CD" },
    { id: "autosync", title: "Automated Sync Policy", url: "https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/", publisher: "Argo CD" },
    { id: "secrets", title: "Secret Management", url: "https://argo-cd.readthedocs.io/en/stable/operator-manual/secret-management/", publisher: "Argo CD" },
    { id: "flux", title: "Flux Concepts", url: "https://fluxcd.io/flux/concepts/", publisher: "Flux" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "shop-app.yaml",
    language: "yaml",
    lines: ["apiVersion: argoproj.io/v1alpha1", "kind: Application", "metadata:", "  name: shop", "  namespace: argocd", "spec:", "  project: default", "  source:", "    repoURL: https://git.example.com/shop.git", "    targetRevision: main", "    path: overlays/prod", "  destination:", "    server: https://kubernetes.default.svc", "    namespace: shop-prod", "  syncPolicy:", "    automated:", "      prune: true", "      selfHeal: true"],
  },
  steps: [
    { id: "push", state: STATES["push"], lines: [], sources: ["principles"] },
    { id: "git", state: STATES["git"], lines: [], sources: ["principles"] },
    { id: "agent", state: STATES["agent"], lines: [9, 11, 14], sources: ["argocd", "flux"] },
    { id: "sync", state: STATES["sync"], lines: [16], sources: ["autosync"] },
    { id: "heal", state: STATES["heal"], lines: [18], sources: ["autosync"] },
    { id: "rules", state: STATES["rules"], lines: [], sources: ["secrets"] },
    { id: "recap", state: STATES["recap"], lines: [2, 9], sources: ["principles"] },
  ],
  scene,
  facts,
});
