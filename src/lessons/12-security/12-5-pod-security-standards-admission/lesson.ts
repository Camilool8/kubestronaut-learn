import { defineLesson } from "../../define";
import { facts, scene, STATES, type LevelState } from "./scene";

export default defineLesson<LevelState>({
  id: "12.5",
  chapter: "12",
  slug: "pod-security-standards-admission",
  verifiedAgainst: "1.37",
  maturity: [{ api: "Pod Security Admission", stage: "GA", since: "1.25", source: "psa" }],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Container Orchestration", weight: 28, source: "kcna-curriculum" },
  sources: [
    { id: "standards", title: "Pod Security Standards", url: "https://kubernetes.io/docs/concepts/security/pod-security-standards/", publisher: "Kubernetes Documentation" },
    { id: "psa", title: "Pod Security Admission", url: "https://kubernetes.io/docs/concepts/security/pod-security-admission/", publisher: "Kubernetes Documentation" },
    { id: "labels", title: "Enforce Pod Security Standards with Namespace Labels", url: "https://kubernetes.io/docs/tasks/configure-pod-container/enforce-standards-namespace-labels/", publisher: "Kubernetes Documentation" },
    { id: "nslevel", title: "Apply Pod Security Standards at the Namespace Level", url: "https://kubernetes.io/docs/tutorials/security/ns-level-pss/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "shop.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Namespace", "metadata:", "  name: shop", "  labels:", "    pod-security.kubernetes.io/enforce: baseline", "    pod-security.kubernetes.io/warn: restricted"],
  },
  steps: [
    { id: "levels", state: STATES["levels"], lines: [], sources: ["standards"] },
    { id: "pods", state: STATES["pods"], lines: [], sources: ["standards"] },
    { id: "labels", state: STATES["labels"], lines: [5, 6, 7], sources: ["psa"] },
    { id: "refused", state: STATES["refused"], lines: [6], sources: ["psa", "standards"] },
    { id: "warned", state: STATES["warned"], lines: [7], sources: ["psa", "nslevel"] },
    { id: "deploy", state: STATES["deploy"], lines: [6], sources: ["psa", "labels"] },
    { id: "recap", state: STATES["recap"], lines: [6, 7], sources: ["standards", "psa"] },
  ],
  scene,
  facts,
});
