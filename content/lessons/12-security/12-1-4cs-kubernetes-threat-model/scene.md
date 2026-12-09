# Scene brief: 12.1 The 4Cs and the Kubernetes threat model

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `ring-cloud`, `ring-cluster`, `ring-container`, `ring-code` | Four nested rings, outermost first. Each is a low frame (a band), not a filled slab, so what stands in a band stays visible | `core-ring` (NEW, already asked for) | none | `cloud` ("Cloud"), `cluster` ("Cluster"), `container` ("Container"), `code` ("Code") |
| `data` | The data at the centre | `storage` | none | `data` ("Data") |
| `attacker` | A marked figure that stands at one position on the map | `intruder` (NEW) | none | `attacker` ("Attacker") |
| `api` | The API server, on the Cluster ring | `control-plane` (NEW, already asked for) | `api` (NEW, already asked for) | `apiServer` ("API server") |
| `node` | A node plate under the Container ring, with the kernel marked on it | `node` | `node` | `node` ("Node"); small sticker `kernel` ("Kernel") |
| `pod` | The Pod that runs the exposed app, in the Container ring | `pod` | `pod` | `pod` ("Pod") |
| `neighbours` | Two more Pods in the Container ring. Group | `pod` | `pod` | `neighbours` ("Neighbouring Pods"), on one |
| `token` | A small token. At `in-pod` it lies on the Pod; at `credentials` the attacker holds it as a key card | `token` (NEW, already asked for) | none | `token` ("Token") |
| `dial` | A dial with a needle. Its unlabelled face stands for "what this identity may do" | `gauge` (NEW, already asked for in 9.1 and 11.1) | none | none (see below) |
| `doors` | Three small stickers on the node, one per side door. Group | sticker on `node` | none | `kubelet` ("kubelet"), `runtimeSocket` ("runtime socket"), `staticPods` ("static Pods") |
| `source`, `registry` | The two stops of the conveyor, small blocks | `storage` | none | `source` ("source"), `registry` ("registry") |
| `conveyor` | A flat belt from `source` to `registry` and on to the Pod | `conveyor` (NEW) | none | none |
| `parcel` | The image travelling the belt | `container` | none | none |
| `reach-arrows` | Arrows from the attacker (or the API server) to what it touches, one per item in reach. Group | link `reach` (NEW) | none | none |
| `tags` | Four lesson-number tags on the walls. Group | sticker | none | `lessons122`, `lessons125`, `lesson129`, `lesson1210` |

NEW kind `intruder` for `attacker`: a marked figure that stands at a position on the map. Nothing existing represents
an adversary: every current kind is a Kubernetes object or a role of one.

NEW kind `conveyor` for `conveyor`: a flat belt with direction ticks. No existing kind shows something moving along a
route between stops; `network` means traffic to Pods.

NEW link style `reach` for `reach-arrows`: a solid line with an arrowhead, from the attacker to a thing it can
touch. The existing styles say owns (`owner`), selects (`selector`) and mounts (`mount`); none says "can touch".
Meaning is also carried by the arrowhead, not by colour.

Reused as asked in earlier lessons, no new reason needed: `core-ring`, `control-plane`, `token`, `gauge`, icon `api`.

Missing label keys: the blueprint's `labelKeys` have no key for the dial's "what this identity may do" or for a key
card. The scene uses `token` ("Token") for the key card, and the dial carries no sticker; step text and `sceneAlt`
name it. Add a key such as `identityMay` if the dial should be labelled.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8 tiles (x 0 to 11.8, y 0 to 7.6).

