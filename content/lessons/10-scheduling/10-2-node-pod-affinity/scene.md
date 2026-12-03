# Scene brief: 10.2 Node and Pod affinity

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node-1` | A node, a wide low plate that holds up to two Pods | `node` | `node` | tag `ssd` ("disk=ssd"); `hdd` ("disk=hdd") while the tag is flipped at step `ignored`; name `node1` |
| `node-2` | A node, same shape | `node` | `node` | tag `ssd` ("disk=ssd"); name `node2` |
| `node-3` | A node, same shape | `node` | `node` | tag `hdd` ("disk=hdd"); name `node3` |
| `deploy` | The Deployment `cache`, at the back left | `controller` | `deploy` | `cache` ("cache") |
| `pod-1` | The first cache Pod | `pod` | `pod` | none |
| `pod-2` | The second cache Pod | `pod` | `pod` | none |
| `pod-3` | The third cache Pod, `Pending` for a while | `pod` | `pod` | `pending` ("Pending") at steps `third`; none after |
| `magnet-node` | A small sign on `pod-1` showing a pull toward a target: the node-affinity rule, pulling toward `ssd` tags | `magnet` (NEW) | none | `pull` ("pull") |
| `magnet-pod` | A small sign on `pod-1` showing a push away from a target: the Pod anti-affinity rule, pushing away from cache Pods | `magnet` (NEW) | none | `push` ("push") |
| `cross` | Crossing-out marks, one per node when it applies. A cross carries a small copy of the pull glyph (label rule) or the push glyph (Pod rule), so the reason is readable without colour | sticker on a node | none | none |
| `bars` | Short score bars on `node-1` and `node-2`, step `preferred` and after, with a shorter bar on the node that holds a cache Pod already | `gauge` (NEW, as asked in 9.1) | none | none |
| `lock` | A small lock beside `node-1`'s tag | sticker on a node | none | `ignoredAfter` ("not checked again") |
| `chip-selector`, `chip-affinity`, `chip-anti` | Three chips in a row, from step `cost` on | `config` | none | the names nodeSelector, node affinity, Pod anti-affinity (see the gap below) |
| `chip-nodename` | A fourth chip, struck out | `config` | none | the name nodeName (see the gap below) |

NEW kind `magnet`: a small sign on a Pod that shows a pull or a push toward a target. Nothing existing shows
attraction or repulsion: stickers name things and links join things, neither says "wants to be near" or "stays away".
Draw it as a small plate on the Pod's top face with a horseshoe-magnet glyph and a plus (pull) or a minus (push) sign,
so shape and sign carry the meaning, not hue.

NEW kind `gauge` for `bars`: the same kind 9.1 asks for (a bar against a capacity). Here it is only a short bar. No
existing kind shows a score.

The crosses, the lock and the nodes' tags are stickers or marks on `node` blocks, not new kinds. The strike used on a
terminating Pod is the model for the cross.

No new icon is needed.

Gap in the blueprint: the chips need the texts "nodeSelector", "node affinity", "Pod anti-affinity" and "nodeName".
`scene.labelKeys` has no key for them, and I did not add any. They need keys, or a decision to draw the chips with
text that is not a label.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles.

- `deploy`: at (0, 0.2), size 3 by 1.4. Sticker `cache` above it.
- `node-1`, `node-2`, `node-3`: size 3.6 by 3.2, low plates in a row at y = 3: `node-1` at x = 0, `node-2` at
  x = 4.2, `node-3` at x = 8.4. Each node's tag sticker sits on its front edge; the name `node1`, `node2`, `node3` is
  a second, smaller sticker below the plate.
- Pod slots on a node: first slot at node x + 0.2, second slot at node x + 1.9, both at y = 4.4, size 1.5 by 1.4.
- `pod-1`: first slot of `node-1`, at (0.2, 4.4).
- `pod-2`: first slot of `node-2`, at (4.4, 4.4).
- `pod-3`: rests at step `preferred` in the second slot of `node-2`, at (6.1, 4.4). At step `third` it hovers at
  (5.2, 1.2), 0.6 tile above the ground, between the Deployment and the nodes.
- `magnet-node`, `magnet-pod`: size 0.8 by 0.8, on the top face of `pod-1`, side by side; each is shown only at the
  steps listed below.
- `cross`: drawn across the top face of a node plate, 3 by 2.4 tiles, inside its edges.
- `bars`: on `node-1` and `node-2`, along the back edge of each plate, 2.4 by 0.4, at y = 3.3.
- `lock`: beside the tag of `node-1`, 0.7 by 0.7.
- `chip-selector` at (0, 6.9), `chip-affinity` at (3, 6.9), `chip-anti` at (6, 6.9), `chip-nodename` at (9, 6.9),
  each 2.7 by 0.9.
- Links: none.

## Steps

State of each actor at each step. "hidden" means not drawn; "dim" means opacity 0.4.

| step | `node-1` | `node-2` | `node-3` | `deploy` | `pod-1` | `pod-2` | `pod-3` | `magnet-node`, `magnet-pod` | `cross` | `bars`, `lock` | chips | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `labels` | drawn, tag `ssd` | drawn, tag `ssd` | drawn, tag `hdd` | drawn | hidden | hidden | hidden | hidden | none | hidden | hidden | allowed 3, placed 0 |
| `required` | drawn, tag `ssd` | drawn, tag `ssd` | dim, tag `hdd` | drawn | on `node-1` | hidden | hidden | `magnet-node` on `pod-1`, pull | on `node-3` (pull glyph) | hidden | hidden | allowed 2, placed 1 |
| `ignored` | tag flipped to `hdd` | drawn, tag `ssd` | dim, tag `hdd` | drawn | on `node-1`, has not moved | hidden | hidden | `magnet-node` stays | on `node-3` | `lock` on `node-1` | hidden | allowed 2, placed 1 |
| `anti` | tag back to `ssd` | drawn, tag `ssd` | dim, tag `hdd` | drawn | on `node-1` | on `node-2` | hidden | `magnet-node` stays, `magnet-pod` shown | on `node-3` (pull glyph), on `node-1` (push glyph) | `lock` hidden | hidden | allowed 1, placed 2 |
| `third` | dim | dim | dim | drawn | on `node-1` | on `node-2` | hovering, `pending` | both stay | on `node-3` (pull), `node-1` (push), `node-2` (push) | hidden | hidden | allowed 0, placed 2 |
| `preferred` | drawn, tag `ssd` | drawn, tag `ssd` | dim, tag `hdd` | drawn | on `node-1` | on `node-2` | on `node-2`, second slot, no sticker | both stay | on `node-3` only | `bars` on `node-1` and `node-2` | hidden | allowed 1, placed 2 |
| `cost` | as `preferred` | as `preferred` | as `preferred` | drawn | as `preferred` | as `preferred` | as `preferred` | hidden | as `preferred` | as `preferred` | three chips, `chip-nodename` struck | allowed 1, placed 2 |
| `recap` | as `cost` | as `cost` | as `cost` | drawn | as `cost` | as `cost` | as `cost` | hidden | as `cost` | as `cost` | as `cost` | allowed 1, placed 2 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `labels` -> `required`

1. `dim` `node-3`: the hdd node fades to 0.4 (420 ms).
2. `show` `cross`: the cross with the pull glyph appears on `node-3` (560 ms). Beats 1 and 2 overlap and start
   together.
3. `enter` `pod-1`: the first cache Pod drops onto `node-1` (940 ms), after beats 1 and 2 and a 120 ms gap.
4. `show` `magnet-node`: the pull sign appears on `pod-1` (560 ms), after beat 3 and a 120 ms gap. The allowed count
   changes from 3 to 2 and the placed count from 0 to 1, each tinted in place. Total about 2720 ms.

### `required` -> `ignored`

1. `pulse` `node-1`: the plate pulses once while its tag flips from `ssd` to `hdd` (560 ms).
2. `show` `lock`: the lock fades in beside the tag (560 ms), after beat 1 and a 120 ms gap. `pod-1` does not move.
   Total about 1240 ms.

### `ignored` -> `anti`

1. `hide` `lock`: the lock fades out (420 ms).
2. `pulse` `node-1`: the plate pulses once while its tag flips back to `ssd` (560 ms). Beats 1 and 2 overlap and
   start together.
3. `show` `magnet-pod`: the push sign appears on `pod-1` (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `show` `cross`: the cross with the push glyph appears on `node-1` (560 ms), after beat 3 and a 120 ms gap.
5. `enter` `pod-2`: the second cache Pod drops onto `node-2` (940 ms), after beat 4 and a 120 ms gap. The allowed
   count changes from 2 to 1 and the placed count from 1 to 2. Total about 3300 ms.

### `anti` -> `third`

1. `enter` `pod-3`: the third cache Pod drops in at the hovering place and stays above the ground (940 ms).
2. `dim` `node-1`: (420 ms), after beat 1 and a 120 ms gap.
3. `dim` `node-2`: (420 ms). Beats 2 and 3 overlap and start together.
4. `show` `cross`: the push-glyph cross appears on `node-2` (560 ms), after beats 2 and 3 and a 120 ms gap. The cross
   on `node-1` stays and the one on `node-3` stays.
5. `show` `pod-3`: the `pending` sticker fades in on it (560 ms), after beat 4 and a 120 ms gap. The allowed count
   changes from 1 to 0. Total about 3300 ms.

### `third` -> `preferred`

1. `hide` `cross`: the crosses on `node-1` and `node-2` fade out (420 ms). The cross on `node-3` stays.
2. `undim` `node-1`: (420 ms).
3. `undim` `node-2`: (420 ms). Beats 1, 2 and 3 overlap and start together.
4. `show` `bars`: the score bars appear on `node-1` and `node-2` (560 ms), after beats 1 to 3 and a 120 ms gap.
5. `move` `pod-3`: the third Pod travels from its hovering place to the second slot of `node-2`, about 0.9 tile
   right and 3.2 tiles towards the viewer (820 ms), after beat 4 and a 120 ms gap. The `pending` sticker fades with
   it.
6. `ready` `pod-3`: the Pod's light pops once, as it lands (520 ms), after beat 5 and a 120 ms gap. The allowed count
   changes from 0 to 1. Total about 3100 ms.

### `preferred` -> `cost`

1. `show` `chip-selector`: the first chip fades in (560 ms).
2. `show` `chip-affinity`: (560 ms).
3. `show` `chip-anti`: (560 ms).
4. `show` `chip-nodename`: the fourth chip, already struck out (560 ms). Beats 1 to 4 overlap and start together.
   `magnet-node` and `magnet-pod` fade out with them (`hide`, 420 ms, in the same overlap). Total about 560 ms.

### `cost` -> `recap`

1. `pulse` `deploy`: the Deployment pulses once. Nothing else moves (560 ms).

## Counts and labels

Counts on the stage:

- `allowed`, "Nodes the next Pod may use" (short "allowed nodes"), limit 3.
- `placed`, "cache Pods placed" (short "placed"), limit 2.

Scene label keys (texts in `en.yaml`, kept short): `node1`, `node2`, `node3`, `ssd`, `hdd`, `cache`, `required`,
`preferred`, `pull`, `push`, `pending`, `ignoredAfter`, `topologyKey`, `hostname`.

`required`, `preferred`, `topologyKey` and `hostname` are free for the person who builds the scene to place: on the
magnet signs, the cross, the score bars or a caption near `pod-1`.

## Must not show

- A running Pod moving because a label changed. At step `ignored` the tag flips and `pod-1` stays still.
- A preferred rule crossing a node out. From step `preferred` the two ssd nodes carry bars, never a cross.
- Two cache Pods on one node before step `preferred`.
- A number printed for the score bars. Their lengths are a drawing scale only.

## Reduced motion and small screens

Each step still shows the three nodes with tags, which are crossed out, and where each Pod is.

- `labels`: three nodes tagged ssd, ssd, hdd; no Pod; none crossed.
- `required`: `node-3` crossed out; `pod-1` on `node-1`, with the pull sign.
- `ignored`: `node-1` tagged hdd with the lock; `pod-1` still on `node-1`; `node-3` crossed.
- `anti`: `pod-1` on `node-1` with the push sign; `node-1` and `node-3` crossed; `pod-2` on `node-2`.
- `third`: all three nodes crossed; `pod-3` hovering with the `Pending` sticker.
- `preferred`: `node-3` crossed; bars on `node-1` and `node-2`; `pod-3` on `node-2`.
- `cost`: as `preferred`, plus the chips and the struck-out `nodeName` chip.
- `recap`: the same picture as `cost`.

Where numbered markers replace stickers, the caption list repeats each sticker: the tags, the node names, `pull`,
`push`, `Pending`, the lock text and the chip names.
