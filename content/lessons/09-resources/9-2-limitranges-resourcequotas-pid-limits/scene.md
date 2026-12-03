# Scene brief: 9.2 LimitRanges, ResourceQuotas and PID limits

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `ns` | The namespace `team-a`: one wide plate that stays on stage for the whole lesson | `namespace` (NEW) | `ns` | `ns` ("team-a") |
| `gate` | A doorway in the plate's left edge, where arriving Pods stop to be checked | `gate` (NEW) | none | none |
| `post-lr` | The LimitRange, the first check post, outside the gate. It looks at one Pod by itself | `config` | none | `limitRange` ("LimitRange") |
| `post-rq` | The ResourceQuota, the second check post, next to the gate. It looks at the namespace total | `config` | none | `resourceQuota` ("ResourceQuota") |
| `budget` | A vertical bar inside the plate that fills with the CPU requests of the Pods inside | `gauge` (NEW) | none | `budget` ("requests.cpu"), plus `used` and `hard` as its two ends |
| `pod-plain` | The Pod `plain`, the one that arrives with no numbers | `pod` | `pod` | `plain` ("plain") |
| `marks` | A floor mark and a ceiling mark on `pod-plain`, drawn after the LimitRange fills it in | `marks` (NEW) | none | `defaultsAdded` ("defaults added") |
| `pod-greedy` | The Pod `greedy`, the one that asks for too much | `pod` | `pod` | `greedy` ("greedy") |
| `stamp-lr` | The Forbidden stamp left at `post-lr` | stamp (as the `rev N` stamp in 4.4) | none | `forbidden` ("Forbidden") |
| `deploy-api` | The Deployment `api`, a small block inside the plate behind its Pods | `controller` (small) | `deploy` | `api` ("api") |
| `pod-api-1`, `pod-api-2`, `pod-api-3` | The three Pods of `api` that fit in the budget | `pod` | `pod` | none |
| `pod-api-4` | The fourth Pod of `api`, fine by itself, refused for the total | `pod` | `pod` | none |
| `stamp-rq` | The Forbidden stamp left at `post-rq` | stamp (as the `rev N` stamp in 4.4) | none | `forbidden` ("Forbidden") |
| `node` | A node, below the plate. It appears at `pids` | `node` | `node` | `node` ("node") |
| `pid-counter` | A small counter on the node, with no number in it | `mini-table` (NEW) | none | `pidsPerPod` ("PIDs per Pod") |

NEW `namespace` (asked for in an earlier lesson): the name was reserved, and none of the existing box kinds is a boundary that holds other objects. The icon `ns` already exists.

NEW `gate`: `boundary` is only a line. This scene needs a line with a door in it, a place where a Pod can stop and be checked, and a plain boundary has no opening to stop at.

NEW `gauge` (asked for in 9.1): no existing kind or icon shows a quantity that fills up against a cap. One bar with a top mark is enough.

NEW `marks`: a floor mark and a ceiling mark on a Pod. No existing marker says "numbers were added to this Pod". A Pod light or ring says its state, not its resources.

NEW `mini-table` (reserved by earlier lessons, so the name is reused): a small label with a name and one value slot, here with no value, since the lesson gives no number for the PID limit.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone. Pods are 1 by 1.

- `ns`: at (4.5, 0.75), size 7 by 5. The plate stays for every step.
- `gate`: at (4.25, 3.25), size 0.5 by 2.5, on the plate's left edge. The arrival lane runs along y = 4, from x = 0 to the gate.
- `post-lr`: at (1.5, 2.5), size 1 by 1, beside the lane. `post-rq`: at (3, 2.5), size 1 by 1, between `post-lr` and the gate. A Pod in the lane at x = 1.5 is at `post-lr`, and at x = 3 it is at `post-rq`.
- Arrival point in the lane: (0, 4), a Pod's top-left corner.
- `pod-plain`: rests at (5.5, 4) in the plate.
- `marks`: on the faces of `pod-plain`, above its top; one short line above and one below its sticker position.
- `deploy-api`: at (6.75, 1.25), size 3 by 1, at the back of the plate.
- `pod-api-1`: at (6.75, 2.75). `pod-api-2`: at (8.25, 2.75). `pod-api-3`: at (9.75, 2.75).
- `budget`: at (9.75, 4), size 1.25 by 1.5, at the front right of the plate. Its top mark is the 1000m cap.
- `pod-greedy` and `pod-api-4`: rest at the arrival point (0, 4) before they move. They never go inside the plate.
- `stamp-lr`: at (1.5, 4), in the lane, level with `post-lr`. `stamp-rq`: at (3, 4), in the lane, level with `post-rq`.
- `node`: at (4.5, 6.5), size 7 by 1.5, below the plate. `pid-counter`: at (10, 6.75), size 1.5 by 0.75, on the node's top face.
- Links: none. Stickers sit above their blocks; the `budget` sticker is on its left, with `used` at the filled end and `hard` at the cap.

