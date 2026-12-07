# Content status

Generated from the packages in `content/lessons/` by `tests/unit/content-drafts.test.ts`. Do not edit by hand:
run `UPDATE_STATUS=1 pnpm vitest run tests/unit/content-drafts.test.ts`.

- **Docs**: claims an independent checker confirmed against the cited page, out of all claims (a corrected claim counts once it is fixed and confirmed).
- **Cluster**: commands run with their output recorded, out of all commands. The rest are unverified.
- **Simulator**: the bank questions that test the lesson, or `own cluster` when the practice note carries commands instead.

147 of 148 lessons drafted.

## 00 Why any of this exists

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 0.1 | One app per server, then VMs | yes | 22/22 | none | nothing to run |  |
| 0.2 | chroot, jails and zones | yes | 22/22 | none | nothing to run |  |
| 0.3 | Google's "containers" become cgroups; namespaces; LXC | yes | 26/26 | none | nothing to run |  |
| 0.4 | Docker makes containers usable | yes | 25/25 | none | nothing to run |  |
| 0.5 | Borg and Omega | yes | 32/32 | none | nothing to run |  |
| 0.6 | Kubernetes is born | yes | 23/23 | none | nothing to run |  |
| 0.7 | The CNCF: a neutral home | yes | 34/34 | none | kcna-mock q59, kcna-mock q72, kcna-mock q73, kcna-mock q74, kcna-mock q78 |  |
| 0.8 | The orchestration wars, and Docker after them | yes | 28/28 | none | nothing to run |  |
| 0.9 | Standards make the layers swappable: OCI, CRI, CNI, CSI | yes | 29/29 | 4/4 | kcna-mock q29, kcna-mock q30, kcna-mock q60 |  |
| 0.10 | containerd, CRI-O and the dockershim story | yes | 30/30 | 3/3 | kcna-mock q30 |  |
| 0.11 | Ten years on: the core shrinks, the edges grow | yes | 30/30 | 5/5 | own cluster |  |

## 01 Containers

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 1.1 | What a container really is | yes | 48/48 | 13/15 | kcna-mock q28 |  |
| 1.2 | Images, layers, tags and digests | yes | 47/47 | 11/11 | kcna-mock q95 |  |
| 1.3 | Building small, safe images | yes | 59/59 | 6/7 | ckad-mock-01 q09, kcna-mock q65 |  |
| 1.4 | Registries and distribution | yes | 37/37 | 8/9 | kcna-mock q48, kcna-mock q64, ckad-mock-01 q26, ckad-mock-01 q28 |  |
| 1.5 | Runtimes on the node | yes | 49/49 | 7/7 | kcna-mock q30 |  |
| 1.6 | cgroup v2 and the end of v1 | yes | 43/43 | 10/11 | own cluster |  |

## 02 The cluster

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 2.1 | Anatomy of a cluster | yes | 45/45 | 7/7 | kcna-mock q01, kcna-mock q02, kcna-mock q03 |  |
| 2.2 | The reconciliation loop | yes | 44/44 | 7/7 | kcna-mock q13, kcna-mock q27 |  |
| 2.3 | etcd, the source of truth | yes | 56/56 | 9/9 | kcna-mock q01, kcna-mock q96 |  |
| 2.4 | The API server and its watchers | yes | 38/38 | 11/11 | kcna-mock q01, kcna-mock q02 |  |
| 2.5 | Scheduler, controller manager, cloud controller manager | yes | 49/49 | 8/8 | kcna-mock q25, kcna-mock q21, kcna-mock q41, kcna-mock q62, ckad-mock-01 q41 |  |
| 2.6 | The node | yes | 43/43 | 11/13 | kcna-mock q02, kcna-mock q35, cka-mock-01 q07 |  |
| 2.7 | A highly available control plane | yes | 46/46 | 7/9 | own cluster |  |

## 03 The API and how Kubernetes evolves

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 3.1 | Objects: spec and status | yes | 47/47 | 8/8 | own cluster |  |
| 3.2 | Names, namespaces, labels, annotations, selectors | yes | 50/50 | 7/7 | kcna-mock q12, kcna-mock q86, kcna-mock q88, kcna-mock q11 |  |
| 3.3 | Imperative, declarative and server-side apply | yes | 46/46 | 10/10 | kcna-mock q22, kcna-mock q92 |  |
| 3.4 | API groups, versions and discovery | yes | 50/50 | 16/16 | ckad-mock-01 q29, cka-mock-01 q11 |  |
| 3.5 | Alpha, beta, GA and feature gates | yes | 33/33 | 6/6 | own cluster |  |
| 3.6 | Deprecation policy and API migrations | yes | 58/58 | 11/11 | ckad-mock-01 q18 |  |
| 3.7 | Finalizers, owner references, garbage collection | yes | 38/38 | 8/8 | own cluster |  |
| 3.8 | The request path | yes | 47/47 | 12/12 | own cluster |  |
| 3.9 | How Kubernetes changes | yes | 40/40 | 6/6 | own cluster |  |

