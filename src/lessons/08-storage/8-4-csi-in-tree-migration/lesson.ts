import { defineLesson } from "../../define";
import { facts, scene, STATES, type CsiState } from "./scene";

export default defineLesson<CsiState>({
  id: "8.4",
  chapter: "08",
  slug: "csi-in-tree-migration",
  verifiedAgainst: "1.37",
  maturity: [{ api: "Container Storage Interface (CSI)", stage: "GA", since: "1.13", source: "ga" }],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Cluster Architecture, Installation and Configuration", weight: 25, source: "cka-curriculum" },
  sources: [
    { id: "ga", title: "Container Storage Interface (CSI) for Kubernetes GA", url: "https://kubernetes.io/blog/2019/01/15/container-storage-interface-ga/", publisher: "Kubernetes Blog" },
    { id: "csi-docs", title: "Kubernetes CSI Documentation", url: "https://kubernetes-csi.github.io/docs/", publisher: "Kubernetes CSI (SIG Storage)" },
    { id: "csi-deploy", title: "Deploying a CSI Driver on Kubernetes", url: "https://kubernetes-csi.github.io/docs/deploying.html", publisher: "Kubernetes CSI (SIG Storage)" },
    { id: "csi-sidecars", title: "Kubernetes CSI Sidecar Containers", url: "https://kubernetes-csi.github.io/docs/sidecar-containers.html", publisher: "Kubernetes CSI (SIG Storage)" },
    { id: "volumes", title: "Volumes", url: "https://kubernetes.io/docs/concepts/storage/volumes/", publisher: "Kubernetes Documentation" },
    { id: "volume-types", title: "Volume Types", url: "https://kubernetes.io/docs/reference/storage/volume-types/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "CKA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "built-in", state: STATES["built-in"], lines: [], sources: ["ga"] },
    { id: "csi", state: STATES["csi"], lines: [], sources: ["ga", "csi-docs"] },
    { id: "parts", state: STATES["parts"], lines: [], sources: ["csi-deploy"] },
    { id: "helpers", state: STATES["helpers"], lines: [], sources: ["csi-sidecars"] },
    { id: "way", state: STATES["way"], lines: [], sources: ["csi-deploy", "csi-sidecars"] },
    { id: "moved", state: STATES["moved"], lines: [], sources: ["volumes", "volume-types"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["csi-docs", "csi-deploy"] },
  ],
  scene,
  facts,
});
