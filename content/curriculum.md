# Curriculum

The list of chapters and lessons, in course order. This file is the source for `src/curriculum/chapters.ts` and `src/curriculum/en.yaml`: edit it here, then run `node scripts/import-curriculum.ts`. Never edit those two files by hand.

What the import reads:

- A chapter is a heading `### NN Title`. Its one-line purpose is not here: it is hand-written in `src/curriculum/en.yaml` and kept across imports.
- `Checkpoint:` lists the exam domains the chapter prepares for, as `**CERT**-CODE`. The codes are named in `scripts/import-curriculum.ts`.
- A lesson is a table row: its number (`NN.n`), then its title in bold followed by what it teaches. The row order is the lesson order, and the number must match it.
- A lesson's slug is made from its title and is its permanent URL. To change a title without changing the URL, add the slug to `SLUG_OVERRIDES` in the script.

Moving a lesson changes more than this file: see "Moving a lesson" in `content/METHOD.md`.

## Chapters

### 00 Why any of this exists

Checkpoint: **CKA**-AR, **CKAD**-DB, **KCNA**-KF, **KCNA**-CA

| Lesson | What it teaches |
|---|---|
| 00.1 | **One app per server, then VMs.** Why isolation was the first problem. |
| 00.2 | **chroot, jails and zones.** OS-level isolation before Linux containers. |
| 00.3 | **Google's "containers" become cgroups; namespaces; LXC.** A container is a recipe, not a kernel object. |
| 00.4 | **Docker makes containers usable.** The image, the build and the registry. |
| 00.5 | **Borg and Omega.** The decade of lessons Kubernetes inherited. |
| 00.6 | **Kubernetes is born.** From Project Seven of Nine to v1.0. |
| 00.7 | **The CNCF: a neutral home.** Why a foundation, not a company, owns Kubernetes. |
| 00.8 | **The orchestration wars, and Docker after them.** How competitors converged. |
| 00.9 | **Standards make the layers swappable: OCI, CRI, CNI, CSI.** "Deep integration doesn't scale; define an interface." |
| 00.10 | **containerd, CRI-O and the dockershim story.** What was removed, and why images kept working. |
| 00.11 | **Ten years on: the core shrinks, the edges grow.** The pattern behind modern Kubernetes. |

### 01 Containers

Checkpoint: **CKA**-AR, **CKAD**-DB, **KCNA**-KF

| Lesson | What it teaches |
|---|---|
| 01.1 | **What a container really is.** Assemble one from kernel parts. |
| 01.2 | **Images, layers, tags and digests.** What actually ships. |
| 01.3 | **Building small, safe images.** Dockerfile, multi-stage builds, minimal bases, Buildpacks. |
| 01.4 | **Registries and distribution.** Push, pull, pull policy, private registries. |
| 01.5 | **Runtimes on the node.** kubelet → CRI → containerd or CRI-O → runc; RuntimeClass and sandboxes. |
| 01.6 | **cgroup v2 and the end of v1.** Why old nodes stop joining clusters. |

### 02 The cluster

Checkpoint: **CKA**-AR, **CKA**-TS, **KCNA**-KF

| Lesson | What it teaches |
|---|---|
| 02.1 | **Anatomy of a cluster.** Control plane, nodes and add-ons. |
| 02.2 | **The reconciliation loop.** Desired state, observed state, controllers. |
| 02.3 | **etcd, the source of truth.** Raft, quorum and why only the API server touches it. |
| 02.4 | **The API server and its watchers.** Every component is a client. |
| 02.5 | **Scheduler, controller manager, cloud controller manager.** Who decides what. |
| 02.6 | **The node.** kubelet, runtime, kube-proxy and heartbeats. |
| 02.7 | **A highly available control plane.** Stacked vs external etcd, load balancing the API. |

### 03 The API and how Kubernetes evolves

Checkpoint: **CKA**-WS, **CKA**-AR, **CKA**-TS, **CKAD**-DB, **CKAD**-DEP, **CKAD**-OBS, **CKAD**-ENV, **KCNA**-KF, **KCNA**-CA

| Lesson | What it teaches |
|---|---|
| 03.1 | **Objects: spec and status.** What you write versus what the cluster reports. |
| 03.2 | **Names, namespaces, labels, annotations, selectors.** How you find and group things. |
| 03.3 | **Imperative, declarative and server-side apply.** Who owns which field. |
| 03.4 | **API groups, versions and discovery.** Reading `apiVersion` and talking to the API. |
| 03.5 | **The request path.** Authentication → authorization → admission → validation → etcd. |
| 03.6 | **Alpha, beta, GA and feature gates.** What a maturity badge promises. |
| 03.7 | **Deprecation policy and API migrations.** How long you have before something breaks. |
| 03.8 | **Finalizers, owner references, garbage collection.** Why deletes cascade or hang. |
| 03.9 | **How Kubernetes changes.** KEPs, SIGs, three releases a year, support windows, skew. |

