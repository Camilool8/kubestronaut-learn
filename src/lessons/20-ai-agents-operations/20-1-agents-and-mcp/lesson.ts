import { defineLesson } from "../../define";
import { facts, scene, STATES, type AgentState } from "./scene";

export default defineLesson<AgentState>({
  id: "20.1",
  chapter: "20",
  slug: "agents-and-mcp",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "owasp-agency", title: "LLM06: Excessive Agency", url: "https://genai.owasp.org/llmrisk/llm062025-excessive-agency/", publisher: "OWASP" },
    { id: "mcp-intro", title: "What is the Model Context Protocol?", url: "https://modelcontextprotocol.io/docs/getting-started/intro", publisher: "Model Context Protocol" },
    { id: "mcp-arch", title: "MCP: Architecture overview", url: "https://modelcontextprotocol.io/docs/learn/architecture", publisher: "Model Context Protocol" },
    { id: "kms", title: "Kubernetes MCP Server", url: "https://github.com/containers/kubernetes-mcp-server", publisher: "containers (GitHub)" },
    { id: "kms-config", title: "Kubernetes MCP Server: Configuration Reference", url: "https://github.com/containers/kubernetes-mcp-server/blob/main/docs/configuration.md", publisher: "containers (GitHub)" },
    { id: "k8s-access", title: "Controlling Access to the Kubernetes API", url: "https://kubernetes.io/docs/concepts/security/controlling-access/", publisher: "Kubernetes Documentation" },
  ],
  code: {
    file: "mcp.json",
    language: "json",
    lines: ["{", "  \"mcpServers\": {", "    \"kubernetes\": {", "      \"command\": \"npx\",", "      \"args\": [\"-y\", \"kubernetes-mcp-server@latest\"]", "    }", "  }", "}"],
  },
  steps: [
    { id: "text", state: STATES["text"], lines: [], sources: ["mcp-arch"] },
    { id: "loop", state: STATES["loop"], lines: [], sources: ["mcp-arch", "owasp-agency"] },
    { id: "plug", state: STATES["plug"], lines: [2], sources: ["mcp-intro"] },
    { id: "roles", state: STATES["roles"], lines: [2, 3], sources: ["mcp-arch"] },
    { id: "offers", state: STATES["offers"], lines: [3], sources: ["mcp-arch", "kms"] },
    { id: "where", state: STATES["where"], lines: [4, 5], sources: ["mcp-arch"] },
    { id: "key", state: STATES["key"], lines: [4, 5], sources: ["kms-config", "k8s-access"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["mcp-arch", "kms-config"] },
  ],
  scene,
  facts,
});
