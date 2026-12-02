# Scene brief: 5.5 kubeconfig, contexts and kuberc

## Actors

Your laptop is on the left and two clusters, dev and prod, are on the right. Between them lies one file with three lists: places, people, pairings. The whole lesson is one pointer, `current-context`, and where it points. The reader watches a single command reach a different cluster when the pointer moves, with nothing else changing. The last step adds a second, separate file for habits, not credentials.

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `laptop` | Your machine: a small chip with a terminal mark | `identity` (NEW) | none (the terminal mark is part of the chip) | `you` ("you") |
| `file` | The kubeconfig: a large sheet with three sections | `config` | none | `file` ("kubeconfig"); the three section headings `sectionClusters`, `sectionUsers`, `sectionContexts` |
| `card-dev` | A place card for the dev cluster, inside the clusters section | `network` | none | `cardDev` ("dev") |
| `card-prod` | A place card for the prod cluster, inside the clusters section | `network` | none | `cardProd` ("prod") |
| `card-ana` | The person card, inside the users section | `identity` (NEW) | none | `cardAna` ("ana") |
| `string-dev` | A string from `card-dev` to `card-ana`, inside the contexts section | `selector` link | none | `ctxDev` ("dev") |
| `string-prod` | A string from `card-prod` to `card-ana`, inside the contexts section | `selector` link | none | `ctxProd` ("prod") |
| `pointer` | A small marker that sits on one string | `identity` mark, no box of its own | none | `current` ("current-context") |
| `cluster-dev` | The dev cluster, right, top | `control-plane` (NEW) | `api` (NEW) | `clusterDev` ("Cluster dev") |
| `cluster-prod` | The prod cluster, right, bottom | `control-plane` (NEW) | `api` (NEW) | `clusterProd` ("Cluster prod") |
| `ns-shop` | A namespace plot inside `cluster-prod` | `namespace` (NEW) | `ns` | `nsShop` ("shop") |
| `arrow-dev` | The command: an arrow from `laptop` to `cluster-dev`, lifted over the file | `selector` link, with an arrowhead | none | none |
| `arrow-prod` | The same command, ending on `cluster-prod` | as `arrow-dev` | none | none |
| `arrow-ns` | The same command, ending on `ns-shop` | as `arrow-dev` | none | none |
| `file2` | A second kubeconfig sheet, with a bracket joining it to `file` | `config` | none | `file2` ("second kubeconfig") |
| `kuberc` | A small config sheet under the laptop, with two lines | `config` | none | `kuberc` ("kuberc"); the two lines `alias` and `default` |

The three arrows are one idea: one command, drawn once at a time, so each step shows where it ends. The `hop` beat only rises and lands where it started, so it cannot carry an arrow from one cluster to another: at a switch the old arrow is hidden and the next one is shown and hops.

NEW kind `identity`: a chip that stands for a caller or a person. Already asked for in earlier lessons; reuse the name. No existing kind fits: `controller` keeps Pods running and the other kinds are objects, not callers. `laptop` and `card-ana` use it.

NEW kind `control-plane`: a block for a cluster's control plane. Already asked for in earlier lessons; reuse the name. No existing kind fits: `node` is a machine that Pods stand on, and a cluster here is the thing a client calls.

NEW kind `namespace`: a plot drawn inside a cluster block. Already asked for in earlier lessons; reuse the name. No existing kind fits: every kind is an object or a role, and a namespace is a region that holds them.

NEW icon `api`: the cluster's API server. Already asked for in earlier lessons. No existing icon names a control plane component.

The `ns` icon already exists and is used as is.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 7 tiles (x from 0 to 12, y from 0 to 7), so it fits a phone.

