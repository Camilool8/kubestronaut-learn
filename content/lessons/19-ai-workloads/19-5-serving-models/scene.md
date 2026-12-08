# Scene brief: 19.5 Serving models

One model server stands alone first. The stage then grows around it in the order a team meets the problems: a
Deployment and a Service, one KServe card with lines to several objects, a model split across three nodes, groups
of Pods under a LeaderWorkerSet, two dials, and a clock. The reader counts replicas and Pods.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `server` | The single model server Pod (steps `server` to `kserve`) | `pod` | `pod` | `modelServer` ("model server") |
| `gpu` | A small device block beside `server` | `device` (NEW) | none | `gpu` ("GPU") |
| `http` | A flow of beads arriving at `server` (and, at step `zero`, at the groups) | none (the runtime `flow` effect) | none | `http` ("HTTP") |
| `deploy` | The Deployment that owns `server` | `controller` | `deploy` | `deployment` ("Deployment") |
| `svc` | The Service in front of `server` | `network` | `svc` | `service` ("Service") |
| `vol` | The storage behind `server` | `storage` | `vol` (NEW, asked for in earlier lessons) | `volume` ("model cache") |
| `isvc` | A short card, the KServe object | `config` | none | `inferenceService` ("InferenceService") |
| `route` | A small card | `config` | none | `route` ("route") |
| `hpa` | A small card, the autoscaler (steps `kserve` and `signal`) | `config` | none | `autoscaler` ("autoscaler") |
| `node-1`, `node-2`, `node-3` | Three node plates | `node` | `node` | `node` ("node") on each |
| `bar` | One long bar laid across three Pods, the model split between them | `model-bar` (NEW) | none | `model` ("model") |
| `group-a`, `group-b`, `group-c` | An outlined set of three Pods across the three nodes. Each is `a-0`, `a-1`, `a-2` (and `b-`, `c-`). The `-0` Pod is the leader with a flag sticker | outline: dashed ghost line; Pods: `pod` | `pod` | `group` ("group") on the outline; `leader` ("leader") on the `-0` Pod; `worker` ("worker") on the others |
| `lws` | The set that owns the groups | `controller` | none | `leaderWorkerSet` ("LeaderWorkerSet llm") |
| `dial-cpu`, `dial-wait` | Two dials with a needle each | `gauge` (NEW, asked for in 9.1) | none | `cpu` ("CPU"), `waitingRequests` ("waiting requests") |
| `clock` | A wait clock with one hand | `turn-clock` (NEW, asked for in 19.2) | none | `coldStart` ("cold start") |
| `zero-tag` | A tag on each outline when the groups are empty | none (a tag sticker) | none | `zero` ("zero") |

NEW kind `device`: asked for in 9.7. Nothing existing draws an accelerator; `node` is a machine and `pod` a Pod.

NEW kind `model-bar`: one long bar laid across several Pods, to show one model split between them. Nothing existing
shows one thing spanning Pods; a `container` sits inside one Pod.

NEW kind `gauge`: asked for in 9.1. A dial with a needle, used here twice.

NEW kind `turn-clock`: asked for in 19.2. Used here as a wait clock with one hand.

NEW icon `vol`: already asked for in earlier lessons. Reuse the same drawing.

NEW flag sticker on the leader: a small flag-shaped sticker. If the engine has no flag shape, use the ordinary sticker
with the word `leader` and a distinct marker on the Pod's top face.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 7.4 tiles.

Steps `server` to `kserve` (left and middle of the scene):

- `server`: (2.0, 3.0), size 1.2 by 1.2. `gpu`: (3.5, 3.2), size 0.8 by 0.8, beside it.
- `http`: beads from (0.0, 3.6) to the front of `server`.
- `deploy`: (1.0, 1.0), size 3.0 by 1.0, behind `server`. `svc`: (1.0, 4.8), size 3.0 by 0.8, in front. `vol`: (5.0, 3.0),
  size 1.2 by 1.0, with a `mount` link to `server`.
- `isvc`: (7.0, 3.2), size 2.0 by 0.9. `route`: (7.0, 1.4), size 1.4 by 0.7. `hpa`: (8.8, 1.4), size 1.4 by 0.7.
  `owner` links run from `isvc` to `deploy`, `svc`, `route` and `hpa`.

Steps `too-big` to `recap` (the whole scene):

- `node-1`: (0.4, 3.4), size 3.2 by 3.6. `node-2`: (4.2, 3.4), same size. `node-3`: (8.0, 3.4), same size.
- Pods are 0.8 by 0.8. Row A (`group-a`): y 4.0, at x 1.6, 5.4 and 9.2. Row B (`group-b`): y 5.0, same x. Row C
  (`group-c`, a transient group): y 6.0, same x. The `-0` Pod of each group is on `node-1`.
- Each group outline spans its row from x 1.3 to x 10.3, 1.0 tile deep, dashed. `bar`: (1.4, 3.8), size 8.8 by 0.4,
  raised 0.8 tile above row A.
