# Scene brief: 20.2 The guardrail model

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `host` | The host outline round the agent, the same one lesson 20.1 draws (`boundary`, already asked for) | `boundary` | none | none |
| `agent` | The agent: a model box in the middle of the host outline, on stage from the first step | `model` (NEW) | none | `agent` |
| `admin-key` | A large key the agent holds, at step `agency` only | `token` (already asked for) | none | `admin` |
| `agent-key` | A small blank key the agent holds, from step `identity` | `token` | none | `agent` |
| `teeth` | Three teeth on the front edge of `agent-key`: `tooth-get`, `tooth-list`, `tooth-watch`, from step `least` | part of `token` | none | `get`, `list`, `watch` |
| `clock` | A small clock on `agent-key`, at step `token` | `turn-clock` (NEW, already asked for) | none | `expires` |
| `ring1` | Ring one: a closed circle round `agent` and its key | `ring` (NEW) | none | `identity` |
| `ring2` | Ring two: a closed circle round ring one and the namespace group | `ring` | none | `permissions` |
| `ring3` | Ring three: a closed circle round ring two, drawn dashed | `ring`, dashed | none | `tools` |
| `ring4` | Ring four: a closed circle round ring three | `ring` | none | `approval` |
| `sa` | The ServiceAccount, a small block between ring one and ring two | `config` | `sa` (NEW, already asked for) | `serviceAccount` |
| `rb` | The RoleBinding, a small block between ring one and ring two | `config` | `rb` (NEW, already asked for) | `roleBinding` |
| `role` | The `view` Role, a small block between ring one and ring two | `config` | `c-role` (NEW, already asked for) | `view` |
| `ns` | The namespace: a flat plate under ring two that `sa`, `rb` and `role` stand on | `namespace` (NEW, already asked for) | `ns` | `namespace` |
| `api` | The API server, outside the rings on the right, from step `prove` | `control-plane` (NEW, already asked for) | `api` (NEW, already asked for) | none |
| `card-delete`, `card-list`, `card-secret` | Three question cards, together the group `cards` | `config` | none | `deletePods`, `listPods`, `getSecrets` |
| `verdict-delete`, `verdict-list`, `verdict-secret` | A small chip on each card with the answer | none (a marker) | none | `no`, `yes`, `no` |
| `tool-fan` | The fan of tool cards the server offers: `tool-get`, `tool-list`, `tool-delete`, from step `tools` | `config` cards | none | `readOnly` on the fan; `deletePods` on `tool-delete` |
| `denied` | A small chip standing for the denied kind: a `secret` icon with a strike through it | `config` | `secret` | `deniedSecret` |
| `person` | A person standing on ring four, from step `approve` | `person` (NEW, already asked for) | none | `person` |
| `stamp` | The stamp the person holds | none (a marker) | none | `approve` |
| `strip` | A paper strip of text lines running round the whole scene, from step `audit` | `log-strip` (NEW) | none | `auditLog`; each line reads `asAgent` |
| `link-rb-sa`, `link-rb-role` | A dashed line from `rb` to `sa` and from `rb` to `role` | `selector` link | none | none |

NEW kind `model`: asked for in lesson 20.1. The agent is software that holds a model, not a Pod, a controller or a
node. No existing kind fits.

NEW element `ring`: a closed circle round an actor that stands for one limit, with a sticker and an option to be
drawn dashed. `loop-ring` is three labelled arcs that can turn (lesson 2.2), so it cannot be reused without its arcs.
`core-ring` (lesson 0.11) draws a solid and a dashed circle round a centre; the builder may reuse its circle if it
takes a sticker. This brief could not check that.

NEW element `log-strip`: a paper strip of lines that runs round the scene. `mini-table` is one row of cells in one
place, so it does not run round anything. If the builder can make a `mini-table` follow a rectangle, it can be reused.

NEW `turn-clock`, `token`, `namespace`, `person` and `control-plane`, and NEW icons `sa`, `rb`, `c-role` and `api`: all
asked for in earlier lessons. Reuse them as they were described there.