- `ring-cloud`: at (1.4, 0), 10.4 by 7.6. Sticker at its top-left corner.
- `ring-cluster`: at (2.4, 0.8), 8.4 by 6.0.
- `ring-container`: at (3.4, 1.6), 6.4 by 4.4.
- `ring-code`: at (4.4, 2.4), 4.4 by 2.8.
- `data`: at (5.8, 3.2), 1.6 by 1.2, inside `ring-code`.
- Each ring is a band 1.0 tile wide at the sides and 0.8 at top and bottom.
- `api`: at (5.6, 0.85), 2.0 by 0.7, in the top band of `ring-cluster`.
- `pod`: at (3.5, 3.0), 0.8 by 0.8, in the left band of `ring-container`. `token` lies on it at (3.6, 3.1), 0.4 by 0.3.
- `neighbours`: two Pods, 0.8 by 0.8, at (8.9, 2.6) and (8.9, 3.8), in the right band of `ring-container`.
- `node`: at (3.8, 5.25), 5.6 by 0.7, in the bottom band of `ring-container`. `kernel` sticker at its left end.
- `doors`: three stickers on the node's front edge at x = 5.2, 6.6 and 8.0.
- `attacker`, 0.7 by 0.7, stands at one of these places: outside, (0.3, 3.4); in the Pod's band, (3.6, 4.1); at the API server, (7.8, 0.85); on the node, (6.4, 5.25); in the Pod's band again, (3.6, 4.1).
- `dial`: at (7.8, 1.7), 1.0 by 0.7, in the top band of `ring-container`, next to the attacker at `credentials`.
- `source`: at (0, 6.6), 1.2 by 0.8. `registry`: at (0, 4.6), 1.2 by 0.8. `conveyor`: a belt from `source` up to `registry`, then right to the Pod at (3.5, 3.0), over the ring bands. The left margin (x 0 to 1.2, y 4.4 to 7.4) is free of rings.
- `reach-arrows`: from the attacker to what it touches. At `outside`, to `pod` (through the rings), and a probe toward `api` that stops at the edge of `ring-cloud`. At `in-pod` and `supply`, to `token`, to `neighbours` and down to `node` (the kernel). At `credentials`, from the attacker to `pod` and to `neighbours`. At `on-node`, to the three `doors` and to `pod`.
- `tags`: `lessons122` on `api`; `lessons125` on the left band of `ring-container`; `lesson129` on `conveyor`; `lesson1210` on the bottom band of `ring-cluster`, centred near (6.6, 6.4): that band is empty, so the tag stays clear of `api` and of `lessons122` in the top band. `lessons122` now carries four numbers and is wider than `api`; let it overhang `api` to the left, away from the attacker's place at (7.8, 0.85).

## Steps

"hidden" means not drawn. Rings and `data` are drawn at every step.

| step | `attacker` | `pod` | `neighbours`, `node`, `api` | `token`, `dial` | `doors` | `source`, `registry`, `conveyor`, `parcel` | `reach-arrows` | `tags` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `rings` | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | walls 4, in reach 0 |
| `outside` | outside the Cloud ring | drawn | `api` drawn; `neighbours`, `node` hidden | hidden | hidden | hidden | to `pod`; a probe toward `api` stopping at the Cloud ring | hidden | walls 4, in reach 1 |
| `in-pod` | in the Pod's band | drawn | all drawn | `token` on the Pod; `dial` hidden | hidden | hidden | to `token`, `neighbours`, `node` | hidden | walls 2, in reach 3 |
| `credentials` | at `api`, holding `token` as a key card | drawn | all drawn | `token` held by the attacker; `dial` drawn at a low setting | hidden | hidden | to `pod` and `neighbours` | hidden | walls 3, in reach 2 |
| `on-node` | on the node | drawn | all drawn | both hidden | drawn | hidden | to the three `doors` and to `pod` | hidden | walls 1, in reach 4 |
| `supply` | in the Pod's band, stepped out of the Pod | drawn | all drawn | `token` on the Pod; `dial` hidden | hidden | all drawn; `parcel` rests inside the Pod, then hidden | to `token`, `neighbours`, `node` | hidden | walls 2, in reach 3 |
| `map` | hidden | drawn | all drawn | `token` hidden; `dial` hidden | hidden | `source`, `registry`, `conveyor` drawn; `parcel` hidden | hidden | all four drawn | walls 4, in reach 0 |
| `recap` | hidden | as `map` | as `map` | hidden | hidden | as `map` | hidden | as `map` | walls 4, in reach 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step is
about 5000 ms, well under 8000. Beats listed as overlapping start together; the rest run in order.

### `rings` -> `outside`

1. `show` `pod`: the exposed app's Pod appears in the Container ring (560 ms), together with `api` on the Cluster ring. These two overlap.
2. `enter` `attacker`: the first attacker drops in outside the Cloud ring (940 ms), after beat 1 ends.
3. `show` `reach-arrows`: the arrow to `pod` and the probe toward `api` appear (560 ms). The two arrows overlap.
4. `shake` `reach-arrows`: the probe arrow shakes at the edge of the Cloud ring, where it stops (480 ms).

### `outside` -> `in-pod`

1. `show` `neighbours` and `node`: the neighbouring Pods and the node plate appear (560 ms). Overlap.
2. `move` `attacker`: along the arrow that reached the Pod, into the Pod's band in the Container ring (820 ms). It stops at the Pod's container.
3. `show` `token`: the token appears on the Pod (560 ms). Overlaps with beat 4.
4. `show` `reach-arrows`: three arrows appear, to `token`, to `neighbours` and down to the kernel on `node`; the old arrow to `pod` hides with them (560 ms). Overlaps with beat 3.
5. `pulse` `reach-arrows`: the three arrows pulse once, in turn, to answer "what can be reached from here" (560 ms).

