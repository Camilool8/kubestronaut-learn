# Scene brief: 2.7 A highly available control plane

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `cp-1`, `cp-2`, `cp-3` | Control plane machine plates | `control-plane` (NEW), drawn as a plate | none | `cp1`, `cp2`, `cp3` ("cp-1", "cp-2", "cp-3"). State sticker `down` ("down"). Tags: `tagInit` ("kubeadm init") on `cp-1`, `tagJoinCp` ("join --control-plane") on `cp-2` and `cp-3` |
| `api-1`, `api-2`, `api-3` | The API server of each plate | `controller` | none | `api` ("API server") |
| `sched-1`, `sched-2`, `sched-3` | The scheduler of each plate, drawn small | `controller` | none | `scheduler` ("scheduler") |
| `cm-1`, `cm-2`, `cm-3` | The controller manager of each plate, drawn small | `controller` | none | `controllerManager` ("controller manager") |
| `etcd-1`, `etcd-2`, `etcd-3` | An etcd member | `storage` | none | `etcd` ("etcd") |
| `etcd-host-1`, `etcd-host-2`, `etcd-host-3` | Separate machine plates that hold the etcd members in the external topology | `node` | none | `etcdHost` ("etcd host") |
| `lb` | The load balancer, outside the plates | `network` | `svc` | `lb` ("load balancer"); address label `endpoint` ("cp.example.com:6443") |
| `w-1`, `w-2`, `w-3` | Worker node plates | `node` | `node` | `worker` ("node"); tag `tagJoin` ("kubeadm join") |
| Pods on the workers, two per node | Running Pods | `pod` | `pod` | none |
| `kubectl` | The client | `config` | none | `kubectl` ("kubectl") |
| `lease-s`, `lease-c` | Lease cards | `config` | none | `leaseSched` ("Lease: scheduler → cp-1"), `leaseCm` ("Lease: controller manager → cp-1") |

NEW kind `control-plane`: a plate for a machine that runs the control plane. `node` cannot be used: it is the stone
plate of a machine that runs Pods, and this scene draws worker nodes and etcd hosts with it, so a control plane machine
would read as one of them. It needs its own face set in `scene.css` and an entry in `BOX_KINDS`.

No NEW icon: the load balancer uses `svc`, the workers `node`, the Pods `pod`. The API server, scheduler, controller
manager and etcd blocks carry no icon, and their stickers name them.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8.6 tiles, so it fits a phone.

- `etcd-host-1..3`: low plates, size 3.6 by 1.4, at (0, 0), (4.2, 0) and (8.4, 0): the back row. Hidden except in step
  `external`.
- `cp-1..3`: plates, size 3.6 by 2.6, at (0, 2), (4.2, 2) and (8.4, 2). Positions inside a plate are relative to its
  corner, so they travel with it:
  - API server: at (0.3, 0.3), size 1.4 by 0.9.
  - scheduler: at (2.0, 0.3), size 0.7 by 0.7.
  - controller manager: at (2.8, 0.3), size 0.7 by 0.7.
  - etcd member (stacked): at (0.3, 1.4), size 1.4 by 0.9.
  - tags: on the front edge of the plate.
- `etcd-N` in the external topology: at (0.3, 0.25) on `etcd-host-N`. From its place on `cp-N` that is a move of
  (0, -3.15) tiles, lifted on an arc.
- `kubectl`: at (0.2, 5.2), size 1.8 by 0.8.
- `lb`: at (3.2, 5.2), size 2.8 by 0.8. Its `endpoint` label sits beside its sticker.
- `lease-s` at (6.8, 5.2) and `lease-c` at (9.4, 5.2), each 2.5 by 0.8.
- `w-1..3`: plates, size 3.6 by 1.8, at (0, 6.8), (4.2, 6.8) and (8.4, 6.8). Two Pods on each, 0.8 by 0.8, at (0.5, 0.5)
  and (1.6, 0.5) relative to the plate. The `node` icon is at the plate's top left corner.
- Links, all drawn in the existing `mount` style (solid, 2px) because it is the only solid link; none of them means a
  volume mount here:
  - step `single`: from each of `w-1..3` and from `kubectl` straight to `api-1`.
  - from step `three-apis`: from each of `w-1..3` and from `kubectl` to `lb`, and from `lb` to `api-1..3`. No node or
    `kubectl` link goes to an API server directly once `lb` exists.
  - stacked (steps `stacked` and `join`, and `recap`): each `api-N` to `etcd-N`, and `etcd-1` to `etcd-2`, `etcd-1` to
    `etcd-3`, `etcd-2` to `etcd-3`.
  - step `external`: the three member links stay and follow the blocks. Each `api-N` also links to the two members it
    did not have, so every API server links to all three.
