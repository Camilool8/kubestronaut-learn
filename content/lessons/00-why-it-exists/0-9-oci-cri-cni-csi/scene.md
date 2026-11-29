# Scene brief: 0.9 Standards make the layers swappable: OCI, CRI, CNI, CSI

One node stays on stage the whole lesson. Three parts start fused to its kubelet. One at a time each part is
detached, a named socket opens where it was, and a dashed second plug appears beside it. The reader counts sockets
from 0 to 4. No product names appear anywhere.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `node` | the machine | `node` | `node` | Node (`node`) |
| `kubelet` | a band along the node's front edge (what runs on the machine) | band, as the Node band in the vocabulary | none | kubelet (`kubelet`) |
| `runtime` | the container runtime | `controller` (kind `container` is wrong: it is not a container) | none | runtime (`runtime`) |
| `runtime-alt` | the runtime's alternative | `controller`, `ghost` styled (dashed outline) | none | another runtime (`runtimeAlt`) |
| `net` | the network plugin | `network` | none | network (`net`) |
| `net-alt` | the network plugin's alternative | `network`, `ghost` styled | none | another plugin (`netAlt`) |
| `stor` | the storage driver | `storage` | none | storage (`stor`) |
| `stor-alt` | the storage driver's alternative | `storage`, `ghost` styled | none | another driver (`storAlt`) |
| `image` | an image tile beside the node | `storage`, drawn as a small stack | none | image (`image`) |
| `sock-oci` | the OCI mark, stamped on the image | NEW `socket` | none | OCI (`oci`) |
| `sock-cri` | the gap between kubelet and runtime | NEW `socket` | none | CRI (`cri`) |
| `sock-cni` | the gap between runtime and network part | NEW `socket` | none | CNI (`cni`) |
| `sock-csi` | the gap between kubelet and storage part | NEW `socket` | none | CSI (`csi`) |

NEW element `socket`: a named gap between two parts. Nothing in the vocabulary draws an interface: `ghost` marks an
empty slot, and a link joins two things that are already attached, while a socket is the opening between them that
any matching plug fits. A flat, low, dark-edged slot mark with its sticker is enough.

No new kind and no new icon are needed.

## Layout

Floor about 12 by 8 tiles. Units are grid tiles, x to the right, y towards the viewer.

- `node`: plate at x 0, y 1, size 10 by 6, height about 0.4.
- `kubelet`: band along the front edge, x 0 to 10, y 6.1 to 6.9, low, with its sticker.
- Parts, each 1.3 wide, 1.2 deep, height about 0.5. Welded, they touch the band's back edge at y 4.9: `runtime` x 0.4, `net` x 3.6, `stor` x 6.8.
- `runtime-alt`: x 1.9, y 3.9, same size. `net-alt`: x 1.9, y 1.9. `stor-alt`: x 8.3, y 3.9. All dashed, all absent until their step.
- After `cri`: `runtime` rests at x 0.4, y 3.9 (one tile back), leaving a 1-tile gap before the band.
- After `cni`: `net` rests at x 0.4, y 1.9, directly behind `runtime`, with a 0.8-tile gap between them.
- After `csi`: `stor` rests at x 6.8, y 3.9 (one tile back).
- `sock-cri`: 2.8 by 0.5, x 0.4, y 5.35, in the gap between `runtime` and the band; it spans `runtime` and `runtime-alt`.
- `sock-cni`: 2.8 by 0.5, x 0.4, y 3.3, in the gap between `net` and `runtime`.
- `sock-csi`: 2.8 by 0.5, x 6.8, y 5.35; it spans `stor` and `stor-alt`.
- `image`: 1.2 by 1.2, height about 0.6, at x 10.6, y 3.6, beside the node. `sock-oci` is the stamp on its top.
- Links: none.

## Steps

"absent" means not on stage.

| step | node, kubelet | runtime | runtime-alt | net | net-alt | stor | stor-alt | image | sockets |
|---|---|---|---|---|---|---|---|---|---|
| `built-in` | on stage | fused to the kubelet | absent | fused | absent | fused | absent | absent | none |
| `oci` | as above | fused, with an outline matching the image | absent | fused | absent | fused | absent | on stage, stamped by `sock-oci` | `sock-oci` |
| `cri` | as above | one tile back, outlined | on stage, dashed, beside the runtime | fused | absent | fused | absent | as above | `sock-oci`, `sock-cri` |
| `cni` | as above | as above | as above | moved behind the runtime | on stage, dashed, beside it | fused | absent | as above | adds `sock-cni` |
| `csi` | as above | as above | as above | as above | as above | one tile back | on stage, dashed, beside it | as above | adds `sock-csi`: all four |
| `recap` | as above | as above | as above | as above | as above | as above | as above | as above | all four; each has pulsed once |

