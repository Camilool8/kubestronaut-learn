import { defineLesson } from "../../define";
import { facts, scene, STATES, type LimitState } from "./scene";

export default defineLesson<LimitState>({
  id: "20.2",
  chapter: "20",
  slug: "guardrail-model",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "owasp-agency", title: "LLM06: Excessive Agency", url: "https://genai.owasp.org/llmrisk/llm062025-excessive-agency/", publisher: "OWASP" },
    { id: "sa", title: "Service Accounts", url: "https://kubernetes.io/docs/concepts/security/service-accounts/", publisher: "Kubernetes Documentation" },
    { id: "rbac", title: "Using RBAC Authorization", url: "https://kubernetes.io/docs/reference/access-authn-authz/rbac/", publisher: "Kubernetes Documentation" },
    { id: "can-i", title: "kubectl auth can-i", url: "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_auth/kubectl_auth_can-i/", publisher: "Kubernetes Documentation" },
    { id: "token", title: "kubectl create token", url: "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_create/kubectl_create_token/", publisher: "Kubernetes Documentation" },
    { id: "kms-config", title: "Kubernetes MCP Server: Configuration Reference", url: "https://github.com/containers/kubernetes-mcp-server/blob/main/docs/configuration.md", publisher: "containers (GitHub)" },
    { id: "mcp-tools", title: "MCP specification: Tools", url: "https://modelcontextprotocol.io/specification/2026-07-28/server/tools", publisher: "Model Context Protocol" },
    { id: "audit", title: "Auditing", url: "https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/", publisher: "Kubernetes Documentation" },
  ],
  code: {
    file: "config.toml",
    language: "toml",
    lines: ["read_only = true", "", "[[denied_resources]]", "group = \"\"", "version = \"v1\"", "kind = \"Secret\""],
  },
  steps: [
    { id: "much", state: STATES["much"], lines: [], sources: ["owasp-agency"] },
    { id: "own", state: STATES["own"], lines: [], sources: ["sa"] },
    { id: "read", state: STATES["read"], lines: [], sources: ["rbac"] },
    { id: "test", state: STATES["test"], lines: [], sources: ["can-i", "rbac"] },
    { id: "token", state: STATES["token"], lines: [], sources: ["token", "sa"] },
    { id: "fewer", state: STATES["fewer"], lines: [1, 3, 4, 5, 6], sources: ["kms-config"] },
    { id: "ask", state: STATES["ask"], lines: [], sources: ["mcp-tools", "kms-config"] },
    { id: "log", state: STATES["log"], lines: [], sources: ["audit"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["rbac", "sa", "kms-config"] },
  ],
  scene,
  facts,
});
