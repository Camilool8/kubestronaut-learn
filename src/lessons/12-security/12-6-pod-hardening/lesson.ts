import { defineLesson } from "../../define";
import { facts, scene, STATES, type HardenState } from "./scene";

export default defineLesson<HardenState>({
  id: "12.6",
  chapter: "12",
  slug: "pod-hardening",
  verifiedAgainst: "1.37",
  maturity: [{ api: "User namespaces (spec.hostUsers)", stage: "GA", since: "1.36", source: "userns" }],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Environment, Configuration and Security", weight: 25, source: "ckad-curriculum" },
  sources: [
    { id: "context", title: "Configure a Security Context for a Pod or Container", url: "https://kubernetes.io/docs/tasks/configure-pod-container/security-context/", publisher: "Kubernetes Documentation" },
    { id: "kernel", title: "Linux kernel security constraints for Pods and containers", url: "https://kubernetes.io/docs/concepts/security/linux-kernel-security-constraints/", publisher: "Kubernetes Documentation" },
    { id: "userns", title: "User Namespaces", url: "https://kubernetes.io/docs/concepts/workloads/pods/user-namespaces/", publisher: "Kubernetes Documentation" },
    { id: "standards", title: "Pod Security Standards", url: "https://kubernetes.io/docs/concepts/security/pod-security-standards/", publisher: "Kubernetes Documentation" },
    { id: "capman", title: "capabilities(7)", url: "https://man7.org/linux/man-pages/man7/capabilities.7.html", publisher: "Linux man-pages" },
    { id: "podapi", title: "Pod", url: "https://kubernetes.io/docs/reference/kubernetes-api/workload-resources/pod-v1/", publisher: "Kubernetes Documentation" },
    { id: "volumes", title: "Volumes", url: "https://kubernetes.io/docs/concepts/storage/volumes/", publisher: "Kubernetes Documentation" },
    { id: "ckad-curriculum", title: "CKAD Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "app.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Pod", "metadata:", "  name: app", "spec:", "  hostUsers: false", "  securityContext:", "    runAsNonRoot: true", "    runAsUser: 10001", "    seccompProfile:", "      type: RuntimeDefault", "  containers:", "  - name: app", "    image: busybox:1.36", "    command: [\"sleep\", \"infinity\"]", "    securityContext:", "      allowPrivilegeEscalation: false", "      readOnlyRootFilesystem: true", "      capabilities:", "        drop: [\"ALL\"]", "    volumeMounts:", "    - name: tmp", "      mountPath: /tmp", "  volumes:", "  - name: tmp", "    emptyDir: {}"],
  },
  steps: [
    { id: "plain", state: STATES["plain"], lines: [], sources: ["context"] },
    { id: "user", state: STATES["user"], lines: [8, 9], sources: ["context", "podapi"] },
    { id: "caps", state: STATES["caps"], lines: [17, 20], sources: ["context", "kernel", "capman"] },
    { id: "files", state: STATES["files"], lines: [18, 23, 26], sources: ["context", "volumes"] },
    { id: "calls", state: STATES["calls"], lines: [11], sources: ["kernel", "context"] },
    { id: "userns", state: STATES["userns"], lines: [6], sources: ["userns"] },
    { id: "recap", state: STATES["recap"], lines: [8, 11, 17, 20], sources: ["standards"] },
  ],
  scene,
  facts,
});
