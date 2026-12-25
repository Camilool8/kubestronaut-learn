import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "1.1",
  chapter: "01",
  slug: "what-container-really-is",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Kubernetes Fundamentals", weight: 44, source: "kcna-curriculum" },
  sources: [
    { id: "docker-container", title: "What is a container?", url: "https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/", publisher: "Docker Docs" },
    { id: "pid-ns-man", title: "pid_namespaces(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/pid_namespaces.7.html", publisher: "Linux man-pages project" },
    { id: "namespaces-man", title: "namespaces(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/namespaces.7.html", publisher: "Linux man-pages project" },
    { id: "unshare-man", title: "unshare(1) - Linux manual page", url: "https://man7.org/linux/man-pages/man1/unshare.1.html", publisher: "Linux man-pages project (util-linux)" },
    { id: "net-ns-man", title: "network_namespaces(7) - Linux manual page", url: "https://man7.org/linux/man-pages/man7/network_namespaces.7.html", publisher: "Linux man-pages project" },
    { id: "cluster-networking", title: "Cluster Networking", url: "https://kubernetes.io/docs/concepts/cluster-administration/networking/", publisher: "Kubernetes Documentation" },
    { id: "cgroup-v2", title: "Control Group v2", url: "https://docs.kernel.org/admin-guide/cgroup-v2.html", publisher: "The Linux Kernel documentation" },
    { id: "runc", title: "opencontainers/runc", url: "https://github.com/opencontainers/runc", publisher: "Open Container Initiative" },
    { id: "oci-runtime-config", title: "OCI Runtime Specification: Configuration", url: "https://github.com/opencontainers/runtime-spec/blob/main/config.md", publisher: "Open Container Initiative" },
    { id: "oci-runtime-lifecycle", title: "OCI Runtime Specification: Runtime and Lifecycle", url: "https://github.com/opencontainers/runtime-spec/blob/main/runtime.md", publisher: "Open Container Initiative" },
    { id: "oci-runtime-linux", title: "OCI Runtime Specification: Linux Container Configuration", url: "https://github.com/opencontainers/runtime-spec/blob/main/config-linux.md", publisher: "Open Container Initiative" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "on-the-server", state: STATES["on-the-server"], lines: [], sources: ["docker-container", "pid-ns-man"] },
    { id: "own-list", state: STATES["own-list"], lines: [], sources: ["unshare-man", "namespaces-man", "pid-ns-man"] },
    { id: "own-network", state: STATES["own-network"], lines: [], sources: ["unshare-man", "net-ns-man", "cluster-networking"] },
    { id: "own-files", state: STATES["own-files"], lines: [], sources: ["unshare-man"] },
    { id: "limit", state: STATES["limit"], lines: [], sources: ["cgroup-v2"] },
    { id: "runc", state: STATES["runc"], lines: [], sources: ["runc", "oci-runtime-config", "oci-runtime-linux", "oci-runtime-lifecycle"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["docker-container", "namespaces-man", "cgroup-v2"] },
  ],
  scene,
  facts,
});
