import { defineLesson } from "../../define";
import { facts, scene, STATES, type CoupledState } from "./scene";

export default defineLesson<CoupledState>({
  id: "18.1",
  chapter: "18",
  slug: "loosely-coupled-services",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Architecture", weight: 12, source: "kcna-curriculum" },
  sources: [
    { id: "microservices", title: "Microservices", url: "https://martinfowler.com/articles/microservices.html", publisher: "Martin Fowler" },
    { id: "service", title: "Service", url: "https://kubernetes.io/docs/concepts/services-networking/service/", publisher: "Kubernetes Documentation" },
    { id: "config", title: "Config", url: "https://12factor.net/config", publisher: "The Twelve-Factor App" },
    { id: "processes", title: "Processes", url: "https://12factor.net/processes", publisher: "The Twelve-Factor App" },
    { id: "monolith", title: "Monolith First", url: "https://martinfowler.com/bliki/MonolithFirst.html", publisher: "Martin Fowler" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "one", state: STATES["one"], lines: [], sources: ["microservices"] },
    { id: "split", state: STATES["split"], lines: [], sources: ["microservices"] },
    { id: "name", state: STATES["name"], lines: [], sources: ["service"] },
    { id: "config", state: STATES["config"], lines: [], sources: ["config"] },
    { id: "state", state: STATES["state"], lines: [], sources: ["processes"] },
    { id: "wait", state: STATES["wait"], lines: [], sources: ["microservices"] },
    { id: "price", state: STATES["price"], lines: [], sources: ["microservices", "monolith"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["microservices"] },
  ],
  scene,
  facts,
});