## 04 Workloads

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 4.1 | The Pod | yes | 51/52 | 9/9 | kcna-mock q04, kcna-mock q06 | 7 |
| 4.2 | Multi-container Pods: init, sidecar, ephemeral | yes | 45/45 | 20/20 | ckad-mock-01 q05, ckad-mock-01 q25, cka-mock-01 q19, kcna-mock q91, kcna-mock q05, kcna-mock q85 |  |
| 4.3 | Probes, hooks and termination | yes | 45/45 | 8/8 | ckad-mock-01 q16, ckad-mock-01 q43, kcna-mock q94, kcna-mock q31, kcna-mock q42 |  |
| 4.4 | ReplicaSets and Deployments | published | | | | |
| 4.5 | Deployment strategies | yes | 41/41 | 9/9 | ckad-mock-01 q23, ckad-mock-01 q33, kcna-mock q52, kcna-mock q51, kcna-mock q84 |  |
| 4.6 | StatefulSets | yes | 51/51 | 9/9 | ckad-mock-01 q39, ckad-mock-01 q40, kcna-mock q10, kcna-mock q70 |  |
| 4.7 | DaemonSets and static Pods | yes | 51/51 | 11/11 | kcna-mock q08, kcna-mock q90, cka-mock-01 q05 |  |
| 4.8 | Jobs and CronJobs | yes | 50/50 | 10/10 | ckad-mock-01 q04, ckad-mock-01 q44, kcna-mock q09 |  |
| 4.9 | Disruptions and PodDisruptionBudgets | yes | 43/43 | 8/10 | own cluster |  |

## 05 Configuration and identity

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 5.1 | ConfigMaps | yes | 44/44 | 8/8 | ckad-mock-01 q06, ckad-mock-01 q32, kcna-mock q17 |  |
| 5.2 | Secrets | yes | 36/36 | 10/10 | ckad-mock-01 q14, kcna-mock q18, kcna-mock q87 |  |
| 5.3 | Downward API and projected volumes | yes | 37/37 | 8/8 | own cluster |  |
| 5.4 | ServiceAccounts and tokens | yes | 41/41 | 8/8 | ckad-mock-01 q15 |  |
| 5.5 | kubeconfig, contexts and kuberc | yes | 38/38 | 8/8 | kcna-mock q23 |  |

## 06 Networking I: the pod network, Services and DNS

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 6.1 | The Kubernetes network model and CNI | yes | 35/35 | 9/9 | kcna-mock q33, kcna-mock q32 |  |
| 6.2 | Services and EndpointSlices | yes | 46/46 | 9/9 | cka-mock-01 q03, cka-mock-01 q17, ckad-mock-01 q19, ckad-mock-01 q20, kcna-mock q14, kcna-mock q15, kcna-mock q67 |  |
| 6.3 | kube-proxy: iptables, nftables, IPVS, eBPF | yes | 49/49 | 9/9 | kcna-mock q35 |  |
| 6.4 | DNS and CoreDNS | yes | 58/58 | 11/11 | cka-mock-01 q04, kcna-mock q16 |  |
| 6.5 | Traffic locality | yes | 33/33 | 9/9 | own cluster |  |
| 6.6 | Debugging Service traffic | yes | 32/32 | 13/13 | cka-mock-01 q03, ckad-mock-01 q19, kcna-mock q67, kcna-mock q42, kcna-mock q71 |  |

## 07 Networking II: traffic in, out and between

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 7.1 | Ingress and Ingress controllers | yes | 40/40 | 13/14 | ckad-mock-01 q08, cka-mock-01 q18, ckad-mock-01 q37, kcna-mock q68 |  |
| 7.2 | Gateway API | yes | 56/56 | 9/10 | cka-mock-01 q14 |  |
| 7.3 | TLS at the edge with cert-manager | yes | 52/52 | 8/9 | ckad-mock-01 q37 |  |
| 7.4 | NetworkPolicy | yes | 46/46 | 7/7 | cka-mock-01 q16, ckad-mock-01 q03, ckad-mock-01 q38, kcna-mock q37, kcna-mock q61, kcna-mock q71 |  |
| 7.5 | Service mesh and Pod-to-Pod encryption | yes | 30/30 | none | nothing to run |  |
| 7.6 | Egress, multi-cluster and multi-network | yes | 40/40 | 10/10 | own cluster |  |
| 7.7 | eBPF networking and network observability | yes | 27/27 | none | nothing to run |  |

