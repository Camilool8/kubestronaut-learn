# Content status

Generated from the packages in `content/lessons/` by `tests/unit/content-drafts.test.ts`. Do not edit by hand:
run `UPDATE_STATUS=1 pnpm vitest run tests/unit/content-drafts.test.ts`.

- **Docs**: claims an independent checker confirmed against the cited page, out of all claims (a corrected claim counts once it is fixed and confirmed).
- **Cluster**: commands run with their output recorded, out of all commands. The rest are unverified.
- **Simulator**: the bank questions that test the lesson, or `own cluster` when the practice note carries commands instead.

66 of 148 lessons drafted.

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
