# Third-party notices

> **Draft wording — pending legal review.**

## IBM Plex Sans and IBM Plex Mono

Self-hosted through the `@fontsource/ibm-plex-sans` and `@fontsource/ibm-plex-mono` packages, unmodified.
Copyright IBM Corp., with Reserved Font Name "Plex". Licensed under the SIL Open Font License 1.1 (OFL-1.1): https://openfontlicense.org/

## Kubernetes community icons

- Work: Kubernetes community resource icons (Pod, ReplicaSet, Deployment, Service).
- Author: The Kubernetes Authors.
- Source: https://github.com/kubernetes/community/tree/master/icons
- Licence used here: Apache-2.0. The licence text is in `LICENSE`.
- Copies: the original files are vendored unaltered in `public/icons/k8s/`.
- Changes: the copies inlined into each page (`src/engine/icons.ts`) are modified. The XML prolog, the outer `<svg>` wrapper, the editor metadata (Inkscape and Sodipodi elements before the first artwork group) and the upstream `id` attributes are removed, and each icon is wrapped in a `<symbol>`. The artwork paths are not changed. In the diagrams the icons are skewed onto the top face of isometric boxes.

Kubernetes is a registered trademark of The Linux Foundation. Each lesson that uses the icons credits them on the page.
