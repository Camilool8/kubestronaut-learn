# Scene brief: 5.3 Downward API and projected volumes

One Pod, `app`, stands on the floor. Its own API object, the sheet, floats above it for the whole lesson. Lines are drawn
from single rows of the sheet down into the container: first to tags (variables), then to a tray (files). The tray is
opened up and shown to be a collage of pieces from different sources. The last tray is the one Pods get by default.
The reader counts the facts the container knows about itself.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `sheet` | The Pod's API object, a thin plate floating above the Pod, with four rows: name, podIP, limits.memory, labels | `config` | none | `sheet` ("Pod app, as the API holds it"); one small sticker per row: `rowName`, `rowIp`, `rowLimit`, `rowLabels` |
| `pod` | The Pod `app`, open | `pod` | `pod` | none |
| `c-app` | The container inside the Pod, with up to three small tag chips on its front face | `container` | none | none; the tags carry `tagName` ("POD_NAME"), `tagIp` ("POD_IP"), `tagLimit` ("MEMORY_LIMIT") |
| `tray-info` | A low tray inside the Pod, the volume mounted at /etc/podinfo; it holds the pieces `labels` and `ca.crt` | `storage` | `vol` (NEW) | `trayInfo` ("/etc/podinfo") |
| `cm` | The ConfigMap, beside the Pod, outside it | `config` | `cm` | `cm` ("kube-root-ca.crt") |
| `tray-sa` | A second tray inside the Pod, the volume Pods get by default; it holds `token`, `ca.crt`, `namespace` | `storage` | `vol` (NEW) | `traySa` ("/var/run/secrets/kubernetes.io/serviceaccount") |
| `piece-labels`, `piece-ns` | Small chips for pieces that come from the sheet, in `tray-info` and `tray-sa` | `config` | none | `pieceLabels` ("labels"), `pieceNamespace` ("namespace") |
| `piece-ca`, `piece-ca-sa`, `piece-token` | Small chips for pieces that come from elsewhere: `ca.crt` in `tray-info`, `ca.crt` in `tray-sa`, `token` | `set` | none | `pieceCa` ("ca.crt", both chips), `pieceToken` ("token") |
| `lines` | Four links, all selector style, from a sheet row to its tag or piece: name to POD_NAME, podIP to POD_IP, limits.memory to MEMORY_LIMIT, labels to the `labels` piece | link `selector` | none | none |

NEW `tag`: a small variable tag drawn on a container. It is on the list of names asked for in earlier lessons; no existing
kind draws a small sticker that belongs to a container.

NEW icon `vol`: a volume, for the two trays. No existing icon fits: `pvc`, `pv` and `sc` name persistent storage objects,
and these trays are Pod volumes. It was already asked for in an earlier lesson; reuse it unchanged.

Piece colours: the pieces from the sheet use the `config` mint of the sheet, the pieces from other sources use the pale
`set` face, so two pieces side by side in one tray differ in colour. Each piece also has its sticker, so colour is not the
only signal. The builder may choose another pair of kinds if the two sources stay different and no new kind is added.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 10.2 by 7 tiles.

- `sheet`: at (2.8, 0), size 3.8 by 1.6, floating about 1.2 tiles above the Pod's top face. Its four row stickers sit
  along its front edge, left to right: `rowName`, `rowIp`, `rowLimit`, `rowLabels`.
- `pod`: at (2, 3), size 5.4 by 4, low plate, open.
- `c-app`: at (2.4, 3.5), size 2.2 by 2, inside the Pod, left part.
- Tags: each 1 by 0.5, on the front of `c-app`, at (2.4, 5.3) `tagName`, (3.5, 5.3) `tagIp`, (2.9, 5.9) `tagLimit`.
- `tray-info`: at (4.9, 3.4), size 2.3 by 1.4, inside the Pod, right part. Pieces, each 0.9 by 0.6: `piece-labels` at
  (5.0, 3.8), `piece-ca` at (6.1, 3.8).
- `tray-sa`: at (4.9, 5.2), size 2.3 by 1.4, inside the Pod below `tray-info`. Pieces, each 0.7 by 0.6: `piece-token`
  at (5.0, 5.6), `piece-ca-sa` at (5.7, 5.6), `piece-ns` at (6.4, 5.6).
- `cm`: at (8.6, 3.4), size 1.6 by 1.2, to the right of the Pod, outside it. `piece-ca` starts on top of `cm`, at
  (8.9, 3.4), before it moves.
- Links: from the front edge of each sheet row down to its target: `rowName` to `tagName`, `rowIp` to `tagIp`,
  `rowLimit` to `tagLimit`, `rowLabels` to `piece-labels`. No link crosses another tray.

## Steps

"hidden" means not on stage. The count is the fact `known`.

