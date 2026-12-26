import { defineLesson } from "../../define";
import { facts, scene, STATES, type ToolState } from "./scene";

export default defineLesson<ToolState>({
  id: "20.5",
  chapter: "20",
  slug: "open-source-clis-servers",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "kubectl-ai", title: "kubectl-ai", url: "https://github.com/gke-labs/kubectl-ai", publisher: "gke-labs (GitHub)" },
    { id: "kms", title: "Kubernetes MCP Server", url: "https://github.com/containers/kubernetes-mcp-server", publisher: "containers (GitHub)" },
    { id: "argocd-mcp", title: "Argo CD MCP Server", url: "https://github.com/argoproj-labs/mcp-for-argocd", publisher: "argoproj-labs (GitHub)" },
    { id: "flux-mcp", title: "Flux MCP Server", url: "https://fluxoperator.dev/mcp-server/", publisher: "ControlPlane" },
    { id: "argo-sync", title: "Argo CD: Automated Sync Policy", url: "https://argo-cd.readthedocs.io/en/stable/user-guide/auto_sync/", publisher: "Argo CD" },
    { id: "lightspeed-op", title: "OpenShift Lightspeed Operator", url: "https://github.com/openshift/lightspeed-operator", publisher: "OpenShift (GitHub)" },
    { id: "lightspeed", title: "OpenShift Lightspeed Service", url: "https://github.com/openshift/lightspeed-service", publisher: "OpenShift (GitHub)" },
  ],
  code: null,
  steps: [
    { id: "kinds", state: STATES["kinds"], lines: [], sources: ["kubectl-ai", "kms", "lightspeed-op"] },
    { id: "command", state: STATES["command"], lines: [], sources: ["kubectl-ai"] },
    { id: "server", state: STATES["server"], lines: [], sources: ["kms"] },
    { id: "gitops", state: STATES["gitops"], lines: [], sources: ["argo-sync", "argocd-mcp", "flux-mcp"] },
    { id: "console", state: STATES["console"], lines: [], sources: ["lightspeed-op", "lightspeed"] },
    { id: "look", state: STATES["look"], lines: [], sources: ["kubectl-ai", "kms"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["kubectl-ai", "kms", "lightspeed-op"] },
  ],
  scene,
  facts,
});
