import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "3.8",
  chapter: "03",
  slug: "finalizers-owner-references",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Kubernetes Fundamentals", weight: 44, source: "kcna-curriculum" },
  sources: [
    { id: "owners", title: "Owners and Dependents", url: "https://kubernetes.io/docs/concepts/overview/working-with-objects/owners-dependents/", publisher: "Kubernetes Documentation" },
    { id: "gc", title: "Garbage Collection", url: "https://kubernetes.io/docs/concepts/architecture/garbage-collection/", publisher: "Kubernetes Documentation" },
    { id: "finalizers", title: "Finalizers", url: "https://kubernetes.io/docs/concepts/overview/working-with-objects/finalizers/", publisher: "Kubernetes Documentation" },
    { id: "cascade", title: "Use Cascading Deletion in a Cluster", url: "https://kubernetes.io/docs/tasks/administer-cluster/use-cascading-deletion/", publisher: "Kubernetes Documentation" },
    { id: "pvc", title: "Persistent Volumes", url: "https://kubernetes.io/docs/concepts/storage/persistent-volumes/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "owners", state: STATES["owners"], lines: [], sources: ["owners"] },
    { id: "cascade", state: STATES["cascade"], lines: [], sources: ["gc", "cascade"] },
    { id: "orphan", state: STATES["orphan"], lines: [], sources: ["gc", "cascade"] },
    { id: "finalizer", state: STATES["finalizer"], lines: [], sources: ["finalizers", "pvc"] },
    { id: "waiting", state: STATES["waiting"], lines: [], sources: ["pvc", "finalizers"] },
    { id: "released", state: STATES["released"], lines: [], sources: ["finalizers", "pvc"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["owners", "gc", "finalizers"] },
  ],
  scene,
  facts,
});
