import { defineLesson } from "../../define";
import { facts, scene, STATES, type VendorState } from "./scene";

export default defineLesson<VendorState>({
  id: "20.4",
  chapter: "20",
  slug: "cloud-vendor-agents",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "aks-agent", title: "Agentic CLI for AKS (preview)", url: "https://learn.microsoft.com/en-us/azure/aks/agentic-cli-for-aks-overview", publisher: "Microsoft Learn" },
    { id: "aks-mcp", title: "AKS-MCP", url: "https://github.com/Azure/aks-mcp", publisher: "Microsoft (GitHub)" },
    { id: "eks-mcp", title: "Amazon EKS MCP Server", url: "https://docs.aws.amazon.com/eks/latest/userguide/eks-mcp-introduction.html", publisher: "AWS" },
    { id: "eks-mcp-start", title: "Getting Started with the Amazon EKS MCP Server", url: "https://docs.aws.amazon.com/eks/latest/userguide/eks-mcp-getting-started.html", publisher: "AWS" },
    { id: "gke-mcp", title: "GKE remote MCP server", url: "https://docs.cloud.google.com/kubernetes-engine/docs/how-to/use-gke-mcp", publisher: "Google Cloud" },
    { id: "gke-local", title: "GKE MCP Server on GitHub", url: "https://github.com/GoogleCloudPlatform/gke-mcp", publisher: "Google Cloud (GitHub)" },
  ],
  code: null,
  steps: [
    { id: "frame", state: STATES["frame"], lines: [], sources: ["aks-mcp", "eks-mcp", "gke-mcp"] },
    { id: "azure", state: STATES["azure"], lines: [], sources: ["aks-agent", "aks-mcp"] },
    { id: "aws", state: STATES["aws"], lines: [], sources: ["eks-mcp", "eks-mcp-start"] },
    { id: "google", state: STATES["google"], lines: [], sources: ["gke-mcp", "gke-local"] },
    { id: "places", state: STATES["places"], lines: [], sources: ["aks-mcp", "eks-mcp"] },
    { id: "rights", state: STATES["rights"], lines: [], sources: ["aks-mcp", "gke-local"] },
    { id: "questions", state: STATES["questions"], lines: [], sources: ["aks-agent", "eks-mcp"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["aks-mcp", "eks-mcp", "gke-mcp"] },
  ],
  scene,
  facts,
});
