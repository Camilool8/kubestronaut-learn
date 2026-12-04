# Scene brief: 14.1 Preparing nodes

One bare machine sits alone on stage. Five lamps along its front edge turn green one by one, one per check. Nothing of
Kubernetes runs on it at any step.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node` | The machine: a wide, low, empty plate | `node` | `node` | `machine` ("Machine") |
| `os` | A slab under the plate, the operating system | `os` (NEW) | none | `linuxKernel` ("Linux kernel") |
| `lamp-kernel` | First of five lamps along the plate's front edge | `lamp` (NEW) | none | `kernel` ("kernel") |
| `lamp-cgroups` | Second lamp | `lamp` (NEW) | none | `cgroups` ("cgroups") |
| `lamp-swap` | Third lamp; at step `swap` it also carries a second sticker | `lamp` (NEW) | none | `swap` ("swap"), then `swapOff` ("off") |
| `lamp-runtime` | Fourth lamp | `lamp` (NEW) | none | `runtime` ("runtime") |
| `lamp-packages` | Fifth lamp | `lamp` (NEW) | none | `packages` ("packages") |
| `packet` | A bead that crosses the plate, from the existing `flow` effect | bead (not a block) | none | `forward` ("ip_forward = 1") |
| `tree` | A small tree of cgroups with one manager at its root | `tree` (NEW) | none | `systemd` ("systemd") |
| `runtime` | The container runtime, a block on the plate | `controller` | none | `containerd` ("containerd") |
| `sock-cri` | A socket on top of `runtime`, facing up | `socket` (NEW) | none | `cri` ("CRI") |
| `chip-kubelet` | A small config chip on the plate | `config` | none | `kubelet` ("kubelet") |
| `chip-kubeadm` | A small config chip | `config` | none | `kubeadm` ("kubeadm") |
| `chip-kubectl` | A small config chip | `config` | none | `kubectl` ("kubectl") |
| `held` | A sticker over the three chips, from step `packages` | sticker | none | `held` ("held") |
| `waiting` | A sticker on `chip-kubelet`, from step `still-nothing` | sticker | none | `waiting` ("waiting") |

NEW kind `lamp`: already asked for. A small indicator, dark or green; no existing kind is an indicator on a machine. It
is never a Pod status light: the lamps stand on the plate's edge and mean "this check is done".

NEW kind `tree`: already asked for. A small branching shape (a root with two branches) for the cgroup hierarchy; no
existing kind is a hierarchy.

NEW kind `socket`: already asked for. A plug point on the runtime that the kubelet's CRI call would use; no existing
kind is an interface.

NEW kind `os`: already asked for. A flat slab under the machine plate for the Linux kernel; `node` is a machine, and
the operating system is the layer under it, not a second machine.

No new icon is needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 10 by 6 tiles.

- `os`: at (-0.3, 0.2), size 9.6 by 5.6, one step lower than the plate, so it shows as a rim under the plate.
- `node`: at (0, 0.5), size 9 by 5, the flat plate. Its sticker `machine` sits on its back left.
- `lamp-kernel`, `lamp-cgroups`, `lamp-swap`, `lamp-runtime`, `lamp-packages`: each 0.6 by 0.6 at y = 4.8, x = 1.0,
  2.7, 4.4, 6.1, 7.8, in a row along the plate's front edge. Each sticker sits below its lamp. `swapOff` sits above
  `lamp-swap`.
- `packet`: runs along y = 1.6 from (0.3, 1.6) to (8.7, 1.6). `forward` follows it, then rests above the plate's
  right edge.
- `tree`: at (0.8, 1.0), size 1.8 by 1.8, on the plate. Its root is at the front; `systemd` is the sticker on the
  root.
- `runtime`: at (3.6, 0.9), size 2.6 by 1.4. Its `containerd` sticker sits above it.
- `sock-cri`: at (4.4, 1.15), size 1.0 by 0.5, on the top of `runtime`. Its `cri` sticker sits above it.
- `chip-kubelet`, `chip-kubeadm`, `chip-kubectl`: each 1.0 by 1.0 at y = 3.0, x = 5.2, 6.4, 7.6. `held` sits above the
  row; `waiting` sits below `chip-kubelet`.
- No links. Nothing stands outside the plate.

## Steps

"dark" means the lamp is drawn unlit; "green" means lit with its light on. Hidden actors are not drawn.

| step | `node`, `os` | `lamp-kernel` | `lamp-cgroups` | `lamp-swap` | `lamp-runtime` | `lamp-packages` | `packet`, `forward` | `tree` | `runtime`, `sock-cri` | `chip-*`, `held` | `waiting` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `bare` | visible, empty plate | dark | dark | dark | dark | dark | hidden | hidden | hidden | hidden | hidden | ready 0, running 0 |
| `kernel` | visible | green | dark | dark | dark | dark | `forward` visible; the bead has crossed and is gone | hidden | hidden | hidden | hidden | 1, 0 |
| `cgroups` | visible | green | green | dark | dark | dark | `forward` visible | visible, one `systemd` root | hidden | hidden | hidden | 2, 0 |
| `swap` | visible | green | green | green, with `swapOff` | dark | dark | `forward` visible | visible | hidden | hidden | hidden | 3, 0 |
| `runtime` | visible | green | green | green, `swapOff` | green | dark | `forward` visible | visible | visible, socket `cri` on top | hidden | hidden | 4, 0 |
| `packages` | visible | green | green | green, `swapOff` | green | green | `forward` visible | visible | visible | three chips and `held` visible | hidden | 5, 0 |
| `still-nothing` | visible | green | green | green, `swapOff` | green | green | `forward` visible | visible | visible | visible, `held` visible | visible on `chip-kubelet`; the chip blinks | 5, 0 |
| `recap` | visible | green | green | green, `swapOff` | green | green | `forward` visible | visible | visible | visible, `held` visible | visible; no blink | 5, 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step is
about 2260 ms, well under 8000 ms.

`bare` is the first step: every actor is shown at rest with no beats.

### `bare` -> `kernel`

1. `show` `packet`: the bead appears at the plate's left edge (560 ms). `forward` appears with it, starting together.
2. `move` `packet`: the bead crosses the plate to the right edge, along the line y = 1.6 (820 ms), after beat 1 and a
   120 ms gap.
3. `hide` `packet`: the bead fades at the right edge (420 ms), after beat 2 and a 120 ms gap.
4. `ready` `lamp-kernel`: the kernel lamp turns green (520 ms). Beats 3 and 4 overlap and start together. Total about
   2040 ms.

### `kernel` -> `cgroups`

1. `show` `tree`: the tree appears on the plate with its `systemd` root (560 ms).
2. `ready` `lamp-cgroups`: the cgroups lamp turns green (520 ms), after beat 1 and a 120 ms gap. Total about 1200 ms.

### `cgroups` -> `swap`

1. `ready` `lamp-swap`: the swap lamp turns green (520 ms).
2. `stamp` `lamp-swap`: the `swapOff` sticker lands on the lamp (400 ms), after beat 1 and a 120 ms gap. Total about
   1040 ms.

### `swap` -> `runtime`

1. `enter` `runtime`: the runtime block drops onto the plate (940 ms).
2. `show` `sock-cri`: the CRI socket appears on top of it (560 ms), after beat 1 and a 120 ms gap.
3. `ready` `lamp-runtime`: the runtime lamp turns green (520 ms), after beat 2 and a 120 ms gap. Total about 2260 ms.

### `runtime` -> `packages`

1. `enter` `chip-kubelet`: the first chip drops onto the plate (940 ms).
2. `enter` `chip-kubeadm`: the second chip drops (940 ms), starting 300 ms after beat 1 starts, so beats 1 and 2
   overlap.
3. `enter` `chip-kubectl`: the third chip drops (940 ms), starting 300 ms after beat 2 starts; it overlaps beat 2. The
   three chips are down by about 1540 ms.
4. `show` `held`: the `held` sticker appears over the row (560 ms), after beat 3 ends and a 120 ms gap.
5. `ready` `lamp-packages`: the packages lamp turns green (520 ms). Beats 4 and 5 overlap and start together. Total
   about 2220 ms.

### `packages` -> `still-nothing`

1. `show` `waiting`: the `waiting` sticker appears under `chip-kubelet` (560 ms).
2. `pulse` `chip-kubelet`: the chip pulses (560 ms). Beats 1 and 2 overlap and start together.
3. `pulse` `chip-kubelet`: the chip pulses again (560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `chip-kubelet`: the chip pulses a third time (560 ms), after beat 3 and a 120 ms gap. The blink means
   waiting, not running. Total about 1800 ms.

### `still-nothing` -> `recap`

The blueprint gives no motion for this move. There are no beats: the scene rests as at `still-nothing`, without the
blink.

## Counts and labels

Counts on the stage (two):

- `ready`, "Prerequisites in place", short "ready", limit 5.
- `running`, "Kubernetes components running", short "running", limit 0.

Scene label keys (texts in `en.yaml`): `machine`, `kernel`, `cgroups`, `swap`, `runtime`, `packages`, `linuxKernel`,
`forward`, `systemd`, `swapOff`, `containerd`, `cri`, `kubelet`, `kubeadm`, `kubectl`, `waiting`, `held`.

## Must not show

- An API server, a Pod or any control plane component.
- A second machine.
- The kubelet running Pods. The kubelet chip only waits.
- A green lamp that is lit before its step, or a lamp turning dark again.

## Reduced motion and small screens

Each still state shows the plate, which lamps are green and what stands on it.

- `bare`: the empty plate on the Linux kernel slab; five dark lamps; ready 0.
- `kernel`: the kernel lamp green, with the `ip_forward = 1` sticker; 1.
- `cgroups`: two lamps green, with the small `systemd` tree on the plate; 2.
- `swap`: three lamps green, the swap lamp marked `off`; 3.
- `runtime`: four lamps green, with the containerd block and its CRI socket on the plate; 4.
- `packages`: five lamps green, with the three chips marked `held`; 5.
- `still-nothing`: as `packages`, with the kubelet chip marked `waiting`; running stays 0.
- `recap`: the same picture, without the blink.

Where numbered markers replace stickers, the caption list repeats each sticker: the machine, the Linux kernel slab,
the five lamps, `ip_forward = 1`, the systemd tree, the containerd runtime with its CRI socket, the three chips,
`held` and `waiting`.
