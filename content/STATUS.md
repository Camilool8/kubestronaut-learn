# Content status

Generated from the packages in `content/lessons/` by `tests/unit/content-drafts.test.ts`. Do not edit by hand:
run `UPDATE_STATUS=1 pnpm vitest run tests/unit/content-drafts.test.ts`.

- **Docs**: claims an independent checker confirmed against the cited page, out of all claims (a corrected claim counts once it is fixed and confirmed).
- **Cluster**: commands run with their output recorded, out of all commands. The rest are unverified.
- **Simulator**: the bank questions that test the lesson, or `own cluster` when the practice note carries commands instead.

3 of 148 lessons drafted.

## 00 Why any of this exists

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 0.1 | One app per server, then VMs | yes | 22/22 | none | nothing to run | 4 |
| 0.2 | chroot, jails and zones | no | | | | |
| 0.3 | Google's "containers" become cgroups; namespaces; LXC | no | | | | |
| 0.4 | Docker makes containers usable | no | | | | |
| 0.5 | Borg and Omega | no | | | | |
| 0.6 | Kubernetes is born | no | | | | |
| 0.7 | The CNCF: a neutral home | no | | | | |
| 0.8 | The orchestration wars, and Docker after them | no | | | | |
| 0.9 | Standards make the layers swappable: OCI, CRI, CNI, CSI | no | | | | |
| 0.10 | containerd, CRI-O and the dockershim story | no | | | | |
| 0.11 | Ten years on: the core shrinks, the edges grow | no | | | | |

## 01 Containers

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 1.1 | What a container really is | no | | | | |
| 1.2 | Images, layers, tags and digests | no | | | | |
| 1.3 | Building small, safe images | no | | | | |
| 1.4 | Registries and distribution | no | | | | |
| 1.5 | Runtimes on the node | no | | | | |
| 1.6 | cgroup v2 and the end of v1 | no | | | | |

## 02 The cluster

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 2.1 | Anatomy of a cluster | no | | | | |
| 2.2 | The reconciliation loop | no | | | | |
| 2.3 | etcd, the source of truth | no | | | | |
| 2.4 | The API server and its watchers | no | | | | |
| 2.5 | Scheduler, controller manager, cloud controller manager | no | | | | |
| 2.6 | The node | no | | | | |
| 2.7 | A highly available control plane | no | | | | |

## 03 The API and how Kubernetes evolves

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 3.1 | Objects: spec and status | no | | | | |
| 3.2 | Names, namespaces, labels, annotations, selectors | no | | | | |
| 3.3 | Imperative, declarative and server-side apply | no | | | | |
| 3.4 | API groups, versions and discovery | no | | | | |
| 3.5 | Alpha, beta, GA and feature gates | no | | | | |
| 3.6 | Deprecation policy and API migrations | no | | | | |
| 3.7 | Finalizers, owner references, garbage collection | no | | | | |
| 3.8 | The request path | no | | | | |
| 3.9 | How Kubernetes changes | no | | | | |

## 04 Workloads

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 4.1 | The Pod | yes | 51/52 | 9/9 | kcna-mock q04, kcna-mock q06 | 7 |
| 4.2 | Multi-container Pods: init, sidecar, ephemeral | no | | | | |
| 4.3 | Probes, hooks and termination | no | | | | |
| 4.4 | ReplicaSets and Deployments | published | | | | |
| 4.5 | Deployment strategies | no | | | | |
| 4.6 | StatefulSets | no | | | | |
| 4.7 | DaemonSets and static Pods | no | | | | |
| 4.8 | Jobs and CronJobs | no | | | | |
| 4.9 | Disruptions and PodDisruptionBudgets | no | | | | |

## 05 Configuration and identity

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 5.1 | ConfigMaps | no | | | | |
| 5.2 | Secrets | no | | | | |
| 5.3 | Downward API and projected volumes | no | | | | |
| 5.4 | ServiceAccounts and tokens | no | | | | |
| 5.5 | kubeconfig, contexts and kuberc | no | | | | |