## Steps

State of each actor at the end of each step. "hidden" means not drawn.

| step | `ns`, `gate` | `post-lr`, `post-rq` | `budget` | `pod-plain`, `marks` | `pod-greedy`, `stamp-lr` | `deploy-api`, `pod-api-1` to `pod-api-3` | `pod-api-4`, `stamp-rq` | `node`, `pid-counter` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `no-guardrails` | drawn, empty plate | both drawn | drawn, empty | hidden | hidden | hidden | hidden | hidden | used 0, refused 0 |
| `defaults` | drawn | both drawn | filled to 100m | `pod-plain` inside the plate, ready; `marks` shown | hidden | hidden | hidden | hidden | used 100, refused 0 |
| `max` | drawn | both drawn | 100m | inside, with `marks` | `pod-greedy` gone; `stamp-lr` shown at `post-lr` | hidden | hidden | hidden | used 100, refused 1 |
| `quota` | drawn | both drawn | full, 1000m | inside, with `marks` | both hidden | `deploy-api` and three Pods inside, ready | hidden | hidden | used 1000, refused 1 |
| `over-budget` | drawn | both drawn | full, 1000m | inside, with `marks` | both hidden | inside, ready | `pod-api-4` gone; `stamp-rq` shown at `post-rq` | hidden | used 1000, refused 2 |
| `pids` | drawn | both dimmed | full, 1000m | inside, with `marks` | both hidden | inside, ready | both hidden | drawn, under the plate; counter shown | used 1000, refused 2 |
| `recap` | drawn | both dimmed | full, 1000m | inside, with `marks` | both hidden | inside, ready | both hidden | drawn; counter shown | used 1000, refused 2 |

Notes on the table:

- Every Pod that is drawn inside the plate is `ready` (lit). A refused Pod is never drawn inside the plate.
- The budget bar's value is the only quantity on the plate. It rises by 100 at `defaults` and by 900 at `quota`, and the counts line repeats it.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### `no-guardrails` -> `defaults`

1. `enter` `pod-plain`: the Pod lands at the arrival point of the lane (940 ms).
2. `pulse` `post-lr`: the LimitRange post pulses as it checks the Pod (560 ms), after beat 1 and a 120 ms gap.
3. `show` `marks`: the floor mark and the ceiling mark appear on `pod-plain` (560 ms). Beats 2 and 3 overlap and start together.
4. `move` `pod-plain`: the Pod travels along the lane, past both posts, through the gate to its place in the plate (820 ms), after beats 2 and 3 and a 120 ms gap.
5. `pulse` `budget`: the bar fills to 100m (560 ms). Beats 4 and 5 overlap and start together. Total about 2640 ms.

### `defaults` -> `max`

1. `enter` `pod-greedy`: the Pod lands at the arrival point of the lane (940 ms).
2. `shake` `pod-greedy`: the Pod shakes in front of `post-lr` (480 ms), after beat 1 and a 120 ms gap.
3. `stamp` `stamp-lr`: the Forbidden stamp lands at `post-lr` (400 ms), after beat 2 and a 120 ms gap.
4. `remove` `pod-greedy`: the Pod lifts and fades out (560 ms), after beat 3 and a 120 ms gap. The stamp stays. The budget bar does not move. Total about 2640 ms.

### `max` -> `quota`

