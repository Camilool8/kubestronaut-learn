# Scene brief: 14.9 Windows nodes (optional)

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `cp` | The Linux control plane node, at the back | `node` | `node` | `controlPlaneLinux` ("control plane, Linux"); tag `linux` from step `label` |
| `lw-1`, `lw-2` | Two Linux workers | `node` | `node` | tag `linux` from step `label` |
| `ww` | The Windows worker, drawn in a second colour | `os-windows` tint (NEW) | `node` | `windows` ("windows") from step `kernel` (it is the tag too) |
| `pod-linux` | A Pod built from a Linux image | `pod` | `pod` | `linuxPod` ("Pod, Linux image"); `noSelector` at step `wrong`; status light not ready at step `wrong` |
| `pod-win` | A Pod built from a Windows image | `pod-alt` | `pod` | `iis` ("iis") |
| `sched` | The scheduler, beside the control plane | `controller` | none | `scheduler` ("kube-scheduler") |
| `errmark` | An error mark on `pod-linux` | sticker | none | `cannotStart` ("cannot start"), `wrongNode` ("wrong node") |
| `seltag` | Two selector tags, one on each Pod (a group) | stickers | none | `osLinux` ("os: linux") on `pod-linux`, `osWindows` ("os: windows") on `pod-win` |
| `magnet` | A small magnet on each selector tag, pointing at the node of its colour (a group of two) | `magnet` (NEW) | none | none |
| `keys-l`, `keys-w` | Two rings of small key stickers, from lesson 12.6: Linux ring and Windows ring | stickers on a ring | none | Linux ring: `privileged`, `capabilities`, `seccomp`, `appArmor`, `selinux`. Windows ring: `privileged`, `capabilities`, `selinux` (greyed) and `hostProcess` (new) |

NEW tint `os-windows`: a second colour for a node. The existing `pod-alt` colouring (purple) was considered and not
reused: it means "a Pod that differs from its neighbours", and a node must stay in the `node` family. The Windows
node keeps the `node` kind and shape and gets its own face set in `scene.css`. Hue never carries the meaning alone:
the `windows` sticker names it.

NEW kind `magnet`: asked for in 10.2. A pull from a selector to a node of its kind; no existing kind or link style
is a pull (a `selector` link only says "matches").

No new icon is needed.

The Windows ring does not draw `seccomp` or `appArmor`. They are drawn on the Linux ring only, and their labels exist for that ring.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles.

- `cp`: at (3.5, 0), size 5 by 1.4, back centre.
- `sched`: at (9.2, 0.1), size 2.6 by 1.2, right of `cp`. The staging spot for `pod-win` is at (10, 1.6), just below it.
- `lw-1`: at (0, 2.6), size 3.6 by 3, one slot for a Pod at (1.1, 3.6).
- `lw-2`: at (4, 2.6), size 3.6 by 3, empty of Pods in every step.
- `ww`: at (8.4, 2.6), size 3.6 by 3, two Pod slots: slot A at (8.9, 3.6) for `pod-linux` at step `wrong`, slot B at (10.5, 3.6) for `pod-win`.
- `keys-l`: at (0.2, 6.3), size 5.6 by 1.5, under `lw-1`. Hidden until step `differences`.
- `keys-w`: at (6.2, 6.3), size 5.6 by 1.5, under `ww`. Hidden until step `differences`.
- `seltag`, `magnet`: on the front face of each Pod.
- `errmark`: above `pod-linux` on `ww`.
- No links. Stickers: node tags at the front edge of each node, the name sticker of `cp` above it.

## Steps

"visible" means drawn at rest. Pods show status lights as in the vocabulary.

| step | `cp`, `lw-1`, `lw-2`, `ww` | tags | `sched` | `pod-linux` | `pod-win` | `seltag`, `magnet` | `errmark` | `keys-l`, `keys-w` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `kernel` | visible; `ww` in its own colour with the `windows` sticker; `cp` with `controlPlaneLinux` | none yet | visible | hidden | hidden | hidden | hidden | hidden | right 0, wrong 0 |
| `label` | visible | `linux` on `cp`, `lw-1`, `lw-2`; `windows` on `ww` | visible | hidden | hidden | hidden | hidden | hidden | right 0, wrong 0 |
| `wrong` | visible | all four | visible | on `ww` slot A, not ready, `noSelector` | hidden | hidden | visible on `pod-linux` | hidden | right 0, wrong 1 |
| `selector` | visible | all four | visible | on `lw-1`, ready | on `ww` slot B, ready | both tags, both magnets | hidden | hidden | right 2, wrong 0 |
| `differences` | visible | all four | visible | on `lw-1`, ready | on `ww` slot B, ready | both tags, both magnets | hidden | both rings; Windows ring has `privileged`, `capabilities`, `selinux` greyed and `hostProcess` | right 2, wrong 0 |
| `recap` | visible | all four | visible | on `lw-1`, ready | on `ww` slot B, ready | both tags, both magnets | hidden | both rings as in `differences` | right 2, wrong 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

