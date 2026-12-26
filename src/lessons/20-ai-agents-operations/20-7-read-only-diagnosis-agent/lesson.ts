import { defineLesson } from "../../define";
import { facts, scene, STATES, type BuildState } from "./scene";

export default defineLesson<BuildState>({
  id: "20.7",
  chapter: "20",
  slug: "read-only-diagnosis-agent",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: null,
  sources: [
    { id: "kms-k8s", title: "Kubernetes MCP Server: Kubernetes setup", url: "https://github.com/containers/kubernetes-mcp-server/blob/main/docs/getting-started-kubernetes.md", publisher: "containers (GitHub)" },
    { id: "kms-config", title: "Kubernetes MCP Server: Configuration Reference", url: "https://github.com/containers/kubernetes-mcp-server/blob/main/docs/configuration.md", publisher: "containers (GitHub)" },
    { id: "token", title: "kubectl create token", url: "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_create/kubectl_create_token/", publisher: "Kubernetes Documentation" },
    { id: "rbac", title: "Using RBAC Authorization", url: "https://kubernetes.io/docs/reference/access-authn-authz/rbac/", publisher: "Kubernetes Documentation" },
    { id: "debug", title: "Debug Pods", url: "https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/", publisher: "Kubernetes Documentation" },
    { id: "owasp-pi", title: "LLM01: Prompt Injection", url: "https://genai.owasp.org/llmrisk/llm01-prompt-injection/", publisher: "OWASP" },
    { id: "audit", title: "Auditing", url: "https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/", publisher: "Kubernetes Documentation" },
  ],
  code: {
    file: "agent.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: ServiceAccount", "metadata:", "  name: agent", "---", "apiVersion: rbac.authorization.k8s.io/v1", "kind: RoleBinding", "metadata:", "  name: agent-view", "roleRef:", "  apiGroup: rbac.authorization.k8s.io", "  kind: ClusterRole", "  name: view", "subjects:", "- kind: ServiceAccount", "  name: agent", "  namespace: default"],
  },
  steps: [
    { id: "goal", state: STATES["goal"], lines: [], sources: ["debug"] },
    { id: "broken", state: STATES["broken"], lines: [], sources: ["debug"] },
    { id: "who", state: STATES["who"], lines: [1, 2, 3, 4, 6, 7, 12, 13, 17], sources: ["rbac", "kms-k8s"] },
    { id: "prove", state: STATES["prove"], lines: [], sources: ["rbac"] },
    { id: "key", state: STATES["key"], lines: [], sources: ["token", "kms-k8s", "kms-config"] },
    { id: "walk", state: STATES["walk"], lines: [], sources: ["debug", "rbac"] },
    { id: "trick", state: STATES["trick"], lines: [13], sources: ["owasp-pi", "rbac"] },
    { id: "real", state: STATES["real"], lines: [], sources: ["audit", "owasp-pi"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["rbac", "kms-k8s"] },
  ],
  scene,
  facts,
});
