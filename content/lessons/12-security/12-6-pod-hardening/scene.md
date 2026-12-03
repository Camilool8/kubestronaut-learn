# Scene brief: 12.6 Hardening the Pod

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node` | The machine, a wide flat plate under everything | `node` | `node` | `node` ("Node") |
| `kernel` | The kernel the container shares with the node, at the back centre | `os` (NEW) | none | `kernel` ("kernel"); from step `syscalls` two extra lines, `appArmor` and `selinux`, beside it |
| `pod` | The Pod `app` | `pod` | `pod` | none |
| `c-app` | The container `app`, drawn open so the attacker is visible inside | `container` | none | `app` ("Container app") |
| `attacker` | The second attacker of lesson 12.1, inside `c-app` for the whole lesson | `intruder` (NEW) | none | `attacker` ("attacker") |
| `keys` | A ring of five key stickers held by the attacker: `root`, `capabilities`, `escalate`, `write`, `any syscall` | stickers on a ring | none | `keyRoot`, `keyCaps`, `keyEscalate`, `keyWrite`, `keySyscall` |
| `badge` | The attacker's user ID badge | sticker | none | `uid0`, then `uid10001` from step `non-root` |
| `caplamps` | A row of five capability lamps on the front of `c-app`; lit at first, then dark | `lamp` (NEW) row | none | `capabilities` |
| `tree` | The container's file tree, beside `pod` | `tree` (NEW) | none | none |
| `lock` | A lock on `tree` | sticker | none | `readOnly` ("read-only") |
| `sieve` | A filter between `c-app` and `kernel` | `boundary` (NEW) | none | `seccomp` ("seccomp") |
| `strip` | A two-cell translation strip between the container and the node | `mini-table` (NEW) | none | cells `inside` ("inside 0") and `outside` ("outside N") |
| `gate-r` | The Restricted gate of lesson 12.5, shown at step `restricted` | `gate` (NEW, asked for in 9.2) | none | `restricted` ("Restricted") |

NEW kind `os`: asked for earlier. A layer under the node's Pods; no existing kind reads as the kernel.

NEW kind `intruder`: asked for in 12.1. The attacker is a character, and no existing kind is one.

NEW kind `lamp`: asked for earlier. One small light per capability, which no Pod status light fits.

NEW kind `tree`: asked for earlier. The container's file system; `storage` means data beyond a Pod's life.

NEW kind `boundary`: asked for earlier. A filter between two things; no existing kind is a barrier.

NEW kind `mini-table`: asked for earlier. Two cells side by side, for the ID mapping.

NEW kind `gate`: asked for in 9.2. Reused here as the Restricted level of lesson 12.5.

No new icon is needed.

The `appArmor` and `selinux` labels are in the blueprint's `labelKeys` but no actor owns them. This brief puts them as
two extra sticker lines on `kernel`, drawn on the node outside the container. The scene builder may move them.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles.

- `node`: at (0, 0), size 12 by 8, a flat plate.
- `kernel`: at (4, 0.3), size 4 by 1.2, at the back centre.
- `sieve`: at (3.5, 1.7), size 5 by 0.4, between `kernel` and `pod`. Hidden until step `syscalls`.
- `pod`: at (3.5, 2.4), size 5 by 3.4.
  - `c-app`: at (4, 2.9), size 4 by 2.4, open on top.
    - `attacker`: at (5.4, 3.5), size 1.2 by 1.2, with `badge` above it.
    - `keys`: the five stickers on a ring round `attacker`.
  - `caplamps`: at (4.3, 5.4), size 3.4 by 0.4, on the front edge of `c-app`.
- `tree`: at (9, 2.6), size 2.4 by 2.4, right of `pod`. `lock` sits on its front face.
- `strip`: at (0.4, 6.4), size 5 by 1.2, front left. Hidden until step `userns`.
- `gate-r`: at (7, 6.2), size 4.6 by 1.6, front right. Hidden until step `restricted`.
- No links. The manifest lines of step `restricted` light up in the code panel, not in the scene.
- Stickers: `kernel`, `sieve`, `node` above their blocks; `lock` and `caplamps` at the front; keys on the ring.

## Steps

"visible" means drawn at rest. A key that has left is hidden.

| step | `node`, `kernel`, `pod`, `c-app`, `attacker` | `keys` | `badge` | `caplamps` | `tree`, `lock` | `sieve`, AppArmor and SELinux lines | `strip` | `gate-r` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `default` | visible | all five | `uid0` | lit | tree, no lock | hidden | hidden | hidden | keys 5, settings 0 |
| `non-root` | visible | four; `root` gone | `uid10001` | lit | tree, no lock | hidden | hidden | hidden | keys 4, settings 2 |
| `caps` | visible | two; `capabilities` and `escalate` gone | `uid10001` | dark (hollow outlines) | tree, no lock | hidden | hidden | hidden | keys 2, settings 4 |
| `read-only` | visible | one; `any syscall` | `uid10001` | dark | tree with `lock` | hidden | hidden | hidden | keys 1, settings 5 |
| `syscalls` | visible | none | `uid10001` | dark | locked | `sieve` visible; AppArmor and SELinux lines beside `kernel` | hidden | hidden | keys 0, settings 6 |
| `userns` | visible | none | `uid10001` | dark | locked | visible | visible: `inside` to `outside` | hidden | keys 0, settings 7 |
| `restricted` | visible | none | `uid10001` | dark | locked | visible | visible | visible, open | keys 0, settings 7 |
| `recap` | visible | none | `uid10001` | dark | locked | visible | visible | visible | keys 0, settings 7 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

Step `default` is the first step: every actor is shown at rest with no beats.

### `default` -> `non-root`

1. `remove` `keys`: the `root` key lifts off the ring and fades out (560 ms).
2. `pulse` `badge`: the badge pulses (560 ms) and its sticker changes from `uid0` to `uid10001`, after beat 1 and a
   120 ms gap. Total about 1240 ms.

### `non-root` -> `caps`

1. `remove` `keys`: the `capabilities` key lifts off the ring (560 ms).
2. `remove` `keys`: the `escalate` key lifts off the ring (560 ms). Beats 1 and 2 overlap and start together.
3. `dim` `caplamps`: the lamps go dark and are redrawn as hollow outlines (420 ms), after beats 1 and 2 and a 120 ms
   gap. Total about 1100 ms.

### `caps` -> `read-only`

1. `remove` `keys`: the `write` key lifts off the ring (560 ms).
2. `show` `lock`: the lock appears on `tree` (560 ms), after beat 1 and a 120 ms gap. Total about 1240 ms.

### `read-only` -> `syscalls`

1. `remove` `keys`: the `any syscall` key lifts off the ring, which is now empty (560 ms).
2. `show` `sieve`: the filter appears between `c-app` and `kernel` (560 ms), after beat 1 and a 120 ms gap.
3. `show` `kernel`: the AppArmor and SELinux lines appear beside the kernel (560 ms). Beats 2 and 3 overlap and start
   together. Total about 1240 ms.

### `syscalls` -> `userns`

1. `show` `strip`: the strip appears with its two cells, `inside` and `outside` (560 ms). Total 560 ms.

### `userns` -> `restricted`

1. `show` `gate-r`: the Restricted gate fades in (560 ms).
2. `ready` `gate-r`: the gate's light pops and the gate is drawn open (520 ms), after beat 1 and a 120 ms gap. Total
   about 1200 ms.

### `restricted` -> `recap`

The blueprint gives no motion for this move; this brief adds one beat so the move is not empty.

1. `pulse` `c-app`: the container pulses once (560 ms). Total 560 ms.

## Counts and labels

Counts on the stage (two):

- `keys`, "Things the attacker can still use", short "keys left", limit 5.
- `lines`, "Hardening settings in the manifest", short "settings", limit 7.

Scene label keys (texts in `en.yaml`): `node`, `kernel`, `app`, `attacker`, `keyRoot`, `keyCaps`, `keyEscalate`,
`keyWrite`, `keySyscall`, `uid0`, `uid10001`, `capabilities`, `readOnly`, `seccomp`, `appArmor`, `selinux`, `inside`,
`outside`, `restricted`.

## Must not show

- A key returning.
- The attacker leaving the container.
- AppArmor or SELinux drawn inside the container.

## Reduced motion and small screens

Each still state shows the key ring's remaining keys and the settings counter.

- `default`: five keys, badge `uid0`; keys 5, settings 0.
- `non-root`: four keys, badge `uid10001`; keys 4, settings 2.
- `caps`: two keys, `write` and `any syscall`; dark lamps; keys 2, settings 4.
- `read-only`: one key, `any syscall`; lock on the file tree; keys 1, settings 5.
- `syscalls`: no keys; the sieve between container and kernel; keys 0, settings 6.
- `userns`: as `syscalls`, with the strip `inside 0` to `outside N`; keys 0, settings 7.
- `restricted`: as `userns`, with the Restricted gate; keys 0, settings 7.
- `recap`: the same picture as `restricted`; keys 0, settings 7.

Where numbered markers replace stickers, the caption list repeats each sticker: the node, the kernel, the container,
the attacker, the keys left, the badge, the lamps, the lock, the sieve, the strip and the gate.
