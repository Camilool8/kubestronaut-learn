# Scene brief: 2.4 The API server and its watchers

The hub from lesson 2.1 again. The API server stands in the middle with etcd behind it, kubectl on its left, and the
scheduler, a controller and two kubelets around it. The reader sees clients hold open watch lines to the hub, and follows one
change, a new Pod, as it is written once through the hub.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `api` | The API server, drawn large in the centre; the three shelves sit on its top | `control-plane` (NEW) | none | `api` ("API server") |
| `shelf-pods` | A shelf inside `api` | none: a flat slab on the `api` top | none | `shelfPods` ("pods") |
| `shelf-nodes` | A shelf inside `api` | none: a flat slab on the `api` top | none | `shelfNodes` ("nodes") |
| `shelf-deploys` | A shelf inside `api` | none: a flat slab on the `api` top | none | `shelfDeploys` ("deployments") |
| `etcd` | The store behind the API server | `storage` | none | `etcd` ("etcd") |
| `l-etcd` | The link `api` to `etcd` (the blueprint calls it "the api to etcd link") | `mount` link (solid) | none | none |
| `kubectl` | The command-line client, on the left | `config` | none | `kubectl` ("kubectl") |
| `l-kubectl` | The one link `kubectl` to `api` | `mount` link (solid) | none | none |
| `verbs` | A row of tags under `l-kubectl` | none: a tag row | none | `verbs` ("get · list · watch · create · update · patch · delete") |
| `sched` | The scheduler | `controller` | none | `scheduler` ("scheduler") |
| `ctrl` | A controller | `controller` | none | `controller` ("controller") |
| `node-1` | A node, with a kubelet band along its front edge | `node` | `node` | band `kubelet` ("kubelet") |
| `node-2` | A second node, same look | `node` | `node` | band `kubelet` ("kubelet") |
| `w-sched` | Watch link `sched` to `api` | `selector` link (dashed), open, dashes moving | none | `watch` ("watch") |
| `w-ctrl` | Watch link `ctrl` to `api` | `selector` link, open, moving | none | `watch` |
| `w-kubelet-1` | Watch link `node-1` to `api` | `selector` link, open, moving | none | `watch` |
| `w-kubelet-2` | Watch link `node-2` to `api` | `selector` link, open, moving | none | `watch` |
| `card` | The Pod object on the pods shelf | `config` | `pod` | `pod` ("Pod web"); fields `fNode` ("node: node-1"), `fStatus` ("status: Running") and `fVersion` ("resourceVersion {v}", parameter `v`) |
| `token` | One small marker that carries a write along a link; it makes the three write hops | `token` (NEW in lesson 1.5; reuse unchanged) | none | `write` ("write") |
| `token-ev` | A second marker of the same look that carries an event down a watch link; it makes the two event hops | `token` (same as `token`) | none | `event` ("event") |
| `ret` | A thin link `api` to `node-1` | `owner` link (dotted), thinner than the watches; the blueprint gives no style, dotted keeps it apart from the dashed watches and the solid links | none | `ret` ("logs, attach") |

NEW kind `control-plane`: the vocabulary has no kind for the hub. `controller` (amber) means "keeps Pods running to a
spec", and the API server does not do that; `node` (stone) is a machine Pods stand on; `network` (orange) is the
Service's traffic colour. The API server is a role of its own and needs its own face set, so the reader can find it
again in lessons 2.1 to 2.7.

No new icon is needed: `node` and `pod` exist. `token` is the element lesson 1.5 introduces, so it is not new here.
`l-etcd`, `l-kubectl`, the shelves and `verbs` are named in the blueprint only as "link", "shelves" and "a row of
tags"; the ids above are this brief's.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles, so it fits a phone.

- `api`: at (4, 2), size 4 by 3, height about 0.8, open top.
  - `shelf-pods`: at (4.3, 2.4), size 1 by 2.2. `shelf-nodes`: at (5.5, 2.4), size 1 by 2.2. `shelf-deploys`: at (6.7,
    2.4), size 1 by 2.2. Each is a low slab on the `api` top.
  - `card`: on `shelf-pods`, at (4.4, 3.3), size 0.8 by 0.8, height 0.3, `pod` icon on its top. Its field is in its sticker.
- `etcd`: at (5, 0.2), size 3 by 1.3, directly behind `api`. `l-etcd`: from the `etcd` front (6.5, 1.5) to the `api`
  back (6.5, 2).
- `kubectl`: at (0, 2.8), size 2 by 1.2. `l-kubectl`: from (2, 3.4) to the `api` left face (4, 3.4).
- `verbs`: a tag row at (0.2, 4.3), size 3.6 by 0.5, under `l-kubectl`.
- `sched`: at (0.5, 0.2), size 2 by 1.2. `ctrl`: at (9.5, 0.2), size 2 by 1.2.
- `node-1`: at (1, 6.2), size 4.5 by 1.8, low plate; `node-2`: at (6.5, 6.2), size 4.5 by 1.8. Each has its `kubelet`
  band along the front edge and its `node` icon at its top left corner.
