import { defineLesson } from "../../define";
import { facts, scene, STATES, type DatabaseState } from "./scene";

export default defineLesson<DatabaseState>({
  id: "8.6",
  chapter: "08",
  slug: "running-data-on-kubernetes",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "operator", title: "Operator pattern", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/operator/", publisher: "Kubernetes Documentation" },
    { id: "statefulset", title: "StatefulSets", url: "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/", publisher: "Kubernetes Documentation" },
    { id: "cnpg", title: "CloudNativePG 1.31", url: "https://cloudnative-pg.io/docs/1.31/", publisher: "CloudNativePG (CNCF)" },
    { id: "cnpg-arch", title: "CloudNativePG: Architecture", url: "https://cloudnative-pg.io/docs/1.31/architecture/", publisher: "CloudNativePG (CNCF)" },
    { id: "cnpg-backup", title: "CloudNativePG: Backup", url: "https://cloudnative-pg.io/docs/1.31/backup/", publisher: "CloudNativePG (CNCF)" },
    { id: "rook", title: "Rook", url: "https://rook.io/docs/rook/latest-release/Getting-Started/intro/", publisher: "Rook (CNCF)" },
  ],
  code: {
    file: "shop-db.yaml",
    language: "yaml",
    lines: ["apiVersion: postgresql.cnpg.io/v1", "kind: Cluster", "metadata:", "  name: shop-db", "spec:", "  instances: 3", "  storage:", "    size: 10Gi"],
  },
  steps: [
    { id: "chores", state: STATES["chores"], lines: [], sources: ["statefulset", "operator"] },
    { id: "operator", state: STATES["operator"], lines: [2, 4, 6, 8], sources: ["operator", "cnpg"] },
    { id: "failover", state: STATES["failover"], lines: [], sources: ["cnpg-arch"] },
    { id: "backup", state: STATES["backup"], lines: [], sources: ["cnpg-backup"] },
    { id: "storage", state: STATES["storage"], lines: [], sources: ["rook"] },
    { id: "choose", state: STATES["choose"], lines: [], sources: ["operator", "cnpg"] },
    { id: "recap", state: STATES["recap"], lines: [2, 6], sources: ["operator", "cnpg-arch"] },
  ],
  scene,
  facts,
});
