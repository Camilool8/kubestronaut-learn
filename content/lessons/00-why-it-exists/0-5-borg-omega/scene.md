# Scene brief: 0.5 Borg and Omega

A row of four machines and one question: who decides which machine runs what? The picture changes hands four times:
nobody, the Borgmaster, schedulers around a shared store, and an API server in front of that store. No Kubernetes
object appears except the plain tags of the last steps.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `m1`, `m2`, `m3`, `m4` | four machines, a wide low plate each | `node` | none | machine (`machine`), on `m1` only |
| `stray-1`, `stray-2`, `stray-3` | hand-placed apps, on `m1`, `m2` and `m4`, present at `many-machines` only | NEW `app` | none | none |
| `question` | a question mark above the row, present at `many-machines` only | none (a plain mark) | none | who decides? (`who`) |
| `borgmaster` | the central controller above the row | `controller` | none | Borgmaster (`borgmaster`) |
| `borglet-1` .. `borglet-4` | a band on each machine's front edge | none (a band on the `node` plate) | none | Borglet (`borglet`), on `borglet-1` only |
| `link-b1` .. `link-b4` | a link from `borgmaster` to each Borglet band | solid link (the `mount` style) | none | none |
| `job` | a card holding three tasks | `set` | none | job (`job`); long name `jobName`: ads-frontend-prod-eu-canary (made up) |
| `task-1`, `task-2`, `task-3` | the tasks of the job | `container` | none | task (`task`), on `task-1` only |
| `portA`, `portB`, `hostIp` | small labels on `task-1`, `task-2` and their shared machine at `borg-pain`: :31001, :31002 and 10.0.0.7 (made up) | none (label only) | none | `portA`, `portB`, `hostIp` |
| `store` | the shared cluster state, in the centre | `storage` | none | cluster state (`store`) |
| `sched-1`, `sched-2` | two schedulers beside the store | `controller` | none | scheduler (`scheduler`), on `sched-1` only |
| `link-s1`, `link-s2` | a link from each scheduler to the store | solid link (the `mount` style) | none | none |
| `api` | the API server, in front of the store | NEW `control-plane` | none | API server (`api`) |
| `link-api` | a link from `api` to the store | solid link (the `mount` style) | none | none |
| `tag-pod`, `tag-labels`, `tag-ip`, `tag-api` | four small plain tags in a row below `api` | `stamp` shape (as the `rev N` stamp) | none | Pod (`tagPod`), labels (`tagLabels`), IP per Pod (`tagIp`), one API (`tagApi`) |

NEW kind `app`: a plain program placed on a machine, with no Pod around it. The `pod` and `pod-alt` kinds are
Kubernetes objects, and `container` is rose and means a container inside its Pod; each would say something this lesson
does not yet teach. It is the same NEW kind that lessons 0.1 to 0.3 ask for.

NEW kind `control-plane`: the front door that every component reads and writes through. `controller` (amber) means
something that keeps Pods running to a spec, and `network` (orange) means something that sends traffic to Pods; the API
server is neither, and giving it either colour would mislead. It is the same NEW kind that lesson 12.3 asks for. No new
icon is needed.

The blueprint named no kind for `question`, the Borglets, the links, the port labels and the tags; these are the
choices above. No new link style: the plain solid `mount` line is the nearest, and the step text says what each link
joins.

## Layout

Floor about 12 by 8 tiles. Units are grid tiles, x to the right, y towards the viewer. Heights are for the artist to
tune.

- `m1`..`m4`: plates 2.4 by 1.6 at y 6.0, x 0.5, 3.4, 6.3 and 9.2.
- `borglet-1`..`borglet-4`: a band 2.4 by 0.3 along the front edge of each plate.
- `stray-1`, `stray-2`, `stray-3`: blocks 0.7 by 0.7 on `m1` (x 1.0), `m2` (x 4.4) and `m4` (x 10.0), y 6.5.
- `question`: x 5.4, y 3.2, size 1.2 by 1.2, centred above the row.
- `borgmaster`: block at x 4.8, y 0.3, size 2.4 by 1.2.
- `link-b1`..`link-b4`: straight lines from the Borgmaster's front edge to each Borglet band.
- `job`: card at x 0.5, y 0.4, size 2.6 by 1.0, with three tasks sitting on it. The long name fits on its top face.
- `task-1`..`task-3`: 0.7 by 0.7. At rest on machines: `task-1` on `m1` at x 1.0, `task-2` on `m2` at x 4.4, `task-3` on
  `m3` at x 7.3, all at y 6.5. At `borg-pain`, `task-2` rests on `m1` at x 1.9, beside `task-1`.
