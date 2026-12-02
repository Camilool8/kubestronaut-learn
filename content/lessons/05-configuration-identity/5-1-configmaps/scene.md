# Scene brief: 5.1 ConfigMaps

One container image stays on the left, identical from start to finish. One ConfigMap sheet stays in the middle. One Pod
on the right has two doors into it: an environment variable and a mounted directory. The values travel through both
doors. Then the ConfigMap is edited, and the reader sees which door delivers the new value and which one does not. The
count on the stage is the number of places that show the new value, out of two: the variable and the file.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `image` | The container image, drawn as a sealed block (closed, no opening). It never changes | `container` | none | `image` ("image app:1.0") |
| `cm` | The ConfigMap, a low sheet that holds two rows | `config` | `cm` | `cm` ("ConfigMap app-config") |
| `row-level` | The first row on the sheet, a small flat chip. Reads `rowLevelInfo` until `update`, then `rowLevelDebug` | `config`, small chip | none | `rowLevelInfo` ("LOG_LEVEL: info"), then `rowLevelDebug` ("LOG_LEVEL: debug") |
| `row-file` | The second row on the sheet, a small flat chip | `config`, small chip | none | `rowFile` ("app.properties") |
| `pod` | The Pod, a large open block with room for a container and a volume | `pod` | `pod` | `pod` ("Pod app") |
| `c-app` | The container inside the Pod | `container` | none | none |
| `tag` | The environment variable as seen by the container, a sticker on `c-app`. Reads `tagInfo` until `restart`, then `tagDebug`. Dimmed while stale | sticker on `c-app` | none | `tagInfo` ("LOG_LEVEL=info"), then `tagDebug` ("LOG_LEVEL=debug") |
| `stale-mark` | A small chip beside `tag` that says the variable is old | `config`, small chip | none | `stale` ("stale") |
| `vol` | The mounted directory, a low block inside the Pod with two small file marks on its top face: one for `LOG_LEVEL`, one for `app.properties` | `storage` | `vol` (NEW) | `fileProps` ("app.properties: colour={colour}", param `colour`: `blue`, then `green`) |
| `link-env` | From `row-level` to `tag`. One key becomes one variable | link, `selector` style | none | none |
| `link-mount` | From `vol` to `c-app`. The directory is mounted into the container | link, `mount` style | none | none |
| `link-cm-vol` | From `cm` to `vol`. The files come from the ConfigMap. Drawn thinner than the mount link | link, `mount` style | none | none |
| `cm2` | A second, smaller sheet beside the first (step `guard`) | `config` | `cm` | `cm2` ("ConfigMap app-config-v2") |
| `lock-cm`, `lock-cm2` | A small lock mark on each sheet | small mark | `lock` (NEW) | `immutable` ("immutable"), on `lock-cm2` only; `lock-cm` has no sticker |

NEW icon `vol`: a volume mounted into a Pod. `pvc`, `pv` and `sc` name persistent storage resources, and this volume
is none of them: its data comes from a ConfigMap. No existing icon says "a directory mounted into a container". It was
already asked for in an earlier lesson; reuse it unchanged.

NEW icon `lock`: a closed padlock for "cannot be changed". No existing icon says locked: `cm` names the resource, and
the other icons name other resources. It is a plain mark with no label of its own.

The file marks on `vol` are drawn by the scene on the volume's top face. They are not a new kind or an icon.

The blueprint asks for a thin link from `cm` to `vol`. The vocabulary has three link styles (`owner`, `selector`,
`mount`) and no thin variant. Use `mount` style for it, and make it visually lighter only if the scene can do that
without a new style; otherwise draw it like `link-mount`.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 7.5 tiles.

- `image`: at (0, 2.6), size 2.2 by 2.2, height about 1.2. Its sticker sits at the back.
- `cm`: at (3.2, 1.6), size 3 by 3.2, a low sheet. Its sticker sits at the back left.
- `row-level`: at (3.5, 2.4), size 2.4 by 0.8, on top of `cm`.
- `row-file`: at (3.5, 3.6), size 2.4 by 0.8, on top of `cm`.
- `pod`: at (7, 1), size 5 by 6, a large open block. Its sticker sits at the back right.
- `c-app`: at (7.5, 1.7), size 2.2 by 2, height about 1, inside `pod`. `tag` sits on its front, `stale-mark` just right
  of `tag`.
- `vol`: at (7.5, 4.4), size 4 by 1.8, low, inside `pod`. The file marks are 0.8 by 0.5 at (8, 4.9) and (9.3, 4.9). Its
  sticker sits at the front.
- `cm2`: at (3.2, 5.6), size 3 by 1.6, low, in front of `cm`, with no rows. Its sticker sits at the front left.
- `lock-cm`: 0.5 by 0.5 at (5.5, 1.7), on the top right corner of `cm`. `lock-cm2`: 0.5 by 0.5 at (5.5, 5.7), on the top
  right corner of `cm2`.
- Links:
  - `link-env`: a dashed line from the right edge of `row-level` (5.9, 2.8) to the left side of `c-app` (7.5, 2.7).
  - `link-mount`: a solid line from the back of `vol` (8.8, 4.4) to the front of `c-app` (8.8, 3.7).
  - `link-cm-vol`: a solid line from the right edge of `cm` (6.2, 4.4) to the left side of `vol` (7.5, 5.3).

## Steps

"hidden" means not on stage. The count is the number of places showing the new value (the variable and the file).

