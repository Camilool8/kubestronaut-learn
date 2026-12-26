import { defineLesson } from "../../define";
import { facts, scene, STATES, type VolumeState } from "./scene";

export default defineLesson<VolumeState>({
  id: "8.1",
  chapter: "08",
  slug: "volumes",
  verifiedAgainst: "1.37",
  maturity: [{ api: "image volume (Pod spec.volumes[].image)", stage: "GA", since: "1.36", source: "image-task" }],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Design and Build", weight: 20, source: "ckad-curriculum" },
  sources: [
    { id: "volumes", title: "Volumes", url: "https://kubernetes.io/docs/concepts/storage/volumes/", publisher: "Kubernetes Documentation" },
    { id: "ephemeral", title: "Ephemeral Volumes", url: "https://kubernetes.io/docs/concepts/storage/ephemeral-volumes/", publisher: "Kubernetes Documentation" },
    { id: "image-task", title: "Use an Image Volume With a Pod", url: "https://kubernetes.io/docs/tasks/configure-pod-container/image-volumes/", publisher: "Kubernetes Documentation" },
    { id: "volume-types", title: "Volume Types", url: "https://kubernetes.io/docs/reference/storage/volume-types/", publisher: "Kubernetes Documentation" },
    { id: "ckad-curriculum", title: "CKAD Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "db.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Pod", "metadata:", "  name: db", "spec:", "  containers:", "  - name: db", "    image: busybox:1.36", "    command: [\"sh\", \"-c\", \"trap 'exit 1' TERM; while true; do sleep 1; done\"]", "    volumeMounts:", "    - { name: orders, mountPath: /data }", "    - { name: files, mountPath: /files }", "  volumes:", "  - name: orders", "    emptyDir: {}", "  - name: files", "    image: { reference: \"nginx:1.27\" }"],
  },
  steps: [
    { id: "lost", state: STATES["lost"], lines: [], sources: ["volumes"] },
    { id: "emptydir", state: STATES["emptydir"], lines: [11, 14, 15], sources: ["volumes"] },
    { id: "image", state: STATES["image"], lines: [12, 16, 17], sources: ["image-task", "volumes"] },
    { id: "hostpath", state: STATES["hostpath"], lines: [], sources: ["volumes", "volume-types"] },
    { id: "gone", state: STATES["gone"], lines: [], sources: ["volumes", "ephemeral"] },
    { id: "recap", state: STATES["recap"], lines: [10, 13], sources: ["volumes"] },
  ],
  scene,
  facts,
});
