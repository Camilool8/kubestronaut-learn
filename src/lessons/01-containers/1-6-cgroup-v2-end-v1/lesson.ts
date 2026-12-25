import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "1.6",
  chapter: "01",
  slug: "cgroup-v2-end-v1",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKA", bank: "cka-mock-01", domain: "Cluster Architecture, Installation and Configuration", weight: 25, source: "cka-curriculum" },
  sources: [
    { id: "cgroups-docs", title: "About cgroup v2", url: "https://kubernetes.io/docs/concepts/architecture/cgroups/", publisher: "Kubernetes Documentation" },
    { id: "cgroup-v1-maintenance", title: "Kubernetes 1.31: Moving cgroup v1 Support into Maintenance Mode", url: "https://kubernetes.io/blog/2024/08/14/kubernetes-1-31-moving-cgroup-v1-support-maintenance-mode/", publisher: "Kubernetes Blog" },
    { id: "cgroup-v2-kernel", title: "Control Group v2", url: "https://docs.kernel.org/admin-guide/cgroup-v2.html", publisher: "The Linux Kernel documentation" },
    { id: "cgroups-v2-shift", title: "The Shift to cgroup v2 in Kubernetes: What You Need to Know", url: "https://kubernetes.io/blog/2026/10/06/kubernetes-cgroups-v2-shift/", publisher: "Kubernetes Blog" },
    { id: "runtimes-docs", title: "Container Runtimes", url: "https://kubernetes.io/docs/setup/production-environment/container-runtimes/", publisher: "Kubernetes Documentation" },
    { id: "v135-release", title: "Kubernetes v1.35: Timbernetes (The World Tree Release)", url: "https://kubernetes.io/blog/2025/12/17/kubernetes-v1-35-release/", publisher: "Kubernetes Blog" },
    { id: "kubelet-config", title: "Kubelet Configuration (v1beta1)", url: "https://kubernetes.io/docs/reference/config-api/kubelet-config.v1beta1/", publisher: "Kubernetes Documentation" },
    { id: "cka-curriculum", title: "Certified Kubernetes Administrator (CKA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/CKA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "kubelet-config.yaml",
    language: "yaml",
    lines: ["apiVersion: kubelet.config.k8s.io/v1beta1", "kind: KubeletConfiguration", "cgroupDriver: systemd", "failCgroupV1: true"],
  },
  steps: [
    { id: "why", state: STATES["why"], lines: [], sources: ["cgroups-docs", "cgroup-v1-maintenance"] },
    { id: "versions", state: STATES["versions"], lines: [], sources: ["cgroup-v2-kernel", "cgroups-docs"] },
    { id: "check", state: STATES["check"], lines: [], sources: ["cgroups-docs"] },
    { id: "driver", state: STATES["driver"], lines: [3], sources: ["runtimes-docs"] },
    { id: "end-of-v1", state: STATES["end-of-v1"], lines: [4], sources: ["cgroups-v2-shift", "v135-release", "kubelet-config", "cgroups-docs"] },
    { id: "fix", state: STATES["fix"], lines: [], sources: ["cgroups-docs", "cgroups-v2-shift"] },
    { id: "recap", state: STATES["recap"], lines: [3, 4], sources: ["cgroups-docs", "cgroup-v2-kernel", "runtimes-docs", "kubelet-config"] },
  ],
  scene,
  facts,
});