| step | `sheet` | `pod`, `c-app` | tags | links | `tray-info` and pieces | `cm` | `tray-sa` and pieces | count |
|---|---|---|---|---|---|---|---|---|
| `itself` | shown, four rows | drawn, container empty | hidden | hidden | hidden | hidden | hidden | 0 |
| `field-env` | as above | as above | `tagName`, `tagIp` shown | name to POD_NAME, podIP to POD_IP | hidden | hidden | hidden | 2 |
| `resource-env` | as above | as above | all three shown | the two above and limits.memory to MEMORY_LIMIT | hidden | hidden | hidden | 3 |
| `files` | as above | as above | all three | the three above and labels to `piece-labels` | tray drawn, one piece: `labels` | hidden | hidden | 4 |
| `projected` | as above | as above | all three | all four | tray with two pieces: `labels`, `ca.crt` | shown, its piece has moved away | hidden | 5 |
| `built-in` | as above | as above | all three | all four | as above | shown | drawn, three pieces: `token`, `ca.crt`, `namespace` | 6 |
| `recap` | as above | as above | all three | all four | as above | shown | as above | 6 |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between sequential beats. Every step stays under 8000 ms.
Beats run in order unless noted.

### `itself` -> `field-env`

1. `show` link `name` to `tagName`: a line runs from the name row of the sheet down to the container (560).
2. `show` link `podIP` to `tagIp`: overlaps beat 1, same start (560).
3. `stamp` tag `tagName`: the variable POD_NAME lands on the container (400), after beats 1 and 2 end.
4. `stamp` tag `tagIp`: overlaps beat 3, same start (400).

Total about 1080 ms.

### `field-env` -> `resource-env`

1. `show` link `limits.memory` to `tagLimit`: the third line leaves the sheet (560).
2. `stamp` tag `tagLimit`: MEMORY_LIMIT lands on the container (400).

Total about 1080 ms.

### `resource-env` -> `files`

1. `enter` `tray-info`: the volume tray drops into the Pod, empty (940).
2. `stamp` `piece-labels`: the `labels` piece appears in the tray (400).
3. `show` link `labels` to `piece-labels`: a line runs from the labels block of the sheet to the piece (560).

Total about 2140 ms.

### `files` -> `projected`

1. `enter` `cm`: the ConfigMap drops in beside the Pod (940).
2. `stamp` `piece-ca` on top of `cm`: the `ca.crt` piece appears on the ConfigMap (400).
3. `move` `piece-ca`: the piece travels from `cm` into `tray-info`, next to `labels` (820), lifted a little on the way.
4. `pulse` `tray-info`: the tray with two pieces of different colour is marked as a collage (560), starts when beat 3
   is 60 percent done.

Total about 3000 ms.

### `projected` -> `built-in`

1. `enter` `tray-sa`: the second tray drops into the Pod, empty (940).
2. `stamp` `piece-token`: the `token` piece appears (400).
3. `stamp` `piece-ca-sa`: the `ca.crt` piece appears (400).
4. `stamp` `piece-ns`: the `namespace` piece appears (400).

Pieces come in turn, 120 between beats. Total about 2500 ms.

### `built-in` -> `recap`

1. `pulse` `sheet`: the sheet that fed every piece is marked once (560). Nothing else changes.

## Counts and labels

One count on the stage: `known`, "facts", limit 6 (`max: 6`). Values by step: 0, 2, 3, 4, 5, 6, 6, as the blueprint
gives them. Read it as the number of distinct things the container can read in the picture, not counting the `token`,
whose content the lesson never shows: three tags, `labels`, `ca.crt`, `namespace`. The second `ca.crt` chip in `tray-sa`
is the same fact as the first, so it adds nothing. The person who builds the scene should confirm this reading.

Scene labels: `sheet`, `rowName`, `rowIp`, `rowLimit`, `rowLabels`, `tagName`, `tagIp`, `tagLimit`, `trayInfo`,
`pieceLabels`, `pieceCa`, `cm`, `traySa`, `pieceToken`, `pieceNamespace`. No label takes a parameter.

## Must not show

- The container calling the API server. Every line goes from the sheet to the container or to a tray, never from the
  container outwards.
- The token's content. The `token` piece is a labelled chip with nothing written on it.
- A variable changing after the container starts. No tag ever changes its text or flashes after it appears.
- A Secret object. The `token` piece must not use the `secret` icon or look like a Secret.

## Reduced motion and small screens

Every beat becomes a 150 ms fade and the camera cuts. At each step, the picture alone must still show which tags and
pieces exist and the count:

- `itself`: the sheet and the empty container, count 0.
- `field-env`: tags POD_NAME and POD_IP, each with its line from the sheet, count 2.
- `resource-env`: three tags, with their three lines, count 3.
- `files`: the tray `/etc/podinfo` with the piece `labels` and its line, count 4.
- `projected`: the ConfigMap, and in the tray two pieces, `labels` and `ca.crt`, count 5.
- `built-in`: the second tray with `token`, `ca.crt` and `namespace` as well, count 6.
- `recap`: the same as `built-in`.

With numbered markers in place of stickers, the caption list names every tag, tray and piece in this order: sheet,
rows, tags, `/etc/podinfo`, its pieces, `kube-root-ca.crt`, the second tray, its pieces.
