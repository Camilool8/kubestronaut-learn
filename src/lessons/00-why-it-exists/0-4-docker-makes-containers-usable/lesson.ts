import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "0.4",
  chapter: "00",
  slug: "docker-makes-containers-usable",
  checkedOn: "2026-12-25",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "docker-container", title: "What is a container?", url: "https://docs.docker.com/learn/content/what-is-a-container/", publisher: "Docker Docs" },
    { id: "docker-dockerfile", title: "Dockerfile overview", url: "https://docs.docker.com/build/concepts/dockerfile/", publisher: "Docker Docs" },
    { id: "docker-push", title: "docker image push", url: "https://docs.docker.com/reference/cli/docker/image/push/", publisher: "Docker Docs" },
    { id: "docker-pull", title: "docker image pull", url: "https://docs.docker.com/reference/cli/docker/image/pull/", publisher: "Docker Docs" },
    { id: "docker-run", title: "docker container run", url: "https://docs.docker.com/reference/cli/docker/container/run/", publisher: "Docker Docs" },
  ],
  code: null,
  steps: [
    { id: "by-hand", state: STATES["by-hand"], lines: [], sources: ["docker-container"] },
    { id: "image", state: STATES["image"], lines: [], sources: ["docker-container"] },
    { id: "build", state: STATES["build"], lines: [], sources: ["docker-dockerfile"] },
    { id: "registry", state: STATES["registry"], lines: [], sources: ["docker-container", "docker-push"] },
    { id: "run-anywhere", state: STATES["run-anywhere"], lines: [], sources: ["docker-pull", "docker-run", "docker-container"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["docker-container", "docker-dockerfile"] },
  ],
  scene,
  facts,
});
