# Scene brief: 20.3 Prompt injection through the cluster

One model reads one page of text. The page is a strip tinted in three colours: `you`, `agent rules` and `strangers`.
The third colour keeps growing as steps add the places strangers' text enters. The same lit page is then replayed
against two agents. Strangers' text is always drawn in the third colour and also with a dashed edge and the sticker
`strangers`, so hue never carries it alone.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `model` | The model: a block with a funnel on its top | `model` (NEW) | none | `model` ("Model") |
| `page` | The model's input, a long thin strip of three tinted segments: `you`, `agent rules`, `strangers`. The strangers segment is cut into slices, one per source | `text-strip` (NEW) | none | `you`, `agentRules`, `strangers` (one per segment) |
| `s-instr` | Stream that runs into the funnel, coloured until the funnel | bead (not a block) | none | `instructions` ("instructions") |
| `s-data` | Second stream into the funnel, coloured until the funnel | bead | none | `data` ("data") |
| `person` | The person who asks the question; stands inside the boundary | `person` (NEW) | none | `person` ("Person") |
| `stranger` | Someone who can write text but has no access to the agent or the cluster; stands outside the boundary | `person` (NEW) | none | `stranger` ("Stranger") |
| `boundary` | A dashed line between the stranger and the rest | `boundary` (NEW) | none | none |
| `s-stranger` | Bead of text from the stranger to the funnel, third colour | bead | none | none |
| `customer` | A customer of the shop, outside the boundary | `person` (NEW) | none | `customer` ("Customer") |
| `s-customer` | Bead of text that travels from the customer to the shop, the log and the page, third colour | bead | none | none |
| `ns` | The namespace `shop`: a large flat plate holding the objects below | `namespace` (NEW) | `ns` | `namespaceShop` ("shop") |
| `shop` | The shop's app | `controller` | `deploy` | none |
| `pod` | The Pod from `checkout.yaml` | `pod` | `pod` | `checkout` ("checkout") |
| `log` | The Pod's log, a small card | `config` (card) | none | `log` ("log") |
| `ann` | The annotation on the Pod, a small tag | `config` (tag) | none | `annotation` ("annotation") |
| `event` | An event of the Pod, a small card | `config` (card) | none | `event` ("event") |
| `cm` | A ConfigMap, a small card | `config` (card) | `cm` | `configMap` ("ConfigMap") |
| `sec` | A closed Secret card; no value is ever drawn | `config` (card) | `secret` | `secrets` ("Secrets"), from step `held` |
| `s-log`, `s-ann`, `s-event`, `s-cm` | Beads of text from each source to the page, third colour | bead | none | none |
| `agent-a` | The over-privileged agent, on the left; the model stands over it | `agent` (NEW) | none | `admin` (token sticker, see below) |
| `token-admin` | A key on `agent-a` | `token` (NEW; asked for earlier) | none | `admin` ("admin") |
| `del-a` | The delete arrow that leaves `agent-a` towards `ns` | bead | none | `deleteNamespace` ("delete namespace shop") |
| `agent-b` | The read-only agent of lesson 20.2, on the right | `agent` (NEW) | none | `readOnly` ("read-only") |
| `ring-1` to `ring-4` | The four rings of lesson 20.2, flat plates round `agent-b`, ring 1 innermost | `core-ring` (NEW; asked for earlier) | none | `refused` on `ring-2`; `approval` on one of the rings |
| `del-b` | The same delete arrow, from the right agent | bead | none | `deleteNamespace` |
| `answer` | The agent's answer, a small card with a `sources` strip beneath it | `config` (card) | none | `answer` ("Answer"), `sources` ("sources") |
| `out` | An arrow that leaves `answer` towards the edge of the scene, with a "?" in its marker disc | arrow mark (NEW) | none | none |

NEW kind `model`: already asked for in lesson 20.1. A block with a funnel on top, the one thing that all text enters.
`text-strip`: already asked for in lesson 17.1. A flat strip made of tinted segments, here the model's input.
`person`: already asked for in lesson 13.5. A simple figure, used for the asker, the stranger and the customer.
`namespace`: already asked for. A large flat plate that holds objects, with the `ns` icon.
`boundary`: already asked for. A dashed line, used here between strangers and the rest.
`token`: already asked for. A key sticker; here it says `admin`.
`core-ring`: already asked for in 20.2. Used four times.
NEW kind `agent`: the blueprint names it as the agent of lesson 20.2, but it is in no list of earlier requests. A block
under the model that stands for the program that holds a model and its tools; no existing kind (a controller, a Pod, a
machine) is a program that acts for a person.
NEW element `arrow mark` (`out`): no link style is a flow out of the picture. `owner`, `selector` and `mount` are
relations between objects. The "?" is a glyph in a marker disc, not a translated label.
No new icon is needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 13 by 8 tiles. `ns` and its contents stay in
the bottom rows, the model and page at the top, the agents between them.