## 08 Storage

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 8.1 | Volumes | yes | 53/53 | 9/9 | own cluster |  |
| 8.2 | PersistentVolumes and claims | yes | 42/42 | 8/8 | cka-mock-01 q24, ckad-mock-01 q10, kcna-mock q19, kcna-mock q63 |  |
| 8.3 | StorageClasses and dynamic provisioning | yes | 42/42 | 9/9 | cka-mock-01 q25, kcna-mock q20, kcna-mock q63 |  |
| 8.4 | CSI and the in-tree migration | yes | 47/47 | 13/13 | kcna-mock q60 |  |
| 8.5 | Snapshots, expansion and populators | yes | 34/34 | 16/17 | own cluster |  |
| 8.6 | Running data on Kubernetes | yes | 27/27 | none | nothing to run |  |

## 09 Resources

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 9.1 | Requests, limits and QoS classes | yes | 56/56 | 7/7 | kcna-mock q41, kcna-mock q62, kcna-mock q69, kcna-mock q25 |  |
| 9.2 | LimitRanges, ResourceQuotas and PID limits | yes | 34/34 | 7/7 | ckad-mock-01 q27, ckad-mock-01 q01 |  |
| 9.3 | In-place Pod resize | yes | 41/41 | 7/7 | own cluster |  |
| 9.4 | Pod-level resources | yes | 37/37 | 6/6 | own cluster |  |
| 9.5 | Node memory, swap and pressure | yes | 54/54 | 10/10 | own cluster |  |
| 9.6 | Resource managers and NUMA | yes | 43/43 | 4/4 | own cluster |  |
| 9.7 | Dynamic Resource Allocation | yes | 45/45 | 17/17 | own cluster |  |

## 10 Scheduling

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 10.1 | How kube-scheduler decides | yes | 50/50 | 11/11 | kcna-mock q25, kcna-mock q21, kcna-mock q41, kcna-mock q62 |  |
| 10.2 | Node and Pod affinity | yes | 42/42 | 6/6 | cka-mock-01 q21 |  |
| 10.3 | Taints and tolerations | yes | 40/40 | 6/7 | cka-mock-01 q21, kcna-mock q93 |  |
| 10.4 | Topology spread constraints | yes | 39/39 | 7/7 | own cluster |  |
| 10.5 | Priority, preemption and eviction | yes | 41/41 | 14/14 | cka-mock-01 q22 |  |
| 10.6 | Gang and workload-aware scheduling | yes | 34/34 | 5/5 | own cluster |  |

## 11 Scaling

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 11.1 | HorizontalPodAutoscaler | yes | 43/43 | 8/8 | cka-mock-01 q20, kcna-mock q39 |  |
| 11.2 | Scale to zero and event-driven scaling | yes | 50/50 | 6/7 | own cluster |  |
| 11.3 | Vertical scaling | yes | 38/38 | 5/6 | own cluster |  |
| 11.4 | Node autoscaling | yes | 40/40 | none | kcna-mock q40 |  |
| 11.5 | Serverless on Kubernetes | yes | 42/42 | 6/7 | kcna-mock q58 |  |

## 12 Security

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 12.1 | The 4Cs and the Kubernetes threat model | yes | 30/30 | none | nothing to run |  |
| 12.2 | Authentication | yes | 41/41 | 18/18 | own cluster |  |
| 12.3 | Authorization and RBAC | yes | 45/45 | 7/7 | cka-mock-01 q08, ckad-mock-01 q30, kcna-mock q26 |  |
| 12.4 | Admission control and policy as code | yes | 42/42 | 7/7 | own cluster |  |
| 12.5 | Pod Security Standards and Admission | yes | 44/44 | 11/11 | own cluster |  |
| 12.6 | Hardening the Pod: securityContext, capabilities, seccomp, AppArmor, SELinux, user namespaces | yes | 51/51 | 11/11 | ckad-mock-01 q07, ckad-mock-01 q24, kcna-mock q36, kcna-mock q65 |  |
| 12.7 | Secrets done right | yes | 44/44 | 4/4 | kcna-mock q18 |  |
| 12.8 | Isolation and multi-tenancy | yes | 40/40 | 5/5 | own cluster |  |
| 12.9 | Supply chain security | yes | 36/36 | 4/6 | kcna-mock q38 |  |
| 12.10 | Runtime security, audit logs and detection | yes | 37/37 | 5/5 | own cluster |  |
| 12.11 | Cluster hardening and compliance | yes | 26/26 | 6/7 | own cluster |  |

