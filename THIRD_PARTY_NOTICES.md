# Third-party notices

## IBM Plex Sans and IBM Plex Mono

Self-hosted through the `@fontsource/ibm-plex-sans` and `@fontsource/ibm-plex-mono` packages, unmodified.
Copyright IBM Corp., with Reserved Font Name "Plex". Licensed under the SIL Open Font License 1.1 (OFL-1.1): https://openfontlicense.org/

## Kubernetes community icons

- Work: Kubernetes community icons, the unlabeled variants where upstream has them. Resource icons: Pod, ReplicaSet, Deployment, Service, DaemonSet, StatefulSet, Job, CronJob, ConfigMap, Secret, PersistentVolumeClaim, PersistentVolume, StorageClass, Ingress, Namespace, Volume, ServiceAccount, Role, ClusterRole, RoleBinding and HorizontalPodAutoscaler. Infrastructure component icons: Node, Control plane and etcd. Control plane and node component icons, which upstream has only in the labeled variant: API server, Scheduler, Controller manager, Cloud controller manager, kubelet and kube-proxy.
- Author: The Kubernetes Authors.
- Source: https://github.com/kubernetes/community at commit `a620d469b204a55912856084eae1f92a299b4852` (2026-11-18), from three folders: `icons/svg/resources/unlabeled/` (the resource icons), `icons/svg/infrastructure_components/unlabeled/` (Node, Control plane, etcd) and `icons/svg/control_plane_components/labeled/` (the six component icons).
- Licence used here: Apache-2.0. The upstream repository's `LICENSE` at that commit is the Apache License, Version 2.0, and its `icons/README.md` offers the icon set under a choice of Apache-2.0 or CC-BY-4.0; this project uses Apache-2.0. The upstream repository has no `NOTICE` file. The licence text is in `LICENSE`.
- Copies: the original files are vendored unaltered in `public/icons/k8s/`, under the upstream file names (`pod.svg`, `rs.svg`, `deploy.svg`, `svc.svg`, `ds.svg`, `sts.svg`, `job.svg`, `cronjob.svg`, `cm.svg`, `secret.svg`, `pvc.svg`, `pv.svg`, `sc.svg`, `ing.svg`, `ns.svg`, `node.svg`, `vol.svg`, `sa.svg`, `role.svg`, `c-role.svg`, `rb.svg`, `hpa.svg`, `control-plane.svg`, `etcd.svg`, `api.svg`, `sched.svg`, `c-m.svg`, `c-c-m.svg`, `kubelet.svg`, `k-proxy.svg`). `tests/unit/icons.test.ts` checks that each file's git blob id equals the upstream file's.
- Changes: the copies inlined into each page (`src/engine/icons.ts`) are modified. The XML prolog, the outer `<svg>` wrapper, the editor metadata (Inkscape and Sodipodi elements before the first artwork group) and the upstream `id` attributes are removed, and each icon is wrapped in a `<symbol>`. The six component icons carry their name as one `<text>` element under the glyph; that element is also removed from the inlined copy, so the diagrams show the glyph without the name. The artwork paths are not changed. In the diagrams the icons are skewed onto the top face of isometric boxes.
- Each page inlines only the icons its diagram draws. The other vendored files are published with the site unchanged.

Kubernetes is a registered trademark of The Linux Foundation. Each lesson that uses the icons credits them on the page.
