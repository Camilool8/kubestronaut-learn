import { defineLesson } from "../../define";
import { facts, scene, STATES, type ClassState } from "./scene";

export default defineLesson<ClassState>({
  id: "8.3",
  chapter: "08",
  slug: "storageclasses-dynamic-provisioning",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Storage", weight: 10, source: "cka-curriculum" },
  sources: [
    { id: "sc", title: "Storage Classes", url: "https://kubernetes.io/docs/concepts/storage/storage-classes/", publisher: "Kubernetes Documentation" },
    { id: "dynamic", title: "Dynamic Volume Provisioning", url: "https://kubernetes.io/docs/concepts/storage/dynamic-provisioning/", publisher: "Kubernetes Documentation" },
    { id: "pv", title: "Persistent Volumes", url: "https://kubernetes.io/docs/concepts/storage/persistent-volumes/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "keep.yaml",
    language: "yaml",
    lines: ["apiVersion: storage.k8s.io/v1", "kind: StorageClass", "metadata:", "  name: keep", "provisioner: rancher.io/local-path", "reclaimPolicy: Retain", "volumeBindingMode: WaitForFirstConsumer", "---", "apiVersion: v1", "kind: PersistentVolumeClaim", "metadata:", "  name: orders", "spec:", "  storageClassName: keep", "  accessModes: [ReadWriteOnce]", "  resources:", "    requests: { storage: 1Gi }"],
  },
  steps: [
    { id: "hand", state: STATES["hand"], lines: [], sources: ["dynamic"] },
    { id: "klass", state: STATES["klass"], lines: [2, 4, 5, 14], sources: ["sc", "dynamic"] },
    { id: "waits", state: STATES["waits"], lines: [7], sources: ["sc"] },
    { id: "made", state: STATES["made"], lines: [7, 10], sources: ["sc", "dynamic"] },
    { id: "default", state: STATES["default"], lines: [], sources: ["sc", "pv"] },
    { id: "reclaim", state: STATES["reclaim"], lines: [6], sources: ["sc", "pv"] },
    { id: "recap", state: STATES["recap"], lines: [2, 14], sources: ["sc"] },
  ],
  scene,
  facts,
});