## 06 Networking I: the pod network, Services and DNS

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 6.1 | The Kubernetes network model and CNI | no | | | | |
| 6.2 | Services and EndpointSlices | no | | | | |
| 6.3 | kube-proxy: iptables, nftables, IPVS, eBPF | no | | | | |
| 6.4 | DNS and CoreDNS | no | | | | |
| 6.5 | Traffic locality | no | | | | |
| 6.6 | Debugging Service traffic | no | | | | |

## 07 Networking II: traffic in, out and between

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 7.1 | Ingress and Ingress controllers | no | | | | |
| 7.2 | Gateway API | no | | | | |
| 7.3 | TLS at the edge with cert-manager | no | | | | |
| 7.4 | NetworkPolicy | no | | | | |
| 7.5 | Service mesh and Pod-to-Pod encryption | no | | | | |
| 7.6 | Egress, multi-cluster and multi-network | no | | | | |
| 7.7 | eBPF networking and network observability | no | | | | |

## 08 Storage

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 8.1 | Volumes | no | | | | |
| 8.2 | PersistentVolumes and claims | no | | | | |
| 8.3 | StorageClasses and dynamic provisioning | no | | | | |
| 8.4 | CSI and the in-tree migration | no | | | | |
| 8.5 | Snapshots, expansion and populators | no | | | | |
| 8.6 | Running data on Kubernetes | no | | | | |

## 09 Resources

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 9.1 | Requests, limits and QoS classes | no | | | | |
| 9.2 | LimitRanges, ResourceQuotas and PID limits | no | | | | |
| 9.3 | In-place Pod resize | no | | | | |
| 9.4 | Pod-level resources | no | | | | |
| 9.5 | Node memory, swap and pressure | no | | | | |
| 9.6 | Resource managers and NUMA | no | | | | |
| 9.7 | Dynamic Resource Allocation | no | | | | |

## 10 Scheduling

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 10.1 | How kube-scheduler decides | no | | | | |
| 10.2 | Node and Pod affinity | no | | | | |
| 10.3 | Taints and tolerations | no | | | | |
| 10.4 | Topology spread constraints | no | | | | |
| 10.5 | Priority, preemption and eviction | no | | | | |
| 10.6 | Gang and workload-aware scheduling | no | | | | |

## 11 Scaling

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 11.1 | HorizontalPodAutoscaler | no | | | | |
| 11.2 | Scale to zero and event-driven scaling | no | | | | |
| 11.3 | Vertical scaling | no | | | | |
| 11.4 | Node autoscaling | no | | | | |
| 11.5 | Serverless on Kubernetes | no | | | | |

## 12 Security

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 12.1 | The 4Cs and the Kubernetes threat model | no | | | | |
| 12.2 | Authentication | no | | | | |
| 12.3 | Authorization and RBAC | yes | 42/48 | 6/7 | cka-mock-01 q08, ckad-mock-01 q30, kcna-mock q26 | 13 |
| 12.4 | Admission control and policy as code | no | | | | |
| 12.5 | Pod Security Standards and Admission | no | | | | |
| 12.6 | Hardening the Pod: securityContext, capabilities, seccomp, AppArmor, SELinux, user namespaces | no | | | | |
| 12.7 | Secrets done right | no | | | | |
| 12.8 | Isolation and multi-tenancy | no | | | | |
| 12.9 | Supply chain security | no | | | | |
| 12.10 | Runtime security, audit logs and detection | no | | | | |
| 12.11 | Cluster hardening and compliance | no | | | | |

## 13 Extending

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 13.1 | Custom resources and CRDs | no | | | | |
| 13.2 | Controllers and operators | no | | | | |
| 13.3 | API aggregation and webhooks | no | | | | |
| 13.4 | The plug-in interfaces, together | no | | | | |
| 13.5 | Platform APIs | no | | | | |