### 04 Workloads

Checkpoint: **CKA**-WS, **CKA**-TS, **CKA**-AR, **CKAD**-DB, **CKAD**-OBS, **CKAD**-DEP, **KCNA**-KF

| Lesson | What it teaches |
|---|---|
| 04.1 | **The Pod.** Smallest schedulable unit; phases and conditions. |
| 04.2 | **Multi-container Pods: init, sidecar, ephemeral.** Cooperating processes in one envelope. |
| 04.3 | **Probes, hooks and termination.** Telling Kubernetes when you are alive, ready, or leaving. |
| 04.4 | **ReplicaSets and Deployments.** Rolling updates and rollbacks. |
| 04.5 | **Deployment strategies.** Blue/green and canary with plain primitives. |
| 04.6 | **StatefulSets.** Stable names, ordered rollout, per-Pod storage. |
| 04.7 | **DaemonSets and static Pods.** One per node; Pods without the API server. |
| 04.8 | **Jobs and CronJobs.** Run to completion, in parallel, on a schedule. |
| 04.9 | **Disruptions and PodDisruptionBudgets.** Staying up while nodes drain. |

### 05 Configuration and identity

Checkpoint: **CKA**-WS, **CKA**-AR, **CKAD**-ENV, **KCNA**-KF

| Lesson | What it teaches |
|---|---|
| 05.1 | **ConfigMaps.** Configuration outside the image. |
| 05.2 | **Secrets.** Base64 is encoding, not encryption. |
| 05.3 | **Downward API and projected volumes.** Telling a Pod about itself. |
| 05.4 | **ServiceAccounts and tokens.** Workload identity inside the cluster. |
| 05.5 | **kubeconfig, contexts and kuberc.** How clients find and authenticate to clusters. |

### 06 Networking I: the pod network, Services and DNS

Checkpoint: **CKA**-SN, **CKA**-TS, **CKAD**-NET, **KCNA**-CO

| Lesson | What it teaches |
|---|---|
| 06.1 | **The Kubernetes network model and CNI.** Every Pod gets an IP. |
| 06.2 | **Services and EndpointSlices.** A stable name in front of moving Pods. |
| 06.3 | **kube-proxy: iptables, nftables, IPVS, eBPF.** How a virtual IP becomes a real Pod. |
| 06.4 | **Traffic locality.** Keeping traffic in the zone or on the node. |
| 06.5 | **DNS and CoreDNS.** Names for Services and Pods. |
| 06.6 | **Debugging Service traffic.** From "connection refused" to the broken hop. |

### 07 Networking II: traffic in, out and between

Checkpoint: **CKA**-SN, **CKAD**-NET

| Lesson | What it teaches |
|---|---|
| 07.1 | **Ingress and Ingress controllers.** The old front door, still standing. |
| 07.2 | **Gateway API.** Role-oriented routing as CRDs. |
| 07.3 | **TLS at the edge with cert-manager.** Certificates that renew themselves. |
| 07.4 | **NetworkPolicy.** From default-allow to least-privilege traffic. |
| 07.5 | **Service mesh and Pod-to-Pod encryption.** mTLS, sidecar versus ambient. |
| 07.6 | **Egress, multi-cluster and multi-network.** Leaving the cluster and joining others. |
| 07.7 | **eBPF networking and network observability.** Cilium and Hubble. |

### 08 Storage

Checkpoint: **CKA**-ST, **CKA**-AR, **CKAD**-DB, **KCNA**-CA

| Lesson | What it teaches |
|---|---|
| 08.1 | **Volumes.** Ephemeral, config and image volumes. |
| 08.2 | **PersistentVolumes and claims.** Access modes and reclaim policies. |
| 08.3 | **StorageClasses and dynamic provisioning.** Storage on demand. |
| 08.4 | **CSI and the in-tree migration.** Storage drivers move out of core. |
| 08.5 | **Snapshots, expansion and populators.** Copying and growing data. |
| 08.6 | **Running data on Kubernetes.** Operators for databases and storage. |

### 09 Resources

Checkpoint: **CKA**-WS, **CKA**-TS, **CKAD**-ENV, **KCNA**-KF