- Stickers: `lb`, `kubectl`, `api`, `etcd` and `worker` get a short leader each. Stickers on `sched` and `cm` are shown
  only on `cp-1`; on the other plates the blocks have the same shape and sit in the same place, so the reader matches
  them by position.

## Steps

"hidden" means not drawn. "lit" is full opacity, "dim" is the `dim` state (0.4).

| step | `cp-1` | `cp-2`, `cp-3` and their API servers | `api-1` | `sched`, `cm` | `etcd-1..3` | `etcd-host-1..3` | `lb` and `endpoint` | links | `lease-s`, `lease-c` | tags | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `single` | drawn, dim, `down` stamped | hidden | lit with the plate dimmed; `sched-1`, `cm-1` and `etcd-1` drawn inside it | `sched-1`, `cm-1` only | `etcd-1` only | hidden | hidden | nodes and `kubectl` to `api-1` are hidden (broken); Pods drawn as before | hidden | none | cps 1, lose 0, hosts 1 |
| `three-apis` | lit, `down` hidden | drawn, lit, each with its API server | lit | hidden (and `etcd-1` hidden) | hidden | hidden | drawn, lit, `endpoint` shown | nodes and `kubectl` to `lb`; `lb` to `api-1..3` | hidden | none | cps 3, lose 1, hosts 3 |
| `one-active` | lit | lit | lit | on each plate; lit on `cp-1`, dim on `cp-2` and `cp-3` | hidden | hidden | as above | as above | drawn, both naming `cp-1` | none | cps 3, lose 1, hosts 3 |
| `stacked` | lit | lit (`cp-3` is dim with `down` mid-step, then lit) | lit | as above | one on each plate | hidden | as above | as above, plus `api-N` to `etcd-N` and the three member links | drawn | none | cps 3, lose 1, hosts 3 |
| `external` | lit | lit | lit | as above | on `etcd-host-N`, off the plates | drawn, three | as above | as `stacked`, plus every `api-N` to all three members | drawn | none | cps 3, lose 1, hosts 6 |
| `join` | lit | lit | lit | as above | back on the plates | hidden | as above | as `stacked` | drawn | `tagInit` on `cp-1`, `tagJoinCp` on `cp-2` and `cp-3`, `tagJoin` on `w-1..3` | cps 3, lose 1, hosts 3 |
| `recap` | lit | lit | lit | as above | on the plates | hidden | as above, `lb` pulsed on arrival | as `stacked` | drawn | as `join` | cps 3, lose 1, hosts 3 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats listed as
overlapping start at the same moment. No step comes near 8000 ms.

### Intro of `single`

1. `dim` `cp-1`: the plate and everything on it fade to 0.4 (420 ms).
2. `stamp` `down` on `cp-1`: the state sticker lands (400 ms), after beat 1 and a 120 ms gap.
3. `hide` the links from `w-1..3` and from `kubectl` to `api-1`: they break (420 ms). Beats 2 and 3 overlap and start
   together. The Pods on the workers get no beat. Total about 940 ms.

### `single` -> `three-apis`

1. `undim` `cp-1`: the plate lights up again (420 ms).
2. `hide` `down`: the state sticker goes (420 ms).
3. `hide` `sched-1`, `cm-1` and `etcd-1`: the plate shows only its API server for now (420 ms). Beats 1, 2 and 3
   overlap and start together.
4. `enter` `cp-2` and `cp-3`: the two new plates drop in (940 ms), after beats 1 to 3 and a 120 ms gap. The two
   overlap and start together.
5. `enter` `api-2` and `api-3`: their API servers drop in (940 ms), after beat 4 and a 120 ms gap. The two overlap.
6. `enter` `lb`: the load balancer drops in, outside the plates (940 ms), after beat 5 and a 120 ms gap.
7. `show` `endpoint`: the address label fades in beside it (560 ms), after beat 6 and a 120 ms gap.
8. `show` the links from `w-1..3` and `kubectl` to `lb` and from `lb` to `api-1..3` (560 ms), after beat 7 and a 120 ms
   gap. They overlap and start together. Total about 4960 ms.

### `three-apis` -> `one-active`

1. `enter` `sched-1` and `cm-1` (940 ms). The two overlap and start together.
2. `enter` `sched-2` and `cm-2` (940 ms), after beat 1 and a 120 ms gap.
3. `enter` `sched-3` and `cm-3` (940 ms), after beat 2 and a 120 ms gap.
4. `dim` `sched-2`, `cm-2`, `sched-3` and `cm-3`: the copies that stand by (420 ms), after beat 3 and a 120 ms gap.
   The four overlap and start together.
5. `enter` `lease-s` and `lease-c`: the two Lease cards name `cp-1` (940 ms), after beat 4 and a 120 ms gap. The two
   overlap. Total about 4660 ms.

### `one-active` -> `stacked`