1. `hide` `stamp-lr`: the stamp fades out (420 ms).
2. `enter` `deploy-api`: the Deployment lands at the back of the plate (940 ms). Beats 1 and 2 overlap and start together.
3. `enter` `pod-api-1`: the first Pod lands at the arrival point (940 ms), after beats 1 and 2 and a 120 ms gap.
4. `move` `pod-api-1`: it travels through both posts and the gate to its place (820 ms), after beat 3 and a 120 ms gap.
5. `enter` `pod-api-2`: the second Pod lands at the arrival point (940 ms). Beats 4 and 5 overlap and start together.
6. `move` `pod-api-2`: it travels in to its place (820 ms), after beats 4 and 5 and a 120 ms gap.
7. `enter` `pod-api-3`: the third Pod lands at the arrival point (940 ms). Beats 6 and 7 overlap and start together.
8. `move` `pod-api-3`: it travels in to its place (820 ms), after beats 6 and 7 and a 120 ms gap.
9. `pulse` `budget`: the bar fills to the top, 1000m (560 ms). Beats 8 and 9 overlap and start together. Total about 5060 ms.

### `quota` -> `over-budget`

1. `enter` `pod-api-4`: the fourth Pod lands at the arrival point (940 ms).
2. `pulse` `post-lr`: the LimitRange post pulses as the Pod passes it (560 ms), after beat 1 and a 120 ms gap.
3. `move` `pod-api-4`: the Pod travels along the lane to `post-rq` and stops there (820 ms), after beat 2 and a 120 ms gap.
4. `shake` `pod-api-4`: the Pod shakes in front of `post-rq` (480 ms), after beat 3 and a 120 ms gap.
5. `stamp` `stamp-rq`: the Forbidden stamp lands at `post-rq` (400 ms), after beat 4 and a 120 ms gap.
6. `remove` `pod-api-4`: the Pod lifts and fades out (560 ms), after beat 5 and a 120 ms gap. The stamp stays and the budget bar stays full. Total about 4360 ms.

### `over-budget` -> `pids`

1. `hide` `stamp-rq`: the stamp fades out (420 ms).
2. `dim` `post-lr`: the LimitRange post dims (420 ms).
3. `dim` `post-rq`: the ResourceQuota post dims (420 ms). Beats 1 to 3 overlap and start together.
4. `enter` `node`: the node lands under the plate (940 ms), after beats 1 to 3 and a 120 ms gap.
5. `show` `pid-counter`: the counter "PIDs per Pod" appears on the node (560 ms), after beat 4 and a 120 ms gap. Total about 2160 ms.

### `pids` -> `recap`

No beats. The scene rests as it was at `pids`. The blueprint gives no motion for this pair.

## Counts and labels

Counts on the stage (two):

- `used`, "of 1000m used", limit 1000, unit m.
- `refused`, "refused", limit 2.

Scene label keys (texts in `en.yaml`, kept short): `ns`, `limitRange`, `resourceQuota`, `budget`, `plain`, `greedy`, `api`, `forbidden`, `defaultsAdded`, `used`, `hard`, `node`, `pidsPerPod`.

## Must not show

- A refused Pod in Pending inside the namespace. A refused Pod stops in the lane and leaves; only its stamp stays.
- The LimitRange changing a Pod that already runs. `marks` appear only on `pod-plain` while it passes the post, and nothing changes the other Pods.
- A PID limit drawn inside the namespace. The PID counter belongs to the node, under the plate.

## Reduced motion and small screens

Each step's still state shows the plate, both posts, the budget bar value and which Pods are inside, without animation.

- `no-guardrails`: the empty plate, both posts, an empty bar. Used 0, refused 0.
- `defaults`: `plain` inside with its two marks; the bar at 100m. Used 100, refused 0.
- `max`: `plain` inside; a Forbidden stamp at the LimitRange post; the bar at 100m. Refused 1.
- `quota`: `plain` and three `api` Pods inside; the bar full at 1000m. Used 1000, refused 1.
- `over-budget`: as `quota`, plus a Forbidden stamp at the ResourceQuota post. Refused 2.
- `pids`: as `over-budget` without the stamp; both posts dimmed; the node below with its counter "PIDs per Pod".
- `recap`: as `pids`.

Where numbered markers replace stickers, the caption list repeats each sticker: team-a, LimitRange, ResourceQuota, requests.cpu with its used and hard ends, plain with its defaults added, greedy, api, Forbidden, node and PIDs per Pod.