Step `kernel` is the first step: every actor is shown at rest with no beats.

### `kernel` -> `label`

1. `show` `cp`: the `linux` tag appears on the control plane node (560 ms).
2. `show` `lw-1`: the `linux` tag appears (560 ms).
3. `show` `lw-2`: the `linux` tag appears (560 ms). Beats 1 to 3 overlap and start together.
4. `pulse` `ww`: its `windows` tag, already there since step `kernel`, pulses so the four tags read as one set
   (560 ms), after beats 1 to 3 and a 120 ms gap. Total about 1240 ms.

### `label` -> `wrong`

1. `enter` `pod-linux`: the Linux Pod, with its `noSelector` sticker, lands on slot A of `ww` (940 ms).
2. `pulse` `sched`: the scheduler pulses, the moment it binds the Pod (560 ms), after beat 1 and a 120 ms gap.
3. `show` `errmark`: the error mark, `cannotStart` and `wrongNode`, appears on `pod-linux` and its status reads
   not ready (560 ms), after beat 2 and a 120 ms gap.
4. `shake` `pod-linux`: the Pod shakes once (480 ms), after beat 3 and a 120 ms gap. Total about 2900 ms.

### `wrong` -> `selector`

1. `hide` `errmark`: the error mark leaves (420 ms).
2. `hide` `pod-linux`: the `noSelector` sticker leaves (420 ms). Beats 1 and 2 overlap and start together.
3. `enter` `pod-win`: the Windows Pod lands on its staging spot beside `sched` (940 ms), after beats 1 and 2 and a
   120 ms gap.
4. `show` `seltag`: `os: linux` appears on `pod-linux` and `os: windows` on `pod-win` (560 ms), after beat 3 and a
   120 ms gap.
5. `show` `magnet`: a magnet appears on each tag, pointing at the node of its colour (560 ms). Beats 4 and 5 overlap
   and start together.
6. `move` `pod-linux`: it travels from `ww` to `lw-1` (820 ms), after beats 4 and 5 and a 120 ms gap.
7. `move` `pod-win`: it travels from the staging spot to slot B of `ww` (820 ms). Beats 6 and 7 overlap and start
   together.
8. `ready` `pod-linux`: its light turns green (520 ms), after beats 6 and 7 and a 120 ms gap.
9. `ready` `pod-win`: its light turns green (520 ms). Beats 8 and 9 overlap and start together. Total about 3740 ms.

### `selector` -> `differences`

1. `show` `keys-l`: the Linux ring appears under `lw-1` (560 ms).
2. `show` `keys-w`: the Windows ring appears under `ww` (560 ms). Beats 1 and 2 overlap and start together.
3. `dim` `keys-w`: `privileged`, `capabilities` and `selinux` go grey (420 ms), after beats 1 and 2 and a 120 ms gap.
4. `stamp` `keys-w`: the `hostProcess` key stamps onto the ring (400 ms), after beat 3 and a 120 ms gap. Total about
   1620 ms.

### `differences` -> `recap`

The blueprint gives no motion for this move; this brief adds one beat so the move is not empty.

1. `pulse` `ww`: the Windows worker pulses once (560 ms). Total 560 ms.

## Counts and labels

Counts on the stage (two):

- `right`, "Pods on a node of the right OS", short "on the right OS", limit 2.
- `wrong`, "Pods on the wrong OS", short "on the wrong OS", limit 1.

Scene label keys (texts in `en.yaml`): `controlPlaneLinux`, `linux`, `windows`, `scheduler`, `linuxPod`, `iis`,
`noSelector`, `wrongNode`, `cannotStart`, `osLinux`, `osWindows`,
`capabilities`, `seccomp`, `appArmor`, `selinux`, `privileged`, `hostProcess`.

## Must not show

- A control plane component on the Windows node. The scheduler stays beside the control plane.
- A Linux and a Windows container in one Pod.
- The scheduler reading the image. It pulses at the binding and nothing opens or points into a Pod.
- `seccomp` or `appArmor` greyed or kept on the Windows ring.

## Reduced motion and small screens

Each still state shows the four nodes with their tags and where each Pod is.

- `kernel`: four nodes, `ww` in its own colour marked `windows`; no tags yet, no Pods; right 0, wrong 0.
- `label`: four nodes with tags `linux`, `linux`, `linux`, `windows`; no Pods; right 0, wrong 0.
- `wrong`: as `label`, plus `pod-linux` on the Windows node, not ready, with the error mark; right 0, wrong 1.
- `selector`: `pod-linux` on `lw-1` with `os: linux`, `pod-win` on `ww` with `os: windows`; right 2, wrong 0.
- `differences`: as `selector`, with the Linux ring under `lw-1` and the Windows ring under `ww`, three keys greyed and
  `hostProcess` added.
- `recap`: the same picture as `differences`.

Where numbered markers replace stickers, the caption list repeats each sticker: the control plane, the node tags, the
scheduler, each Pod, the error mark, the selector tags and the keys.
