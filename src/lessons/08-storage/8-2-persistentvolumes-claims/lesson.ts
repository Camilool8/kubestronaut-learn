import { defineLesson } from "../../define";
import { facts, scene, STATES, type ClaimState } from "./scene";

export default defineLesson<ClaimState>({
  id: "8.2",
  chapter: "08",
  slug: "persistentvolumes-claims",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Storage", weight: 10, source: "cka-curriculum" },
  sources: [
    { id: "pv", title: "Persistent Volumes", url: "https://kubernetes.io/docs/concepts/storage/persistent-volumes/", publisher: "Kubernetes Documentation" },
    { id: "namespaces", title: "Namespaces", url: "https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/", publisher: "Kubernetes Documentation" },
    { id: "pv-task", title: "Configure a Pod to Use a PersistentVolume for Storage", url: "https://kubernetes.io/docs/tutorials/configuration/configure-persistent-volume-storage/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "orders.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: PersistentVolume", "metadata:", "  name: disk-1", "spec:", "  capacity: { storage: 5Gi }", "  accessModes: [ReadWriteOnce]", "  persistentVolumeReclaimPolicy: Retain", "  storageClassName: manual", "  hostPath: { path: /mnt/disk-1 }", "---", "apiVersion: v1", "kind: PersistentVolumeClaim", "metadata:", "  name: orders", "spec:", "  accessModes: [ReadWriteOnce]", "  storageClassName: manual", "  resources:", "    requests: { storage: 2Gi }"],
  },
  steps: [
    { id: "outside", state: STATES["outside"], lines: [2, 4, 6, 10], sources: ["pv", "namespaces", "pv-task"] },
    { id: "claim", state: STATES["claim"], lines: [13, 15, 17, 18, 20], sources: ["pv"] },
    { id: "mount", state: STATES["mount"], lines: [], sources: ["pv"] },
    { id: "again", state: STATES["again"], lines: [], sources: ["pv"] },
    { id: "modes", state: STATES["modes"], lines: [7, 17], sources: ["pv"] },
    { id: "released", state: STATES["released"], lines: [8], sources: ["pv"] },
    { id: "recap", state: STATES["recap"], lines: [2, 13], sources: ["pv"] },
  ],
  scene,
  facts,
});