The blueprint's label `deniedSecret` has no actor of its own, so this brief adds `denied`, built from the existing
`config` kind and `secret` icon.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone. The centre
is (6, 4).

- `host`: at (5, 3), size 2 by 2. `agent`: at (5.5, 3.1), size 1 by 1, inside the host.
- `admin-key`: at (5.4, 4.3), size 1.2 by 0.5, in front of the agent, inside the host. `agent-key`: at (5.7, 4.45),
  size 0.6 by 0.3, at the same place once the admin key is gone. `teeth`: three teeth, 0.15 tiles wide, along the front
  edge of `agent-key`. `clock`: at (6.4, 4.4), 0.4 across, on the key.
- Rings, all centred on (6, 4): `ring1` radius 1.4, `ring2` radius 2.3, `ring3` radius 3.0, `ring4` radius 3.5.
- `ns`: at (3.5, 1.5), size 5 by 5, a flat plate under `ring2`. It is drawn from step `least`.
- Between ring one and ring two, on the left: `sa` at (4.3, 2.4), `rb` at (3.85, 3.65), `role` at (4.3, 4.95), each
  0.65 by 0.65. `link-rb-sa` runs up from `rb` to `sa`, `link-rb-role` down from `rb` to `role`. They cross nothing.
- `api`: at (10, 3.1), size 1.4 by 1.6, outside ring four on the right.
- Cards, 1.3 by 0.55, at rest in a column at x = 8.6 between ring two and `api`: `card-delete` at y = 2.2, `card-list`
  at y = 3.7, `card-secret` at y = 5.2. Their verdict chips sit on the cards' right ends. `card-delete` and `card-secret`
  end their move 0.7 tiles to the left, at the edge of ring two. `card-list` ends 1.9 tiles to the left, inside ring
  two, right of the agent, at (6.7, 3.7).
- `tool-fan`: at the top, between ring two and ring three, three cards of 0.75 by 0.4: `tool-get` at (4.95, 1.25),
  `tool-list` at (5.75, 1.25), `tool-delete` at (6.55, 1.25).
- `denied`: at (8.05, 6.0), 0.5 by 0.5, between ring three and ring four, at the lower right. It lies outside ring two,
  so nothing the agent may read includes it.
- `person`: at (5.7, 7.1), 0.6 by 0.4, on ring four at the bottom. `stamp`: 0.35 across, in the person's hand.
- `strip`: a band 0.3 tiles wide along the edge of the whole scene, from (0.1, 0.1), size 11.8 by 7.8.
- Stickers: the four ring stickers sit on the left of the scene, between x = 0.3 and x = 2.3, one under the other,
  each with a leader to its own ring. `auditLog` sits at the strip's top left corner. The others have a short leader.
  The engine slides a sticker back inside the frame.

## Steps

"hidden" means not drawn. Counts are `rings` then `verbs`.

