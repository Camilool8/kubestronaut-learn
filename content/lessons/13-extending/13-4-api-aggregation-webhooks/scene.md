# Scene brief: 13.4 API aggregation and webhooks

## Actors

The API server is drawn as a front desk with one public counter. Everything a client sends arrives at that counter and
every answer leaves from it. Three doors lead from the desk to other rooms.

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `desk` | The API server: a front desk with one counter on its front face, towards the client | `control-plane` (NEW) | `api` (NEW) | `apiServer` ("API server"); also carries the tag `stillOneApi` |
| `client` | The caller, at the front of the scene | `app` (NEW) | none | `kubectl` ("kubectl") |
| `drawer` | The `backups` drawer of lesson 13.2: a custom kind's objects, on the desk's side of the counter | `drawer` (NEW) | none | `backups` ("backups") |
| `etcd` | The store under the drawer | `storage` | none | none (no label key names it) |
| `door-1` | Door one, with a leaf that slides aside when it opens | `gate` (NEW) | none | `aggregation`, shown from step `choose` |
| `door-2` | Door two | `gate` (NEW) | none | `admission`, shown from step `choose` |
| `door-3` | Door three | `gate` (NEW) | none | `conversion`, shown from step `choose` |
| `room-ms` | The room behind door one | `controller` | none | `metricsServer` ("metrics-server") |
| `room-hook` | The room behind door two | `controller` | none | `admissionWebhook` ("admission webhook") |
| `room-conv` | The room behind door three | `controller` | none | `conversionWebhook` ("conversion webhook") |
| `apisvc` | The APIService object that claims the path for door one | `config` | none | `apiService` ("APIService") |
| `board` | A small table of registered webhooks, two rows, each with its failure policy | `mini-table` (NEW) | none | rows read `admissionWebhook` with `failurePolicyFail`, and `admissionWebhook` with `failurePolicyIgnore` (the second one's room is not drawn) |
| `req` | Request beads: a metrics request, writes, and an object tagged `v1` then `v2` | effect (`flow`), not a block | none | tags `forwarded`, `v1`, `v2` |

NEW kind `control-plane`: asked for in lesson 12.3. The vocabulary reserves a look for control plane components but
defines no kind, and no existing kind reads as "the component every request goes through".

NEW kind `app`: asked for earlier. The client is a program that sends requests; none of the existing kinds is a caller.

NEW kind `drawer`: asked for in lesson 13.2. A drawer holds the objects of one custom kind; `storage` stands for
volumes and claims, which this drawer is not.

NEW kind `gate`: asked for in lesson 9.2. A door has an open and a closed state; no existing kind has one.

NEW kind `mini-table`: asked for earlier. A small board of text rows; no existing kind lists rows.

NEW icon `api`: asked for in lesson 12.3. The upstream community icon for the API server; no existing icon stands for
it.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone. Positions
are absolute. "Behind" means on the desk's side of the counter, away from the client.

- `room-ms`: at (0.6, 0), size 2.4 by 2. `room-hook`: at (4.8, 0), size 2.4 by 2. `room-conv`: at (9, 0), size 2.4 by 2.
  Each hidden until its door opens.
- `apisvc`: at (3.2, 0.8), size 1.4 by 0.8, in the gap between `room-ms` and `room-hook`. Hidden until step
  `apiservice`.
- `door-1`: at (1, 2.4), size 1.6 by 0.8. `door-2`: at (5.2, 2.4), size 1.6 by 0.8. `door-3`: at (9.4, 2.4), size 1.6
  by 0.8. Each door is centred in front of its room. The doors are drawn closed from the start.
- `desk`: at (3.4, 4.6), size 5.2 by 1.4. The counter is the front face, at y = 6.
- `drawer`: at (0.2, 4.6), size 2.6 by 1.4, to the left of the desk. `etcd`: at (0.2, 6.2), size 2.6 by 1, under it.
- `client`: at (4.6, 6.8), size 2.8 by 1.2, at the front centre.
- `board`: at (8, 6.6), size 3.8 by 1.4, at the front right. Hidden except in step `who-is-there`.
- No links are drawn. Request beads run from `client` to the counter, then from the counter through a door to its
  room, and back the same way. The object bead of step `conversion` starts at `drawer`.
- Stickers: `desk` and `client` above their blocks; `drawer` and each room above theirs; door stickers at the door's
  front edge. The `forwarded`, `v1` and `v2` tags sit on the beads. `stillOneApi` sits on the
  counter.

## Steps

"hidden" means not drawn. A door is "closed" or "open"; a room is "lit" or "dark" (dimmed). The beads and tags are the
state of `req`.

| step | `desk`, `client`, `drawer`, `etcd` | door one, `room-ms`, `apisvc` | door two, `room-hook` | door three, `room-conv` | `board` | `req` | counts |
|---|---|---|---|---|---|---|---|
| `limits` | drawn | door closed; room and `apisvc` hidden | door closed; room hidden | door closed; room hidden | hidden | none | hops 0, ways 1 |
| `apiservice` | drawn | door open; `room-ms` lit with sticker; `apisvc` drawn with sticker | closed | closed | hidden | metrics request, tag `forwarded`, rests in `room-ms` | hops 1, ways 2 |
| `transparent` | drawn; tag `stillOneApi` on the counter | door open; `room-ms` lit | closed | closed | hidden | reply has returned to `client` | hops 1, ways 2 |
| `admission` | drawn; `stillOneApi` hidden | open; `room-ms` lit | door open; `room-hook` lit with sticker | closed | hidden | write rests at the counter with a stamp | hops 2, ways 3 |
| `who-is-there` | drawn | open; lit | door open; `room-hook` dark | closed | drawn, two rows | several writes wait at the counter | hops 2, ways 3 |
| `conversion` | drawn | open; lit | open; `room-hook` lit again | door open; `room-conv` lit with sticker | hidden | object tagged `v2` at `client` | hops 3, ways 3 |
| `choose` | drawn | open; lit; sticker `aggregation` | open; lit; sticker `admission` | open; lit; sticker `conversion` | hidden | none | hops 3, ways 3 |
| `recap` | drawn; `stillOneApi` on the counter | as `choose` | as `choose` | as `choose` | hidden | none | hops 3, ways 3 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. A bead's flow is a runtime
effect, not an engine action; the times below allow for it. No step comes near 8000 ms. A door opens by a `move` of its
leaf.

### Opening of `limits`

This is how step `limits` plays when it is first reached, since no step comes before it.

1. `enter` `desk`: the front desk drops in with its counter (940 ms).
2. `enter` `client`: kubectl drops in at the front (940 ms), after beat 1 and a 120 ms gap.
3. `show` `drawer`, `etcd`, `door-1`, `door-2` and `door-3`: the drawer, its store and the three closed doors fade in
   (560 ms), after beat 2 and a 120 ms gap. They start together. Total about 2.7 s.

### `limits` -> `apiservice`

1. `enter` `apisvc`: the APIService drops in between the first two room slots, with its sticker (940 ms).
2. `move` `door-1`: the leaf slides aside (820 ms), after beat 1 and a 120 ms gap.
3. `show` `room-ms`: the lit room, with its sticker, fades in behind the door (560 ms). It starts with beat 2.
4. `pulse` `client`: kubectl pulses (560 ms), after beats 2 and 3 and a 120 ms gap, and the metrics request bead leaves
   it, tagged `forwarded`. The bead crosses the counter, goes through door one and stops in `room-ms`, about 1600 ms
   of flow that runs with this beat. Total about 3.6 s.

### `apiservice` -> `transparent`

1. `pulse` `room-ms`: the room pulses (560 ms) and the reply bead leaves it.
2. `show` `desk`: the tag `stillOneApi` fades onto the counter (560 ms) as the reply crosses it. The reply bead flows
   back through the door and over the counter to `client`, about 1600 ms. Beats 1 and 2 overlap with that flow and
   start together. Total about 1.7 s.

### `transparent` -> `admission`

1. `hide` `req`: the reply bead fades out (420 ms).
2. `move` `door-2`: its leaf slides aside (820 ms), after beat 1 and a 120 ms gap.
3. `show` `room-hook`: the lit room, with its sticker, fades in (560 ms). It starts with beat 2.
4. `pulse` `client`: kubectl pulses (560 ms), after beats 2 and 3 and a 120 ms gap, and a write bead leaves for the
   counter and stops there (about 700 ms of flow).
5. `pulse` `room-hook`: a copy of the write flows through door two into the room and the room pulses (560 ms) when it
   arrives, after beat 4 and a 120 ms gap. The copy's flow is about 800 ms.
6. `stamp` `req`: the copy returns to the counter (about 800 ms of flow, after beat 5 and a 120 ms gap) and a stamp
   lands on the waiting write (400 ms). Total about 4.8 s. The `stillOneApi` tag fades with beat 1.

### `admission` -> `who-is-there`

1. `show` `board`: the board fades in at the front right with its two rows (560 ms).
2. `dim` `room-hook`: the admission room goes dark (420 ms), after beat 1 and a 120 ms gap.
3. `pulse` `client`: kubectl pulses (560 ms), after beat 2 and a 120 ms gap, and several write beads leave for the
   counter and stop there, about 700 ms of flow. The earlier stamped write fades out with the start of this beat.
4. `shake` `desk`: the desk shakes (480 ms) as they pile up, after beat 3 and a 120 ms gap. Total about 2.5 s.

### `who-is-there` -> `conversion`

1. `hide` `board`: the board fades out (420 ms).
2. `undim` `room-hook`: the admission room lights again (420 ms).
3. `remove` `req`: the waiting write beads lift away and fade (560 ms). Beats 1, 2 and 3 start together.
4. `move` `door-3`: its leaf slides aside (820 ms), after the longest of them and a 120 ms gap.
5. `show` `room-conv`: the lit room, with its sticker, fades in (560 ms). It starts with beat 4.
6. `show` `req`: an object bead tagged `v1` appears at the drawer (560 ms), after beats 4 and 5 and a 120 ms gap.
7. `pulse` `room-conv`: the object bead flows from the drawer over the counter and through door three into the room,
   about 1400 ms, and the room pulses (560 ms) when it arrives, and the tag changes to `v2`. Beat 7 starts after beat
   6 and a 120 ms gap.
8. `hop` `req`: the bead, now tagged `v2`, flows back over the counter to `client`, about 1800 ms, and hops once (420
   ms) on arrival. Beat 8 starts after beat 7 and a 120 ms gap. Total about 6.3 s.

### `conversion` -> `choose`

1. `show` `door-1`: the sticker `aggregation` fades in (560 ms) while door one pulses.
2. `show` `door-2`: the sticker `admission` fades in (560 ms) while door two pulses, after beat 1 and a 120 ms gap.
3. `show` `door-3`: the sticker `conversion` fades in (560 ms) while door three pulses, after beat 2 and a 120 ms gap.
4. `hide` `req`: the `v2` object bead fades out (420 ms). It starts with beat 1. Total about 1.9 s.

### `choose` -> `recap`

1. `show` `desk`: the tag `stillOneApi` fades onto the counter (560 ms).
2. `pulse` `desk`: the counter pulses (560 ms). It starts with beat 1. Total about 0.6 s.

## Counts and labels

Two counts on the stage:

- Other servers involved in a request (`hops`, short "outside servers"), limit 3. It counts the doors opened so far,
  one room behind each: 0, 1, 1, 2, 2, 3, 3, 3.
- Ways of extending the API seen so far (`kinds`, short "ways"), limit 3: the CRD, aggregation, and webhooks. The
  conversion webhook counts with the admission webhook as the third way: 1, 2, 2, 3, 3, 3, 3, 3.

Scene labels, all from `en.yaml`: `apiServer` on the desk; `kubectl` on the client; `backups` on the drawer;
`aggregation`, `admission` and `conversion` on the doors from step `choose`; `metricsServer`, `admissionWebhook` and
`conversionWebhook` on the rooms; `apiService` on the APIService; `forwarded` as a tag on request beads;
`failurePolicyFail` and `failurePolicyIgnore` on the board's rows; `v1` and `v2` as
tags on the object bead; `stillOneApi` on the counter.

## Must not show

- The client connecting to a room directly: every bead crosses the counter, in and out.
- A webhook storing objects: the rooms hold no objects, and no bead goes from a room to the drawer or `etcd`.
- Aggregation used for the `backups` drawer: no bead goes from door one to the drawer, and `apisvc` is never near it.
- Any percentage, uptime figure or time promise on the board, or the doors.

## Reduced motion and small screens

Each step still shows the counter, which doors are open and whether the room behind each is lit or dark. Where
numbered markers replace stickers, the caption list repeats them.

- `limits`: the desk and its counter, the client, the drawer, and three closed doors.
- `apiservice`: door one open, `room-ms` lit, and the APIService; the metrics request is inside the room, tagged
  `forwarded`.
- `transparent`: the counter tagged `stillOneApi`; `room-ms` lit; the reply back at `client`.
- `admission`: door two open and `room-hook` lit; `room-ms` lit; a stamped write at the counter.
- `who-is-there`: the board with its two policy rows; `room-hook` dark; writes waiting at the counter.
- `conversion`: door three open and `room-conv` lit; the object tagged `v2` at the client; the other two rooms lit.
- `choose` and `recap`: three open doors, labelled, and three lit rooms; in `recap` the counter is tagged
  `stillOneApi`.
