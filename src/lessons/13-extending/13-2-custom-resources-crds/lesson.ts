import { defineLesson } from "../../define";
import { facts, scene, STATES, type KindsState } from "./scene";

export default defineLesson<KindsState>({
  id: "13.2",
  chapter: "13",
  slug: "custom-resources-crds",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Environment, Configuration and Security", weight: 25, source: "ckad-curriculum" },
  sources: [
    { id: "cr", title: "Custom Resources", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/", publisher: "Kubernetes Documentation" },
    { id: "crd", title: "Extend the Kubernetes API with CustomResourceDefinitions", url: "https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/", publisher: "Kubernetes Documentation" },
    { id: "ckad-curriculum", title: "CKAD Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "backup-crd.yaml",
    language: "yaml",
    lines: ["apiVersion: apiextensions.k8s.io/v1", "kind: CustomResourceDefinition", "metadata:", "  name: backups.shop.example.com", "spec:", "  group: shop.example.com", "  scope: Namespaced", "  names:", "    plural: backups", "    kind: Backup", "  versions:", "  - name: v1", "    served: true", "    storage: true", "    schema:", "      openAPIV3Schema:", "        type: object", "        properties:", "          spec:", "            type: object", "            required: [\"schedule\"]", "            properties:", "              schedule: { type: string }", "              keep: { type: integer, minimum: 1 }"],
  },
  steps: [
    { id: "unknown", state: STATES["unknown"], lines: [], sources: ["cr"] },
    { id: "crd", state: STATES["crd"], lines: [2, 4, 6, 10], sources: ["crd"] },
    { id: "object", state: STATES["object"], lines: [6, 7, 9], sources: ["cr", "crd"] },
    { id: "schema", state: STATES["schema"], lines: [15, 21, 24], sources: ["crd"] },
    { id: "nothing", state: STATES["nothing"], lines: [], sources: ["cr"] },
    { id: "delete", state: STATES["delete"], lines: [], sources: ["crd"] },
    { id: "recap", state: STATES["recap"], lines: [2, 10], sources: ["cr", "crd"] },
  ],
  scene,
  facts,
});