| Lesson | What it teaches |
|---|---|
| 09.1 | **Requests, limits and QoS classes.** What the scheduler reserves and what the kernel enforces. |
| 09.2 | **LimitRanges, ResourceQuotas and PID limits.** Guardrails per namespace. |
| 09.3 | **In-place Pod resize.** Change CPU and memory without restarting. |
| 09.4 | **Pod-level resources.** One budget for the whole Pod. |
| 09.5 | **Node memory, swap and pressure.** Eviction signals and the new swap story. |
| 09.6 | **Resource managers and NUMA.** CPU pinning and topology for latency-sensitive work. |
| 09.7 | **Dynamic Resource Allocation.** Claiming devices instead of counting them. |

### 10 Scheduling

Checkpoint: **CKA**-WS, **KCNA**-KF

| Lesson | What it teaches |
|---|---|
| 10.1 | **How kube-scheduler decides.** Filter, score, bind. |
| 10.2 | **Node and Pod affinity.** Attracting Pods to places and to each other. |
| 10.3 | **Taints and tolerations.** Keeping Pods away unless invited. |
| 10.4 | **Topology spread constraints.** Even spreading across zones and nodes. |
| 10.5 | **Priority, preemption and eviction.** Who goes first when space runs out. |
| 10.6 | **Gang and workload-aware scheduling.** All-or-nothing placement for distributed jobs. |

### 11 Scaling

Checkpoint: **CKA**-WS, **KCNA**-KF, **KCNA**-CO, **KCNA**-CA

| Lesson | What it teaches |
|---|---|
| 11.1 | **HorizontalPodAutoscaler.** Replicas follow load. |
| 11.2 | **Scale to zero and event-driven scaling.** Paying nothing when idle. |
| 11.3 | **Serverless on Kubernetes.** Request-driven services. |
| 11.4 | **Vertical scaling.** Right-size instead of multiply. |
| 11.5 | **Node autoscaling.** Adding and removing machines. |

### 12 Security

Checkpoint: **CKA**-AR, **CKAD**-ENV, **KCNA**-CO

| Lesson | What it teaches |
|---|---|
| 12.1 | **The 4Cs and the Kubernetes threat model.** Where attackers stand. |
| 12.2 | **Authentication.** Who is calling the API. |
| 12.3 | **Authorization and RBAC.** What each identity may do. |
| 12.4 | **Admission control and policy as code.** Rules applied before anything is stored. |
| 12.5 | **Pod Security Standards and Admission.** Privileged, Baseline, Restricted. |
| 12.6 | **Hardening the Pod: securityContext, capabilities, seccomp, AppArmor, SELinux, user namespaces.** Least privilege inside the container. |
| 12.7 | **Secrets done right.** Encryption at rest, KMS and external stores. |
| 12.8 | **Isolation and multi-tenancy.** Sandboxes, node protection, tenants. |
| 12.9 | **Supply chain security.** From source to signed, scanned, admitted image. |
| 12.10 | **Runtime security, audit logs and detection.** Seeing an attack as it happens. |
| 12.11 | **Cluster hardening and compliance.** CIS benchmarks, upgrades, API exposure. |

### 13 Extending

Checkpoint: **CKA**-AR, **CKAD**-ENV, **KCNA**-KF

| Lesson | What it teaches |
|---|---|
| 13.1 | **The plug-in interfaces, together.** CRI, CNI, CSI, device plugins, scheduler plugins. |
| 13.2 | **Custom resources and CRDs.** Teaching the API new nouns. |
| 13.3 | **Controllers and operators.** Encoding operations knowledge as a loop. |
| 13.4 | **API aggregation and webhooks.** Extending the API server itself. |
| 13.5 | **Platform APIs.** Self-service infrastructure through Kubernetes. |

### 14 Operations

Checkpoint: **CKA**-AR, **CKA**-TS, **CKAD**-OBS, **KCNA**-AD, **KCNA**-CO

| Lesson | What it teaches |
|---|---|
| 14.1 | **Preparing nodes.** Kernel, cgroup v2, runtime, swap. |
| 14.2 | **Building a cluster with kubeadm.** init, join and a CNI. |
| 14.3 | **etcd backup and restore.** The one backup that matters most. |
| 14.4 | **Upgrading a cluster.** Order, skew and drains. |
| 14.5 | **Certificates and cluster PKI.** Who signs what. |
| 14.6 | **Distributions, managed services and conformance.** Where clusters come from. |
| 14.7 | **Troubleshooting nodes and the control plane.** When the cluster itself is sick. |
| 14.8 | **Troubleshooting applications.** CrashLoopBackOff, Pending, ImagePullBackOff. |
| 14.9 | **Windows nodes (optional).** Mixed-OS clusters. |

