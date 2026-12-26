import { defineLesson } from "../../define";
import { facts, scene, STATES, type HelmState } from "./scene";

export default defineLesson<HelmState>({
  id: "16.1",
  chapter: "16",
  slug: "helm",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Deployment", weight: 20, source: "ckad-curriculum" },
  sources: [
    { id: "using", title: "Using Helm", url: "https://helm.sh/docs/intro/using_helm/", publisher: "Helm" },
    { id: "charts", title: "Charts", url: "https://helm.sh/docs/topics/charts/", publisher: "Helm" },
    { id: "install", title: "helm install", url: "https://helm.sh/docs/helm/helm_install/", publisher: "Helm" },
    { id: "rollback", title: "helm rollback", url: "https://helm.sh/docs/helm/helm_rollback/", publisher: "Helm" },
    { id: "storage", title: "Advanced Helm Techniques", url: "https://helm.sh/docs/topics/advanced/", publisher: "Helm" },
    { id: "ckad-curriculum", title: "CKAD Curriculum", url: "https://github.com/cncf/curriculum/blob/main/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "templates/deployment.yaml",
    language: "yaml",
    lines: ["apiVersion: apps/v1", "kind: Deployment", "metadata:", "  name: {{ .Release.Name }}", "spec:", "  replicas: {{ .Values.replicaCount }}", "  selector:", "    matchLabels:", "      app: {{ .Release.Name }}", "  template:", "    metadata:", "      labels:", "        app: {{ .Release.Name }}", "    spec:", "      containers:", "      - name: web", "        image: nginx:{{ .Values.image.tag }}"],
  },
  steps: [
    { id: "copies", state: STATES["copies"], lines: [], sources: ["using"] },
    { id: "chart", state: STATES["chart"], lines: [4, 6, 17], sources: ["charts"] },
    { id: "install", state: STATES["install"], lines: [4], sources: ["using", "install"] },
    { id: "record", state: STATES["record"], lines: [], sources: ["storage"] },
    { id: "upgrade", state: STATES["upgrade"], lines: [17], sources: ["using"] },
    { id: "rollback", state: STATES["rollback"], lines: [], sources: ["using", "rollback"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["using"] },
  ],
  scene,
  facts,
});