- `lws`: (4.2, 0.6), size 3.2 by 1.0, with an `owner` link to each group outline.
- `dial-cpu`: (8.2, 0.5), size 1.2 by 1.2. `dial-wait`: (9.8, 0.5), size 1.2 by 1.2. `hpa` at step `signal`: (0.6, 0.6), size
  1.6 by 0.8, with a `selector` link to `dial-wait`.
- `clock`: (5.0, 1.9), size 1.2 by 1.2. `zero-tag`: on the front edge of each group outline.

## Steps

"hidden" means not drawn. All Pods are ready unless noted. Counts are replicas / Pods.

| step | `server`, `gpu`, `http` | `deploy`, `svc`, `vol` | `isvc`, `route`, `hpa` | `node-1..3`, `bar` | `group-a`, `group-b` | `group-c` | `lws`, `dial-cpu`, `dial-wait` | `clock`, `zero-tag` | count |
|---|---|---|---|---|---|---|---|---|---|
| `server` | `server` ready, `gpu` beside it, beads arriving | hidden | hidden | hidden | hidden | hidden | hidden | hidden | 1 / 1 |
| `plain` | same | `deploy` owns `server`, `svc` in front with its traffic outline, `vol` behind with a mount link | hidden | hidden | hidden | hidden | hidden | hidden | 1 / 1 |
| `kserve` | same | same | `isvc` card, `route` and `hpa` beside it, owner links to `deploy`, `svc`, `route`, `hpa` | hidden | hidden | hidden | hidden | hidden | 1 / 1 |
| `too-big` | hidden | hidden | hidden | three nodes; `bar` across the row A Pods | `group-a` only: three Pods and outline, `group` sticker | hidden | hidden | hidden | 1 / 3 |
| `group` | hidden | hidden | hidden | three nodes; `bar` hidden | both groups, six Pods; flags on `a-0` and `b-0`; `group` stickers | hidden | `lws` with owner links to both outlines; dials hidden | hidden | 2 / 6 |
| `together` | hidden | hidden | hidden | three nodes | both groups ready | hidden (it fades in and out during the move) | `lws`; dials hidden | hidden | 2 / 6 |
| `signal` | hidden | hidden | `hpa` only, at (0.6, 0.6) | three nodes | both groups ready | hidden | `lws`; `dial-cpu` needle low; `dial-wait` needle high | hidden | 2 / 6 |
| `zero` | hidden | hidden | hidden | three nodes | outlines only, Pods hidden | hidden | `lws`; dials hidden | `clock` at three quarters; `zero-tag` on both outlines | 2 / 6 |
| `recap` | hidden | hidden | hidden | three nodes | both groups ready, flags on the leaders | hidden | `lws`; dials hidden | hidden | 2 / 6 |

## Motion

Beats run in order, each 120 ms after the previous one ends, unless a beat says it overlaps another. Every step stays
under 8000 ms.

### `server` -> `plain`

1. `enter` `deploy`: the Deployment drops in behind the Pod (940 ms).
2. `enter` `svc`: the Service drops in at the front (940 ms), after beat 1 and a 120 ms gap.
3. `enter` `vol`: the storage drops in behind the Pod (940 ms), together with beat 2.
4. `show` the links: owner from `deploy` to `server`, mount from `vol`, and the traffic outline round `svc` and `server`
   (560 ms), after beats 2 and 3 and a 120 ms gap. Total about 2680 ms.

### `plain` -> `kserve`

1. `show` `isvc`: the short card appears at the right (560 ms).
2. `show` `route` and `hpa`: both appear on the card (560 ms), after beat 1 and a 120 ms gap.
3. `move` `route` and `hpa`: they slide out to their places (820 ms), after beat 2 and a 120 ms gap.
4. `show` the owner links from `isvc` to `deploy`, `svc`, `route` and `hpa` (560 ms), after beat 3 and a 120 ms gap.
5. `pulse` `isvc`: the card pulses as it reaches all four (560 ms), together with beat 4. Total about 2860 ms.

### `kserve` -> `too-big`

1. `hide` `isvc`, `route`, `hpa`, `deploy`, `svc`, `vol`, `server`, `gpu`, `http` and their links (420 ms), all together.
2. `show` `node-1`, `node-2`, `node-3`: the three nodes appear (560 ms), after beat 1 and a 120 ms gap.
3. `enter` `a-0`, `a-1`, `a-2`: one Pod drops onto each node (940 ms), after beat 2 and a 120 ms gap.
4. `show` `bar`: the long bar appears across the three Pods (560 ms), after beat 3 and a 120 ms gap.
5. `show` `group-a` outline: the dashed outline appears round the three Pods (560 ms), together with beat 4.
6. `pulse` `bar`: the bar pulses once (560 ms), after beats 4 and 5 and a 120 ms gap. Total about 3500 ms.

### `too-big` -> `group`