## 14 Operations

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 14.1 | Preparing nodes | no | | | | |
| 14.2 | Building a cluster with kubeadm | no | | | | |
| 14.3 | Upgrading a cluster | no | | | | |
| 14.4 | etcd backup and restore | no | | | | |
| 14.5 | Certificates and cluster PKI | no | | | | |
| 14.6 | Troubleshooting nodes and the control plane | no | | | | |
| 14.7 | Troubleshooting applications | no | | | | |
| 14.8 | Distributions, managed services and conformance | no | | | | |
| 14.9 | Windows nodes (optional) | no | | | | |

## 15 Observability

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 15.1 | Logs | no | | | | |
| 15.2 | Metrics | no | | | | |
| 15.3 | Traces and OpenTelemetry | no | | | | |
| 15.4 | Events, conditions and health | no | | | | |
| 15.5 | Alerts, SLOs and platform KPIs | no | | | | |

## 16 Delivery and platform engineering

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 16.1 | Helm | no | | | | |
| 16.2 | Kustomize | no | | | | |
| 16.3 | CI/CD pipelines for Kubernetes | no | | | | |
| 16.4 | GitOps | no | | | | |
| 16.5 | Progressive delivery | no | | | | |
| 16.6 | Platform engineering and developer portals | no | | | | |

## 17 The cloud native ecosystem

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 17.1 | What "cloud native" means | no | | | | |
| 17.2 | How the CNCF works | no | | | | |
| 17.3 | Project maturity: Sandbox, Incubating, Graduated, Archived | no | | | | |
| 17.4 | How Kubernetes governs itself | no | | | | |
| 17.5 | Adoption by the numbers | no | | | | |
| 17.6 | Certifications and the Kubestronaut path | no | | | | |

## 18 Architecture patterns

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 18.1 | Loosely coupled services | no | | | | |
| 18.2 | Multi-container patterns | no | | | | |
| 18.3 | Designing for failure | no | | | | |
| 18.4 | Multi-tenancy patterns | no | | | | |
| 18.5 | Multi-cluster, edge and VMs | no | | | | |
| 18.6 | Event-driven architectures | no | | | | |
| 18.7 | Cost and sustainability | no | | | | |

## 19 AI workloads on Kubernetes

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 19.1 | Why AI reshaped Kubernetes | no | | | | |
| 19.2 | GPUs the device-plugin way | no | | | | |
| 19.3 | GPUs the DRA way | no | | | | |
| 19.4 | Training at scale | no | | | | |
| 19.5 | Serving models | no | | | | |
| 19.6 | Model-aware routing | no | | | | |
| 19.7 | Models as OCI artifacts | no | | | | |
| 19.8 | AI conformance and the AI community | no | | | | |

## 20 Operating Kubernetes with AI agents

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 20.1 | Agents and MCP: how a model reaches a cluster | no | | | | |
| 20.2 | The guardrail model | no | | | | |
| 20.3 | Prompt injection through the cluster | no | | | | |
| 20.4 | Cloud vendor agents | no | | | | |
| 20.5 | Open-source CLIs and servers | no | | | | |
| 20.6 | CNCF agent projects and Agent Sandbox | no | | | | |
| 20.7 | Lab design: a read-only diagnosis agent | no | | | | |

## Open questions

