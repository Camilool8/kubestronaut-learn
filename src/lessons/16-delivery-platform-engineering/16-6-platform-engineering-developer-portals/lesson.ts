import { defineLesson } from "../../define";
import { facts, scene, STATES, type PlatformState } from "./scene";

export default defineLesson<PlatformState>({
  id: "16.6",
  chapter: "16",
  slug: "platform-engineering-developer-portals",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Application Delivery", weight: 16, source: "kcna-curriculum" },
  sources: [
    { id: "platforms", title: "CNCF Platforms White Paper", url: "https://tag-app-delivery.cncf.io/whitepapers/platforms/", publisher: "CNCF" },
    { id: "maturity", title: "Platform Engineering Maturity Model", url: "https://tag-app-delivery.cncf.io/whitepapers/platform-eng-maturity-model/", publisher: "CNCF" },
    { id: "backstage", title: "What is Backstage?", url: "https://backstage.io/docs/overview/what-is-backstage", publisher: "Backstage" },
    { id: "catalog", title: "Backstage Software Catalog", url: "https://backstage.io/docs/features/software-catalog/", publisher: "Backstage" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "alone", state: STATES["alone"], lines: [], sources: ["platforms"] },
    { id: "team", state: STATES["team"], lines: [], sources: ["platforms"] },
    { id: "path", state: STATES["path"], lines: [], sources: ["platforms"] },
    { id: "portal", state: STATES["portal"], lines: [], sources: ["backstage"] },
    { id: "catalog", state: STATES["catalog"], lines: [], sources: ["catalog"] },
    { id: "measure", state: STATES["measure"], lines: [], sources: ["platforms", "maturity"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["platforms"] },
  ],
  scene,
  facts,
});