1. `hide` `bar` (420 ms).
2. `show` `lws`: the set appears at the top (560 ms), after beat 1 and a 120 ms gap.
3. `show` the owner link from `lws` to the `group-a` outline (560 ms), after beat 2 and a 120 ms gap.
4. `enter` `b-0`, `b-1`, `b-2`: the second group's three Pods drop together (940 ms), after beat 3 and a 120 ms gap.
5. `show` the `group-b` outline and its owner link (560 ms), together with beat 4.
6. `show` the flag stickers on `a-0` and `b-0` (560 ms), after beat 4 and a 120 ms gap.
7. `ready` the six Pods (520 ms), after beat 6 and a 120 ms gap. Total about 4160 ms.

### `group` -> `together`

1. `show` `group-c`: a third outline with three Pods fades in as one block (560 ms).
2. `pulse` `lws`: the set pulses as the count changes (560 ms), after beat 1 and a 120 ms gap.
3. `hide` `group-c`: the whole block fades out (420 ms), after beat 2 and a 120 ms gap.
4. `shake` `b-1`: one Pod of the second group trembles, a failure (480 ms), after beat 3 and a 120 ms gap.
5. `terminate` `b-0`, `b-1`, `b-2`: all three Pods of the group fade together, so the group restarts as one (560 ms),
   after beat 4 and a 120 ms gap.
6. `show` `b-0`, `b-1`, `b-2`: the three Pods come back together (560 ms), after beat 5 and a 120 ms gap.
7. `ready` `b-0`, `b-1`, `b-2` (520 ms), after beat 6 and a 120 ms gap. Total about 4380 ms.

### `together` -> `signal`

1. `show` `dial-cpu` and `dial-wait`: both dials appear over the groups, needles at rest (560 ms), together.
2. `show` `hpa`: the autoscaler card appears at the left with a link to `dial-wait` (560 ms), after beat 1 and a 120 ms
   gap.
3. `move` the needle of `dial-wait` up to high (820 ms), after beat 2 and a 120 ms gap. The needle of `dial-cpu`
   stays low.
4. `move` the needle of `hpa` to follow `dial-wait` (820 ms), together with beat 3.
5. `pulse` `hpa` (560 ms), after beats 3 and 4 and a 120 ms gap. Total about 2860 ms.

### `signal` -> `zero`

1. `hide` `dial-cpu`, `dial-wait` and `hpa` (420 ms), together.
2. `hide` the six Pods: only the two dashed outlines stay (420 ms), after beat 1 and a 120 ms gap.
3. `show` `zero-tag` on both outlines (560 ms), after beat 2 and a 120 ms gap.
4. `show` `http`: beads arrive at the outlines (560 ms), after beat 3 and a 120 ms gap.
5. `show` `clock` (560 ms), together with beat 4.
6. `move` the hand of `clock` to three quarters (820 ms), after beats 4 and 5 and a 120 ms gap. Total about 3260 ms.

### `zero` -> `recap`

1. `hide` `zero-tag` (420 ms).
2. `show` the six Pods in their outlines (560 ms), after beat 1 and a 120 ms gap.
3. `ready` the six Pods (520 ms), after beat 2 and a 120 ms gap.
4. `hide` `clock` and `http` (420 ms), together with beat 3. Total about 1720 ms.

## Counts and labels

Two counts on the stage:

- `replicas` ("replicas"): copies of the model, limit 2. Reads 1, 1, 1, 1, 2, 2, 2, 2, 2 over the nine steps.
- `pods` ("pods"): Pods that make up those replicas, limit 6. Reads 1, 1, 1, 3, 6, 6, 6, 6, 6.

At step `zero` the count stays at the declared 2 and 6 while the Pods are drawn faded to outlines. The counts follow the
manifest, not what is running.

Scene labels: `modelServer`, `gpu`, `http`, `deployment`, `service`, `volume`, `inferenceService`, `route`,
`autoscaler`, `node`, `model`, `group`, `leader`, `worker`, `leaderWorkerSet`, `cpu`, `waitingRequests`, `zero`,
`coldStart`.

## Must not show

- A group with two leaders.
- A single Pod of a group restarting alone when the whole-group restart is drawn. At step `together` only a shake
  shows the failure; all three Pods then fade and return together.
- KServe drawn as a model server. The `isvc` card is a short card with no GPU and no Pod.
- A GPU on any Pod other than `server`: the groups' Pods carry none.
- A third group left on screen after step `together`.

## Reduced motion and small screens

Each step still shows the groups, which Pod is the leader, and the two counters.

- `server`: one Pod with a GPU and the HTTP arrow; counters 1 / 1.
- `plain`: the Deployment, the Service in front and the volume behind the Pod.
- `kserve`: the InferenceService card joined to the four objects.
- `too-big`: the bar across three Pods on three nodes, in one outline; counters 1 / 3.
- `group`: two outlined groups of three Pods, a flag on each leader, counters 2 / 6. With numbered markers in place of
  stickers, marker 1 is the LeaderWorkerSet, marker 2 a leader and marker 3 a worker.
- `together`: the two groups ready; the third group and the restart are motion only, so the step shows the set with 2 / 6.
- `signal`: the two dials, CPU low and waiting requests high, and the autoscaler.
- `zero`: two empty outlines with the zero tag and the cold start clock.
- `recap`: both groups ready with their leaders flagged, counters 2 / 6.
