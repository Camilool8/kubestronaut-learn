import { defineLesson } from "../../define";
import { facts, scene, STATES, type PathState } from "./scene";

export default defineLesson<PathState>({
  id: "3.5",
  chapter: "03",
  slug: "request-path",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Environment, Configuration and Security", weight: 25, source: "ckad-curriculum" },
  sources: [
    { id: "controlling-access", title: "Controlling Access to the Kubernetes API", url: "https://kubernetes.io/docs/concepts/security/controlling-access/", publisher: "Kubernetes Documentation" },
    { id: "admission", title: "Admission Control in Kubernetes", url: "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/", publisher: "Kubernetes Documentation" },
    { id: "authn", title: "Authenticating", url: "https://kubernetes.io/docs/reference/access-authn-authz/authentication/", publisher: "Kubernetes Documentation" },
    { id: "authz", title: "Authorization", url: "https://kubernetes.io/docs/reference/access-authn-authz/authorization/", publisher: "Kubernetes Documentation" },
    { id: "api-concepts", title: "Kubernetes API Concepts", url: "https://kubernetes.io/docs/reference/using-api/api-concepts/", publisher: "Kubernetes Documentation" },
    { id: "service-accounts", title: "Service Accounts", url: "https://kubernetes.io/docs/concepts/security/service-accounts/", publisher: "Kubernetes Documentation" },
    { id: "ckad-curriculum", title: "Certified Kubernetes Application Developer (CKAD) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "web.yaml",
    language: "yaml",
    lines: ["apiVersion: v1", "kind: Pod", "metadata:", "  name: web", "spec:", "  containers:", "  - name: nginx", "    image: nginx:1.27"],
  },
  steps: [
    { id: "request", state: STATES["request"], lines: [2], sources: ["controlling-access"] },
    { id: "authentication", state: STATES["authentication"], lines: [], sources: ["controlling-access", "authn"] },
    { id: "authorization", state: STATES["authorization"], lines: [2], sources: ["controlling-access", "authz"] },
    { id: "admission", state: STATES["admission"], lines: [5], sources: ["admission", "service-accounts", "api-concepts"] },
    { id: "validation", state: STATES["validation"], lines: [4, 6], sources: ["controlling-access"] },
    { id: "stored", state: STATES["stored"], lines: [2, 4], sources: ["controlling-access"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["controlling-access", "admission"] },
  ],
  scene,
  facts,
});