1. `enter` `etcd-1` (940 ms).
2. `enter` `etcd-2` (940 ms), after beat 1 and a 120 ms gap.
3. `enter` `etcd-3` (940 ms), after beat 2 and a 120 ms gap.
4. `show` the links `api-N` to `etcd-N` and the three member links (560 ms), after beat 3 and a 120 ms gap. They
   overlap and start together.
5. `dim` `cp-3`: the plate and its blocks fade to 0.4 (420 ms), after beat 4 and a 120 ms gap.
6. `stamp` `down` on `cp-3` (400 ms). Beats 5 and 6 overlap and start together.
7. `pulse` `cp-1` and `cp-2`: the two plates that keep working (560 ms), after beats 5 and 6 and a 120 ms gap. The two
   overlap.
8. `undim` `cp-3` (420 ms), after beat 7 and a 120 ms gap.
9. `hide` `down` on `cp-3` (420 ms). Beats 8 and 9 overlap and start together. Total about 5500 ms.

### `stacked` -> `external`

1. `enter` `etcd-host-1`, `etcd-host-2` and `etcd-host-3`: the three machines drop in at the back (940 ms). They
   overlap and start together.
2. `move` `etcd-1`, `etcd-2` and `etcd-3` onto the hosts, each on an arc (820 ms), after beat 1 and a 120 ms gap. The
   three overlap and start together. The member links follow the blocks.
3. `show` the links from each API server to the two members it did not have (560 ms), after beat 2 and a 120 ms gap.
   They overlap and start together. Total about 2560 ms.

### `external` -> `join`

1. `move` `etcd-1`, `etcd-2` and `etcd-3` back onto their plates (820 ms). The three overlap and start together.
2. `hide` the links from each API server to the members that are not on its own plate (420 ms). Beats 1 and 2 overlap
   and start together.
3. `remove` `etcd-host-1`, `etcd-host-2` and `etcd-host-3` (560 ms), after beat 1 and a 120 ms gap. The three overlap
   and start together.
4. `stamp` `tagInit` on `cp-1` (400 ms), after beat 3 and a 120 ms gap.
5. `stamp` `tagJoinCp` on `cp-2` (400 ms), after beat 4 and a 120 ms gap.
6. `stamp` `tagJoinCp` on `cp-3` (400 ms), after beat 5 and a 120 ms gap.
7. `stamp` `tagJoin` on `w-1`, `w-2` and `w-3` (400 ms), after beat 6 and a 120 ms gap. The three overlap and start
   together. Total about 3580 ms.

### `join` -> `recap`

1. `pulse` `lb`: the one address in front of everything (560 ms). Nothing else moves.

## Counts and labels

Three counts sit on the stage. None has a limit or a floor; each takes the value of its step.

- `cps`, "control plane machines": 1, then 3 from `three-apis`.
- `lose`, "can lose": 0 at `single`, then 1.
- `hosts`, "machines needed": 1 at `single`, 3, 6 at `external`, 3 again from `join`.

Scene labels, with their text: `cp1` "cp-1", `cp2` "cp-2", `cp3` "cp-3", `down` "down", `tagInit` "kubeadm init",
`tagJoinCp` "join --control-plane", `api` "API server", `scheduler` "scheduler", `controllerManager`
"controller manager", `etcd` "etcd", `etcdHost` "etcd host", `lb` "load balancer", `endpoint`
"cp.example.com:6443", `worker` "node", `tagJoin` "kubeadm join", `kubectl` "kubectl", `leaseSched`
"Lease: scheduler → cp-1", `leaseCm` "Lease: controller manager → cp-1".

## Must not show

- Pods on the worker nodes stopping when the control plane is down.
- Two schedulers lit at once, or two controller managers lit at once.
- A node or `kubectl` linked to one API server directly once the load balancer exists.
- Four or two control plane machines.
- The load balancer drawn as part of Kubernetes: it is outside the plates.

## Reduced motion and small screens

Each still picture must read by three things: the number of control plane plates, where the etcd blocks sit (on the
plates or on their own machines), and whether the links end at the load balancer. The counts line carries control plane
machines, can lose and machines needed.

- `single`: one plate, dim with `down`, broken links. The count 0 for can lose reads the failure.
- `three-apis`: three plates, one load balancer, every link ends at it.
- `one-active`: scheduler and controller manager lit on `cp-1` only, two Lease cards.
- `stacked`: an etcd block on each plate. Under reduced motion the failure of `cp-3` is not shown: the picture ends with
  all three lit, so the count "can lose 1" and the text carry it.
- `external`: three etcd host machines behind the plates, nine links from the API servers to the members, machines
  needed 6.
- `join`: the stacked picture with the init tag on `cp-1`, the join tag on `cp-2` and `cp-3`, and the node join tags.
- `recap`: the `join` picture, tags kept, with the load balancer pulsed. With numbered markers in place of stickers, the markers on the plates, the
  etcd blocks, the load balancer and the Lease cards keep the same order in the caption list on every step.
