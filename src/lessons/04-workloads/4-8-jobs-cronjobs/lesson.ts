import { defineLesson } from "../../define";
import { facts, scene, STATES, type JobState } from "./scene";

export default defineLesson<JobState>({
  id: "4.8",
  chapter: "04",
  slug: "jobs-cronjobs",
  verifiedAgainst: "1.37",
  maturity: [{ api: "batch/v1 CronJob", stage: "GA", since: "1.21", source: "cronjob" }],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Design and Build", weight: 20, source: "ckad-curriculum" },
  sources: [
    { id: "job", title: "Jobs", url: "https://kubernetes.io/docs/concepts/workloads/controllers/job/", publisher: "Kubernetes Documentation" },
    { id: "cronjob", title: "CronJob", url: "https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/", publisher: "Kubernetes Documentation" },
    { id: "ckad-curriculum", title: "Certified Kubernetes Application Developer (CKAD) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "job.yaml",
    language: "yaml",
    lines: [
      "apiVersion: batch/v1",
      "kind: Job",
      "metadata:",
      "  name: resize",
      "spec:",
      "  completions: 4",
      "  parallelism: 2",
      "  backoffLimit: 4",
      "  ttlSecondsAfterFinished: 600",
      "  template:",
      "    spec:",
      "      restartPolicy: Never",
      "      containers:",
      "      - name: worker",
      "        image: busybox:1.36",
      '        command: ["sh", "-c", "sleep 5; echo done"]',
    ],
  },
  steps: [
    { id: "finish", state: STATES["finish"], lines: [2, 12], sources: ["job"] },
    { id: "parallel", state: STATES["parallel"], lines: [6, 7], sources: ["job"] },
    { id: "retry", state: STATES["retry"], lines: [8, 12], sources: ["job"] },
    { id: "complete", state: STATES["complete"], lines: [9], sources: ["job"] },
    { id: "cron", state: STATES["cron"], lines: [], sources: ["cronjob"] },
    { id: "overlap", state: STATES["overlap"], lines: [], sources: ["cronjob"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["job", "cronjob"] },
  ],
  scene,
  facts,
});