- `laptop`: at (0.4, 3.0), size 2.2 by 1.2, left. The terminal mark is on its top face.
- `kuberc`: at (0.4, 5.2), size 2.4 by 1.6, under `laptop`. Its sticker lines `alias` and `default` sit on its front.
- `file`: at (3.0, 0.8), size 3.4 by 4.8, centre left. Its three sections run top to bottom: clusters at y 1.0 to 2.3, users at y 2.5 to 3.5, contexts at y 3.7 to 5.4.
- `card-dev`: at (3.2, 1.1), size 1.5 by 0.8, inside the clusters section, left.
- `card-prod`: at (4.8, 1.1), size 1.5 by 0.8, inside the clusters section, right.
- `card-ana`: at (3.2, 2.6), size 1.5 by 0.7, inside the users section.
- `string-dev`: a line from `card-dev` (3.95, 1.9) to `card-ana` (3.6, 2.6). Its sticker `ctxDev` sits at the middle, in the contexts section row.
- `string-prod`: a line from `card-prod` (5.55, 1.9) to `card-ana` (4.3, 2.6). Its sticker `ctxProd` sits at the middle.
- `pointer`: sits on the middle of one string: on `string-dev` at rest in steps `current`, and on `string-prod` from `switch`. Its sticker `current` is placed in the contexts section, below the string it sits on.
- `file2`: at (6.6, 0.8), size 2.2 by 4.8, right of `file`. A bracket from (6.4, 1.2) to (6.4, 5.2) joins the two files.
- `cluster-dev`: at (9.2, 0.8), size 2.6 by 2.4, top right. The `api` icon is on its top face.
- `cluster-prod`: at (9.2, 4.2), size 2.6 by 2.8, bottom right. The `api` icon is on its top face.
- `ns-shop`: at (10.2, 5.6), size 1.2 by 1.0, inside `cluster-prod`. The `ns` icon is on it.
- `arrow-dev`: from `laptop` (2.6, 3.4) to `cluster-dev` (9.2, 2.0), lifted over the file and `file2`.
- `arrow-prod`: from `laptop` (2.6, 3.4) to `cluster-prod` (9.2, 5.2), lifted over the file and `file2`.
- `arrow-ns`: from `laptop` (2.6, 3.4) to `ns-shop` (10.2, 6.1), lifted over the file and `file2`.

## Steps

"Hidden" means not drawn. The two strings count as the file's contexts: the count is 0 until they are drawn, then 2.

| step | `laptop`, `file`, clusters | cards | strings | `pointer` | arrow | `ns-shop` | `file2` | `kuberc` | count |
|---|---|---|---|---|---|---|---|---|---|
| `three-questions` | drawn; `file` has three empty sections; both clusters drawn | hidden | hidden | hidden | hidden | hidden | hidden | hidden | contexts 0 |
| `clusters-users` | as before | `card-dev`, `card-prod`, `card-ana` drawn | hidden | hidden | hidden | hidden | hidden | hidden | contexts 0 |
| `context` | as before | drawn | both drawn | hidden | hidden | hidden | hidden | hidden | contexts 2 |
| `current` | as before | drawn | both drawn | on `string-dev` | `arrow-dev` drawn | hidden | hidden | hidden | contexts 2 |
| `switch` | as before | drawn | both drawn | on `string-prod` | `arrow-prod` drawn | hidden | hidden | hidden | contexts 2 |
| `namespace` | as before | drawn | both drawn | on `string-prod` | `arrow-ns` drawn | drawn and lit | hidden | hidden | contexts 2 |
| `many-files` | as before | drawn | both drawn | on `string-prod` | `arrow-ns` drawn | drawn and lit | drawn, with the bracket | hidden | contexts 2 |
| `kuberc` | as before | drawn | both drawn | on `string-prod` | `arrow-ns` drawn | drawn and lit | drawn, with the bracket | drawn, two lines | contexts 2 |
| `recap` | as before | drawn | both drawn | on `string-prod` | `arrow-ns` drawn | drawn and lit | drawn, with the bracket | drawn, two lines | contexts 2 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### `three-questions` -> `clusters-users`

1. `enter` `card-dev`: the dev place card drops into the clusters section (940 ms).
2. `enter` `card-prod`: the prod place card drops in beside it (940 ms). It starts together with beat 1.
3. `enter` `card-ana`: the person card drops into the users section (940 ms), after beats 1 and 2 and a 120 ms gap.

Total about 2000 ms.

### `clusters-users` -> `context`

