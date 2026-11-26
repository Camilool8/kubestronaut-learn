# Visual vocabulary

The shapes, colours and markers every lesson scene uses, so a learner reads each diagram the same way. Colours are
tokens in `src/styles/scene.css`; drawing helpers are in `src/engine/shapes.ts`.

Several conventions come from the diagrams in the official
[Kubernetes Basics tutorial](https://kubernetes.io/docs/tutorials/kubernetes-basics/), so a learner who arrives from
kubernetes.io recognises them. Only the conventions are borrowed: no artwork, text or layout is copied (see
"Provenance" at the end).

## Form

Every block is drawn by `drawBox` and follows the same rules, so the scene reads as one set of objects:

- **Rounded silhouette.** Corners are filleted (`BOX_RADIUS`, 6 screen units, clamped to 45% of the shorter edge),
  drawn as one outline at 2px ink. The three inner edges are a lighter 1.25px stroke. Faces are fills only, so no
  strokes double up and adjacent faces never show a seam.
- **Soft light from above.** A gradient darkens the side faces towards the ground (`ks-shade`) and a faint sheen
  crosses the top face (`ks-sheen`). No hatching: stripes alias at small sizes.
- **Grounded.** Each block casts a soft, slightly blurred contact shadow on the surface it stands on (`drawShadow`).
- **Everything inside its face.** Icons are centred squares on the top face with margin past the rounded corners
  (`drawTopIcon`); status lights, rings and the strike lie on the Pod's front face (`faceMatrix`), inside its edges.
  Check icons in screen space too: a point projects to x - y, so an icon near a slab's back can overlap the next
  object even when both fit their own faces.
- **Antialiased always.** `.scene` sets `shape-rendering` and `text-rendering` to `geometricPrecision`, and strokes
  keep their width when the scene scales (`vector-effect: non-scaling-stroke`).

## Objects in use (lesson 4.4)

| Object | Shape | Colour | Icon |
|---|---|---|---|
| Deployment | slab | amber (`--face-deploy-*`) | Kubernetes community `deploy` icon on the top face |
| ReplicaSet | long low slab that holds its Pods | white / slate (`--face-rs-*`) | `rs` icon |
| Pod | box standing on its ReplicaSet | by version: purple = old template, blue = new template (`--face-pod-old-*`, `--face-pod-new-*`) | `pod` icon |
| Service | slab | orange (`--face-svc-*`) | `svc` icon |

## State markers

- **Pod status**: a light plus a ring, never hue alone. Ready = green light, solid ring. Starting = amber light,
  dashed ring. Terminating = dark light, dotted ring, struck through and faded (`TERMINATING_OPACITY`).
- **Retired ReplicaSet**: dashed rounded outlines where its Pods were, and a rotated `rev N` stamp.
- **Owner link**: dotted ink line from owner to owned object; it pulses while the controller acts.
- **Service traffic** (from the Basics tutorial's orange ring): a dashed orange outline (`.svc-mark`) under the
  Service and under every Pod it sends traffic to, that is every ready Pod its selector matches. The outline is
  rounded and padded just enough that neighbouring Pods' outlines never touch. A starting or
  terminating Pod has no outline. The Service's sticker lists the addresses it sends traffic to. Colour `--svc`:
  4.57:1 on the light ground, 6.31:1 on the dark ground, at least 4.08:1 on slab tops.

## Reserved for later scenes

Agreed now so the first lesson that needs each one uses the same look.

- **Container**: a teal cube inside its Pod (from the Basics tutorial). Teal is not used for anything else.
- **Volume**: a cylinder. The shape carries the meaning. It is not purple, as in the Basics tutorial, because
  purple already means "old template" in our Pod boxes.
- **Pod IP**: shown where traffic is the point (a Service sticker, a caption), not as tiny labels on every Pod.
- **Labels and selectors** (from Basics module 4): a label chip such as `app: web` on each Pod, the selector
  chip on the Service, matching Pods lit, and one Pod with another label left out on purpose.
- **Node**: a large plate that holds Pods, with a band along its front edge naming what runs on every node: the
  kubelet and the container runtime (containerd or CRI-O). Never "Docker": dockershim was removed in Kubernetes 1.24.
- **Control plane components**: the API server in the middle and every arrow going through it (from the
  [components diagram](https://kubernetes.io/docs/concepts/overview/components/)). Nodes and controllers never
  talk to etcd directly.

## Decided against

- **Hexagon nodes and a heptagon control plane** (the Basics tutorial's shapes). Our scenes are isometric blocks;
  hexagonal prisms are harder to lay out and to read at an angle. The colours and markers above give the
  recognition without the shapes.
- **Text drawn into the artwork.** Every label comes from the lesson's `en.yaml` (`sceneLabels`), so it can be
  translated and checked.
- **A scene without a text equivalent.** Every step has a `sceneAlt`, and the captions list repeats the stickers.
- **A sequence of still frames** for something that moves. A step animates from one state to the next.

## Rules every scene keeps

- Hue never carries meaning alone: pair it with a shape, a line style or a label.
- Marks that carry meaning reach 3:1 against what they sit on; text reaches 4.5:1.
- Sticker text is at least 12px on screen; below that the page shows numbered markers and a caption list.
- Only `transform` and `opacity` animate (see the README's scene contract).

## Provenance

The ideas above were taken from reading the Kubernetes Basics tutorial diagrams and the components diagram on
kubernetes.io (documentation licensed CC BY 4.0, The Kubernetes Authors) on 2026-11-25. No file, path or text from
them is used. The Kubernetes community icons we do use are listed in `THIRD_PARTY_NOTICES.md`.