| step | `host`, `agent` | keys and teeth | rings | `ns`, `sa`, `rb`, `role`, links | `api`, `cards` | `tool-fan`, `denied` | `person`, `stamp` | `strip` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `agency` | drawn, agent in the host | `admin-key` held by the agent; `agent-key` hidden | none | hidden | hidden | hidden | hidden | hidden | 0 / 0 |
| `identity` | as before | `admin-key` hidden; `agent-key` held, blank, tagged `agent` | `ring1` closed, sticker `identity` | `sa` drawn; the rest hidden | hidden | hidden | hidden | hidden | 1 / 0 |
| `least` | as before | `agent-key` with the teeth `get`, `list`, `watch` | `ring1`, `ring2` closed | `ns` plate, `sa`, `rb`, `role` (sticker `view`) and both links drawn | hidden | hidden | hidden | hidden | 2 / 3 |
| `prove` | as before | as before | as before | as before | `api` drawn; the three cards drawn with their chips: `card-delete` at the edge of ring two, `no`; `card-list` inside ring two, `yes`; `card-secret` at the edge of ring two, `no` | hidden | hidden | hidden | 2 / 3 |
| `token` | as before | `clock` on `agent-key`, run down; the key greyed (dimmed) | as before | as before | `api` drawn; cards hidden | hidden | hidden | hidden | 2 / 3 |
| `tools` | as before | `agent-key` normal; `clock` hidden | `ring1`, `ring2` solid; `ring3` closed and dashed | as before | `api` drawn | `tool-fan` with `tool-get` and `tool-list` and the sticker `readOnly`; `tool-delete` gone; `denied` drawn with its strike | hidden | hidden | 3 / 3 |
| `approve` | as before | as before | `ring4` closed as well | as before | `api` drawn | as before | `person` on `ring4`, holding `stamp` (sticker `approve`) | hidden | 4 / 3 |
| `audit` | as before | as before | as before | as before | `api` drawn | as before | as before | `strip` drawn round the scene, each line `asAgent` | 4 / 3 |
| `recap` | as before | as before | as before | as before | `api` drawn | as before | as before | as before | 4 / 3 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `agency` -> `identity`

1. `move` `admin-key`: the big key travels down to the floor at the lower left, outside the host (820 ms).
2. `hide` `admin-key`: the key is put away (420 ms), after beat 1 and a 120 ms gap.
3. `enter` `agent-key`: the small blank key drops where the big one was (940 ms), after beat 2 and a 120 ms gap.
4. `show` `ring1`: ring one closes round the agent (560 ms), after beat 3 and a 120 ms gap. `show` `sa` overlaps it and
   starts with it.
5. `pulse` `ring1`: the ring draws the eye (560 ms), after beat 4 and a 120 ms gap.
   Total about 3800 ms.

### `identity` -> `least`

1. `show` `ns`: the namespace plate appears under the place where ring two will close (560 ms).
2. `enter` `role`: the `view` Role drops onto the plate (940 ms), after beat 1 and a 120 ms gap. `show` `rb`, `link-rb-sa`
   and `link-rb-role` overlap it and start with it.
3. `show` `ring2`: ring two closes round the plate (560 ms), after beat 2 and a 120 ms gap.
4. `show` `teeth`: the three teeth appear on the key (560 ms), after beat 3 and a 120 ms gap.
5. `pulse` `agent-key`: the key draws the eye (560 ms), after beat 4 and a 120 ms gap.
   Total about 3700 ms.

### `least` -> `prove`

1. `enter` `api`: the API server drops in at the right (940 ms).
2. `show` `card-delete`, `card-list` and `card-secret`: the three cards appear in their column (560 ms), after beat 1
   and a 120 ms gap. The three start together.
3. `move` `card-delete`: it travels left to the edge of ring two (820 ms), after beat 2 and a 120 ms gap.
4. `shake` `card-delete`: it bounces off the ring (480 ms), after beat 3 and a 120 ms gap.
5. `show` `verdict-delete`: its chip `no` appears (560 ms), after beat 4 and a 120 ms gap. `move` `card-list` overlaps
   it and starts with it: the second card travels left, through ring two to the right of the agent (820 ms).
6. `show` `verdict-list`: its chip `yes` appears (560 ms), after beat 5's `move` and a 120 ms gap. `move` `card-secret`
   overlaps it and starts with it: the third card travels left to the edge of ring two (820 ms).
7. `shake` `card-secret`: it bounces off the ring (480 ms), after beat 6's `move` and a 120 ms gap.
8. `show` `verdict-secret`: its chip `no` appears (560 ms), after beat 7 and a 120 ms gap.
   Total about 6300 ms.

### `prove` -> `token`

