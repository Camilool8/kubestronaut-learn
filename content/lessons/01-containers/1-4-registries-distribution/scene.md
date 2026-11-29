# Scene brief: 1.4 Registries and distribution

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `builder` | The machine that built the image | `node` | none | `ci` ("CI") |
| `registry` | The registry, drawn large | `storage` | none | `registry` ("Registry") |
| `lock` | A lock marker on `registry`, stamped from step `private` | none (a marker, not a block) | none | `lock` ("login required") |
| `man` | The manifest card on the registry | `config` | none | `manifest` ("manifest") |
| `l1`, `l2`, `l3` | The image's three layer tiles | `storage` | none | `layer` ("layer") |
| `man-n1`, `l1-n1`, `l2-n1`, `l3-n1` | Copies of the manifest and layers that arrive on `node-1` | same kind as the original, smaller | none | none |
| `l1-n2`, `l2-n2`, `l3-n2` | Copies of the layers that arrive on `node-2` | `storage`, smaller | none | none |
| `node-1`, `node-2` | The two nodes | `node` | `node` | `node1` ("Node 1"), `node2` ("Node 2") |
| `pod-a`, `pod-b` | Two Pods on `node-1` | `pod` | `pod` | `pod` ("Pod api") |
| `pod-c` | The Pod on `node-2`, with a status sticker | `pod` | `pod` | `pod` ("Pod api"); status sticker `errPull` ("ErrImagePull"), then `backoff` ("ImagePullBackOff") |
| `pol-if`, `pol-always`, `pol-never` | Three small policy tags beside `node-1` | none (small tags, not blocks) | none | `polIfNotPresent`, `polAlways`, `polNever` ("IfNotPresent", "Always", "Never") |
| `secret` | The Secret `regcred` | `config` | `secret` | `secret` ("Secret regcred") |
| `link-secret` | Link from `secret` to `pod-c` | `mount` link (solid) | none | none |
| `arrow-1`, `arrow-2` | Pull arrows from `node-1` and `node-2` up to `registry` | `selector` link (dashed) | none | none |

The blueprint marks no new box kind or icon as NEW: every block uses an existing kind (`node`, `storage`, `config`,
`pod`) and an existing icon (`node`, `pod`, `secret`). Three things are not in `docs/visual-vocabulary.md`, and none is
a kind or an icon: the lock marker on `registry`, the three policy tags, and the status sticker on `pod-c`.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 9 tiles, so it fits a phone.

- `builder`: at (0, 1.5), size 3 by 3, a plate. Its sticker label sits above it.
- `registry`: at (4.5, 0.5), size 4 by 3, large. The layer tiles `l1`, `l2`, `l3` rest on its top face in a row at
  (5, 1), (5.9, 1) and (6.8, 1), each 0.7 by 0.7. `man` rests in front of the row at (5, 2), size 2.5 by 0.6.
- Before they move, `l1` to `l3` stand on `builder` at (0.4, 2.6), (1.3, 2.6) and (2.2, 2.6), each 0.7 by 0.7.
- `node-1`: at (0, 5), size 5.5 by 3, a low plate. `node-2`: at (6.5, 5), size 5.5 by 3.
- On each node, positions relative to the plate's corner:
  - the first Pod (`pod-a` on `node-1`, `pod-c` on `node-2`) at (0.8, 0.8), size 1 by 1.
  - `pod-b` (`node-1` only) at (2.2, 0.8), size 1 by 1.
  - the copies row at (3.2, 1.0), (3.8, 1.0) and (4.4, 1.0), each 0.5 by 0.5, and `man-n1` at (3.2, 1.9), size 1.8
    by 0.5 (`node-1` only).
- Policy tags: a row in front of `node-1` at (0.3, 8.2), (2.0, 8.2) and (3.7, 8.2), each 1.5 by 0.5.
- `secret`: at (9.5, 3.4), size 1.2 by 1.2, to the right of `registry` and above `node-2`. `link-secret`: a solid link
  from its base to the top of `pod-c`. No namespace block is drawn.
- `arrow-1`: a dashed link from the top edge of `node-1` at (2.7, 5) to the front edge of `registry` at (5.2, 3.5).
  `arrow-2`: from the top edge of `node-2` at (9, 5) to the front edge of `registry` at (7.8, 3.5).
- Stickers: `pod` on each Pod with a short leader. `pod-c`'s status sticker sits above its sticker. `ci`, `registry`,
  `node1`, `node2` and `secret` sit beside their blocks. `lock` sits on the registry's front face. `manifest` and
  `layer` label the originals on the registry only.
