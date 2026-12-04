# Scene brief: 16.2 Kustomize

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `base` | The base pile on the left: a frame holding two cards, `base-deploy` and `base-svc`. Group | `config` (stack of cards) | `base-deploy` `deploy`, `base-svc` `svc` | `base` ("base"); from `tweak` on, `baseUntouched` ("base untouched") |
| `sheet-prod` | A thin transparent sheet that shows the objects under it changed. Starts beside the base, is laid on it at `build` | `overlay-sheet` (NEW) | none | `prod` ("prod") with `overlay` ("overlay") as its caption |
| `marks-a` | Three marks on `sheet-prod`: namespace, namePrefix, labels. Group | sticker on `overlay-sheet` | none | `namespace`, `namePrefix`, `labels` |
| `marks-b` | Three marks on `sheet-prod`: replicas, image tag, patch. Group | sticker on `overlay-sheet` | none | `replicas3`, `tag128`, `patch` |
| `view` | The cards seen through `sheet-prod`: `view-deploy` and `view-svc`, copies of the base cards with the sheet's changes as chips. Group | `config` | `deploy`, `svc` | chips as the marks apply: `namespace`, `namePrefix`, `labels` from `cross-cutting`; `replicas3`, `tag128`, `memoryLimit` ("memory limit") from `tweak` |
| `sheet-staging` | A second sheet, with one mark (its namespace) | `overlay-sheet` (NEW) | none | `staging` ("staging"), `overlay` |
| `view-staging` | The cards seen through `sheet-staging`: `view-staging-deploy`, `view-staging-svc` | `config` | `deploy`, `svc` | chip `shopStaging` |
| `ns-prod`, `ns-staging` | Two low plates, one per environment, that the views drop into | `namespace` (NEW, already asked for) | `ns` | `shopProd` ("shop-prod"), `shopStaging` ("shop-staging") |
| `kubectl` | A small block that applies a view to a plate | `app` (NEW, already asked for) | none | `kubectl` ("kubectl") |
| `cmcard` | The generated ConfigMap, a card with a name sticker that changes | `config` | `cm` | `settingsHashA` ("settings-7f9k2"), then `settingsHashB` ("settings-b24mc") |
| `pods`, `pods-new` | Three Pods each, same spots: the old set and its replacement | `pod` x3 | `pod` | none |
| `chart` | The chart from lesson 16.1: a folder card with blanks | `config` (as in 16.1) | none | `chart` ("chart") |
| `values` | The values sheet that fills the chart's blanks | `config` | none | `values` ("values") |
| `feeds` | An arrow from `chart` into `base` | link `feeds` (NEW) | none | none |

NEW kind `overlay-sheet` for `sheet-prod` and `sheet-staging`: a transparent sheet laid over a set of objects that
shows them changed. Nothing existing shows a non-destructive transformation: every current kind is an object, not a
change to one.

NEW link style `feeds` for `feeds`: a solid line with an arrowhead, from what produces to what receives. The existing
styles say owns (`owner`), selects (`selector`) and mounts (`mount`); none says "produces", and `owner` would claim the
chart owns the base.

Reused as asked in earlier lessons, no new reason needed: `namespace` and icon `ns`, `app`. The chart and values card
keep their look from 16.1. The two `mount`-style uses are explained under Layout.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8 tiles (x 0.2 to 11.8, y 0.2 to 7.5).
Three columns: A (x 0.2 to 3.4), B (x 4.4 to 7.6), C (x 8.4 to 11.8).