| step | `image` | `cm`, rows | `pod` | `c-app`, `tag` | `vol` | links | `cm2`, locks | count |
|---|---|---|---|---|---|---|---|---|
| `out` | sealed block, drawn | sheet drawn, no rows | empty, open | hidden | hidden | none | hidden | 0 |
| `data` | as above | sheet drawn, `row-level` reads `LOG_LEVEL: info`, `row-file` reads `app.properties` | empty | hidden | hidden | none | hidden | 0 |
| `env` | as above | as above | `c-app` inside | `c-app` shown, `tag` reads `LOG_LEVEL=info` | hidden | `link-env` | hidden | 0 |
| `files` | as above | as above | `c-app` and `vol` inside | `tag` reads `LOG_LEVEL=info` | shown, two file marks, sticker `colour=blue` | `link-env`, `link-mount`, `link-cm-vol` | hidden | 0 |
| `update` | as above | `row-level` reads `LOG_LEVEL: debug`; `row-file` shown | as above | `tag` still reads `LOG_LEVEL=info`, dimmed, with `stale-mark` | sticker reads `colour=green` | as above | hidden | 1 |
| `restart` | as above | as above | the Pod replaced by a new one with `c-app` and `vol` | `tag` reads `LOG_LEVEL=debug`, not dimmed, no `stale-mark` | sticker reads `colour=green` | as above | hidden | 2 |
| `guard` | as above | as above | as above | as above | as above | as above | `cm2` shown, `lock-cm` and `lock-cm2` shown, sticker `immutable` | 2 |
| `recap` | as above | as above | as above | as above | as above | as above | as above | 2 |

The sheet's `row-file` does not show the colour. The edit to the file's content is visible in the `vol` sticker.

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between sequential beats. Every step stays under 8000 ms.
Beats run in order unless noted. Times are start times in ms from the start of the step.

### `out` -> `data`

1. `show` `row-level` (0 ms): the first row appears on the sheet.
2. `show` `row-file` (0 ms): the second row appears. Beats 1 and 2 overlap.
3. `pulse` `cm` (680 ms): the sheet flashes as it takes its data.

Total about 1240 ms.

### `data` -> `env`

1. `enter` `c-app` (0 ms): the container drops into the Pod.
2. `show` `tag` (1060 ms): the tag `LOG_LEVEL=info` appears on the container.
3. `show` `link-env` (1060 ms): the link from the `LOG_LEVEL` row to the tag appears. Beats 2 and 3 overlap.

Total about 1620 ms.

### `env` -> `files`

1. `enter` `vol` (0 ms): the volume drops into the Pod.
2. `show` `link-mount` (1060 ms): the mount link from the volume to the container appears.
3. `show` `link-cm-vol` (1060 ms): the link from the sheet to the volume appears. Beats 2 and 3 overlap.

Total about 1620 ms.

### `files` -> `update`

1. `pulse` `cm` (0 ms): the sheet flashes. `row-level` now reads `LOG_LEVEL: debug`.
2. `pulse` `vol` (1800 ms): the volume flashes and its sticker changes to `colour=green`. The 1.2 s hold before it
   after beat 1 ends is the delay the text describes.
3. `dim` `tag` (1800 ms): the tag goes dim. Beats 2 and 3 overlap.
4. `show` `stale-mark` (2340 ms): the word "stale" appears beside the tag.

Total about 2900 ms.

### `update` -> `restart`

1. `terminate` `pod` (0 ms): the old Pod starts to go.
2. `remove` `pod` (680 ms): the old Pod, with its container and volume, leaves.
3. `enter` `pod` (1360 ms): a new, empty Pod drops in.
4. `enter` `c-app` (2420 ms): the new container drops in. `tag` stays dimmed and still reads `LOG_LEVEL=info`.
5. `enter` `vol` (2420 ms): the new volume drops in, its sticker already reading `colour=green`. Beats 4 and 5 overlap.
6. `undim` `tag` (3480 ms): the tag comes up to full strength and its text changes to `LOG_LEVEL=debug`.
7. `hide` `stale-mark` (3480 ms): the "stale" chip goes. Beats 6 and 7 overlap.

Total about 3900 ms.

### `restart` -> `guard`

1. `enter` `cm2` (0 ms): the second sheet drops in beside the first.
2. `show` `lock-cm` (1060 ms): a lock appears on the first sheet.
3. `show` `lock-cm2` (1060 ms): a lock appears on the second sheet, with its sticker. Beats 2 and 3 overlap.

Total about 1620 ms.

### `guard` -> `recap`

No beats. The scene stays as it is at `guard`.

## Counts and labels

Counts on the stage (one):

- `fresh`, "Places showing the new value", short "updated", limit 2.

Scene label keys (texts in `en.yaml`): `image`, `cm`, `pod`, `rowLevelInfo`, `rowLevelDebug`, `rowFile`, `tagInfo`,
`tagDebug`, `stale`, `fileProps` (param `colour`), `cm2`, `immutable`.

`fileProps` has a parameter, `colour`, so one label can show `blue` and then `green`. `lesson.yaml` declares it under
`scene.labelParams`.

## Must not show

- The image changing. It stays the same block, with the same sticker, in every step.
- The environment variable updating without a restart: between `update` and `restart` the tag reads `info`.
- A Secret.
- A Deployment block. `restart` replaces a bare Pod.

## Reduced motion and small screens

Every step still has to show the value on the tag and the value in the file.

- With no animation each step shows its resting state from the Steps table: the sheet with its row values, the tag
  with its text, and the `vol` sticker with its colour. In `update`, the dimmed tag with `stale-mark` beside it and the
  `colour=green` sticker are both on stage at once, so the difference between the two doors does not depend on a beat.
- In `restart` the tag reads `LOG_LEVEL=debug` and the sticker reads `colour=green`.
- With numbered markers in place of stickers, the caption list gives each marker: the image, the ConfigMap, the Pod,
  the two rows, the tag with its text, `stale`, the file sticker with its colour, the second sheet and `immutable`.
