# Draft: review comment for kubernetes/website PR #56309

> **Draft, not posted.** Post it only after the project owner reads and approves it. Re-check the PR first: it was
> open and last updated 2026-10-25 when this was written (2026-11-25).

- PR: https://github.com/kubernetes/website/pull/56309 ("Inline SVG embedding with dark theme support for
  kubernetes-basics tutorial")
- Related issue: https://github.com/kubernetes/website/issues/56137

---

Thanks for reworking these diagrams. Two things you may want to fold in while the files are open:

1. **The node band still says "Docker".** In the PR's `module_01_cluster.svg`, `module_02_first_app.svg` and
   `module_03_nodes.svg`, the band along each node still reads "kubelet" and "Docker" when rendered (the visible
   label is outlined paths, so a text search for it misses it).
   Kubernetes removed dockershim in v1.24, so the runtime on a node is a CRI runtime such as containerd or CRI-O
   (https://kubernetes.io/blog/2022/02/17/dockershim-faq/). A neutral "container runtime" label, or "containerd",
   would keep the diagrams current.

2. **Text alternatives.** On the live pages every diagram is an `<img>` with an empty `alt`, so screen-reader users
   get nothing from them. With the SVGs inlined, each one could carry `role="img"` and a `<title>`/`<desc>` (or an
   `aria-label`) that says what the diagram shows, for example "A Service sends traffic to three Pods on two
   nodes; one Pod is being replaced by a Pod running the new version". In the PR's diagram files I found one
   `<title>` ("Cluster", in `module_02_first_app.svg`).

Smaller notes, if useful:

- Several files, in the PR as on the live site, keep "Docker" and "Kubelet"/"Kubelt" `<text>` elements inside a
  node symbol that nothing uses (`node_x5F_new`, `node-new-symbol`). They are never rendered and could be dropped.
- `module_04_labels.svg` is currently a raster image wrapped in SVG, so its text cannot be selected or translated.
  The PR replaces it; worth checking the new one uses real text.