- `base`: frame at (0.2, 0.6), 3.2 by 2.8. `base-deploy` at (0.4, 0.9), 2.8 by 1.2. `base-svc` at (0.4, 2.3), 2.8 by 0.9.
- `sheet-prod`: at rest in column B at (4.4, 0.6), 3.2 by 2.8, thin (0.1 tile). When laid on the base it moves by (-4.2, 0) so it covers the base frame, and sits slightly above it. `marks-a` and `marks-b` are stickers on the sheet, three each, stacked down its left edge.
- `view`: `view-deploy` at (4.6, 0.9), 2.8 by 1.2; `view-svc` at (4.6, 2.3), 2.8 by 0.9. The same tiles the sheet rested on.
- `sheet-staging`: at rest in column B at (4.4, 4.6), 3.2 by 2.8. When laid on the base it moves by (-4.2, -4.0).
- `view-staging`: `view-staging-deploy` at (4.6, 4.9), 2.8 by 1.2; `view-staging-svc` at (4.6, 6.3), 2.8 by 0.9.
- `ns-prod`: at (8.4, 0.2), 3.4 by 4.0. The prod view lands inside it: `view-deploy` at (8.7, 0.5), `view-svc` at (8.7, 1.9), each moved by (+4.1, -0.4).
- `ns-staging`: at (8.4, 4.6), 3.4 by 2.9. The staging view lands inside it: `view-staging-deploy` at (8.7, 4.9), `view-staging-svc` at (8.7, 6.3), each moved by (+4.1, 0).
- `kubectl`: at (7.7, 0.2), 0.7 by 0.7, between column B and `ns-prod`. Small enough to sit in the gap.
- `cmcard`: at (4.6, 0.9), 2.8 by 1.0, in column B where the prod view rested. A `mount` link runs from it to `view-deploy` inside `ns-prod`. It is the nearest existing style: the card is the config the Deployment's Pods use.
- `pods` and `pods-new`: three Pods 0.8 by 0.8, at (8.7, 3.1), (9.7, 3.1) and (10.7, 3.1), inside `ns-prod`.
- `chart`: at (0.2, 0.6), 3.2 by 2.8, column A, with blank slots drawn on its face. `values`: at (0.2, 3.7), 3.2 by 0.8, below it.
- At `versus` the base group and `sheet-prod` move by (+4.2, 0) into column B. The view cards move to column C at (8.7, 0.9) and (8.7, 2.3), each by (+4.1, 0) from their column B places in `build`. `feeds` runs from the right edge of `chart` (3.4, 2.0) to the left edge of the base (4.4, 2.0).

## Steps

"hidden" means not drawn. "rest" means in column B. "on base" means laid over the base frame, with the base visible under it.

| step | `base` | `sheet-prod` | `marks-a` | `marks-b` | `view` | `sheet-staging`, `view-staging` | `ns-prod`, `ns-staging`, `kubectl` | `cmcard`, `pods` | `chart`, `values`, `feeds` | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `base` | drawn, two cards | empty, at rest | hidden | hidden | hidden | hidden | hidden | hidden | hidden | changes 0, base edits 0 |
| `build` | drawn | empty, on base | hidden | hidden | drawn in column B, equal to the base cards, no chips | hidden | hidden | hidden | hidden | 0, 0 |
| `cross-cutting` | drawn | on base | three marks | hidden | chips `namespace`, `namePrefix`, `labels` on both cards | hidden | hidden | hidden | hidden | 3, 0 |
| `tweak` | drawn, with `baseUntouched` | on base | three marks | three marks | adds chips `replicas3`, `tag128`, `memoryLimit` on the Deployment card | hidden | hidden | hidden | hidden | 6, 0 |
| `apply` | drawn | on base | three marks | three marks | inside `ns-prod`; `sheet-staging` at rest and `view-staging` inside `ns-staging` | drawn, `view-staging` in its plate | `ns-prod`, `ns-staging` and `kubectl` drawn | hidden | hidden | 6, 0 |
| `generators` | drawn | on base | three marks | three marks | inside `ns-prod`, link to `cmcard` | hidden | `ns-prod` drawn; `ns-staging` and `kubectl` hidden | `cmcard` drawn with `settingsHashB` and `pods-new`; `pods` removed | hidden | 6, 0 |
| `versus` | drawn, in column B | on base, in column B | three marks | three marks | in column C, not in a plate | hidden | all hidden | hidden | drawn; `feeds` from `chart` to `base` | 6, 0 |
| `recap` | as `versus` | as `versus` | as `versus` | as `versus` | as `versus` | hidden | hidden | hidden | as `versus` | 6, 0 |

At the start of `generators` (before its motion plays) `cmcard` carries `settingsHashA` and `pods` is drawn; the table
shows the state the step ends in.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step is
about 5700 ms, well under 8000. Beats listed as overlapping start together; the rest run in order.

### `base` -> `build`

1. `move` `sheet-prod`: the empty sheet slides from column B onto the base (820 ms).
2. `show` `view`: the two cards appear in column B where the sheet rested, equal to the base cards (560 ms). Starts after beat 1 ends.

### `build` -> `cross-cutting`