- `hostIp`: label above `m1` at x 1.4, y 5.2. `portA` and `portB`: labels above `task-1` and `task-2`.
- `store`: block at x 4.8, y 2.5, size 2.4 by 1.4.
- `sched-1`: block at x 1.5, y 2.5, size 2.0 by 1.2. `sched-2`: block at x 8.5, y 2.5, size 2.0 by 1.2.
- `link-s1`, `link-s2`: straight lines from each scheduler to the store, left and right.
- `api`: block at x 4.8, y 4.0, size 2.4 by 0.9, in front of the store. `link-api`: a short line from `api` to `store`.
- `tag-pod`, `tag-labels`, `tag-ip`, `tag-api`: tags 1.9 by 0.5 at y 5.1 and x 1.0, 3.5, 6.0 and 8.5.

## Steps

"absent" means not on stage.

| step | machines | borglets and `link-b` | strays and `question` | borgmaster | job | tasks | port labels and `hostIp` | store, schedulers and `link-s` | api and `link-api` | tags |
|---|---|---|---|---|---|---|---|---|---|---|
| `many-machines` | four plates, sticker on `m1` | absent | strays on three plates, question above the row | absent | absent | absent | absent | absent | absent | absent |
| `borg` | four plates | present, linked to the Borgmaster | absent | present, in charge | card present, short name | on `m1`, `m2`, `m3`, one each, ready | absent | absent | absent | absent |
| `borg-pain` | four plates | present | absent | present | card present, long name shown | `task-1` and `task-2` both on `m1`, shaking; `task-3` on `m3` | `:31001`, `:31002` and `10.0.0.7` shown | absent | absent | absent |
| `omega` | four plates | present | absent | present, dimmed | card present, short name | as `borg-pain` | absent | store, two schedulers, two links; `link-s2` retried once | absent | absent |
| `inherited` | four plates | present | absent | dimmed | card present | as `omega` | absent | present | present, in front of the store | four tags lit one after another |
| `recap` | four plates | present | absent | dimmed | card present | as `omega` | absent | present | present | four tags lit together |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, stamp 400, shake
480, dim 420, plus 120 between sequential beats. Every step stays under 8000 ms.

### `many-machines` -> `borg`

1. `hide` `question`: the question mark goes. Starts at 0, ends at 420.
2. `hide` `stray-1`, `stray-2`, `stray-3`: the hand-placed apps go. Starts at 0, ends at 420. Beats 1 and 2 overlap.
3. `enter` `borgmaster`: the central controller drops in above the row. Starts at 540, ends at 1480.
4. `show` `borglet-1` .. `borglet-4`, each with its link `link-b1` .. `link-b4`: a band and its link appear on each
   machine, 120 ms apart. Starts at 1600, ends at 2520. The four overlap each other.
5. `enter` `job`: the card arrives with its three tasks. Starts at 2640, ends at 3580.
6. `move` `task-1`: from the card to `m1`. Starts at 3700, ends at 4520.
7. `ready` `task-1`. Starts at 4640, ends at 5160.
8. `move` `task-2`: from the card to `m2`. Starts at 4640, ends at 5460. Beats 7 and 8 overlap.
9. `ready` `task-2`. Starts at 5580, ends at 6100.
10. `move` `task-3`: from the card to `m3`. Starts at 5580, ends at 6400. Beats 9 and 10 overlap.
11. `ready` `task-3`. Starts at 6520, ends at 7040.

The rest run in order.

### `borg` -> `borg-pain`

