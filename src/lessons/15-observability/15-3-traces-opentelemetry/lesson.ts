import { defineLesson } from "../../define";
import { facts, scene, STATES, type TraceState } from "./scene";

export default defineLesson<TraceState>({
  id: "15.3",
  chapter: "15",
  slug: "traces-opentelemetry",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Architecture", weight: 12, source: "kcna-curriculum" },
  sources: [
    { id: "traces", title: "Traces", url: "https://opentelemetry.io/docs/concepts/signals/traces/", publisher: "OpenTelemetry" },
    { id: "context", title: "Context propagation", url: "https://opentelemetry.io/docs/concepts/context-propagation/", publisher: "OpenTelemetry" },
    { id: "w3c", title: "Trace Context", url: "https://www.w3.org/TR/trace-context/", publisher: "W3C" },
    { id: "what", title: "What is OpenTelemetry?", url: "https://opentelemetry.io/docs/what-is-opentelemetry/", publisher: "OpenTelemetry" },
    { id: "collector", title: "Collector", url: "https://opentelemetry.io/docs/collector/", publisher: "OpenTelemetry" },
    { id: "sampling", title: "Sampling", url: "https://opentelemetry.io/docs/concepts/sampling/", publisher: "OpenTelemetry" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "slow", state: STATES["slow"], lines: [], sources: ["traces"] },
    { id: "span", state: STATES["span"], lines: [], sources: ["traces"] },
    { id: "trace", state: STATES["trace"], lines: [], sources: ["traces"] },
    { id: "header", state: STATES["header"], lines: [], sources: ["context", "w3c"] },
    { id: "otel", state: STATES["otel"], lines: [], sources: ["what", "collector", "sampling"] },
    { id: "together", state: STATES["together"], lines: [], sources: ["traces"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["what"] },
  ],
  scene,
  facts,
});
