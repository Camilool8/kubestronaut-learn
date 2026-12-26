import { defineLesson } from "../../define";
import { facts, scene, STATES, type KustomizeState } from "./scene";

export default defineLesson<KustomizeState>({
  id: "16.2",
  chapter: "16",
  slug: "kustomize",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Cluster Architecture, Installation and Configuration", weight: 25, source: "cka-curriculum" },
  sources: [
    { id: "task", title: "Declarative Management of Kubernetes Objects Using Kustomize", url: "https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/", publisher: "Kubernetes Documentation" },
    { id: "ref", title: "The Kustomization File", url: "https://kubectl.docs.kubernetes.io/references/kustomize/kustomization/", publisher: "Kustomize" },
    { id: "replicas", title: "replicas", url: "https://kubectl.docs.kubernetes.io/references/kustomize/kustomization/replicas/", publisher: "Kustomize" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "overlays/prod/kustomization.yaml",
    language: "yaml",
    lines: ["resources:", "- ../../base", "namespace: shop-prod", "namePrefix: prod-", "replicas:", "- name: web", "  count: 3", "images:", "- name: nginx", "  newTag: \"1.28\"", "patches:", "- path: memory.yaml", "configMapGenerator:", "- name: settings", "  literals:", "  - color=green"],
  },
  steps: [
    { id: "base", state: STATES["base"], lines: [], sources: ["task"] },
    { id: "overlay", state: STATES["overlay"], lines: [1, 2], sources: ["task"] },
    { id: "build", state: STATES["build"], lines: [1, 2], sources: ["task"] },
    { id: "change", state: STATES["change"], lines: [3, 4, 5, 7, 8, 10], sources: ["task", "replicas"] },
    { id: "patch", state: STATES["patch"], lines: [11, 12], sources: ["task"] },
    { id: "apply", state: STATES["apply"], lines: [3], sources: ["task"] },
    { id: "hash", state: STATES["hash"], lines: [13, 14, 16], sources: ["task"] },
    { id: "recap", state: STATES["recap"], lines: [1, 2], sources: ["ref"] },
  ],
  scene,
  facts,
});
