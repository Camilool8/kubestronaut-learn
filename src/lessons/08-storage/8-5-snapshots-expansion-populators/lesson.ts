import { defineLesson } from "../../define";
import { facts, scene, STATES, type SnapshotState } from "./scene";

export default defineLesson<SnapshotState>({
  id: "8.5",
  chapter: "08",
  slug: "snapshots-expansion-populators",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: null,
  sources: [
    { id: "snapshots", title: "Volume Snapshots", url: "https://kubernetes.io/docs/concepts/storage/volume-snapshots/", publisher: "Kubernetes Documentation" },
    { id: "cloning", title: "CSI Volume Cloning", url: "https://kubernetes.io/docs/concepts/storage/volume-pvc-datasource/", publisher: "Kubernetes Documentation" },
    { id: "pv", title: "Persistent Volumes", url: "https://kubernetes.io/docs/concepts/storage/persistent-volumes/", publisher: "Kubernetes Documentation" },
    { id: "sc", title: "Storage Classes", url: "https://kubernetes.io/docs/concepts/storage/storage-classes/", publisher: "Kubernetes Documentation" },
  ],
  code: {
    file: "snap.yaml",
    language: "yaml",
    lines: ["apiVersion: snapshot.storage.k8s.io/v1", "kind: VolumeSnapshot", "metadata:", "  name: orders-monday", "spec:", "  volumeSnapshotClassName: my-snapshots", "  source:", "    persistentVolumeClaimName: orders", "---", "apiVersion: v1", "kind: PersistentVolumeClaim", "metadata:", "  name: orders-restored", "spec:", "  storageClassName: my-class", "  dataSource:", "    apiGroup: snapshot.storage.k8s.io", "    kind: VolumeSnapshot", "    name: orders-monday", "  accessModes: [ReadWriteOnce]", "  resources:", "    requests: { storage: 1Gi }"],
  },
  steps: [
    { id: "snapshot", state: STATES["snapshot"], lines: [2, 4, 8], sources: ["snapshots"] },
    { id: "addon", state: STATES["addon"], lines: [1, 6], sources: ["snapshots"] },
    { id: "restore", state: STATES["restore"], lines: [13, 16, 18, 19], sources: ["pv", "snapshots"] },
    { id: "sources", state: STATES["sources"], lines: [16], sources: ["cloning", "pv"] },
    { id: "grow", state: STATES["grow"], lines: [], sources: ["pv", "sc"] },
    { id: "recap", state: STATES["recap"], lines: [2, 16], sources: ["snapshots", "pv"] },
  ],
  scene,
  facts,
});
