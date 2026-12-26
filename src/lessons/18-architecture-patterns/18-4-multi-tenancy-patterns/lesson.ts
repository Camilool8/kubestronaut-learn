import { defineLesson } from "../../define";
import { facts, scene, STATES, type TenancyState } from "./scene";

export default defineLesson<TenancyState>({
  id: "18.4",
  chapter: "18",
  slug: "multi-tenancy-patterns",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: null,
  sources: [
    { id: "tenancy", title: "Multi-tenancy", url: "https://kubernetes.io/docs/concepts/security/multi-tenancy/", publisher: "Kubernetes Documentation" },
    { id: "namespaces", title: "Namespaces", url: "https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/", publisher: "Kubernetes Documentation" },
    { id: "crds", title: "CustomResourceDefinitions", url: "https://kubernetes.io/docs/concepts/extend-kubernetes/api-extension/custom-resources/", publisher: "Kubernetes Documentation" },
  ],
  code: null,
  steps: [
    { id: "question", state: STATES["question"], lines: [], sources: ["tenancy"] },
    { id: "share", state: STATES["share"], lines: [], sources: ["tenancy", "namespaces"] },
    { id: "common", state: STATES["common"], lines: [], sources: ["tenancy", "crds"] },
    { id: "own", state: STATES["own"], lines: [], sources: ["tenancy"] },
    { id: "virtual", state: STATES["virtual"], lines: [], sources: ["tenancy"] },
    { id: "mix", state: STATES["mix"], lines: [], sources: ["tenancy"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["tenancy"] },
  ],
  scene,
  facts,
});