1. `show` `string-dev`: the string labelled `dev` is drawn from the dev card to the ana card (560 ms).
2. `show` `string-prod`: the string labelled `prod` is drawn from the prod card to the ana card (560 ms), after beat 1 and a 120 ms gap.

Total about 1240 ms.

### `context` -> `current`

1. `show` `pointer`: the pointer appears on `string-dev` (560 ms).
2. `show` `arrow-dev`: the command arrow is drawn from the laptop to cluster dev (560 ms), after beat 1 and a 120 ms gap.
3. `hop` `arrow-dev`: the arrow rises and lands: the command is sent (420 ms), after beat 2 and a 120 ms gap.

Total about 1800 ms.

### `current` -> `switch`

1. `move` `pointer`: the pointer travels from `string-dev` to `string-prod` (820 ms).
2. `hide` `arrow-dev`: the arrow to cluster dev fades out (420 ms). It starts together with beat 1.
3. `show` `arrow-prod`: the same command arrow is drawn, now ending on cluster prod (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `hop` `arrow-prod`: the command is sent again, typed exactly as before (420 ms), after beat 3 and a 120 ms gap.

Total about 1940 ms.

### `switch` -> `namespace`

1. `show` `ns-shop`: the plot `shop` appears inside cluster prod and lights up (560 ms).
2. `hide` `arrow-prod`: the arrow that ended on the cluster fades out (420 ms). It starts together with beat 1.
3. `show` `arrow-ns`: the command arrow is drawn again, now ending on the plot (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `hop` `arrow-ns`: the command lands in the plot (420 ms), after beat 3 and a 120 ms gap.

Total about 1660 ms.

### `namespace` -> `many-files`

1. `enter` `file2`: the second kubeconfig sheet drops in beside the first, with its bracket (940 ms).
2. `pulse` `file`: the first file pulses (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `file2`: the second file pulses (560 ms). It starts together with beat 2.

Total about 1620 ms.

### `many-files` -> `kuberc`

1. `enter` `kuberc`: the small sheet drops in under the laptop, its alias and default lines on it (940 ms).

Total about 940 ms.

### `kuberc` -> `recap`

No beats. The scene is the same as in `kuberc`; only the text changes.

## Counts and labels

Counts on the stage (one):

- `contexts`, "Contexts in the file", short "contexts", limit 2. It is 0 while the strings are not drawn and 2 from step `context`.

Scene label keys (texts in `en.yaml`): `you`, `file`, `sectionClusters`, `sectionUsers`, `sectionContexts`, `cardDev`, `cardProd`, `cardAna`, `ctxDev`, `ctxProd`, `current`, `clusterDev`, `clusterProd`, `nsShop`, `file2`, `kuberc`, `alias`, `default`. None takes a parameter.

## Must not show

- Real server names or certificate data: the cards say only `dev`, `prod` and `ana`.
- A User object inside a cluster: people are cards in the file, never blocks in a cluster.
- A kuberc that contains a credential: its two lines are an alias and a default.
- The Pod-side token as part of this file.

## Reduced motion and small screens

Each still picture must show where the pointer is and which cluster the command reaches.

- `three-questions`: the laptop, the file with three empty sections and both clusters; no pointer, no arrow.
- `clusters-users`: two place cards and the person card in the file; no pointer, no arrow.
- `context`: the two strings, `dev` and `prod`, join the cards to `ana`; no pointer, no arrow.
- `current`: the pointer on the `dev` string; the arrow ends on cluster dev.
- `switch`: the pointer on the `prod` string; the arrow ends on cluster prod.
- `namespace`: the pointer on the `prod` string; the arrow ends on the lit `shop` plot inside cluster prod.
- `many-files`: as `namespace`, with a second file joined by a bracket.
- `kuberc`: as `many-files`, with the kuberc sheet and its two lines under the laptop.
- `recap`: as `kuberc`.

Where numbered markers replace stickers, the caption list repeats each sticker: the laptop, the file and its three section headings, the two place cards, the person card, the two strings, the pointer, the two clusters, the `shop` plot, the second file, and the kuberc sheet with its two lines.
