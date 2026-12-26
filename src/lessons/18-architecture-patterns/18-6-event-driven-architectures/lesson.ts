import { defineLesson } from "../../define";
import { facts, scene, STATES, type EventState } from "./scene";

export default defineLesson<EventState>({
  id: "18.6",
  chapter: "18",
  slug: "event-driven-architectures",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: null,
  sources: [
    { id: "cloudevents", title: "CloudEvents Specification", url: "https://github.com/cloudevents/spec/blob/main/cloudevents/spec.md", publisher: "CNCF" },
    { id: "eventing", title: "Knative Eventing", url: "https://knative.dev/docs/eventing/", publisher: "Knative" },
    { id: "triggers", title: "Using Triggers", url: "https://knative.dev/docs/eventing/triggers/", publisher: "Knative" },
    { id: "events", title: "What do you mean by Event-Driven?", url: "https://martinfowler.com/articles/201701-event-driven.html", publisher: "Martin Fowler" },
    { id: "dapr", title: "Publish and subscribe overview", url: "https://docs.dapr.io/developing-applications/building-blocks/pubsub/pubsub-overview/", publisher: "Dapr" },
  ],
  code: {
    file: "event.json",
    language: "yaml",
    lines: ["{", "  \"specversion\": \"1.0\",", "  \"id\": \"a-1001\",", "  \"source\": \"/shop/orders\",", "  \"type\": \"com.example.order.placed\",", "  \"datacontenttype\": \"application/json\",", "  \"data\": {", "    \"order\": 1001,", "    \"total\": 42", "  }", "}"],
  },
  steps: [
    { id: "chain", state: STATES["chain"], lines: [], sources: ["events"] },
    { id: "event", state: STATES["event"], lines: [], sources: ["events"] },
    { id: "later", state: STATES["later"], lines: [], sources: ["events", "eventing"] },
    { id: "more", state: STATES["more"], lines: [], sources: ["events"] },
    { id: "twice", state: STATES["twice"], lines: [3, 4], sources: ["cloudevents"] },
    { id: "envelope", state: STATES["envelope"], lines: [2, 3, 4, 5], sources: ["cloudevents"] },
    { id: "knative", state: STATES["knative"], lines: [5], sources: ["eventing", "triggers", "dapr"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["events", "cloudevents"] },
  ],
  scene,
  facts,
});
