# Scene brief: 3.2 Names, namespaces, labels, annotations, selectors

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `ns-dev` | The plot `dev`: a flat tinted ground area with a title, not a block | NEW `namespace` | `ns` | `dev` ("Namespace dev") |
| `ns-prod` | The plot `prod`, same look as `ns-dev` in a second tint | NEW `namespace` | `ns` | `prod` ("Namespace prod") |
| `ns-sys` | Four small plots at the back: default, kube-system, kube-public, kube-node-lease. Same look as `ns-dev`, smaller, drawn dimmed | NEW `namespace` | `ns` | one title each: `nsDefault`, `nsSystem`, `nsPublic`, `nsLease` |
| `dev-web`, `dev-api`, `dev-cache` | The three Pods in `dev` | `pod` | `pod` | List sticker: the Pod name, then two tag lines `tagApp` and `tagTier` (from step `labels`). At step `name` the sticker shows the name and a short made-up UID instead, as scene data like the addresses in 4.4 |
| `prod-web`, `prod-api`, `prod-cache` | The three Pods in `prod` | `pod` | `pod` | As the dev Pods |
| `node` | A node plate in front of both plots, spanning them | `node` | `node` | none needed; its icon says Node |
| `svc` | A Service inside `ns-dev` | `network` | `svc` | none; its selector text is on `beam` |
| `note` | A small paper sheet pinned to `dev-web`, for the annotation | `config` | none | `note` ("example.com/commit: 4f2a91c") |
| `beam` | The selector: a query chip, and `selector` links (dashed) from it to the Pods it matches | `selector` link | none | the chip, label `query` ("selector: {q}") |

NEW `namespace`: a flat tinted ground area with a title. It is a scope, not an object that stands on the ground, so no
block kind fits (`ghost` is an outline only and carries no tint; the others are solid blocks). The name is the one
already agreed for earlier lessons. The `ns` icon exists, so no new icon is needed.

No other new kind or icon. The query chip is the "selector chip" the vocabulary already reserves, and the tags on the
Pod stickers are its "label chip".

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 11 by 8 tiles.

- `ns-sys`: four plots 2.4 by 1.4 tiles at the back, at (0, 0), (2.9, 0), (5.7, 0) and (8.5, 0): default, kube-system, kube-public, kube-node-lease.
- `ns-dev`: at (0, 2), 5 by 4, flat on the ground.
- `ns-prod`: at (6, 2), 5 by 4, flat on the ground. Gap of 1 tile between the plots.
- Pods, `pod` size (0.88 by 1.06), in a row of three in each plot, near the plot's front edge:
  - dev: `dev-web` at (0.6, 4.4), `dev-api` at (2.0, 4.4), `dev-cache` at (3.4, 4.4).
  - prod: `prod-web` at (6.6, 4.4), `prod-api` at (8.0, 4.4), `prod-cache` at (9.4, 4.4).
  - At step `name`, `dev-web` stands alone at the same place with no plots around it.
- `svc`: inside `ns-dev`, at the back, at (1.5, 2.5), size 2 by 0.8. Selector links run from its top to the tops of the Pods it matches.
- `node`: at (0, 6.4), size 11 by 1.3, low plate, in front of both plots. Its icon sits at its left end.
- `note`: at the top of `dev-web`, size 0.5 by 0.5, a leader to its sticker.
- `beam`: the query chip sits above the gap between the plots, at (4.5, 1.2). At step `selector` the links run from the chip to every matched Pod, across both plots. At step `used-by` the chip reads the Service's selector and the links run from `svc`.
- Stickers: Pod stickers below each Pod; plot titles on the back edge of each plot; `ns-sys` titles inside each small plot.

## Steps

"hidden" means not drawn. "lit" means the Pod is selected and shown at full strength with its marker; "dimmed" means 0.4 opacity.

| step | `ns-dev`, `ns-prod` | `ns-sys` | Pods | `node` | `svc` | `note` | `beam` | count |
|---|---|---|---|---|---|---|---|---|
| `name` | hidden | hidden | only `dev-web`, sticker with name and made-up UID; no tags | hidden | hidden | hidden | hidden | matched 0 |
| `namespaces` | drawn | hidden | all six, sticker with name only, none lit | hidden | hidden | hidden | hidden | matched 0 |
| `initial` | drawn | drawn, dimmed | as `namespaces` | hidden | hidden | hidden | hidden | matched 0 |
| `cluster-scoped` | drawn | drawn, dimmed | as `namespaces` | drawn, spanning both plots | hidden | hidden | hidden | matched 0 |
| `labels` | drawn | drawn, dimmed | all six, sticker with name and two tags (`tagApp`, `tagTier`), none lit | drawn | hidden | hidden | hidden | matched 0 |
| `selector` | drawn | drawn, dimmed | `dev-web` and `prod-web` lit; `dev-api`, `dev-cache`, `prod-api`, `prod-cache` dimmed | drawn | hidden | hidden | chip `app=web`, links to `dev-web` and `prod-web` | matched 2 |
| `used-by` | drawn | drawn, dimmed | `dev-web` lit; `dev-api`, `dev-cache` and the three prod Pods dimmed | drawn | drawn in `ns-dev`, selector link to `dev-web` | hidden | chip `tier=frontend`, link from `svc` | matched 1 |
| `annotations` | drawn | drawn, dimmed | all six at full strength, none lit | drawn | drawn, no links | pinned to `dev-web` | hidden | matched 0 |
| `recap` | drawn | drawn, dimmed | as `annotations` | drawn | as `annotations` | as `annotations` | hidden | matched 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `name` -> `namespaces`