- The code panel shows lines 10 and 11 dimmed until step `secret`, as the text says.

## Steps

State of each actor at each step. "hidden" means not drawn. The two arrows are hidden in every resting state; they
appear only inside a move.

| step | `builder` | `l1`-`l3` and `man` | `registry` and `lock` | `node-1` | `node-2` | `pod-a`, `pod-b` | `pod-c` | policy tags | `secret` and link | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `push` | drawn, sticker `ci`, its plate empty | on `registry` | drawn, large, no lock | hidden | hidden | hidden | hidden | hidden | hidden | 0 / 0 / 0 |
| `pull` | drawn | on `registry` | drawn, no lock | drawn, holds `man-n1` and `l1-n1` to `l3-n1` | drawn, empty | `pod-a` ready on `node-1`; `pod-b` hidden | hidden | hidden | hidden | 1 / 0 / 1 |
| `policy` | drawn | on `registry` | drawn, no lock | drawn, same copies | drawn, empty | `pod-a` and `pod-b` ready | hidden | shown: `pol-if` lit, `pol-always` and `pol-never` dimmed | hidden | 1 / 0 / 1 |
| `private` | drawn | on `registry` | drawn, `lock` stamped | drawn, same copies | drawn, empty | both ready | on `node-2`, status sticker `backoff`, not ready | shown, same | hidden | 1 / 2 / 1 |
| `secret` | drawn | on `registry` | drawn, `lock` stays | drawn, same copies | drawn, holds `l1-n2` to `l3-n2` | both ready | ready, status sticker gone | shown, same | drawn, linked to `pod-c` | 2 / 2 / 2 |
| `recap` | drawn | on `registry` | drawn, `lock` stays | as `secret` | as `secret` | both ready | ready | shown, same | drawn, linked | 2 / 2 / 2 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### Intro, before `push`

1. `enter` `builder`: the CI plate drops in with `l1`, `l2` and `l3` standing on it (940 ms). The three layers enter
   together with the plate.
2. `enter` `registry`: the large registry block drops in (940 ms), after beat 1 and a 120 ms gap.
3. `move` `l1`: the first layer travels up from `builder` onto `registry` (820 ms), after beat 2 and a 120 ms gap.
4. `move` `l2`: the second layer follows (820 ms), after beat 3 and a 120 ms gap.
5. `move` `l3`: the third layer follows (820 ms), after beat 4 and a 120 ms gap.
6. `enter` `man`: the manifest card lands on the registry in front of the layers, last (940 ms), after beat 5 and a
   120 ms gap. Total about 5880 ms.

### `push` -> `pull`

1. `enter` `node-1`: the first node plate drops in (940 ms).
2. `enter` `node-2`: the second node plate drops in (940 ms). Beats 1 and 2 overlap and start together.
3. `enter` `pod-a`: the Pod drops onto `node-1` (940 ms), after beat 2 and a 120 ms gap. It shows as starting.
4. `show` `arrow-1`: the pull arrow from `node-1` to `registry` fades in (560 ms), after beat 3 and a 120 ms gap.
5. `move` `man-n1`: a copy of the manifest card travels from `registry` down to `node-1` (820 ms), after beat 4 and a
   120 ms gap.
6. `move` `l1-n1`, `l2-n1`, `l3-n1`: copies of the three layers travel down to `node-1` (820 ms), after beat 5 and a
   120 ms gap. The three moves overlap and start together.
7. `hide` `arrow-1`: the arrow fades out (420 ms), after beat 6 and a 120 ms gap.
8. `ready` `pod-a`: the light turns green and pops (520 ms), after beat 7 and a 120 ms gap. The pulls count goes from
   0 to 1 and the nodes-with-image count from 0 to 1, tinted in place. `node-2` stays empty. Total about 5740 ms.

### `pull` -> `policy`

1. `enter` `pod-b`: the second Pod drops onto `node-1` (940 ms).
2. `show` `pol-if`, `pol-always`, `pol-never`: the three tags fade in beside `node-1` (560 ms). Beats 1 and 2
   overlap and start together.
3. `dim` `pol-always`, `pol-never`: the two tags not in use dim (420 ms), after beat 2 and a 120 ms gap. Beats 3 and
   4 overlap and start together.
4. `ready` `pod-b`: the Pod is ready at once (520 ms), after beat 1 and a 120 ms gap, with no pull and no arrow from
   the registry. No count changes. Total about 1580 ms.

