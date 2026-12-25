import { defineLesson } from "../../define";
import { facts, scene, STATES, type BuildState } from "./scene";

/** The Dockerfile grows with the lesson: one stage, then two on an ordinary base, then a base with no extras, then a user. */
const codeLines = (s: BuildState): Record<number, string> => {
  switch (s.picture) {
    case "one":
      return { 1: "FROM golang:1.27", 5: 'CMD ["/app"]', 6: "", 7: "", 8: "" };
    case "two":
      return { 5: "FROM debian:13-slim", 7: 'CMD ["/app"]', 8: "" };
    case "minimal":
      return { 7: 'CMD ["/app"]', 8: "" };
    default:
      return {};
  }
};

export default defineLesson<BuildState>({
  id: "1.3",
  chapter: "01",
  slug: "building-small-safe-images",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "CKAD", bank: "ckad-mock-01", domain: "Application Design and Build", weight: 20, source: "ckad-curriculum" },
  sources: [
    { id: "best-practices", title: "Building best practices", url: "https://docs.docker.com/build/building/best-practices/", publisher: "Docker Docs" },
    { id: "multi-stage", title: "Multi-stage builds", url: "https://docs.docker.com/build/building/multi-stage/", publisher: "Docker Docs" },
    { id: "golang-hub", title: "golang - Official Image", url: "https://hub.docker.com/_/golang", publisher: "Docker Hub" },
    { id: "dockerfile-ref", title: "Dockerfile reference", url: "https://docs.docker.com/reference/dockerfile/", publisher: "Docker Docs" },
    { id: "distroless", title: "GoogleContainerTools/distroless", url: "https://github.com/GoogleContainerTools/distroless", publisher: "Google" },
    { id: "docker-run", title: "Running containers", url: "https://docs.docker.com/engine/containers/run/", publisher: "Docker Docs" },
    { id: "buildpack-concept", title: "What is a buildpack?", url: "https://buildpacks.io/docs/for-app-developers/concepts/buildpack/", publisher: "Cloud Native Buildpacks" },
    { id: "paketo-tiny", title: "Paketo Jammy Tiny Builder", url: "https://github.com/paketo-buildpacks/builder-jammy-tiny", publisher: "Paketo Buildpacks" },
    { id: "buildpacks-docs", title: "Cloud Native Buildpacks", url: "https://buildpacks.io/docs/", publisher: "Cloud Native Buildpacks" },
    { id: "pack-build", title: "pack build", url: "https://buildpacks.io/docs/for-platform-operators/how-to/integrate-ci/pack/cli/pack_build/", publisher: "Cloud Native Buildpacks" },
    { id: "ckad-curriculum", title: "Certified Kubernetes Application Developer (CKAD) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/CKAD_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: {
    file: "Dockerfile",
    language: "dockerfile",
    lines: [
      "FROM golang:1.27 AS build",
      "COPY . /src",
      "WORKDIR /src",
      "RUN CGO_ENABLED=0 go build -o /app .",
      "FROM gcr.io/distroless/static-debian13",
      "COPY --from=build /app /app",
      "USER 65532",
      'CMD ["/app"]',
    ],
  },
  codeLines,
  steps: [
    { id: "one-stage", state: STATES["one-stage"], lines: [1, 4], sources: ["multi-stage", "golang-hub", "distroless"] },
    { id: "two-stages", state: STATES["two-stages"], lines: [1, 5, 6], sources: ["multi-stage"] },
    { id: "minimal", state: STATES["minimal"], lines: [5], sources: ["distroless", "best-practices", "dockerfile-ref"] },
    { id: "non-root", state: STATES["non-root"], lines: [7], sources: ["docker-run", "dockerfile-ref", "best-practices"] },
    { id: "rebuild", state: STATES["rebuild"], lines: [5], sources: ["best-practices"] },
    { id: "buildpacks", state: STATES["buildpacks"], lines: [], sources: ["buildpack-concept", "buildpacks-docs", "pack-build", "paketo-tiny"] },
    { id: "recap", state: STATES["recap"], lines: [1, 5, 7], sources: ["multi-stage", "distroless", "best-practices"] },
  ],
  scene,
  facts,
});
