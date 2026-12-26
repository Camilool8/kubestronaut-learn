import { defineLesson } from "../../define";
import { facts, scene, STATES, type ArtifactState } from "./scene";

export default defineLesson<ArtifactState>({
  id: "19.7",
  chapter: "19",
  slug: "models-as-oci-artifacts",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [{ api: "Pod volumes[].image (image volumes)", stage: "GA", since: "1.36", source: "imgvol" }],
  exam: null,
  sources: [
    { id: "imgvol", title: "Use an Image Volume With a Pod", url: "https://kubernetes.io/docs/tasks/configure-pod-container/image-volumes/", publisher: "Kubernetes Documentation" },
    { id: "images", title: "Images", url: "https://kubernetes.io/docs/concepts/containers/images/", publisher: "Kubernetes Documentation" },
    { id: "oci-manifest", title: "OCI Image Manifest Specification", url: "https://github.com/opencontainers/image-spec/blob/main/manifest.md", publisher: "Open Container Initiative" },
    { id: "oras", title: "ORAS: Introduction", url: "https://oras.land/docs/", publisher: "ORAS" },
    { id: "modelpack", title: "ModelPack Specification", url: "https://github.com/modelpack/model-spec", publisher: "CNCF" },
    { id: "kitops", title: "What is KitOps?", url: "https://kitops.org/docs/overview/", publisher: "KitOps" },
    { id: "cosign", title: "Cosign", url: "https://github.com/sigstore/cosign", publisher: "Sigstore" },
    { id: "kserve-oci", title: "KServe: Serving Models with OCI Images", url: "https://kserve.github.io/website/docs/model-serving/storage/providers/oci", publisher: "KServe" },
  ],
  code: {
    file: "model-server.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Pod", "metadata:", "  name: model-server", "spec:", "  containers:", "  - name: server", "    image: busybox:1.36", "    command: [\"sleep\", \"3600\"]", "    volumeMounts:", "    - name: model", "      mountPath: /models", "      readOnly: true", "  volumes:", "  - name: model", "    image:", "      reference: quay.io/crio/artifact:v2", "      pullPolicy: IfNotPresent"],
  },
  steps: [
    { id: "two", state: STATES["two"], lines: [8], sources: ["kserve-oci", "images"] },
    { id: "any", state: STATES["any"], lines: [], sources: ["oci-manifest", "oras"] },
    { id: "pack", state: STATES["pack"], lines: [], sources: ["modelpack", "kitops"] },
    { id: "mount", state: STATES["mount"], lines: [12, 14, 15, 16, 17], sources: ["imgvol"] },
    { id: "lock", state: STATES["lock"], lines: [13, 17], sources: ["imgvol", "images"] },
    { id: "once", state: STATES["once"], lines: [18], sources: ["images", "cosign"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["imgvol", "modelpack"] },
  ],
  scene,
  facts,
});