- Links, each an elbow with one bend:
  - `w-sched`: from the `sched` front (1.5, 1.4) via (1.5, 2.4) to the `api` left face (4, 2.4).
  - `w-ctrl`: from the `ctrl` front (10.5, 1.4) via (10.5, 2.4) to the `api` right face (8, 2.4).
  - `w-kubelet-1`: from the `node-1` back edge (2, 6.2) via (2, 5.6) to the `api` front (4.5, 5).
  - `w-kubelet-2`: from the `node-2` back edge (9, 6.2) via (9, 5.6) to the `api` front (7.5, 5).
  - `ret`: from the `api` front (5.4, 5) via (5.4, 5.6) to the `node-1` back edge (4.6, 6.2).
- `token` rests nowhere: it is drawn at the start of a link while a hop plays and is hidden between hops.
- Stickers: `api` label above and to the left of its top; `etcd` label above; `kubectl`, `scheduler` and `controller`
  labels above their blocks; the `kubelet` band is each node's label; `watch` labels sit on the middle of each watch
  link; `pod` label with the three field lines to the right of `card`; `ret` label beside its link.

## Steps

State at each step. "dimmed" means opacity 0.4. "hidden" means not drawn.

| step | `api` and `etcd` | `kubectl`, `l-kubectl`, `verbs` | `sched`, `ctrl`, `node-1`, `node-2` | watch links | shelves and `card` | `ret` | counts |
|---|---|---|---|---|---|---|---|
| `front` | `api` drawn large, no shelves; `etcd` drawn behind it with `l-etcd` | `kubectl` and `l-kubectl` drawn; `verbs` hidden | drawn, dimmed | hidden | hidden | hidden | watches 0, writes 0 |
| `resources` | as `front` | as `front`, `verbs` drawn | dimmed | hidden | three shelves drawn; no `card` | hidden | 0 / 0 |
| `watch` | as `front`, shelves drawn | drawn | full opacity | all four drawn, open and moving | shelves, no `card` | hidden | 4 / 0 |
| `fan-out` | as `watch` | drawn | full | all four drawn | `card` on `shelf-pods` with `fNode` and `fStatus`; no `fVersion` | hidden | 4 / 3 |
| `version` | as `fan-out` | drawn | full | all four drawn (`w-kubelet-2` has just reconnected) | `card` with `fNode`, `fStatus` and `fVersion` = 1043 (made up) | hidden | 4 / 3 |
| `only-etcd` | `l-etcd` has just pulsed | drawn | full | all four drawn | as `version` | drawn, labelled | 4 / 3 |
| `recap` | `api` has just pulsed | drawn | full | all four drawn | as `version` | drawn | 4 / 3 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats that overlap are
named. Every step stays under 8000 ms.

### `front` -> `resources`

1. `show` `shelf-pods`: the pods shelf fades in inside `api` (560 ms).
2. `show` `shelf-nodes`: starts with beat 1 (560 ms).
3. `show` `shelf-deploys`: starts with beat 1 (560 ms).
4. `show` `verbs`: the row of verb tags fades in under `l-kubectl` (560 ms), after beats 1 to 3 and a 120 ms gap.
   Total about 1240 ms.

### `resources` -> `watch`

1. `undim` `sched`: the scheduler returns to full opacity (420 ms).
2. `undim` `ctrl`: starts with beat 1 (420 ms).
3. `undim` `node-1`: starts with beat 1 (420 ms).
4. `undim` `node-2`: starts with beat 1 (420 ms).
5. `show` `w-sched`: the open dashed line from the scheduler to the API server fades in, its dashes moving (560 ms),
   after beats 1 to 4 and a 120 ms gap.
6. `show` `w-ctrl`: the controller's watch (560 ms), after beat 5 and a 120 ms gap.
7. `show` `w-kubelet-1`: the first kubelet's watch (560 ms), after beat 6 and a 120 ms gap.
8. `show` `w-kubelet-2`: the second kubelet's watch (560 ms), after beat 7 and a 120 ms gap. The watches count goes to
   4 and is tinted in place. Total about 3140 ms.

### `watch` -> `fan-out`

Three writes and two events, one after another. `token` carries each write and `token-ev` each event; each marker is
drawn at the start of its link, fades in while it travels and is hidden after it lands (its `show` overlaps its
`move`). The writes count is tinted each time a write lands.

