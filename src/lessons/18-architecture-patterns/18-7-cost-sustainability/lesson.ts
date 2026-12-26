import { defineLesson } from "../../define";
import { facts, scene, STATES, type CostState } from "./scene";

export default defineLesson<CostState>({
  id: "18.7",
  chapter: "18",
  slug: "cost-sustainability",
  verifiedAgainst: "1.37",
  maturity: [],
  exam: null,
  sources: [
    { id: "resources", title: "Resource Management for Pods and Containers", url: "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/", publisher: "Kubernetes Documentation" },
    { id: "opencost", title: "OpenCost Specification", url: "https://opencost.io/docs/specification/", publisher: "OpenCost" },
    { id: "autoscaling", title: "Node Autoscaling", url: "https://kubernetes.io/docs/concepts/cluster-administration/node-autoscaling/", publisher: "Kubernetes Documentation" },
    { id: "spot", title: "Spot Instances", url: "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-spot-instances.html", publisher: "Amazon Web Services" },
    { id: "green", title: "What is Green Software?", url: "https://greensoftware.foundation/articles/what-is-green-software", publisher: "Green Software Foundation" },
    { id: "kepler", title: "Kepler", url: "https://sustainable-computing.io/", publisher: "Kepler" },
  ],
  code: null,
  steps: [
    { id: "bill", state: STATES["bill"], lines: [], sources: ["opencost"] },
    { id: "full", state: STATES["full"], lines: [], sources: ["resources"] },
    { id: "gap", state: STATES["gap"], lines: [], sources: ["opencost", "resources"] },
    { id: "who", state: STATES["who"], lines: [], sources: ["opencost"] },
    { id: "save", state: STATES["save"], lines: [], sources: ["autoscaling"] },
    { id: "spot", state: STATES["spot"], lines: [], sources: ["spot"] },
    { id: "energy", state: STATES["energy"], lines: [], sources: ["green", "kepler"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["opencost", "autoscaling"] },
  ],
  scene,
  facts,
});
