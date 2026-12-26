import { defineLesson } from "../../define";
import { facts, scene, STATES, type RequestState } from "./scene";

export default defineLesson<RequestState>({
  id: "11.3",
  chapter: "11",
  slug: "serverless-on-kubernetes",
  checkedOn: "2026-12-26",
  maxAgeDays: 90,
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Cloud Native Architecture", weight: 12, source: "kcna-curriculum" },
  sources: [
    { id: "serving", title: "Knative Serving", url: "https://knative.dev/docs/serving/", publisher: "Knative" },
    { id: "flow", title: "HTTP Request Flows", url: "https://knative.dev/docs/serving/request-flow/", publisher: "Knative" },
    { id: "concurrency", title: "Configuring concurrency", url: "https://knative.dev/docs/serving/autoscaling/concurrency/", publisher: "Knative" },
    { id: "kpa", title: "Autoscaler settings", url: "https://knative.dev/docs/serving/autoscaling/kpa-specific/", publisher: "Knative" },
    { id: "traffic", title: "Traffic management", url: "https://knative.dev/docs/serving/traffic-management/", publisher: "Knative" },
    { id: "kcna-curriculum", title: "KCNA Curriculum", url: "https://github.com/cncf/curriculum/blob/main/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "hello.yaml",
    language: "yaml",
    lines: ["apiVersion: serving.knative.dev/v1", "kind: Service", "metadata:", "  name: hello", "spec:", "  template:", "    metadata:", "      annotations:", "        autoscaling.knative.dev/target: \"10\"", "    spec:", "      containers:", "      - image: ghcr.io/knative/helloworld-go:latest", "        env:", "        - name: TARGET", "          value: \"v1\""],
  },
  steps: [
    { id: "fails", state: STATES["fails"], lines: [], sources: ["flow"] },
    { id: "knative", state: STATES["knative"], lines: [1, 2], sources: ["serving"] },
    { id: "hold", state: STATES["hold"], lines: [], sources: ["flow"] },
    { id: "many", state: STATES["many"], lines: [9], sources: ["concurrency", "flow"] },
    { id: "zero", state: STATES["zero"], lines: [], sources: ["kpa", "flow"] },
    { id: "versions", state: STATES["versions"], lines: [15], sources: ["serving", "traffic"] },
    { id: "recap", state: STATES["recap"], lines: [2], sources: ["serving", "flow"] },
  ],
  scene,
  facts,
});