- **0.1**: The os count is 1 at shared-server and 3 at one-each, and the scene shows it, but no cited page says a physical server carries one operating system. Decide whether the count stays on the stage for those steps.
- **0.1**: The recap says the next lesson looks at isolating processes inside one operating system. This describes the course (lesson 0.2 is "chroot, jails and zones"), not a world fact, so it has no claim. Confirm the wording.
- **0.1**: scene.md asks for two NEW box kinds, `app` (a plain process outside Kubernetes) and `os` (an operating system layer); no icon is new. The artist may reuse `app` with a different sticker for `os`. Decide whether to add them to BOX_KINDS.
- **0.1**: The 10 to 50 percent figure comes from the paper's Figure 1, which covers more than 5,000 Google servers over six months. The step says only that the paper reports it for servers. Decide whether the text should say it describes Google's fleet.
- **4.1**: maturity of v1 Pod: no primary page found that states the stage GA or a since version. The since value was removed and the stage GA is kept without a source. Find a page that states it, or decide what the maturity entry should say. lesson.yaml still requires a since field in the published shape (defineLesson), so it is empty here.
- **4.1**: The KCNA curriculum PDF lists only the heading Kubernetes Core Concepts under Kubernetes Fundamentals (44%); it does not name the Pod. The exam mapping is inferred, the PDF carries no version marker, and the source url uses the stale branch name master (it redirects to main). Decide whether to keep the mapping and update the url.
- **4.1**: The Pod (v1) API reference says of the Unknown phase: 'Deprecated: It isn't being set since 2015', while the Pod Lifecycle page still lists it. The note in step conditions teaches Unknown without this caveat. Decide whether to add it.
- **4.1**: practice.yaml titles 'What a Pod is' and 'What the Pending phase means' do not exist in kcna-mock/exam.yaml, which has no title field. The ids q04 and q06 and the domain match (q04 asks 'Which statement best describes a Pod in Kubernetes?'; q06 'A newly created Pod is reported with the phase Pending'). Decide on the titles.
- **4.1**: scene.md asks for a NEW icon `vol` (volume, from the upstream community icon set) and a builder option for a large open Pod (4 by 3 tiles) that holds containers. No new box kind is needed. The course author must decide on both.
- **4.1**: practice.yaml ownCluster commands omit -n and differences says both clusters run Pods through the kubelet and containerd; the containerd statement has no cited source, as the nodeBand label did. Decide whether to keep it.
- **4.1**: The verifiers found that the manifest has 24 lines and codeComments key 25 points at a missing line; the file has 25 lines (emptyDir: {} is line 25), so no change was made. Confirm.
- **12.3**: K3s Node and RBAC default: the K3s page is for its v1.29-v1.32 line, and the cluster verifier could not see the K3s apiserver flags. Keep the hedged sentence, or find a K3s page for the current line?
- **12.3**: The Role-only state (Role present, no binding) was not isolated on the cluster; the 'still denied' sentence rests on the pre-apply no. Accept, or run it separately?
- **12.3**: No cluster test shows the absence of a deny rule; only the docs confirm it. Accept the docs as enough?
- **12.3**: The escalate and bind verbs in the reuse note were not exercised on a cluster, only a plain Forbidden. Accept the docs as enough?
- **12.3**: The Subject and RoleRef field names in the RoleBinding API reference were not confirmed on the page (the fetch was truncated). Re-check?
- **12.3**: The 'of the 2 namespaces in the diagram' formula describes the example only; no source applies. Accept?
- **12.3**: Step clusterrole has no manifest line to highlight (the manifest has no ClusterRole), so its lines list is empty. Confirm that is acceptable, or add a ClusterRole to the manifest.
- **12.3**: scene.md asks for NEW box kinds control-plane, namespace, identity and access, and NEW icons api, sa, role, rb and c-role. The course author must approve them.
- **12.3**: Steps denied and binding use the identical command; the first answers no only before the manifest is applied. Confirm the presentation order keeps the manifest after step denied.
- **12.3**: practice.yaml now lists kcna-mock q26 on the cluster verifier's finding. exam.yaml gives it no title, so the title is the question text. Choose a title.
- **12.3**: ckad-mock-01 q30 fits per the cluster verifier; the docs verifier did not read its task text. Confirm.
- **12.3**: The docs verifier flagged close paraphrase of the documentation in steps.denied.note, steps.clusterrole.body.2, steps.reuse.note and steps.binding.body.2. Rewrite further?
- **12.3**: The docs verifier's replacement for the reuse claim ('One ClusterRole can serve many namespaces through separate RoleBindings') was not found as a sentence on the RBAC page, so it was not added. Say whether to add it with a source.