### 15 Observability

Checkpoint: **CKA**-TS, **CKAD**-OBS, **KCNA**-CA

| Lesson | What it teaches |
|---|---|
| 15.1 | **Logs.** Container streams, node logs, collection. |
| 15.2 | **Metrics.** metrics-server, kube-state-metrics, Prometheus. |
| 15.3 | **Traces and OpenTelemetry.** Following one request across services. |
| 15.4 | **Events, conditions and health.** What Kubernetes says about itself. |
| 15.5 | **Alerts, SLOs and platform KPIs.** Turning signals into decisions. |

### 16 Delivery and platform engineering

Checkpoint: **CKA**-AR, **CKAD**-DEP, **KCNA**-AD

| Lesson | What it teaches |
|---|---|
| 16.1 | **Helm.** Packages, charts, releases. |
| 16.2 | **Kustomize.** Overlays without templates. |
| 16.3 | **CI/CD pipelines for Kubernetes.** Build, test, ship. |
| 16.4 | **GitOps.** Declarative, versioned, pulled, continuously reconciled. |
| 16.5 | **Progressive delivery.** Canary with automatic analysis. |
| 16.6 | **Platform engineering and developer portals.** Golden paths over tickets. |

### 17 The cloud native ecosystem

Checkpoint: **KCNA**-CA

| Lesson | What it teaches |
|---|---|
| 17.1 | **What "cloud native" means.** The official definition, then and now. |
| 17.2 | **How the CNCF works.** Board, TOC, end users, TAGs. |
| 17.3 | **Project maturity: Sandbox, Incubating, Graduated, Archived.** What each level guarantees. |
| 17.4 | **How Kubernetes governs itself.** SIGs, WGs, subprojects, KEPs. |
| 17.5 | **Adoption by the numbers.** Read survey data carefully. |
| 17.6 | **Certifications and the Kubestronaut path.** What each exam covers and where this site fits. |

### 18 Architecture patterns

Checkpoint: **CKA**-WS, **CKAD**-DB, **KCNA**-CA

| Lesson | What it teaches |
|---|---|
| 18.1 | **Loosely coupled services.** The shape the definition describes. |
| 18.2 | **Multi-container patterns.** Sidecar, adapter, ambassador, init. |
| 18.3 | **Designing for failure.** Replicas, probes, PDBs, spread. |
| 18.4 | **Multi-tenancy patterns.** Namespace per team or cluster per team. |
| 18.5 | **Multi-cluster, edge and VMs.** When one cluster is not enough. |
| 18.6 | **Event-driven architectures.** Messages, events and portable runtimes. |
| 18.7 | **Cost and sustainability.** Right-sizing as architecture. |

### 19 AI workloads on Kubernetes

| Lesson | What it teaches |
|---|---|
| 19.1 | **Why AI reshaped Kubernetes.** Accelerators, gangs and expensive requests. |
| 19.2 | **GPUs the device-plugin way.** Counting GPUs and sharing them. |
| 19.3 | **GPUs the DRA way.** Claims, drivers and the migration bridge. |
| 19.4 | **Training at scale.** JobSet, Kueue, Kubeflow Trainer, gang scheduling. |
| 19.5 | **Serving models.** KServe, vLLM, multi-host replicas and autoscaling. |
| 19.6 | **Model-aware routing.** Why round-robin fails for LLMs. |
| 19.7 | **Models as OCI artifacts.** Ship weights like images. |
| 19.8 | **AI conformance and the AI community.** What "AI-ready Kubernetes" certifies. |

### 20 Operating Kubernetes with AI agents

| Lesson | What it teaches |
|---|---|
| 20.1 | **Agents and MCP: how a model reaches a cluster.** The "USB port" layer. |
| 20.2 | **The guardrail model.** Least privilege, read-only defaults, approvals, audit. |
| 20.3 | **Prompt injection through the cluster.** When data becomes instructions. |
| 20.4 | **Cloud vendor agents.** Azure, AWS, Google. |
| 20.5 | **Open-source CLIs and servers.** kubectl-ai, kubernetes-mcp-server, GitOps MCPs, Lightspeed. |
| 20.6 | **CNCF agent projects and Agent Sandbox.** Analyzers, investigators, frameworks, sandboxes. |
| 20.7 | **Lab design: a read-only diagnosis agent.** Putting 20.1–20.6 together safely. |