## 13 Extending

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 13.1 | Custom resources and CRDs | yes | 53/53 | 10/10 | ckad-mock-01 q29, cka-mock-01 q11, kcna-mock q24 |  |
| 13.2 | Controllers and operators | yes | 48/48 | 9/10 | own cluster |  |
| 13.3 | API aggregation and webhooks | yes | 43/43 | 13/13 | own cluster |  |
| 13.4 | The plug-in interfaces, together | yes | 48/48 | 18/18 | kcna-mock q30, kcna-mock q32, kcna-mock q60 |  |
| 13.5 | Platform APIs | yes | 31/31 | none | nothing to run |  |

## 14 Operations

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 14.1 | Preparing nodes | yes | 41/41 | 16/16 | own cluster |  |
| 14.2 | Building a cluster with kubeadm | yes | 52/52 | 7/9 | cka-mock-01 q12 |  |
| 14.3 | Upgrading a cluster | yes | 40/40 | 4/5 | cka-mock-01 q13, cka-mock-01 q06 |  |
| 14.4 | etcd backup and restore | yes | 44/44 | 9/9 | cka-mock-01 q26, kcna-mock q96 |  |
| 14.5 | Certificates and cluster PKI | yes | 48/48 | 11/12 | own cluster |  |
| 14.6 | Troubleshooting nodes and the control plane | yes | 34/34 | 7/8 | cka-mock-01 q07, cka-mock-01 q05 |  |
| 14.7 | Troubleshooting applications | yes | 37/37 | 16/16 | cka-mock-01 q02, ckad-mock-01 q17, ckad-mock-01 q41, cka-mock-01 q03, ckad-mock-01 q19, kcna-mock q66 |  |
| 14.8 | Distributions, managed services and conformance | yes | 25/25 | 4/4 | own cluster |  |
| 14.9 | Windows nodes (optional) | yes | 31/31 | 10/10 | own cluster |  |

## 15 Observability

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 15.1 | Logs | yes | 53/53 | 13/13 | ckad-mock-01 q05, cka-mock-01 q19 |  |
| 15.2 | Metrics | yes | 48/48 | 6/6 | kcna-mock q55, kcna-mock q54 |  |
| 15.3 | Traces and OpenTelemetry | yes | 30/30 | none | kcna-mock q54 |  |
| 15.4 | Events, conditions and health | yes | 43/43 | 9/9 | ckad-mock-01 q43, ckad-mock-01 q41 |  |
| 15.5 | Alerts, SLOs and platform KPIs | yes | 38/38 | 0/2 | kcna-mock q56 |  |

## 16 Delivery and platform engineering

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 16.1 | Helm | yes | 78/78 | 9/9 | ckad-mock-01 q11, ckad-mock-01 q34, cka-mock-01 q09, kcna-mock q82, kcna-mock q49 |  |
| 16.2 | Kustomize | yes | 47/47 | 7/7 | cka-mock-01 q10, ckad-mock-01 q13, ckad-mock-01 q35, kcna-mock q50 |  |
| 16.3 | CI/CD pipelines for Kubernetes | yes | 25/25 | 6/6 | kcna-mock q47, kcna-mock q48, kcna-mock q81 |  |
| 16.4 | GitOps | yes | 63/63 | 7/8 | kcna-mock q44, kcna-mock q45, kcna-mock q46, kcna-mock q80 |  |
| 16.5 | Progressive delivery | yes | 41/41 | 5/6 | kcna-mock q51, kcna-mock q84, kcna-mock q52 |  |
| 16.6 | Platform engineering and developer portals | yes | 23/23 | none | nothing to run |  |

## 17 The cloud native ecosystem

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 17.1 | What "cloud native" means | yes | 32/32 | none | nothing to run |  |
| 17.2 | How the CNCF works | yes | 28/28 | none | kcna-mock q72, kcna-mock q74, kcna-mock q78, kcna-mock q76 |  |
| 17.3 | Project maturity: Sandbox, Incubating, Graduated, Archived | yes | 41/41 | none | kcna-mock q59 |  |
| 17.4 | How Kubernetes governs itself | yes | 27/27 | none | nothing to run |  |
| 17.5 | Adoption by the numbers | yes | 38/38 | none | nothing to run |  |
| 17.6 | Certifications and the Kubestronaut path | yes | 38/38 | none | nothing to run |  |

