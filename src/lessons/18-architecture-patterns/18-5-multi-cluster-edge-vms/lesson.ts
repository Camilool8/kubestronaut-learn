import { defineLesson } from "../../define";
import { facts, scene, STATES, type PlacesState } from "./scene";

export default defineLesson<PlacesState>({
  id: "18.5",
  chapter: "18",
  slug: "multi-cluster-edge-vms",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: null,
  sources: [
    { id: "zones", title: "Running in multiple zones", url: "https://kubernetes.io/docs/setup/best-practices/multiple-zones/", publisher: "Kubernetes Documentation" },
    { id: "gitops", title: "OpenGitOps", url: "https://opengitops.dev/", publisher: "OpenGitOps" },
    { id: "mcs", title: "Multicluster Services API", url: "https://multicluster.sigs.k8s.io/concepts/multicluster-services-api/", publisher: "Kubernetes SIG Multicluster" },
    { id: "k3s", title: "K3s", url: "https://docs.k3s.io/", publisher: "K3s" },
    { id: "kubeedge", title: "KubeEdge", url: "https://github.com/kubeedge/kubeedge", publisher: "KubeEdge (GitHub)" },
    { id: "kubevirt", title: "KubeVirt Architecture", url: "https://kubevirt.io/user-guide/architecture/architecture/", publisher: "KubeVirt" },
  ],
  code: null,
  steps: [
    { id: "region", state: STATES["region"], lines: [], sources: ["zones"] },
    { id: "same", state: STATES["same"], lines: [], sources: ["gitops"] },
    { id: "name", state: STATES["name"], lines: [], sources: ["mcs"] },
    { id: "edge", state: STATES["edge"], lines: [], sources: ["k3s"] },
    { id: "offline", state: STATES["offline"], lines: [], sources: ["k3s", "kubeedge"] },
    { id: "vm", state: STATES["vm"], lines: [], sources: ["kubevirt"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["mcs", "k3s", "kubevirt"] },
  ],
  scene,
  facts,
});
