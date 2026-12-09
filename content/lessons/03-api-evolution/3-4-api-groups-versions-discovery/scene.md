# Scene brief: 3.4 API groups, versions and discovery

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `root` | The root of the API server's tree, at the back centre, where the branches start | `tree` (NEW) | none | none |
| `api` | The branch `/api`, the core group; a leaf, it is never opened | `config` | none | `api` ("/api") |
| `apis` | The branch `/apis`, which holds the named groups | `config` | none | `apis` ("/apis") |
| `apps` | Group tile `apps`; the one that opens | `config` | none | `apps` ("apps") |
| `batch` | Group tile `batch` | `config` | none | `batch` ("batch") |
| `networking` | Group tile `networking.k8s.io` | `config` | none | `networking` ("networking.k8s.io") |
| `rbac` | Group tile `rbac.authorization.k8s.io` | `config` | none | `rbac` ("rbac.authorization.k8s.io") |
| `v1` | Version tile `v1`, under `apps` | `config` | none | `v1` ("v1") |
| `v1beta1` | Ghost tile for a version the tree does not serve, beside `v1` | `ghost` | none | `v1beta1` ("v1beta1 (not served)") |
| `deployments` | Resource tile `deployments`, under `v1` | `config` | `deploy` | `deployments` ("deployments") |
| `obj` | The object sheet `web`, at the end of the branch; it shows the Deployment's `spec` with the `replicas` line marked | `config` | `deploy` | `web` ("web") |
| `path` | A text strip along the front edge. It grows: segments `seg1` to `seg7` are shown one after another, left to right, and read together as the path | sticker strip, no block | none | `seg1` ("/apis") to `seg7` ("/web") |
| `verbs` | A row of five small chips over the path strip: GET, POST, PUT, PATCH, DELETE | `network`, small | none | `verbGet`, `verbPost`, `verbPut`, `verbPatch`, `verbDelete` |
| `table` | A small table of three plain rows under a header sticker; the rows carry no text | `mini-table` (NEW) | none | `tableHead` ("kubectl api-resources") |
| `card` | A small sticker card that opens from the `replicas` line of `obj` | sticker card | none | `explainCard` ("spec.replicas: its type and description") |

NEW kind `tree`: a branching path drawn on the ground, with the tiles above as its nodes. No existing kind draws a
connection that is itself a path; `selector` and `owner` links join two blocks, and here the line is the subject.

NEW kind `mini-table`: a small table of rows and a header. No existing kind holds rows of text, and a `config` block
would read as an object the reader could apply.

No NEW icon. `deploy` is already in the vocabulary.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone. Positions
are absolute; the tree runs from the back (y 0) to the front.

- `root`: at (5.4, 0), size 1.2 by 0.9.
- `api`: at (3.2, 1.3), size 1.4 by 0.9. `apis`: at (7.2, 1.3), size 1.4 by 0.9.
- Groups, row at y 2.6, each 1.4 by 0.9: `apps` at (5.0, 2.6), `batch` at (6.6, 2.6), `networking` at (8.2, 2.6),
  `rbac` at (9.8, 2.6). Hidden until step `groups`.
- `v1`: at (5.0, 3.9), size 1.4 by 0.9, under `apps`. `v1beta1`: at (3.2, 3.9), size 1.4 by 0.9, to its left. Hidden
  until step `versions`.
- `deployments`: at (5.0, 5.2), size 1.4 by 0.9, under `v1`. `obj`: at (7.2, 5.0), size 2.2 by 1.4, to its right.
  Hidden until step `resource`.
- `verbs`: five chips 1.2 by 0.5 at y 6.6, x = 0.4, 1.8, 3.2, 4.6, 6.0. Hidden until step `verbs`.
- `path`: at (0.2, 7.3), size 11.6 by 0.7, along the front edge. The segments are laid left to right in one line.
- `table`: at (0.2, 2.6), size 2.8 by 2.6, in the free left area. Shown only in step `discovery`.
- `card`: at (9.6, 3.9), size 2.2 by 1.0, above and to the right of `obj`. Shown from step `explain`.
- The `tree` edges are ground lines: `root` to `api` and `apis`; `apis` to each group; `apps` to `v1` and, dashed, to
  `v1beta1`; `v1` to `deployments`; `deployments` to `obj`. An edge is drawn when both of its ends are.
- The edge from `card` to the `replicas` line of `obj` is a short leader, like a sticker's.
- Stickers: the tiles' stickers above their blocks; `path` is itself the front-edge strip.

## Steps

"hidden" means not drawn. The path column gives the segments shown on the strip.

| step | `root`, `api`, `apis` | groups | `apps` | `v1` | `v1beta1` | `deployments`, `obj` | `path` | `verbs` | `table` | `card` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `two-roots` | drawn | hidden | hidden | hidden | hidden | hidden | `seg1` | hidden | hidden | hidden | segments 1 |
| `groups` | drawn | drawn | open (lit) | hidden | hidden | hidden | `seg1`, `seg2` | hidden | hidden | hidden | segments 2 |
| `versions` | drawn | drawn | open | drawn | drawn as ghost | hidden | `seg1` to `seg3` | hidden | hidden | hidden | segments 3 |
| `resource` | drawn | drawn | open | drawn | ghost | drawn | `seg1` to `seg7` | hidden | hidden | hidden | segments 7 |
| `verbs` | drawn | drawn | open | drawn | ghost | drawn | `seg1` to `seg7` | drawn, GET lit | hidden | hidden | segments 7 |
| `discovery` | drawn | drawn | open | drawn | ghost | drawn | `seg1` to `seg7` | drawn, GET lit | drawn, three rows | hidden | segments 7 |
| `explain` | drawn | drawn | open | drawn | ghost | drawn | `seg1` to `seg7` | drawn, GET lit | hidden | drawn, open on the `replicas` line | segments 7 |
| `recap` | drawn | drawn | open | drawn | ghost | drawn | `seg1` to `seg7` | drawn, GET lit | hidden | drawn | segments 7 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms; the longest, `verbs` to `discovery`, takes about 3.8 s.