### `in-pod` -> `credentials`

1. `hide` `reach-arrows`: the three arrows go (420 ms).
2. `move` `attacker`: from the Pod's band up to `api`, one ring outward (820 ms).
3. `show` `token`: the token appears in the attacker's hand as a key card (560 ms).
4. `show` `dial`: the dial appears beside the attacker at a low setting (560 ms). Overlaps with beat 3.
5. `show` `reach-arrows`: two arrows, to `pod` and to `neighbours` (560 ms).
6. `pulse` `dial`: the dial pulses (560 ms) to say that the setting decides the reach.

### `credentials` -> `on-node`

1. `hide` `reach-arrows`, `dial` and `token`: the arrows, dial and key card go (420 ms). Overlap.
2. `move` `attacker`: from `api` down onto the `node` plate (820 ms), one ring inward from the Cluster ring to the node under the Container ring. The attacker moves once and crosses one ring.
3. `show` `doors`: the three side-door stickers open onto the node, one after another, each overlapping the previous (560 ms each, 120 ms apart).
4. `show` `reach-arrows`: arrows to the three doors and to `pod` (560 ms). Overlaps with the last door.

### `on-node` -> `supply`

1. `hide` `attacker`, `doors` and `reach-arrows`: the node's attacker, doors and arrows go (420 ms). Overlap.
2. `show` `source`, `registry` and `conveyor`: the pipeline appears in the left margin (560 ms). Overlap.
3. `enter` `parcel`: the parcel drops onto the belt at `source` (940 ms).
4. `move` `parcel`: along the belt from `source` to `registry` (820 ms).
5. `move` `parcel`: from `registry` along the belt into the Pod (820 ms).
6. `hide` `parcel`: the parcel disappears into the Pod (420 ms).
7. `show` `attacker`: a new attacker appears at the Pod (560 ms), then `hop` `attacker` steps out of the Pod onto its band (420 ms).
8. `show` `token` and `reach-arrows`: the token and the three arrows to `token`, `neighbours` and the kernel (560 ms). Overlap.

### `supply` -> `map`

1. `remove` `attacker`: the attacker leaves (560 ms). Overlaps with `hide` `reach-arrows` and `token` (420 ms).
2. `stamp` `tags`: the four tags land, one after another, in lesson order: `lessons122`, `lessons125`, `lesson129`, `lesson1210` (400 ms each, 120 ms apart).

### `map` -> `recap`

1. `pulse` `ring-cloud`: the outer ring (560 ms).
2. `pulse` `ring-cluster`: the next ring (560 ms), after beat 1.
3. `pulse` `ring-container`: (560 ms), after beat 2.
4. `pulse` `ring-code`: the inner ring (560 ms), after beat 3.

## Counts and labels

Counts on the stage, both with a limit:

- walls left: limit 4.
- in reach: limit 4.

Labels, from `sceneLabels`: `cloud`, `cluster`, `container`, `code`, `data`, `attacker`, `apiServer`, `node`, `pod`,
`token`, `neighbours`, `kernel`, `kubelet`, `runtimeSocket`, `staticPods`, `source`, `registry`, `lessons122`,
`lessons125`, `lesson129`, `lesson1210`.

## Must not show

- The attacker crossing two rings in one step. (See the report: the blueprint's `outside` -> `in-pod` move runs from outside the Cloud ring to the Container ring, which crosses two. It follows the arrow that step `outside` drew.)
- The API server's checks applying to the node's side doors: no gate, shield or arrow from `api` to `doors`.
- A specific named product or exploit: no logo, CVE number or tool name on the attacker, the parcel or the Pod.

## Reduced motion and small screens

Each step still shows the four rings, where the attacker stands and what its arrows touch.

- `rings`: four rings and the data at the centre.
- `outside`: the attacker outside the Cloud ring, an arrow to the Pod, a probe stopped at the ring.
- `in-pod`: the attacker at the Container ring, three arrows to the token, the neighbours and the kernel.
- `credentials`: the attacker at the API server with the key card and the dial, two arrows.
- `on-node`: the attacker on the node, three open doors and an arrow to the Pod.
- `supply`: the pipeline drawn, the parcel gone, the attacker at the Pod and three arrows.
- `map` and `recap`: the rings with four tags and no attacker.

When numbered markers replace stickers, number the attacker, the API server, the node, the three doors and the four
tags, so the caption list names every one.
