import { defineLesson } from "../../define";
import { codeLines, facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "3.7",
  chapter: "03",
  slug: "deprecation-policy-api-migrations",
  verifiedAgainst: "1.37",
  maturity: [{ api: "batch/v1 CronJob", stage: "GA", since: "1.21", source: "cron-jobs" }],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Observability and Maintenance", weight: 15, source: "ckad-curriculum" },
  sources: [
    { id: "deprecation-policy", title: "Kubernetes Deprecation Policy", url: "https://kubernetes.io/docs/reference/deprecation-policy/", publisher: "Kubernetes Documentation" },
    { id: "deprecation-guide", title: "Deprecated API Migration Guide", url: "https://kubernetes.io/docs/reference/using-api/deprecation-guide/", publisher: "Kubernetes Documentation" },
    { id: "cron-jobs", title: "CronJob", url: "https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/", publisher: "Kubernetes Documentation" },
    { id: "warnings", title: "Warning: Helpful Warnings Ahead", url: "https://kubernetes.io/blog/2020/09/03/warnings/", publisher: "Kubernetes Blog" },
    { id: "ckad-curriculum", title: "Certified Kubernetes Application Developer (CKAD) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "legacy.yaml",
    language: "yaml",
    lines: [
      "apiVersion: batch/v1beta1",
      "kind: CronJob",
      "metadata:",
      "  name: report",
      "spec:",
      "  schedule: \"0 2 * * *\"",
      "  jobTemplate:",
      "    spec:",
      "      template:",
      "        spec:",
      "          restartPolicy: OnFailure",
      "          containers:",
      "          - name: report",
      "            image: busybox:1.36",
      "            command: [\"sh\", \"-c\", \"date\"]",
    ],
  },
  steps: [
    { id: "deprecated", state: STATES["deprecated"], lines: [1, 2], sources: ["deprecation-policy", "deprecation-guide"] },
    { id: "warning", state: STATES["warning"], lines: [1], sources: ["warnings", "deprecation-guide"] },
    { id: "policy", state: STATES["policy"], lines: [], sources: ["deprecation-policy"] },
    { id: "removed", state: STATES["removed"], lines: [1, 2], sources: ["deprecation-guide"] },
    { id: "objects", state: STATES["objects"], lines: [], sources: ["deprecation-guide"] },
    { id: "fix", state: STATES["fix"], lines: [1], sources: ["deprecation-guide", "cron-jobs"] },
    { id: "recap", state: STATES["recap"], lines: [1], sources: ["deprecation-policy", "deprecation-guide"] },
  ],
  scene,
  facts,
  codeLines,
});
