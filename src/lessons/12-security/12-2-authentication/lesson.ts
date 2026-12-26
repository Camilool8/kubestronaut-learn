import { defineLesson } from "../../define";
import { facts, scene, STATES, type CallerState } from "./scene";

export default defineLesson<CallerState>({
  id: "12.2",
  chapter: "12",
  slug: "authentication",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Environment, Configuration and Security", weight: 25, source: "ckad-curriculum" },
  sources: [
    { id: "authn", title: "Authenticating", url: "https://kubernetes.io/docs/reference/access-authn-authz/authentication/", publisher: "Kubernetes Documentation" },
    { id: "hardening", title: "Hardening Guide: Authentication Mechanisms", url: "https://kubernetes.io/docs/concepts/security/hardening-guide/authentication-mechanisms/", publisher: "Kubernetes Documentation" },
    { id: "ckad-curriculum", title: "CKAD Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "people", state: STATES["people"], lines: [], sources: ["authn"] },
    { id: "cert", state: STATES["cert"], lines: [], sources: ["authn"] },
    { id: "stolen", state: STATES["stolen"], lines: [], sources: ["hardening"] },
    { id: "login", state: STATES["login"], lines: [], sources: ["authn", "hardening"] },
    { id: "leave", state: STATES["leave"], lines: [], sources: ["authn", "hardening"] },
    { id: "nobody", state: STATES["nobody"], lines: [], sources: ["authn"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["authn"] },
  ],
  scene,
  facts,
});
