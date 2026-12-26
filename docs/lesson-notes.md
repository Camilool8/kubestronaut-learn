# Lesson notes

Early planning notes for eight lessons, all built since: the teaching move each scene should make, what to avoid, and
the pages to cite. The lessons themselves are the current state; these notes are kept for reference. They come from comparing the official
[Kubernetes Basics tutorial](https://kubernetes.io/docs/tutorials/kubernetes-basics/) diagrams with our format
(2026-11-25). Shapes and colours follow `docs/visual-vocabulary.md`. Every claim still needs its source checked
when the lesson is written; the links below are starting points, not citations.

Lesson 4.4 already does what these notes ask for its topic: the rolling update animates, the Service sends
traffic only to ready Pods, and every new Pod gets its own address.

## 1.5 Runtimes on the node

- **Teaching move**: the chain kubelet → CRI → containerd or CRI-O → runc, one hop per step, ending with a Pod's
  containers running.
- **Avoid**: "Docker" as the runtime on a node. The Basics tutorial diagrams still show it; dockershim was removed in
  Kubernetes 1.24. Say what changed and why images built with Docker still run.
- **Start from**: [Container Runtime Interface](https://kubernetes.io/docs/concepts/architecture/cri/),
  [Container runtimes](https://kubernetes.io/docs/setup/production-environment/container-runtimes/),
  [Dockershim removal FAQ](https://kubernetes.io/blog/2022/02/17/dockershim-faq/),
  [RuntimeClass](https://kubernetes.io/docs/concepts/containers/runtime-class/).

## 2.1 Anatomy of a cluster

- **Teaching move**: control plane and nodes on one floor, then the API server lit as the hub: every arrow goes
  through it (the components diagram's best idea). Add-ons last.
- **Scene**: the control plane plate in the middle, nodes around it, each node with its runtime band.
- **Start from**: [Kubernetes components](https://kubernetes.io/docs/concepts/overview/components/),
  [Create a cluster (Basics module 1)](https://kubernetes.io/docs/tutorials/kubernetes-basics/create-cluster/cluster-intro/).

## 2.4 The API server and its watchers

- **Teaching move**: the hub from 2.1 again, now showing that the scheduler, controllers and kubelets are clients
  that watch the API server. Nothing talks to etcd except the API server.
- **Start from**: [Kubernetes components](https://kubernetes.io/docs/concepts/overview/components/),
  [The Kubernetes API](https://kubernetes.io/docs/concepts/overview/kubernetes-api/),
  [Controllers](https://kubernetes.io/docs/concepts/architecture/controller/).

## 2.6 The node

- **Teaching move**: a node plate holding Pods, with the band along its edge naming the kubelet and the container
  runtime (from the Basics "Nodes overview" diagram), plus kube-proxy and the heartbeat to the API server.
- **Avoid**: the Basics diagram's "Docker" band label (see 1.5).
- **Start from**: [Nodes](https://kubernetes.io/docs/concepts/architecture/nodes/),
  [Viewing Pods and Nodes (Basics module 3)](https://kubernetes.io/docs/tutorials/kubernetes-basics/explore/explore-intro/).

## 3.2 Names, namespaces, labels, annotations, selectors

- **Teaching move**: the Basics module 4 idea, animated. Label chips on each Pod, a selector chip, the matching Pods
  light up, and one Pod with a different label stays dark. Then change a label and watch it leave the set.
- **Link forward**: the same selector is what a Deployment's ReplicaSet and a Service use (4.4 shows both).
- **Start from**: [Labels and Selectors](https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/),
  [Using a Service to Expose Your App (Basics module 4)](https://kubernetes.io/docs/tutorials/kubernetes-basics/expose/expose-intro/).

## 4.1 The Pod

- **Teaching move**: Pods that grow one piece at a time, as in the Basics "Pods overview": one container; a
  container and a volume; several containers sharing the Pod's one IP address and its volumes.
- **Scene**: containers as teal cubes inside the Pod box, a volume as a cylinder, the Pod's address on its
  sticker.
- **Start from**: [Pods](https://kubernetes.io/docs/concepts/workloads/pods/),
  [Volumes](https://kubernetes.io/docs/concepts/storage/volumes/),
  [Cluster networking](https://kubernetes.io/docs/concepts/cluster-administration/networking/).

## 4.2 Multi-container Pods: init, sidecar, ephemeral

- **Teaching move**: start from 4.1's multi-container Pod, then show the order: init containers run to completion
  one by one, sidecars start and keep running, the app container starts last.
- **Start from**: [Init containers](https://kubernetes.io/docs/concepts/workloads/pods/init-containers/),
  [Sidecar containers](https://kubernetes.io/docs/concepts/workloads/pods/sidecar-containers/).

## 6.2 Services and EndpointSlices

- **Teaching move**: the Service from 4.4, in depth. Its dashed orange outline spans Pods on several nodes (a
  Service belongs to no single node). Show the EndpointSlice as its own object listing each Pod with its
  `ready`, `serving` and `terminating` conditions, and traffic following `ready`.
- **Worth showing, once its scope is checked**: the EndpointSlices page says proxies may route to endpoints that
  are both serving and terminating when all available endpoints are terminating, so traffic is not lost during a
  rollout. The kube-proxy documentation describes this fallback for the `Local` traffic policy; confirm which
  policies it applies to before writing the step.
- **Accuracy**: a terminating Pod stops getting new traffic once the proxies see its endpoint change, not at the
  same instant; existing connections can continue (see "Termination of Pods" in
  [Pod Lifecycle](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/)).
- **Start from**: [Service](https://kubernetes.io/docs/concepts/services-networking/service/),
  [EndpointSlices](https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/),
  [Performing a Rolling Update (Basics module 6)](https://kubernetes.io/docs/tutorials/kubernetes-basics/update/update-intro/).
