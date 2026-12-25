import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "0.11",
  chapter: "00",
  slug: "core-shrinks-edges-grow",
  checkedOn: "2026-12-25",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "ten-years", title: "10 Years of Kubernetes", url: "https://kubernetes.io/blog/2024/06/06/10-years-of-kubernetes/", publisher: "Kubernetes Blog (2024)" },
    { id: "components", title: "Kubernetes Components", url: "https://kubernetes.io/docs/concepts/overview/components/", publisher: "Kubernetes Documentation" },
    { id: "kubectl-ref", title: "Command line tool (kubectl)", url: "https://kubernetes.io/docs/reference/kubectl/", publisher: "Kubernetes Documentation" },
    { id: "cloud-migration", title: "Completing the largest migration in Kubernetes history", url: "https://kubernetes.io/blog/2024/05/20/completing-cloud-provider-migration/", publisher: "Kubernetes Blog (2024)" },
    { id: "csi-migration", title: "Kubernetes 1.25: Kubernetes In-Tree to CSI Volume Migration Status Update", url: "https://kubernetes.io/blog/2022/09/26/storage-in-tree-to-csi-migration-status-update-1.25/", publisher: "Kubernetes Blog (2022)" },
    { id: "dockershim-faq", title: "Updated: Dockershim Removal FAQ", url: "https://kubernetes.io/blog/2022/02/17/dockershim-faq/", publisher: "Kubernetes Blog (2022)" },
    { id: "custom-resources", title: "Custom Resources", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/", publisher: "Kubernetes Documentation" },
    { id: "extend", title: "Extending Kubernetes", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/", publisher: "Kubernetes Documentation" },
  ],
  code: null,
  steps: [
    { id: "grew-inside", state: STATES["grew-inside"], lines: [], sources: ["ten-years", "cloud-migration", "csi-migration", "dockershim-faq"] },
    { id: "moved-out", state: STATES["moved-out"], lines: [], sources: ["cloud-migration", "csi-migration", "dockershim-faq"] },
    { id: "extend", state: STATES["extend"], lines: [], sources: ["custom-resources", "kubectl-ref"] },
    { id: "read-the-course", state: STATES["read-the-course"], lines: [], sources: ["components", "extend", "custom-resources"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["cloud-migration", "dockershim-faq", "extend", "custom-resources"] },
  ],
  scene,
  facts,
});