1. `move` `task-2`: from `m2` to `m1`, beside `task-1`, so two tasks share one machine. Starts at 0, ends at 820. This
   move is not in the blueprint's highlights; the step needs it.
2. `shake` `task-1` and `task-2`: both swing together. Starts at 940, ends at 1420.
3. `show` `portA`, `portB` and `hostIp`: two different ports on one shared address. Starts at 1540, ends at 2100. The
   three overlap.
4. `pulse` `job`: one pulse, as its long name shows (`jobName`). Starts at 2220, ends at 2780. The name appears at the
   start of the pulse.

All run in order, except where beats overlap as stated.

### `borg-pain` -> `omega`

1. `dim` `borgmaster`: and its four links with it. Starts at 0, ends at 420.
2. `hide` `portA`, `portB`, `hostIp`: the labels go. Starts at 0, ends at 420. Beats 1 and 2 overlap.
3. `enter` `store`: the cluster state drops in at the centre. Starts at 540, ends at 1480.
4. `enter` `sched-1`: the first scheduler. Starts at 1600, ends at 2540.
5. `enter` `sched-2`: the second scheduler. Starts at 1720, ends at 2660. Beats 4 and 5 overlap.
6. `show` `link-s1` and `link-s2`: each scheduler's link to the store. Starts at 2780, ends at 3340.
7. `pulse` `link-s1`: the first scheduler works on the store. Starts at 3460, ends at 4020.
8. `shake` `link-s2`: the second scheduler's change collides with the first (made up). Starts at 4140, ends at 4620.
9. `pulse` `link-s2`: it tries again. Starts at 4740, ends at 5300.

The rest run in order.

### `omega` -> `inherited`

1. `enter` `api`: the API server drops in front of the store. Starts at 0, ends at 940.
2. `show` `link-api`: its link to the store. Starts at 1060, ends at 1620.
3. `stamp` `tag-pod`: Pod. Starts at 1740, ends at 2140.
4. `stamp` `tag-labels`: labels. Starts at 2260, ends at 2660.
5. `stamp` `tag-ip`: IP per Pod. Starts at 2780, ends at 3180.
6. `stamp` `tag-api`: one API. Starts at 3300, ends at 3700.

All run in order.

### `inherited` -> `recap`

1. `pulse` `tag-pod`, `tag-labels`, `tag-ip`, `tag-api`: the four tags pulse together. Starts at 0, ends at 560. The
   four overlap.

## Counts and labels

Counts on the stage:

- Cluster managers Google had built (`systems`): 0 at `many-machines`, 1 at `borg` and `borg-pain`, 2 at `omega`,
  3 at `inherited` and `recap`. Limit (max): 3.
- Ideas Kubernetes kept (`kept`): 0 until `omega`, 4 at `inherited` and `recap`. No max or floor. It rises with the
  four tags.

Scene labels (keys): `machine`, `who`, `borgmaster`, `borglet`, `job`, `jobName`, `task`, `portA`, `portB`, `hostIp`,
`store`, `scheduler`, `api`, `tagPod`, `tagLabels`, `tagIp`, `tagApi`.

## Must not show

- Kubernetes object icons other than the plain tags: no pod, svc or deploy icon. Those objects are taught later.
- A real Google job name, or machine counts drawn literally. The four machines, the job name and the ports are made up.
- etcd by name.

## Reduced motion and small screens

Each still picture must show who is in charge.

- `many-machines`: nobody. Four machines with a few apps and a question mark.
- `borg`: the Borgmaster, linked to a Borglet band on every machine, with one task on each of three machines.
- `borg-pain`: the Borgmaster still in charge; two tasks on one machine with two ports on one address, and a long job name.
- `omega`: schedulers around a store, with the Borgmaster dimmed.
- `inherited`: an API server in front of the store, and four lit tags.
- `recap`: the same picture as `inherited`; with no motion it reads as the same four tags.

The four tags carry the last step without animation: they are drawn lit at `inherited` and `recap`. With numbered
markers in place of stickers, the caption list names the Borgmaster, the Borglets, the job and its tasks, the store,
the schedulers, the API server and the four tags.
