# Scene brief: 0.1 One app per server, then VMs

The same three applications stay on stage for the whole lesson while the machines under them change. No Kubernetes
object appears anywhere.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `server-1`, `server-2`, `server-3` | a physical server | `node` (a wide low plate) | none: the `node` icon is the Kubernetes Node icon and this is not a Kubernetes node | Server (`server`) |
| `app-a`, `app-b`, `app-c` | an application process | NEW `app` | none | App A (`appA`), App B (`appB`), App C (`appC`) |
| `vm-1`, `vm-2`, `vm-3` | a virtual machine, standing on `server-1` | `node`, drawn smaller than a server (a VM is a machine) | none | VM (`vm`) |
| `hypervisor` | a band along `server-1`'s front edge (the vocabulary reserves the front-edge band for what runs on a machine) | band, as the Node band | none | hypervisor (`hypervisor`) |
| `os-1`, `os-2`, `os-3` | the guest operating system layer inside each VM, under the app | NEW `os` | none | Guest OS (`guestOs`) |
| idle slots | empty places beside each server's app, three per server, visible only at `idle` | `ghost` | none | none |

NEW kind `app`: no existing kind means "a plain process outside Kubernetes". `container` and `pod` would both be wrong
here, because this lesson comes before containers and Pods.

NEW kind `os`: no existing kind means "an operating system layer". `node` would read as a second machine. The artist
may instead reuse the new `app` kind with a different sticker; that choice is the artist's.

No new icon is needed.

## Layout

Floor about 12 by 8 tiles. Units are grid tiles, x to the right, y towards the viewer. Heights are for the artist to
tune.

- `server-1`: plate at x 0, y 2, size 3.8 by 3.2, height about 0.4.
- `server-2`: plate at x 4.1, y 2, size 3.8 by 3.2. Not on stage until `one-each`.
- `server-3`: plate at x 8.2, y 2, size 3.8 by 3.2. Not on stage until `one-each`.
- Apps: 0.9 by 0.9 each, on the row y 3.0. At `shared-server`: `app-a` x 0.35, `app-b` x 1.45, `app-c` x 2.55 (all on `server-1`). From `one-each` to `idle`: `app-a` stays at x 0.35, `app-b` at x 4.45, `app-c` at x 8.55. From `hypervisor` on: all three back at the `server-1` positions above, standing on their VMs.
- Idle slots (`idle` only): each 0.8 by 0.8 on the row y 3.0, three per server, filling the places beside the app: server 1 at x 1.35, 2.35, 3.35 (shifted clear of the app as needed), and the same pattern on `server-2` and `server-3`. The artist picks the exact places so that app plus slots read as four equal places per plate.
- `hypervisor`: band along the front edge of `server-1`, x 0 to 3.8, y 4.7 to 5.2, low, with its sticker.
- VMs: 1.1 wide, 1.4 deep, height about 0.8, at y 2.6; `vm-1` x 0.25, `vm-2` x 1.35, `vm-3` x 2.45. Each stands on `server-1` behind the hypervisor band, under the app's footprint.
- Guest OS layers: 0.9 by 0.9, height about 0.3, on top of each VM, under the app. The app then rests on top of the layer.
- Links: none.

## Steps

State of each actor at each step. "absent" means not on stage.

| step | server-1 | server-2 | server-3 | app-a | app-b | app-c | idle slots | hypervisor | vm-1..3 | os-1..3 |
|---|---|---|---|---|---|---|---|---|---|---|
| `shared-server` | on stage, three apps on it | absent | absent | on `server-1`, dimmed | on `server-1`, shaking at the intro, then at rest | on `server-1`, dimmed | absent | absent | absent | absent |
| `one-each` | on stage, `app-a` | on stage, `app-b` | on stage, `app-c` | on `server-1`, full colour | on `server-2`, full colour | on `server-3`, full colour | absent | absent | absent | absent |
| `idle` | as above | as above | as above | as above | as above | as above | 3 empty dashed slots beside the app on each server, 9 in all | absent | absent | absent |
| `hypervisor` | on stage, band on it | absent | absent | on `vm-1` | on `vm-2` | on `vm-3` | absent | on `server-1`'s front edge | three VMs on `server-1` | absent |
| `guest-os` | as above | absent | absent | on `os-1`, on `vm-1` | on `os-2`, on `vm-2` | on `os-3`, on `vm-3` | absent | present | present | three layers, one in each VM |
| `recap` | as above | absent | absent | as `guest-os` | as `guest-os` | as `guest-os` | absent | present | present | present; the three VMs have each pulsed once |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, remove 560, shake 480, hop
420, dim 420, undim 420, plus 120 between sequential beats. Every step stays under 8000 ms.

### Intro of `shared-server`

1. `shake` `app-b`: it takes the resources, 480 ms. Starts at 0.
2. `dim` `app-a` and `app-c`: the others slow down, 420 ms. Overlaps beat 1, starting at 0 as well. Ends at 480 ms.

