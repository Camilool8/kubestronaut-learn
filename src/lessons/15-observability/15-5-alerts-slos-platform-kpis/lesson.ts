import { defineLesson } from "../../define";
import { facts, scene, STATES, type AlertState } from "./scene";

export default defineLesson<AlertState>({
  id: "15.5",
  chapter: "15",
  slug: "alerts-slos-platform-kpis",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Architecture", weight: 12, source: "kcna-curriculum" },
  sources: [
    { id: "rules", title: "Alerting rules", url: "https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/", publisher: "Prometheus" },
    { id: "manager", title: "Alertmanager", url: "https://prometheus.io/docs/alerting/latest/alertmanager/", publisher: "Prometheus" },
    { id: "monitoring", title: "Monitoring Distributed Systems", url: "https://sre.google/sre-book/monitoring-distributed-systems/", publisher: "Google SRE" },
    { id: "slo", title: "Service Level Objectives", url: "https://sre.google/sre-book/service-level-objectives/", publisher: "Google SRE" },
    { id: "risk", title: "Embracing Risk", url: "https://sre.google/sre-book/embracing-risk/", publisher: "Google SRE" },
    { id: "dora", title: "DORA metrics", url: "https://dora.dev/guides/dora-metrics/", publisher: "DORA" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "alerts.yaml",
    language: "yaml",
    lines: ["groups:", "- name: shop", "  rules:", "  - alert: ShopErrors", "    expr: |", "      sum(rate(http_requests_total{job=\"shop\", code=~\"5..\"}[5m]))", "      / sum(rate(http_requests_total{job=\"shop\"}[5m])) > 0.01", "    for: 10m", "    labels:", "      severity: page", "    annotations:", "      summary: More than 1 of 100 requests to the shop fail"],
  },
  steps: [
    { id: "rule", state: STATES["rule"], lines: [6, 7], sources: ["rules"] },
    { id: "noise", state: STATES["noise"], lines: [6, 7], sources: ["monitoring"] },
    { id: "wait", state: STATES["wait"], lines: [8, 10], sources: ["rules", "manager"] },
    { id: "symptoms", state: STATES["symptoms"], lines: [12], sources: ["monitoring"] },
    { id: "goal", state: STATES["goal"], lines: [], sources: ["slo"] },
    { id: "budget", state: STATES["budget"], lines: [], sources: ["risk"] },
    { id: "team", state: STATES["team"], lines: [], sources: ["dora"] },
    { id: "recap", state: STATES["recap"], lines: [4], sources: ["slo"] },
  ],
  scene,
  facts,
});
