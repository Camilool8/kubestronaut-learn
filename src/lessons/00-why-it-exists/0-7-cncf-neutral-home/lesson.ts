import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "0.7",
  chapter: "00",
  slug: "cncf-neutral-home",
  checkedOn: "2026-12-25",
  maxAgeDays: 90,
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Architecture", weight: 12, source: "kcna-curriculum" },
  sources: [
    { id: "ten-years", title: "10 Years of Kubernetes", url: "https://kubernetes.io/blog/2024/06/06/10-years-of-kubernetes/", publisher: "Kubernetes Blog (2024)" },
    { id: "cncf-launch", title: "New Cloud Native Computing Foundation to drive alignment among container technologies", url: "https://www.cncf.io/announcements/2015/06/21/new-cloud-native-computing-foundation-to-drive-alignment-among-container-technologies/", publisher: "CNCF (2015)" },
    { id: "cncf-charter", title: "CNCF charter", url: "https://github.com/cncf/foundation/blob/main/charter.md", publisher: "CNCF" },
    { id: "k8s-governance", title: "Kubernetes governance", url: "https://github.com/kubernetes/community/blob/main/governance.md", publisher: "Kubernetes" },
    { id: "cncf-levels", title: "Project metrics and maturity levels", url: "https://www.cncf.io/project-metrics/", publisher: "CNCF" },
    { id: "cncf-projects", title: "Graduated and incubating projects", url: "https://www.cncf.io/projects/", publisher: "CNCF" },
    { id: "cncf-kubernetes", title: "Kubernetes", url: "https://www.cncf.io/projects/kubernetes/", publisher: "CNCF" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "Cloud Native Computing Foundation" },
  ],
  code: null,
  steps: [
    { id: "one-owner", state: STATES["one-owner"], lines: [], sources: ["ten-years", "cncf-launch"] },
    { id: "foundation", state: STATES["foundation"], lines: [], sources: ["cncf-launch"] },
    { id: "who-decides", state: STATES["who-decides"], lines: [], sources: ["cncf-charter", "k8s-governance"] },
    { id: "maturity", state: STATES["maturity"], lines: [], sources: ["cncf-levels", "cncf-projects", "cncf-kubernetes"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["cncf-launch", "cncf-charter", "cncf-levels", "cncf-projects"] },
  ],
  scene,
  facts,
});
