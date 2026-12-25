import { defineLesson } from "../../define";
import { facts, scene, STATES, type PullState } from "./scene";

/** The Pod names no Secret until the step that makes one, and its pull policy changes for the step about `Always`. */
const codeLines = (s: PullState): Record<number, string> => {
  const lines: Record<number, string> = {};
  if (s.picture === "always") lines[9] = "    imagePullPolicy: Always";
  if (s.picture !== "secret") Object.assign(lines, { 10: "", 11: "" });
  return lines;
};

export default defineLesson<PullState>({
  id: "1.4",
  chapter: "01",
  slug: "registries-distribution",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Kubernetes Fundamentals", weight: 44, source: "kcna-curriculum" },
  sources: [
    { id: "pods", title: "Pods", url: "https://kubernetes.io/docs/concepts/workloads/pods/", publisher: "Kubernetes Documentation" },
    { id: "k8s-images", title: "Images", url: "https://kubernetes.io/docs/concepts/containers/images/", publisher: "Kubernetes Documentation" },
    { id: "private-registry", title: "Pull an Image from a Private Registry", url: "https://kubernetes.io/docs/tasks/configure-pod-container/pull-image-private-registry/", publisher: "Kubernetes Documentation" },
    { id: "secrets", title: "Secrets", url: "https://kubernetes.io/docs/concepts/configuration/secret/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "api.yaml",
    language: "yaml",
    lines: [
      "apiVersion: v1",
      "kind: Pod",
      "metadata:",
      "  name: api",
      "spec:",
      "  containers:",
      "  - name: api",
      "    image: registry.example.com/shop/api:2.4",
      "    imagePullPolicy: IfNotPresent",
      "  imagePullSecrets:",
      "  - name: regcred",
    ],
  },
  codeLines,
  steps: [
    { id: "pull", state: STATES["pull"], lines: [2, 8], sources: ["pods", "k8s-images"] },
    { id: "if-not-present", state: STATES["if-not-present"], lines: [9], sources: ["k8s-images"] },
    { id: "always", state: STATES["always"], lines: [9], sources: ["k8s-images"] },
    { id: "private", state: STATES["private"], lines: [8], sources: ["k8s-images"] },
    { id: "secret", state: STATES["secret"], lines: [10, 11], sources: ["secrets", "private-registry", "k8s-images"] },
    { id: "recap", state: STATES["recap"], lines: [8, 9, 11], sources: ["k8s-images", "private-registry"] },
  ],
  scene,
  facts,
});