1. `show` `token` (`write`): at `ctrl`, together with beat 2 (560 ms).
2. `move` `token`: from `ctrl` along `w-ctrl` to `api` (820 ms). Writes count 1 when it lands.
3. `hide` `token`: as it lands (420 ms); overlaps beat 4.
4. `enter` `card`: the Pod card drops onto `shelf-pods` (940 ms), after beat 2 and a 120 ms gap.
5. `show` `token-ev` (`event`) and `move` it from `api` along `w-sched` to `sched` (820 ms), after beat 4 and a 120 ms
   gap; the `show` (560 ms) runs with the `move`.
6. `hide` `token-ev`: as it lands (420 ms); overlaps beat 7.
7. `pulse` `sched`: the scheduler reacts (560 ms), starts with beat 6.
8. `show` `token` (`write`) and `move` it from `sched` along `w-sched` to `api` (820 ms), after beat 7 and a 120 ms
   gap. Writes count 2 when it lands.
9. `hide` `token`: as it lands (420 ms); overlaps beat 10.
10. `stamp` `fNode`: the card gains "node: node-1" (400 ms), after beat 8 and a 120 ms gap.
11. `show` `token-ev` (`event`) and `move` it from `api` along `w-kubelet-1` to `node-1` (820 ms), after beat 10 and a
    120 ms gap.
12. `hide` `token-ev`: as it lands (420 ms); overlaps beat 13.
13. `pulse` `node-1`: the kubelet band reacts (560 ms), starts with beat 12.
14. `show` `token` (`write`) and `move` it from `node-1` along `w-kubelet-1` to `api` (820 ms), after beat 13 and a
    120 ms gap. Writes count 3 when it lands.
15. `hide` `token`: as it lands (420 ms); overlaps beat 16.
16. `stamp` `fStatus`: the card gains "status: Running" (400 ms), after beat 14 and a 120 ms gap.

Beats 1 and 2 end at 820 ms, the card is down at 1880 ms, and the three writes and two events finish about 7800 ms
after the start, under 8000 ms.

### `fan-out` -> `version`

1. `stamp` `fVersion`: the tag "resourceVersion 1043" is stamped on the card (400 ms).
2. `hide` `w-kubelet-2`: the second kubelet's watch line breaks (420 ms), after beat 1 and a 120 ms gap.
3. `show` `w-kubelet-2`: the line is drawn again (560 ms), after beat 2 and a 120 ms gap. It is the reconnect.
4. `pulse` `fVersion`: the tag pulses (560 ms); starts with beat 3, to say the watcher resumes from this version.
   Total about 1620 ms.

### `version` -> `only-etcd`

1. `pulse` `l-etcd`: the link between `api` and `etcd` pulses (560 ms).
2. `show` `ret`: the thin link from `api` to `node-1`, labelled "logs, attach", fades in (560 ms), after beat 1 and a
   120 ms gap. Total about 1240 ms.

### `only-etcd` -> `recap`

1. `pulse` `api`: the API server pulses once (560 ms). Nothing else moves. Total 560 ms.

## Counts and labels

Counts on the stage (two):

- `watches`, "Watches open on the API server" (short "open watches"), no limit. Reaches 4 at `watch`, one per drawn watch line.
- `writes`, "Writes to the API server in this story" (short "writes"), no limit. Reaches 3 at `fan-out`: the controller's write, the scheduler's write and the kubelet's write.

Scene labels (texts in `en.yaml`): `api`, `shelfPods`, `shelfNodes`, `shelfDeploys`, `etcd`, `kubectl`, `verbs`,
`scheduler`, `controller`, `kubelet`, `watch`, `pod`, `fVersion` (parameter `v`: 1043), `fNode`, `fStatus`, `event`, `write`, `ret`.

## Must not show

- A link between any two components that is not the API server: scheduler to kubelet, controller to scheduler.
- Any client linked to etcd. Only `l-etcd`, from `api`, reaches it.
- Polling arrows that repeat.
- Real-looking version numbers presented as real: 1043 is made up, and the lesson text says so.

## Reduced motion and small screens

Each still picture reads by which watch lines are open and by the field on the Pod card. The counts line carries open
watches and writes.

- `front`: no watch lines, no card, no shelves; the clients are dimmed. Counts 0 / 0.
- `resources`: three shelves and the verb tags; still no watch lines and no card.
- `watch`: four open watch lines, the clients at full opacity, no card; watches 4.
- `fan-out`: the card on the pods shelf with its node and status fields, without a version tag; writes 3.
- `version`: the same card with a version tag, `resourceVersion 1043`, next to its node and status fields.
- `only-etcd`: the same card; the etcd link is drawn as before and the thin link labelled "logs, attach" is now there.
- `recap`: as `only-etcd`.

Where numbered markers replace stickers, the caption list repeats each sticker: API server, etcd, kubectl, the verbs,
scheduler, controller, the kubelet band, watch, event, write, the Pod card and its fields, and "logs, attach".
