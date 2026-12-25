import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "0.6",
  chapter: "00",
  slug: "kubernetes-is-born",
  checkedOn: "2026-12-25",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "origin-story", title: "From Google to the world: The Kubernetes origin story", url: "https://cloud.google.com/blog/products/containers-kubernetes/from-google-to-the-world-the-kubernetes-origin-story", publisher: "Google Cloud Blog (2016)" },
    { id: "ten-years", title: "10 Years of Kubernetes", url: "https://kubernetes.io/blog/2024/06/06/10-years-of-kubernetes/", publisher: "Kubernetes Blog (2024)" },
    { id: "announcement", title: "An update on container support on Google Cloud Platform", url: "https://cloudplatform.googleblog.com/2014/06/an-update-on-container-support-on-google-cloud-platform.html", publisher: "Google Cloud Platform Blog (2014)" },
    { id: "k8s-overview", title: "Overview", url: "https://kubernetes.io/docs/concepts/overview/", publisher: "Kubernetes Documentation" },
    { id: "joiners", title: "Welcome Microsoft, RedHat, IBM, Docker and more to the Kubernetes community", url: "https://cloudplatform.googleblog.com/2014/07/welcome-microsoft-redhat-ibm-docker-and-more-to-the-kubernetes-community.html", publisher: "Google Cloud Platform Blog (2014)" },
    { id: "bok-queue", title: "Borg, Omega, and Kubernetes", url: "https://static.googleusercontent.com/media/research.google.com/en//pubs/archive/44843.pdf", publisher: "Google Research (ACM Queue, 2016)" },
  ],
  code: null,
  steps: [
    { id: "inside", state: STATES["inside"], lines: [], sources: ["origin-story", "ten-years"] },
    { id: "public", state: STATES["public"], lines: [], sources: ["ten-years", "announcement"] },
    { id: "name", state: STATES["name"], lines: [], sources: ["k8s-overview"] },
    { id: "joined", state: STATES["joined"], lines: [], sources: ["joiners"] },
    { id: "v1", state: STATES["v1"], lines: [], sources: ["ten-years"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["origin-story", "ten-years", "announcement", "joiners", "bok-queue"] },
  ],
  scene,
  facts,
});