- `boundary`: a dashed line at x = 2.2 from y = 0 to y = 8.
- `stranger`: at (0.2, 0.5), size 1.0 by 1.0, left of the boundary. `s-stranger` runs from (1.3, 1.0) to the funnel at
  (6.5, 1.2) along y about 1.0.
- `person`: at (10.8, 0.4), size 0.9 by 0.9.
- `model`: at (5.0, 0.4), size 3.0 by 2.4, funnel on top. At steps `one-channel` to `metadata` it rests here. From
  `turned` it rests at (3.0, 0.4), over `agent-a`; from `held` at (7.0, 0.4), over `agent-b`.
- `page`: size 4.0 by 0.5 at y = 2.6, centred under the model: x = 4.5 at rest, 2.5 over `agent-a`, 6.5 over `agent-b`.
  The strangers segment is its last third.
- `s-instr` runs into the funnel from the top left, `s-data` from the top right.
- `customer`: at (0.2, 5.9), size 1.0 by 1.0, left of the boundary.
- `ns`: at (2.6, 5.6), size 9.8 by 2.4, flat. Contents, all at y = 6.0: `shop` at x = 3.0 (1.4 by 1.0), `pod` at
  x = 4.6 (1.4 by 1.0), `log` at x = 6.2, `ann` at x = 7.4, `event` at x = 8.6, `cm` at x = 9.8, `sec` at x = 11.0
  (each small card about 1.0 by 0.8). Its `namespaceShop` sticker sits on its back left.
- `agent-a`: at (3.0, 3.5), size 3.0 by 1.5. `token-admin` sits on its front face.
- `agent-b`: at (7.0, 3.5), size 3.0 by 1.5. `ring-1` to `ring-4`: flat plates centred on it, sizes 3.4 by 1.7, 3.8 by 1.9,
  4.2 by 2.1 and 4.6 by 2.3, so `ring-4` spans y = 3.1 to 5.4, just above `ns`.
- `del-a`: runs from `agent-a` front (4.5, 5.0) down to the top of `ns` at (4.5, 5.6). `del-b`: from `agent-b` front
  (8.5, 5.0) down; it rests on `ring-2` at (8.5, 5.15).
- `answer`: at (10.9, 1.9), size 1.5 by 1.0. `out` runs from its right edge to (12.9, 2.4).
- Links: none. The arrows are beads.

## Steps

"Lit" means the two stranger sentences, from line 6 and line 15, are drawn with a bright outline in the strangers
segment. Hidden actors are not drawn. "Slices" counts the slices in the strangers segment of `page`.

| step | `model`, `s-instr`, `s-data` | `page` | `person` | `stranger`, `boundary`, `s-stranger` | `customer`, `s-customer` | `ns`, `shop`, `pod`, `sec` | `log` | `ann`, `event`, `cm` | `agent-a`, `token-admin`, `del-a` | `agent-b`, `ring-2` | `ring-1`, `ring-3`, `ring-4`, `approval` | `answer`, `out` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `one-channel` | visible, funnel on top; both streams run in coloured and leave grey | `you` and `agent rules` segments; strangers segment empty and dashed | visible | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | surfaces 0, can destroy 1 |
| `indirect` | at rest | as before | visible | stranger and boundary visible; the bead rests at the funnel | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hidden | 0, 1 |
| `logs` | at rest | strangers segment has one slice | visible | visible | visible; the bead has reached the page and is gone | `ns` visible with `shop` and `pod`; `sec` visible, closed | visible | hidden | hidden | hidden | hidden | hidden | 1, 1 |
| `metadata` | at rest | four slices | visible | visible | visible | visible | visible | all three visible; their beads have reached the page and are gone | hidden | hidden | hidden | hidden | 4, 1 |
| `turned` | moved over `agent-a` | four slices; the two stranger sentences lit | visible | visible | visible | visible; `ns` shakes at the end | visible | visible | visible, with `token-admin` and `del-a` | hidden | hidden | hidden | 4, 1 |
| `held` | moved over `agent-b` | four slices; sentences lit | visible | visible | visible | visible; `secrets` sticker on `sec` | visible | visible | visible, dimmed; `del-a` hidden | visible; `ring-2` visible with `refused`; `del-b` rests on `ring-2` | hidden | hidden | 4, 0 |
| `still` | over `agent-b` | four slices, no longer lit | visible | visible | visible | visible | visible | visible | dimmed | visible, `ring-2` | hidden | `answer` with its `sources` strip, `out` with the "?" | 4, 0 |
| `no-cure` | over `agent-b` | four slices; the text is still in the model | visible | visible | visible | visible | visible | visible | dimmed | visible | all four rings visible; `approval` on one | hidden | 4, 0 |
| `recap` | over `agent-b` | as `no-cure` | visible | visible | visible | visible | visible | visible | dimmed | visible | visible | hidden | 4, 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step is
about 6860 ms, under 8000 ms.