1. `hide` `card-delete`, `card-list`, `card-secret` and their chips: the cards leave together (420 ms).
2. `show` `clock`: a small clock appears on the key (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `clock`: the clock runs down (560 ms), after beat 2 and a 120 ms gap.
4. `dim` `agent-key`: the key greys out (420 ms), after beat 3 and a 120 ms gap.
   Total about 2300 ms.

### `token` -> `tools`

1. `undim` `agent-key`: the key is usable again (420 ms). `hide` `clock` overlaps it and starts with it. The lesson
   does not say how the agent gets its next key: this only brings the drawing back to a working key.
2. `show` `tool-fan`: three tool cards appear at the top: `tool-get`, `tool-list`, `tool-delete` (560 ms), after beat 1
   and a 120 ms gap.
3. `show` `ring3`: ring three closes, drawn dashed (560 ms), after beat 2 and a 120 ms gap. `show` `denied` overlaps it
   and starts with it.
4. `remove` `tool-delete`: the delete tool lifts off the fan and fades (560 ms), after beat 3 and a 120 ms gap.
   Total about 2300 ms.

### `tools` -> `approve`

1. `show` `ring4`: ring four closes round the rest (560 ms).
2. `enter` `person`: a person drops onto ring four at the bottom (940 ms), after beat 1 and a 120 ms gap.
3. `stamp` `stamp`: the stamp lands in the person's hand (400 ms), after beat 2 and a 120 ms gap.
4. `pulse` `person`: the person draws the eye (560 ms), after beat 3 and a 120 ms gap.
   Total about 2800 ms.

### `approve` -> `audit`

1. `pulse` `api`: the API server records a request (560 ms).
2. `enter` `strip`: the paper strip drops in round the outside of the scene (940 ms), after beat 1 and a 120 ms gap.
3. `pulse` `strip`: its lines draw the eye (560 ms), after beat 2 and a 120 ms gap.
   Total about 2300 ms.

### `audit` -> `recap`

1. `pulse` `ring1`, `ring2`, `ring3`, `ring4` and `strip`: all four rings and the strip pop together (560 ms). They
   start together.
   Total about 560 ms.

## Counts and labels

Counts on the stage (two):

- `rings`, "Guardrails in place", limit 4.
- `verbs`, "Verbs the agent may use", limit 3.

Scene label keys (texts in `en.yaml`, kept short): `agent`, `admin`, `serviceAccount`, `view`, `roleBinding`,
`namespace`, `identity`, `permissions`, `tools`, `approval`, `get`, `list`, `watch`, `deletePods`, `listPods`,
`getSecrets`, `yes`, `no`, `expires`, `readOnly`, `deniedSecret`, `person`, `approve`, `auditLog`, `asAgent`.

## Must not show

- Ring three drawn as solid as ring two. Ring three is dashed.
- The agent holding both keys at once.
- A Secret inside the readable area. The `denied` chip stays outside ring two.

## Reduced motion and small screens

Each still shows the rings closed so far and the two counters, without any animation. Where numbered markers replace
stickers, the caption list repeats each sticker.

- `agency`: the agent holds the `admin` key, no ring; rings 0, verbs 0.
- `identity`: the agent holds a small key tagged `agent`, ring one `identity`, `sa` beside it; rings 1, verbs 0.
- `least`: ring two `permissions` round the namespace plate with `sa`, `rb`, `view`; the key has three teeth `get`,
  `list`, `watch`; rings 2, verbs 3.
- `prove`: `api` and three cards: `delete pods` stopped at ring two with `no`, `list pods` inside with `yes`, `get secrets`
  stopped with `no`; rings 2, verbs 3.
- `token`: the key with a clock, greyed; rings 2, verbs 3.
- `tools`: ring three dashed, two tool cards on the fan with `read_only = true`, the `denied: Secret` chip outside ring
  two, struck through; rings 3, verbs 3.
- `approve`: ring four, a person holding a stamp `approve`; rings 4, verbs 3.
- `audit`: the strip `audit log` round the outside, each line `system:serviceaccount:default:agent`; rings 4, verbs 3.
- `recap`: as `audit`; rings 4, verbs 3.