### `policy` -> `private`

1. `stamp` `lock`: the lock lands on `registry` (400 ms).
2. `enter` `pod-c`: the Pod drops onto `node-2`, starting (940 ms), after beat 1 and a 120 ms gap.
3. `show` `arrow-2`: the pull arrow from `node-2` rises to `registry` (560 ms), after beat 2 and a 120 ms gap.
4. `shake` `arrow-2`: the arrow bounces back, refused (480 ms), after beat 3 and a 120 ms gap. The status sticker
   `errPull` shows on `pod-c` as this beat starts (560 ms, overlapping). The failed count goes from 0 to 1, tinted in
   place.
5. `shake` `arrow-2`: the arrow bounces back a second time (480 ms), after beat 4 and a 120 ms gap. The failed count
   goes from 1 to 2.
6. `shake` `pod-c`: the Pod shakes (480 ms), after beat 5 and a 120 ms gap.
7. `stamp` `backoff`: the status sticker changes to `ImagePullBackOff` (400 ms), after beat 6 and a 120 ms gap.
8. `hide` `arrow-2`: the arrow fades out (420 ms), after beat 7 and a 120 ms gap. Total about 5000 ms.

### `private` -> `secret`

1. `enter` `secret`: the Secret tile drops in next to `node-2` (940 ms).
2. `show` `link-secret`: the solid link from `secret` to `pod-c` fades in (560 ms), after beat 1 and a 120 ms gap.
3. `show` `arrow-2`: the pull arrow rises to `registry` again (560 ms), after beat 2 and a 120 ms gap. This time it
   holds: it passes the lock and does not bounce.
4. `move` `l1-n2`, `l2-n2`, `l3-n2`: copies of the three layers travel down to `node-2` (820 ms), after beat 3 and a
   120 ms gap. The three moves overlap and start together.
5. `hide` `arrow-2`: the arrow fades out (420 ms), after beat 4 and a 120 ms gap.
6. `ready` `pod-c`: the status sticker goes and the light turns green and pops (520 ms), after beat 5 and a 120 ms
   gap. The pulls count goes from 1 to 2 and the nodes-with-image count from 1 to 2, tinted in place. Total about
   4420 ms.

### `secret` -> `recap`

1. `pulse` `registry`: the registry pulses once (560 ms).
2. `pulse` `node-1`: the first node pulses (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `node-2`: the second node pulses (560 ms). Beats 2 and 3 overlap and start together. Total about 1240 ms.

## Counts and labels

Counts on the stage (three):

- `pulls`, "Successful pulls", no limit.
- `failed`, "Failed pull attempts", no limit.
- `cached`, "Nodes that already have the image", limit 2.

Scene label keys (texts in `en.yaml`, kept short): `ci`, `registry`, `lock`, `manifest`, `layer`, `node1`, `node2`,
`pod`, `errPull`, `backoff`, `polIfNotPresent`, `polAlways`, `polNever`, `secret`.

## Must not show

- A real registry's name or logo: `registry.example.com` is made up.
- The password in the diagram: the Secret tile carries only its name.
- Layers moving between the two nodes: each node pulls from the registry.
- The Secret outside the Pod's namespace.

## Reduced motion and small screens

Each still picture has to read by which nodes hold layer tiles, the status sticker on the Pod on node 2, and whether
the lock and the Secret are there. The counts line carries pulls, failed pulls and nodes with the image.

- `push`: CI and registry only. The registry holds the layers and the manifest; no node; no lock; counts 0, 0, 0.
- `pull`: `node-1` holds layer tiles and the manifest copy, `node-2` is empty; no lock, no Secret; counts 1, 0, 1.
- `policy`: as `pull`, with a second Pod on `node-1` and the three tags, one lit; counts 1, 0, 1.
- `private`: the lock is on the registry; the Pod on `node-2` stands on an empty node with the `ImagePullBackOff`
  sticker; no Secret; counts 1, 2, 1.
- `secret`: the lock is still there, the Secret is linked to the Pod on `node-2`, `node-2` holds layer tiles, and the
  Pod is ready; counts 2, 2, 2.
- `recap`: the same picture as `secret`.

Where numbered markers replace stickers, the caption list repeats each sticker: CI, Registry, login required,
manifest, layer, Node 1, Node 2, Pod api, ErrImagePull, ImagePullBackOff, the three policy values and Secret regcred.