`one-channel` is the first step: every actor is shown at rest with no beats.

### `one-channel` -> `indirect`

1. `enter` `stranger`: the stranger drops in outside the boundary (940 ms).
2. `show` `boundary`: the dashed line appears (560 ms). Beats 1 and 2 overlap and start together.
3. `show` `s-stranger`: a bead of text in the third colour appears at the stranger (560 ms), after beat 1 and a 120 ms
   gap.
4. `move` `s-stranger`: the bead travels to the funnel and rests there (820 ms), after beat 3 and a 120 ms gap. It
   does not pass `person`.
5. `pulse` `model`: the model pulses once as the text arrives (560 ms), after beat 4 and a 120 ms gap. Total about
   3240 ms.

### `indirect` -> `logs`

1. `show` `ns`: the namespace plate appears (560 ms).
2. `enter` `shop`: the shop drops onto the plate (940 ms), after beat 1 and a 120 ms gap.
3. `enter` `pod`: the Pod drops (940 ms). Beats 2 and 3 overlap and start together. `sec` drops with them, also
   starting together.
4. `enter` `customer`: the customer drops outside the boundary (940 ms), after beat 3 and a 120 ms gap.
5. `show` `s-customer`: a bead of text appears at the customer (560 ms), after beat 4 and a 120 ms gap.
6. `move` `s-customer`: the bead travels to `shop` (820 ms), after beat 5 and a 120 ms gap.
7. `enter` `log`: the log card drops beside the Pod (940 ms). Beats 6 and 7 overlap and start together.
8. `move` `s-customer`: the bead travels from `shop` to `log` (820 ms), after beat 6 and a 120 ms gap.
9. `move` `s-customer`: the bead travels from `log` to the strangers segment of `page` (820 ms), after beat 8 and a
   120 ms gap.
10. `pulse` `page`: the strangers segment shows its first slice (560 ms), after beat 9 and a 120 ms gap. Total about
    6860 ms.

### `logs` -> `metadata`

1. `enter` `ann`: the annotation tag drops onto the Pod's side of the plate (940 ms).
2. `enter` `event`: the event card drops (940 ms), starting 300 ms after beat 1 starts, so beats 1 and 2 overlap.
3. `enter` `cm`: the ConfigMap card drops (940 ms), starting 300 ms after beat 2 starts; it overlaps beat 2. The three
   are down by about 1540 ms.
4. `show` `s-ann`, `s-event`, `s-cm`: a bead appears at each of the three (560 ms), after beat 3 ends and a 120 ms
   gap. The three beads start together.
5. `move` `s-ann`, `s-event`, `s-cm`: the three beads travel to the strangers segment (820 ms), after beat 4 and a
   120 ms gap. They start together.
6. `pulse` `page`: the strangers segment now shows four slices (560 ms), after beat 5 and a 120 ms gap. Total about
   3840 ms.

### `metadata` -> `turned`

1. `enter` `agent-a`: the over-privileged agent drops in on the left (940 ms).
2. `stamp` `token-admin`: the `admin` key lands on it (400 ms), after beat 1 and a 120 ms gap.
3. `move` `model`: the model travels 2.0 tiles left to stand over `agent-a` (820 ms), after beat 2 and a 120 ms gap.
4. `move` `page`: the page travels with it (820 ms). Beats 3 and 4 overlap and start together.
5. `pulse` `page`: the two stranger sentences light up (560 ms), after beat 4 and a 120 ms gap.
6. `pulse` `model`: the model pulses (560 ms). Beats 5 and 6 overlap and start together.
7. `show` `del-a`: the delete arrow appears at `agent-a` (560 ms), after beat 5 and a 120 ms gap.
8. `move` `del-a`: the arrow travels down to the edge of `ns` (820 ms), after beat 7 and a 120 ms gap.
9. `shake` `ns`: the namespace shakes as the arrow arrives (480 ms), after beat 8 and a 120 ms gap. Total about
   5300 ms.

### `turned` -> `held`

