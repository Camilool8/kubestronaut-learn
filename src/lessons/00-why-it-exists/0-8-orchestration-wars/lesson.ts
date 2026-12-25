import { defineLesson } from "../../define";
import { facts, scene, STATES } from "./scene";

type State = (typeof STATES)[keyof typeof STATES];

export default defineLesson<State>({
  id: "0.8",
  chapter: "00",
  slug: "orchestration-wars",
  checkedOn: "2026-12-25",
  maxAgeDays: 90,
  maturity: [],
  exam: null,
  sources: [
    { id: "swarm-2016", title: "Docker 1.12: Now with Built-in Orchestration!", url: "https://www.docker.com/blog/docker-1-12-built-in-orchestration/", publisher: "Docker Blog (2016)" },
    { id: "mesos", title: "Apache Mesos", url: "https://mesos.apache.org/", publisher: "The Apache Software Foundation" },
    { id: "docker-2017", title: "Docker Platform and Moby Project add Kubernetes", url: "https://web.archive.org/web/20171118155536/https://blog.docker.com/2017/10/kubernetes-docker-platform-and-moby-project/", publisher: "Docker Blog (2017)" },
    { id: "k8s-api", title: "The Kubernetes API", url: "https://kubernetes.io/docs/concepts/overview/kubernetes-api/", publisher: "Kubernetes Documentation" },
    { id: "dcos", title: "DC/OS, the datacenter operating system", url: "https://web.archive.org/web/20171223012257/https://dcos.io/", publisher: "Mesosphere (2017)" },
    { id: "certified-2017", title: "CNCF launches Certified Kubernetes program", url: "https://www.cncf.io/announcements/2017/11/13/cloud-native-computing-foundation-launches-certified-kubernetes-program-32-conformant-distributions-platforms/", publisher: "CNCF (2017)" },
    { id: "aks-2017", title: "Introducing AKS (managed Kubernetes)", url: "https://azure.microsoft.com/en-us/blog/introducing-azure-container-service-aks-managed-kubernetes-and-azure-container-registry-geo-replication/", publisher: "Microsoft Azure Blog (2017)" },
    { id: "eks-2017", title: "Introducing Amazon Elastic Container Service for Kubernetes", url: "https://aws.amazon.com/about-aws/whats-new/2017/11/introducing-amazon-elastic-container-service-for-kubernetes/", publisher: "AWS (2017)" },
    { id: "mirantis-2019", title: "Mirantis Acquires Docker Enterprise Platform Business", url: "https://www.mirantis.com/company/press-center/company-news/mirantis-acquires-docker-enterprise/", publisher: "Mirantis (2019)" },
    { id: "docker-next", title: "Docker's Next Chapter: Advancing Developer Workflows for Modern Apps", url: "https://www.docker.com/blog/docker-next-chapter-advancing-developer-workflows-for-modern-apps/", publisher: "Docker Blog (2019)" },
    { id: "dockershim-faq", title: "Updated: Dockershim Removal FAQ", url: "https://kubernetes.io/blog/2022/02/17/dockershim-faq/", publisher: "Kubernetes Blog (2022)" },
  ],
  code: null,
  steps: [
    { id: "three-ways", state: STATES["three-ways"], lines: [], sources: ["swarm-2016", "mesos"] },
    { id: "cost-of-choice", state: STATES["cost-of-choice"], lines: [], sources: ["swarm-2016", "mesos", "k8s-api"] },
    { id: "converge", state: STATES["converge"], lines: [], sources: ["docker-2017", "dcos", "certified-2017", "aks-2017", "eks-2017"] },
    { id: "certified", state: STATES["certified"], lines: [], sources: ["certified-2017"] },
    { id: "docker-after", state: STATES["docker-after"], lines: [], sources: ["mirantis-2019", "docker-next", "dockershim-faq"] },
    { id: "recap", state: STATES["recap"], lines: [], sources: ["docker-2017", "certified-2017", "aks-2017", "eks-2017", "dockershim-faq"] },
  ],
  scene,
  facts,
});