1. `stamp` `marks-a`: the three marks land on the sheet one after another, `namespace`, `namePrefix`, `labels` (400 ms each, 120 ms apart).
2. `pulse` `view`: the two view cards pulse once as the three chips appear on them (560 ms), after beat 1 ends.

### `cross-cutting` -> `tweak`

1. `stamp` `marks-b`: three more marks land, `replicas3`, `tag128`, `patch` (400 ms each, 120 ms apart).
2. `show` `base` sticker `baseUntouched` (560 ms). Overlaps with the last mark.
3. `pulse` `view`: the Deployment card pulses as its three new chips appear (560 ms), after beat 1 ends.

### `tweak` -> `apply`

1. `show` `ns-prod` and `kubectl`: the prod plate and the kubectl block appear (560 ms). Overlap.
2. `move` `view`: both cards move into `ns-prod` (820 ms). The two overlap.
3. `show` `sheet-staging`: the second sheet appears in column B, lower (560 ms).
4. `dim` `sheet-prod` (420 ms) and `move` `sheet-staging` onto the base (820 ms). They start together.
5. `show` `view-staging` (560 ms) and `show` `ns-staging` (560 ms). Overlap.
6. `move` `view-staging`: both cards drop into `ns-staging` (820 ms).
7. `move` `sheet-staging` back to rest (820 ms) and `undim` `sheet-prod` (420 ms). They start together.

### `apply` -> `generators`

1. `hide` `sheet-staging`, `view-staging`, `ns-staging` and `kubectl` (420 ms). Overlap.
2. `show` `cmcard`: the card appears in column B with `settingsHashA` and its link to the Deployment card (560 ms).
3. `enter` `pods`: the three Pods drop into `ns-prod` (940 ms).
4. `pulse` `cmcard`: its content changes (560 ms).
5. `stamp` `settingsHashB`: the new name replaces the old one (400 ms).
6. `terminate` `pods` (560 ms).
7. `remove` `pods` (560 ms) and `enter` `pods-new` (940 ms). They start together.

### `generators` -> `versus`

1. `hide` `cmcard`, `pods-new` and `ns-prod` (420 ms). Overlap.
2. `move` `base`, `sheet-prod` and `view`: the base and its sheet move to column B, the view to column C (820 ms). Overlap.
3. `show` `chart` and `values` in column A (560 ms). Overlap. After beat 2 ends.
4. `show` `feeds`: the arrow from the chart into the base (560 ms).

### `versus` -> `recap`

1. `pulse` `base` (560 ms).
2. `pulse` `sheet-prod`: sheet and marks together (560 ms), after beat 1.
3. `pulse` `view` (560 ms), after beat 2.

## Counts and labels

Counts on the stage, both with a limit:

- changes: limit 6, the marks on the prod sheet.
- base edits: limit 0.

Labels, from `sceneLabels`: `base`, `prod`, `staging`, `overlay`, `namespace`, `namePrefix`, `labels`, `replicas3`,
`tag128`, `patch`, `memoryLimit`, `baseUntouched`, `shopProd`, `shopStaging`, `settingsHashA`, `settingsHashB`,
`chart`, `values`, `kubectl`.

## Must not show

- An edit to a base file: no chip, mark or sticker on a base card, and `baseUntouched` is the only sticker on the base after `base`.
- Template braces (`{{ }}`) in a Kustomize file. Only the chart in `versus` has blanks.
- The overlay containing whole copies of the base's manifests: the sheet carries marks only, never cards.
- `env: prod` on a Pod card: the overlay labels the Deployment and the Service, not the Pods' template labels.
- A Pod or a cluster object outside a namespace plate at `apply` and `generators`.

## Reduced motion and small screens

Each step still shows the base, the sheet with its marks and the view through it.

- `base`: the base pile and the empty sheet beside it.
- `build`: the empty sheet on the base and the view equal to the base.
- `cross-cutting`: three marks on the sheet, and the view cards with three chips.
- `tweak`: six marks, and the Deployment card with six chips; `baseUntouched` on the base.
- `apply`: both views inside their plates, with the staging sheet beside the base.
- `generators`: the ConfigMap card with its new name, linked to the Deployment, and the new Pods.
- `versus` and `recap`: the chart and values on the left, the base with the sheet and its marks in the middle, the view on the right, and the arrow.

When numbered markers replace stickers, number the base, the prod sheet, each mark, the plates, the ConfigMap card, the chart and the values sheet, so the caption list names every one.