### Opening of `two-roots`

This is how step `two-roots` plays when it is first reached, since no step comes before it.

1. `enter` `root`: the root of the tree drops in (940 ms).
2. `show` `api` and `apis`: both branches fade in together (560 ms), after beat 1 and a 120 ms gap.
3. `show` `path`: the segment `seg1` appears on the strip (560 ms). It starts with beat 2 and overlaps it. Total
   about 1620 ms.

### `two-roots` -> `groups`

1. `enter` `apps`, `batch`, `networking` and `rbac`: the four group tiles drop in together (940 ms).
2. `show` `path`: `seg2` is added to the strip (560 ms). It starts with beat 1 and overlaps it.
3. `pulse` `apps`: the `apps` tile pulses and stays lit (560 ms), after beat 1 and a 120 ms gap. Total about 1620 ms.

### `groups` -> `versions`

1. `enter` `v1`: the version tile drops in under `apps` (940 ms).
2. `show` `path`: `seg3` is added to the strip (560 ms). It starts with beat 1 and overlaps it.
3. `show` `v1beta1`: the ghost tile fades in beside `v1` (560 ms), after beat 1 and a 120 ms gap. Total about 1620 ms.

### `versions` -> `resource`

1. `enter` `deployments`: the resource tile drops in under `v1` (940 ms).
2. `show` `path`: `seg4` to `seg7` are added to the strip together (560 ms). It starts with beat 1 and overlaps it.
3. `enter` `obj`: the object sheet drops in at the end of the branch (940 ms), after beat 1 and a 120 ms gap. Total
   about 2000 ms.

### `resource` -> `verbs`

1. `show` `verbs`: the five chips fade in together over the path (560 ms).
2. `pulse` `verbs`: the `GET` chip pulses and stays lit (560 ms), after beat 1 and a 120 ms gap. Total about
   1240 ms.

### `verbs` -> `discovery`

1. `pulse` `root`: the root pulses (560 ms). This is the start of the run.
2. `pulse` `api`, `apis`, `apps`, `batch`, `networking`, `rbac`, `v1` and `deployments`, one after another in that
   order: each starts 280 ms after the one before it, so each overlaps the previous one. The pulse runs from the root
   down every branch.
3. `pulse` `root`: the root pulses a second time (560 ms), 280 ms after the pulse of `deployments` starts. This is
   the return. Beats 1 to 3 form one chain with a 280 ms step; the chain ends about 3080 ms after it starts.
4. `show` `table`: the table with its three rows appears (560 ms), after the chain and a 120 ms gap. Total about
   3760 ms.

### `discovery` -> `explain`

1. `hide` `table`: the table fades out (420 ms).
2. `show` `card`: the card opens from the `replicas` line of `obj` (560 ms), after beat 1 and a 120 ms gap. Total
   about 1100 ms.

### `explain` -> `recap`

No beats. The picture does not change.

## Counts and labels

Counts on the stage (one):

- `depth`, "Path segments", short "segments", limit 7.

Scene label keys (texts in `en.yaml`): `api`, `apis`, `apps`, `batch`, `networking`, `rbac`, `v1`, `v1beta1`,
`deployments`, `web`, `seg1` to `seg7`, `verbGet`, `verbPost`, `verbPut`, `verbPatch`, `verbDelete`, `tableHead`,
`explainCard`. The three table rows carry no text; no label key exists for them.

## Must not show

- etcd keys: the path here is the HTTP path, not the storage key.
- Custom resource definitions as a topic: they are lesson 13.2.
- Authentication: it is lesson 3.5, which follows a request through the API server.
- Text in the table rows: the lesson has no source for what a real `kubectl api-resources` row or its columns say, so
  the header names only the command and the rows are plain bars.

## Reduced motion and small screens

Each still state has to show how far the path has grown: the strip along the bottom and the segments count carry it.

- `two-roots`: root and two branches; strip `/apis`; segments 1.
- `groups`: four group tiles, `apps` open; strip `/apis/apps`; segments 2.
- `versions`: `v1` under `apps` and the dashed ghost `v1beta1`; strip `/apis/apps/v1`; segments 3.
- `resource`: the branch reaches `deployments` and the sheet `web`; the strip reads the full path; segments 7.
- `verbs`: as `resource`, with the five chips and `GET` lit.
- `discovery`: as `verbs`, with the table of three rows. The pulse is not shown; the table says discovery returned.
- `explain`: as `verbs`, with the table gone and the card open on the `replicas` line.
- `recap`: the same picture as `explain`.

Where numbered markers replace stickers, the caption list repeats each sticker: the branches, the group tiles, the
version tiles, `deployments`, the sheet, the chips, the table header and the card.