## 18 Architecture patterns

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 18.1 | Loosely coupled services | yes | 35/35 | none | kcna-mock q79 |  |
| 18.2 | Multi-container patterns | yes | 45/45 | 7/7 | ckad-mock-01 q21, ckad-mock-01 q22, ckad-mock-01 q05, kcna-mock q05, kcna-mock q91 |  |
| 18.3 | Designing for failure | yes | 43/43 | 9/9 | kcna-mock q79 |  |
| 18.4 | Multi-tenancy patterns | yes | 33/33 | 14/14 | own cluster |  |
| 18.5 | Multi-cluster, edge and VMs | yes | 37/37 | none | nothing to run |  |
| 18.6 | Event-driven architectures | yes | 43/43 | none | nothing to run |  |
| 18.7 | Cost and sustainability | yes | 29/29 | 4/4 | own cluster |  |

## 19 AI workloads on Kubernetes

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 19.1 | Why AI reshaped Kubernetes | yes | 25/25 | none | nothing to run |  |
| 19.2 | GPUs the device-plugin way | yes | 44/44 | 5/5 | own cluster |  |
| 19.3 | GPUs the DRA way | yes | 50/50 | 13/15 | own cluster |  |
| 19.4 | Training at scale | yes | 55/55 | 6/7 | own cluster |  |
| 19.5 | Serving models | yes | 54/54 | 10/12 | own cluster |  |
| 19.6 | Model-aware routing | yes | 38/38 | 7/9 | own cluster |  |
| 19.7 | Models as OCI artifacts | yes | 40/40 | 12/12 | own cluster |  |
| 19.8 | AI conformance and the AI community | yes | 62/62 | none | nothing to run |  |

## 20 Operating Kubernetes with AI agents

| Lesson | Title | Drafted | Docs | Cluster | Simulator | Open |
|---|---|---|---|---|---|---|
| 20.1 | Agents and MCP: how a model reaches a cluster | yes | 46/46 | none | nothing to run |  |
| 20.2 | The guardrail model | yes | 58/58 | 15/15 | own cluster |  |
| 20.3 | Prompt injection through the cluster | yes | 43/43 | 18/18 | own cluster |  |
| 20.4 | Cloud vendor agents | yes | 44/44 | none | nothing to run |  |
| 20.5 | Open-source CLIs and servers | yes | 33/33 | none | nothing to run |  |
| 20.6 | CNCF agent projects and Agent Sandbox | yes | 37/37 | 8/10 | own cluster |  |
| 20.7 | Lab design: a read-only diagnosis agent | yes | 48/48 | 7/8 | own cluster |  |

## Open questions

- **4.1**: maturity of v1 Pod: no primary page found that states the stage GA or a since version. The since value was removed and the stage GA is kept without a source. Find a page that states it, or decide what the maturity entry should say. lesson.yaml still requires a since field in the published shape (defineLesson), so it is empty here.
- **4.1**: The KCNA curriculum PDF lists only the heading Kubernetes Core Concepts under Kubernetes Fundamentals (44%); it does not name the Pod. The exam mapping is inferred, the PDF carries no version marker, and the source url uses the stale branch name master (it redirects to main). Decide whether to keep the mapping and update the url.
- **4.1**: The Pod (v1) API reference says of the Unknown phase: 'Deprecated: It isn't being set since 2015', while the Pod Lifecycle page still lists it. The note in step conditions teaches Unknown without this caveat. Decide whether to add it.
- **4.1**: practice.yaml titles 'What a Pod is' and 'What the Pending phase means' do not exist in kcna-mock/exam.yaml, which has no title field. The ids q04 and q06 and the domain match (q04 asks 'Which statement best describes a Pod in Kubernetes?'; q06 'A newly created Pod is reported with the phase Pending'). Decide on the titles.
- **4.1**: scene.md asks for a NEW icon `vol` (volume, from the upstream community icon set) and a builder option for a large open Pod (4 by 3 tiles) that holds containers. No new box kind is needed. The course author must decide on both.
- **4.1**: practice.yaml ownCluster commands omit -n and differences says both clusters run Pods through the kubelet and containerd; the containerd statement has no cited source, as the nodeBand label did. Decide whether to keep it.
- **4.1**: The verifiers found that the manifest has 24 lines and codeComments key 25 points at a missing line; the file has 25 lines (emptyDir: {} is line 25), so no change was made. Confirm.
