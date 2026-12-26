import { defineLesson } from "../../define";
import { facts, scene, STATES, type ChainState } from "./scene";

export default defineLesson<ChainState>({
  id: "12.9",
  chapter: "12",
  slug: "supply-chain-security",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Container Orchestration", weight: 28, source: "kcna-curriculum" },
  sources: [
    { id: "images", title: "Images", url: "https://kubernetes.io/docs/concepts/containers/images/", publisher: "Kubernetes Documentation" },
    { id: "kyverno", title: "Verify Images", url: "https://kyverno.io/docs/policy-types/cluster-policy/verify-images/", publisher: "Kyverno" },
    { id: "policy-controller", title: "Kubernetes Policy Controller", url: "https://docs.sigstore.dev/policy-controller/overview/", publisher: "Sigstore" },
    { id: "sbom", title: "Software Bill of Materials (SBOM)", url: "https://www.cisa.gov/sbom", publisher: "CISA" },
    { id: "trivy", title: "Vulnerability Scanning", url: "https://trivy.dev/latest/docs/scanner/vulnerability/", publisher: "Trivy" },
    { id: "sigstore", title: "Sigstore: Overview", url: "https://docs.sigstore.dev/about/overview/", publisher: "Sigstore" },
    { id: "slsa", title: "SLSA: Build track", url: "https://slsa.dev/spec/v1.2/build-track-basics", publisher: "SLSA" },
    { id: "verify", title: "Verify Signed Kubernetes Artifacts", url: "https://kubernetes.io/docs/tasks/administer-cluster/verify-signed-artifacts/", publisher: "Kubernetes Documentation" },
    { id: "containers", title: "Containers", url: "https://kubernetes.io/docs/concepts/containers/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "chain", state: STATES["chain"], lines: [], sources: ["sigstore", "sbom"] },
    { id: "digest", state: STATES["digest"], lines: [], sources: ["images"] },
    { id: "sbom", state: STATES["sbom"], lines: [], sources: ["sbom", "trivy", "containers"] },
    { id: "sign", state: STATES["sign"], lines: [], sources: ["sigstore"] },
    { id: "provenance", state: STATES["provenance"], lines: [], sources: ["slsa"] },
    { id: "admit", state: STATES["admit"], lines: [], sources: ["verify", "kyverno", "policy-controller"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["images", "sigstore", "slsa"] },
  ],
  scene,
  facts,
});