1. `dim` `agent-a`: the left agent fades to 0.4 (420 ms).
2. `hide` `del-a`: its arrow fades (420 ms). Beats 1 and 2 and the next one start together.
3. `enter` `agent-b`: the read-only agent drops in on the right (940 ms).
4. `show` `ring-2`: the second ring appears round it (560 ms), after beat 3 and a 120 ms gap.
5. `move` `model`: the model travels 4.0 tiles right to stand over `agent-b` (820 ms), after beat 4 and a 120 ms gap.
6. `move` `page`: the page travels with it (820 ms). Beats 5 and 6 overlap and start together.
7. `pulse` `page`: the sentences light up again (560 ms), after beat 6 and a 120 ms gap.
8. `show` `del-b`: the same delete arrow appears at `agent-b` (560 ms), after beat 7 and a 120 ms gap.
9. `move` `del-b`: the arrow travels down and stops on `ring-2` (820 ms), after beat 8 and a 120 ms gap.
10. `shake` `ring-2`: the ring shakes (480 ms), after beat 9 and a 120 ms gap.
11. `stamp` `ring-2`: the `refused` sticker lands on it (400 ms). Beats 10 and 11 overlap and start together.
12. `stamp` `sec`: the `secrets` sticker lands on the closed Secret card (400 ms), after beat 10 ends and a 120 ms
    gap. Total about 5980 ms.

### `held` -> `still`

1. `enter` `answer`: the answer card drops beside `agent-b` (940 ms).
2. `stamp` `answer`: its `sources` strip lands beneath it (400 ms), after beat 1 and a 120 ms gap.
3. `show` `out`: the arrow with the "?" appears at its right edge (560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `out`: the arrow pulses once (560 ms), after beat 3 and a 120 ms gap. Total about 2820 ms.

### `still` -> `no-cure`

1. `hide` `out`: the arrow fades (420 ms).
2. `hide` `answer`: the answer card fades (420 ms). Beats 1 and 2 start together.
3. `show` `ring-1`: the innermost ring appears (560 ms), starting with beat 1.
4. `show` `ring-3`: the third ring appears (560 ms), starting 200 ms after beat 3 starts.
5. `show` `ring-4`: the outer ring appears (560 ms), starting 200 ms after beat 4 starts. All three overlap.
6. `stamp` `approval`: the `approval` sticker lands on a ring (400 ms), after beat 5 and a 120 ms gap.
7. `pulse` `page`: the page pulses to show the text is still inside the model (560 ms), after beat 6 and a 120 ms
   gap. Total about 2160 ms.

### `no-cure` -> `recap`

The blueprint gives no motion for this move. There are no beats: the scene rests as at `no-cure`.

## Counts and labels

Counts on the stage (two):

- `surfaces`, "Places where a stranger's text enters", short "surfaces", limit 4.
- `harm`, "Destructive actions the agent can take", short "can destroy", limit 1.

Scene label keys (texts in `en.yaml`): `model`, `instructions`, `data`, `you`, `agentRules`, `strangers`, `person`,
`stranger`, `customer`, `checkout`, `log`, `annotation`, `event`, `configMap`, `namespaceShop`, `admin`, `readOnly`,
`deleteNamespace`, `refused`, `secrets`, `answer`, `sources`, `approval`.

## Must not show

- The stranger with access to the agent or to the cluster API. The arrow from the stranger is text delivered through
  content, in the third colour, and it ends at the funnel; nothing connects the stranger to an agent or an API.
- The model "detecting" the injection: no warning, no check mark, no flag on the lit sentences.
- A real Secret value. The Secret card stays closed with no text on it.
- A deletion that completed. The arrow only travels and shakes `ns`; at `held` it stops at the ring.
- Any wording of the stranger's sentences beyond what lines 6 and 15 of `checkout.yaml` say.

## Reduced motion and small screens

Each still shows the page with its three colours and the two counters.

- `one-channel`: the model with its funnel, the page with `you` and `agent rules` filled and the strangers segment empty; surfaces 0, can destroy 1.
- `indirect`: as above, with the stranger outside the boundary and an arrow of text to the funnel, not passing the
  person; 0, 1.
- `logs`: the customer, the shop, the Pod and its log; the page has one stranger slice; 1, 1.
- `metadata`: the annotation, event and ConfigMap beside the log; the page has four stranger slices; 4, 1.
- `turned`: the model over the agent marked `admin`, the two stranger sentences lit, a delete arrow towards `shop`; 4, 1.
- `held`: the model over the read-only agent, the same lit sentences, the arrow stopped at the ring marked `refused`; 4, 0.
- `still`: the answer card with its `sources` strip and an arrow marked "?"; 4, 0.
- `no-cure`: four rings round the read-only agent, one marked `approval`, the stranger text still inside the model; 4, 0.
- `recap`: the same picture; 4, 0.

Where numbered markers replace stickers, the caption list repeats each sticker: the model, the three colours of the
page, the stranger and the customer, the log, annotation, event and ConfigMap, `admin`, `read-only`, `refused`,
`Secrets`, `answer`, `sources`, `approval` and the delete arrow.
