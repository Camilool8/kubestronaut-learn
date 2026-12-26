import { defineLesson } from "../../define";
import { facts, scene, STATES, type WaysState } from "./scene";

export default defineLesson<WaysState>({
  id: "14.6",
  chapter: "14",
  slug: "distributions-managed-services-conformance",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "setup", title: "Getting started", url: "https://kubernetes.io/docs/setup/", publisher: "Kubernetes Documentation" },
    { id: "k3s", title: "K3s Documentation", url: "https://docs.k3s.io/", publisher: "K3s" },
    { id: "production", title: "Production environment", url: "https://kubernetes.io/docs/setup/production-environment/", publisher: "Kubernetes Documentation" },
    { id: "conformance", title: "Certified Kubernetes Software Conformance", url: "https://www.cncf.io/training/certification/software-conformance/", publisher: "CNCF" },
    { id: "classes", title: "Storage Classes", url: "https://kubernetes.io/docs/concepts/storage/storage-classes/", publisher: "Kubernetes Documentation" },
    { id: "lb", title: "Create an External Load Balancer", url: "https://kubernetes.io/docs/tasks/access-application-cluster/create-external-load-balancer/", publisher: "Kubernetes Documentation" },
  ],
  code: null,
  steps: [
    { id: "parts", state: STATES["parts"], lines: [], sources: ["setup"] },
    { id: "distro", state: STATES["distro"], lines: [], sources: ["k3s"] },
    { id: "managed", state: STATES["managed"], lines: [], sources: ["setup"] },
    { id: "trade", state: STATES["trade"], lines: [], sources: ["production"] },
    { id: "tests", state: STATES["tests"], lines: [], sources: ["conformance"] },
    { id: "differ", state: STATES["differ"], lines: [], sources: ["lb", "classes"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["setup", "conformance"] },
  ],
  scene,
  facts,
});