### `shared-server` -> `one-each`

1. `undim` `app-a` and `app-c`: nothing is slowed any more, 420 ms. Starts at 0.
2. `show` `server-2` and `server-3`: two more servers, 560 ms. Overlaps beat 1, starting at 0.
3. `move` `app-b` to `server-2` and `app-c` to `server-3`, both with an arc, 820 ms. Starts at 280 ms, overlapping beats 1 and 2 (the plates are already visible by 224 ms). Ends at 1100 ms.

### `one-each` -> `idle`

1. `show` the three idle slots of `server-1`: unused capacity on the first server, 560 ms. Starts at 0.
2. `show` the three idle slots of `server-2`, 560 ms. Starts at 680 ms, after beat 1.
3. `show` the three idle slots of `server-3`, 560 ms. Starts at 1360 ms, after beat 2. Ends at 1920 ms.

### `idle` -> `hypervisor`

1. `hide` the nine idle slots, 420 ms. Starts at 0.
2. `move` `app-b` and `app-c` back towards `server-1`, to the positions of step one, 820 ms. Overlaps beat 1, starting at 0. Ends at 820 ms.
3. `remove` `server-2` and `server-3`: the two servers lift away, 560 ms. Starts at 940 ms, after beat 2. Ends at 1500 ms.
4. `show` `hypervisor`: the band on the front edge, 560 ms. Starts at 1620 ms, after beat 3. Ends at 2180 ms.
5. `enter` `vm-1`, 940 ms. Starts at 2300 ms, after beat 4.
6. `hop` `app-a`: it ends up resting on `vm-1`, 420 ms. Starts at 2780 ms, as `vm-1` lands. Overlaps beat 5.
7. `enter` `vm-2`, 940 ms. Starts at 3360 ms, after beat 5. Beat 6 has ended.
8. `hop` `app-b`, resting on `vm-2`, 420 ms. Starts at 3840 ms. Overlaps beat 7.
9. `enter` `vm-3`, 940 ms. Starts at 4420 ms, after beat 7.
10. `hop` `app-c`, resting on `vm-3`, 420 ms. Starts at 4900 ms. Overlaps beat 9. Ends at 5360 ms.

The artist decides how a VM lands where the app already stands (the app is lifted onto the VM's top at landing, which the `hop` covers).

### `hypervisor` -> `guest-os`

1. `enter` `os-1`, 940 ms. Starts at 0.
2. `hop` `app-a`, as the layer lands under it, 420 ms. Starts at 480 ms. Overlaps beat 1.
3. `enter` `os-2`, 940 ms. Starts at 1060 ms, after beat 1.
4. `hop` `app-b`, 420 ms. Starts at 1540 ms. Overlaps beat 3.
5. `enter` `os-3`, 940 ms. Starts at 2120 ms, after beat 3.
6. `hop` `app-c`, 420 ms. Starts at 2600 ms. Overlaps beat 5. Ends at 3060 ms.

The counts line also emphasises "operating systems: 3" for this step; see "Counts and labels".

### `guest-os` -> `recap`

1. `pulse` `vm-1`, 560 ms. Starts at 0.
2. `pulse` `vm-2`, 560 ms. Starts at 680 ms, after beat 1.
3. `pulse` `vm-3`, 560 ms. Starts at 1360 ms, after beat 2. Ends at 1920 ms.

## Counts and labels

Three counts on the stage, in this order, none with a limit or a floor:

- apps (`apps`): 3 at every step.
- servers (`machines`): 1, 3, 3, 1, 1, 1.
- operating systems (`os`): 1, 3, 3, 3, 3, 3.

At `guest-os` the counts line highlights "operating systems: 3". The value of `os` is the same at `hypervisor` and at `guest-os`, so the usual tint on a changed count does not fire; the scene has to emphasise it.

Scene labels: `server` = Server, `appA` = App A, `appB` = App B, `appC` = App C, `vm` = VM, `hypervisor` = hypervisor, `guestOs` = Guest OS.

## Must not show

- Containers, Pods, the Kubernetes Node icon, or any Kubernetes object.
- The hypervisor drawn as a fourth operating system. It is a band, not an `os` layer.
- Utilization as an exact percentage on the stage. The idle slots are not scaled to a number.

## Reduced motion and small screens

Each step's state alone must read. A reader with no animation, or with numbered markers in place of stickers, counts the plates and the blocks:

- `shared-server`: one plate, three apps, two dimmed.
- `one-each`: three plates, one app each, nothing dimmed.
- `idle`: three plates, one app and three empty slots on each.
- `hypervisor`: one plate with the hypervisor band, three VMs, one app on each.
- `guest-os`: the same, with a guest OS layer in each VM under the app.
- `recap`: as `guest-os`.

The counts line carries apps, servers and operating systems at every step, so the numbers do not depend on the stickers.