1. `enter` `ns-dev` and `ns-prod`: the two plots drop in around the places the Pods will stand (940 ms).
2. `enter` `dev-api`, `dev-cache`, `prod-web`, `prod-api`, `prod-cache`: the other five Pods arrive (940 ms), after beat 1 and a 120 ms gap, all together. The `dev-web` sticker loses its UID and keeps the name. Total about 2000 ms.

### `namespaces` -> `initial`

1. `show` `ns-sys`: the four small plots fade in at the back, dimmed, with their titles (560 ms). Total about 560 ms.

### `initial` -> `cluster-scoped`

1. `show` `node`: the node plate fades in in front of both plots, spanning them (560 ms). Total about 560 ms.

### `cluster-scoped` -> `labels`

1. `show` every Pod: the two tag lines appear on each Pod's sticker (560 ms).
2. `pulse` every Pod: all six pulse once (560 ms). Beats 1 and 2 overlap and start together. Total about 560 ms.

### `labels` -> `selector`

1. `show` `beam`: the query chip `app=web` and its links to `dev-web` and `prod-web` fade in (560 ms).
2. `dim` `dev-api`, `dev-cache`, `prod-api`, `prod-cache`: the four Pods that do not match fade to 0.4 (420 ms), after beat 1 and a 120 ms gap. The count changes from 0 to 2 and is tinted in place. Total about 1100 ms.

### `selector` -> `used-by`

1. `enter` `svc`: the Service drops into `ns-dev` (940 ms).
2. `show` `svc`: its selector link to `dev-web` fades in (560 ms), after beat 1 and a 120 ms gap. The chip of `beam` changes to the Service's selector and its link now runs from `svc`.
3. `dim` `prod-web`: the Pod lit for the old match, which the new selector does not match, fades to 0.4 (420 ms), after beat 2 and a 120 ms gap. `dev-api`, `dev-cache`, `prod-api` and `prod-cache` stay dimmed. The count changes from 2 to 1. Total about 2300 ms.

### `used-by` -> `annotations`

1. `hide` `beam` and the selector links of `svc`: the chip and all links fade out (420 ms). The `svc` block stays.
2. `undim` `dev-api`, `dev-cache`, `prod-web`, `prod-api` and `prod-cache`: the five dimmed Pods return to full strength (420 ms). Beats 1 and 2 overlap and start together. `dev-web` loses its lit marker. The count changes from 1 to 0.
3. `enter` `note`: the paper note drops onto `dev-web` (940 ms), after beats 1 and 2 and a 120 ms gap.
4. `pulse` `dev-web`: the Pod pulses once (560 ms), after beat 3 and a 120 ms gap. Total about 2160 ms.

### `annotations` -> `recap`

No beats. The stage stays as it is at `annotations`; the recap changes the highlighted code lines and the text only.

## Counts and labels

Counts on the stage (one, three at most):

- `matched`, "Pods selected", limit 6.

Scene label keys (texts in `en.yaml`, kept short): `dev`, `prod`, `nsDefault`, `nsSystem`, `nsPublic`, `nsLease`,
`tagApp` (with the value in `{v}`), `tagTier` (with the value in `{v}`), `query` (with the selector in `{q}`: `app=web`
at `selector`, `tier=frontend` at `used-by`), `note`. The UID on the `dev-web` sticker at `name` is made-up
scene data, with no label key.

## Must not show

- Pods moving between namespaces.
- A selector matching an annotation.
- Namespaces drawn as walls that block network traffic. They do not block it; lesson 7.4 covers what does. The plots are flat ground areas with no wall, fence or raised edge.
- A Pod created or destroyed after step `namespaces`.
- A real-looking UID presented as real: it is made up, and the text says so.

## Reduced motion and small screens

Each still must show which Pods are lit and the count.

- `name`: one Pod with its name and made-up UID, no plots; none lit, matched 0.
- `namespaces`: two plots, three Pods in each; none lit, matched 0.
- `initial`: as `namespaces`, with four dimmed small plots at the back; none lit, matched 0.
- `cluster-scoped`: as `initial`, with the node plate spanning both plots; none lit, matched 0.
- `labels`: each Pod shows its two tags; none lit, matched 0.
- `selector`: the two web Pods lit, one in each plot, the other four dimmed; matched 2. The chip reads `app=web`.
- `used-by`: the Service in dev with a link to the lit dev web Pod, the other five dimmed; matched 1. The chip reads the Service's selector.
- `annotations`: the note pinned to the dev web Pod, no beam, no Pod lit; matched 0.
- `recap`: as `annotations`.

Where numbered markers replace stickers, the caption list repeats each Pod's name and tags, the plot titles and the
chip text. Lit and dimmed Pods are told apart by opacity and by the count line, not by hue.
