import { defineLesson } from "../../define";
import { facts, scene, STATES, type BackupState } from "./scene";

export default defineLesson<BackupState>({
  id: "14.3",
  chapter: "14",
  slug: "etcd-backup-restore",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "etcd", title: "Operating etcd clusters for Kubernetes", url: "https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/", publisher: "Kubernetes Documentation" },
    { id: "recovery", title: "Disaster recovery", url: "https://etcd.io/docs/v3.6/op-guide/recovery/", publisher: "etcd" },
    { id: "faq", title: "Frequently Asked Questions", url: "https://etcd.io/docs/v3.6/faq/", publisher: "etcd" },
  ],
  code: null,
  steps: [
    { id: "all", state: STATES["all"], lines: [], sources: ["etcd"] },
    { id: "save", state: STATES["save"], lines: [], sources: ["etcd"] },
    { id: "away", state: STATES["away"], lines: [], sources: ["etcd"] },
    { id: "after", state: STATES["after"], lines: [], sources: ["etcd"] },
    { id: "restore", state: STATES["restore"], lines: [], sources: ["etcd", "recovery"] },
    { id: "back", state: STATES["back"], lines: [], sources: ["etcd"] },
    { id: "members", state: STATES["members"], lines: [], sources: ["faq"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["etcd"] },
  ],
  scene,
  facts,
});
