import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "1.2",
  chapter: "01",
  slug: "images-layers-tags-digests",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: { cert: "KCNA", bank: "kcna-mock", domain: "Kubernetes Fundamentals", weight: 44, source: "kcna-curriculum" },
  sources: [
    { id: "docker-layers", title: "How image layers and the build cache work", url: "https://docs.docker.com/get-started/docker-concepts/building-images/understanding-image-layers/", publisher: "Docker Docs" },
    { id: "oci-layer", title: "Image Layer Filesystem Changeset", url: "https://github.com/opencontainers/image-spec/blob/main/layer.md", publisher: "Open Container Initiative" },
    { id: "docker-tag", title: "docker image tag", url: "https://docs.docker.com/reference/cli/docker/image/tag/", publisher: "Docker Docs" },
    { id: "docker-pull", title: "docker image pull", url: "https://docs.docker.com/reference/cli/docker/image/pull/", publisher: "Docker Docs" },
    { id: "oci-manifest", title: "OCI Image Manifest Specification", url: "https://github.com/opencontainers/image-spec/blob/main/manifest.md", publisher: "Open Container Initiative" },
    { id: "oci-distribution", title: "OCI Distribution Specification", url: "https://github.com/opencontainers/distribution-spec/blob/main/spec.md", publisher: "Open Container Initiative" },
    { id: "oci-descriptor", title: "OCI Content Descriptors", url: "https://github.com/opencontainers/image-spec/blob/main/descriptor.md", publisher: "Open Container Initiative" },
    { id: "k8s-images", title: "Images", url: "https://kubernetes.io/docs/concepts/containers/images/", publisher: "Kubernetes Documentation" },
    { id: "kcna-curriculum", title: "Kubernetes and Cloud Native Associate (KCNA) Exam Curriculum", url: "https://github.com/cncf/curriculum/blob/master/KCNA_Curriculum.pdf", publisher: "CNCF" },
  ],
  code: null,
  steps: [
    { id: "layers", state: STATES["layers"], lines: [], sources: ["docker-layers", "oci-layer"] },
    { id: "name", state: STATES["name"], lines: [], sources: ["docker-tag", "k8s-images"] },
    { id: "manifest", state: STATES["manifest"], lines: [], sources: ["oci-manifest", "oci-distribution"] },
    { id: "digest", state: STATES["digest"], lines: [], sources: ["oci-descriptor", "oci-manifest"] },
    { id: "shared", state: STATES["shared"], lines: [], sources: ["docker-pull", "docker-layers"] },
    { id: "tag-moves", state: STATES["tag-moves"], lines: [], sources: ["k8s-images"] },
    { id: "pin", state: STATES["pin"], lines: [], sources: ["k8s-images", "docker-pull"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["oci-manifest", "k8s-images"] },
  ],
  scene,
  facts,
});