## Motion

All durations use the engine values: enter 940, show 560, move 820, pulse 560, stamp 400, plus 120 between sequential
beats. Every step stays under 8000 ms. Beats run in order unless noted.

### `built-in` -> `oci`

1. `enter` `image`: the image tile lands beside the node, 940 ms. Starts at 0.
2. `stamp` `sock-oci`: the OCI mark lands on the image, 400 ms. Starts at 1060 ms.
3. `pulse` `runtime`: its matching outline appears and the part pulses, 560 ms. Starts at 1580 ms. Ends at 2140 ms.

### `oci` -> `cri`

1. `move` `runtime`: one tile back, away from the kubelet, 820 ms. Starts at 0.
2. `show` `sock-cri`: the socket opens in the gap, 560 ms. Starts at 940 ms.
3. `show` `runtime-alt`: the dashed plug beside the first, 560 ms. Starts at 1620 ms. Ends at 2180 ms.

### `cri` -> `cni`

1. `move` `net`: it first rises to y 1.9 along a path, then slides left to x 0.4, so it clears `runtime-alt`; 820 ms. Starts at 0.
2. `show` `sock-cni`: the socket between `net` and `runtime`, 560 ms. Starts at 940 ms.
3. `show` `net-alt`: the dashed plug beside `net`, 560 ms. Starts at 1620 ms. Ends at 2180 ms.

### `cni` -> `csi`

1. `move` `stor`: one tile back, away from the kubelet, 820 ms. Starts at 0.
2. `show` `sock-csi`: the socket opens in the gap, 560 ms. Starts at 940 ms.
3. `show` `stor-alt`: the dashed plug beside the first, 560 ms. Starts at 1620 ms. Ends at 2180 ms.

### `csi` -> `recap`

1. `pulse` `sock-oci`, 560 ms. Starts at 0.
2. `pulse` `sock-cri`, 560 ms. Starts at 680 ms.
3. `pulse` `sock-cni`, 560 ms. Starts at 1360 ms.
4. `pulse` `sock-csi`, 560 ms. Starts at 2040 ms. Ends at 2600 ms.

No beat overlaps another in this lesson.

## Counts and labels

Two counts on the stage, in this order:

- built in (`welded`), no limit or floor: 3, 3, 2, 1, 0, 0.
- standards (`interfaces`), limit 4: 0, 1, 2, 3, 4, 4.

Scene labels: `node` = Node, `kubelet` = kubelet, `runtime` = runtime, `runtimeAlt` = another runtime, `net` =
network, `netAlt` = another plugin, `stor` = storage, `storAlt` = another driver, `image` = image, `oci` = OCI,
`cri` = CRI, `cni` = CNI, `csi` = CSI.

## Must not show

- Product names on the plugs: no containerd, Calico or vendor names. Lesson 0.10 and chapters 06 and 08 name them.
- The network part attached to the kubelet after `cni`. The runtime calls it, so it stands behind the runtime.
- CSI drawn as part of the kubelet.
- `sock-oci` drawn between two parts. OCI is not a Kubernetes socket: it stamps the image.

## Reduced motion and small screens

Each still picture must read by counting gaps with a label between the kubelet and its parts. The counts line carries
built in and standards at every step, so the numbers do not depend on the stickers.

- `built-in`: three parts touch the kubelet band, no gap, no label. Counts 3 and 0.
- `oci`: the same, plus the image tile stamped OCI. Counts 3 and 1.
- `cri`: a labelled gap between the kubelet and the runtime, a dashed runtime beside it, two parts still touching. Counts 2 and 2.
- `cni`: the network part behind the runtime, a labelled gap between them, a dashed plugin beside it, one part touching the kubelet. Counts 1 and 3.
- `csi`: three labelled gaps, no part touching the kubelet. Counts 0 and 4.
- `recap`: as `csi`.
