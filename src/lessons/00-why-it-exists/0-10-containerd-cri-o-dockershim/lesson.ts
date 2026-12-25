import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "0.10",
  chapter: "00",
  slug: "containerd-cri-o-dockershim",
  checkedOn: "2026-12-25",
  maxAgeDays: 90,
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Kubernetes Fundamentals", weight: 44, source: "kcna-curriculum" },
  sources: [
    { id: "dont-panic", title: "Don't Panic: Kubernetes and Docker", url: "https://kubernetes.io/blog/2020/12/02/dont-panic-kubernetes-and-docker/", publisher: "Kubernetes Blog (2020)" },
    { id: "dockershim-faq", title: "Updated: Dockershim Removal FAQ", url: "https://kubernetes.io/blog/2022/02/17/dockershim-faq/", publisher: "Kubernetes Blog (2022)" },
    { id: "container-runtimes", title: "Container Runtimes", url: "https://kubernetes.io/docs/setup/production-environment/container-runtimes/", publisher: "Kubernetes Documentation" },
    { id: "cri-o", title: "CRI-O", url: "https://cri-o.io/", publisher: "CRI-O" },
    { id: "k8s-nodes", title: "Nodes", url: "https://kubernetes.io/docs/concepts/architecture/nodes/", publisher: "Kubernetes Documentation" },
    { id: "find-runtime", title: "Find Out What Container Runtime is Used on a Node", url: "https://kubernetes.io/docs/tasks/administer-cluster/migrating-from-dockershim/find-out-runtime-you-use/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "Cloud Native Computing Foundation" },
  ],
  code: null,
  steps: [
    { id: "with-docker", state: STATES["with-docker"], lines: [], sources: ["dont-panic", "dockershim-faq"] },
    { id: "containerd", state: STATES["containerd"], lines: [], sources: ["dont-panic", "container-runtimes"] },
    { id: "cri-o", state: STATES["cri-o"], lines: [], sources: ["cri-o", "container-runtimes"] },
    { id: "removed", state: STATES["removed"], lines: [], sources: ["dockershim-faq", "container-runtimes"] },
    { id: "same-image", state: STATES["same-image"], lines: [], sources: ["dont-panic", "dockershim-faq"] },
    { id: "today", state: STATES["today"], lines: [], sources: ["k8s-nodes", "find-runtime"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["dont-panic", "dockershim-faq", "container-runtimes"] },
  ],
  scene,
  facts,
});
