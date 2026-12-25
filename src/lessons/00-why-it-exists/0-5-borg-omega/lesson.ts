import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "0.5",
  chapter: "00",
  slug: "borg-omega",
  checkedOn: "2026-12-25",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "borg-paper", title: "Large-scale cluster management at Google with Borg", url: "https://research.google/pubs/large-scale-cluster-management-at-google-with-borg/", publisher: "Google Research (2015)" },
    { id: "borg-paper-pdf", title: "Large-scale cluster management at Google with Borg (full paper)", url: "https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/43438.pdf", publisher: "Google Research (2015)" },
    { id: "bok-queue", title: "Borg, Omega, and Kubernetes", url: "https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/44843.pdf", publisher: "Google Research (ACM Queue, 2016)" },
    { id: "k8s-pods", title: "Pods", url: "https://kubernetes.io/docs/concepts/workloads/pods/", publisher: "Kubernetes Documentation" },
  ],
  code: null,
  steps: [
    { id: "many-machines", state: STATES["many-machines"], lines: [], sources: ["borg-paper"] },
    { id: "borg", state: STATES["borg"], lines: [], sources: ["borg-paper-pdf"] },
    { id: "borg-pain", state: STATES["borg-pain"], lines: [], sources: ["bok-queue"] },
    { id: "omega", state: STATES["omega"], lines: [], sources: ["bok-queue", "borg-paper-pdf"] },
    { id: "inherited", state: STATES["inherited"], lines: [], sources: ["bok-queue"] },
    { id: "own-address", state: STATES["own-address"], lines: [], sources: ["bok-queue", "k8s-pods"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["bok-queue", "borg-paper-pdf"] },
  ],
  scene,
  facts,
});
