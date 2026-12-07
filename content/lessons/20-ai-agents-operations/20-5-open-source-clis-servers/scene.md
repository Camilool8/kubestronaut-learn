# Scene brief: 20.5 Open-source CLIs and servers

Three shelves, one above the other, stand on the floor from the first step. Projects are placed on them one at a time.
A side step shows a change arrow bending away from the cluster to Git. The last two steps add a three-column table
beside the shelves. No logo, brand colour, ranking or "best" mark appears.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `shelf-1`, `shelf-2`, `shelf-3` | three long low rows, one above the other, always on stage | `set` | none | holds the loop (`holdsTheLoop`), server only (`serverOnly`), in the console (`inTheConsole`) |
| `term` | kubectl-ai: a terminal card with a small loop ring inside it | `container` | none | kubectl-ai (`kubectlAi`) |
| `loop` | the small ring inside `term`: the loop runs here | NEW `loop-ring` (already asked for) | none | none |
| `kms` | the Kubernetes MCP server box | `container` | none | kubernetes-mcp-server (`kubernetesMcpServer`) |
| `argo` | the Argo CD server box | `container` | none | Argo CD MCP (`argoCdMcp`) |
| `flux` | the Flux server box | `container` | none | Flux MCP (`fluxMcp`) |
| `tabs` | a fan of small toolset tabs on `kms`; two of them lit (the two on by default) | `config`, small | none | toolsets (`toolsets`) |
| `console` | a console window with a chat panel docked in it | NEW `window` | none | Lightspeed (`lightspeed`) |
| `cluster` | the cluster, as an outline round a small block | NEW `boundary` (already asked for) | none | cluster (`cluster`), and drift (`drift`) at `gitops` |
| `git` | the Git repository | `storage` | none | Git (`git`) |
| `change` | the agent's change arrow: from the Argo CD box, towards the cluster, then bent to Git | NEW `change-arrow` (a link) | none | commit (`commit`) |
| `stamp` | a review stamp on `git` | stamp | none | review (`review`) |
| `table` | a three-column table, five rows, one row per project | NEW `mini-table` (already asked for) | none | headings model (`model`), writes as (`writesAs`), read-only by (`readOnlyBy`); under writes as, a small legend you (`you`) / ServiceAccount (`serviceAccount`) / commit (`commit`) |

NEW kind `loop-ring`: a small closed ring that means "the loop runs here". Already asked for in earlier lessons.

NEW kind `window`: a console window (title bar and a docked side panel). Nothing existing shows a web console: `container`
is a Pod's container and `node` reads as a machine.

NEW kind `boundary`: already asked for in earlier lessons; here it outlines the cluster. No existing kind means "a
region", and `node` would read as one Kubernetes Node.

NEW kind `mini-table`: already asked for in earlier lessons; here three columns, five rows.

NEW link `change-arrow`: a solid line with an arrowhead showing where an agent's change goes. The three existing link
styles (owner, selector, mount) have no arrowhead and each already means something else, so none fits.

## Layout

Floor about 12 by 6.5 tiles. Units are grid tiles, x to the right, y towards the viewer. The shelves take the left half;
the right half holds the cluster and Git at `gitops` and the table at `compare`. The two never share the stage.

- `shelf-1`: x 0.2 to 6.4, y 0.9 to 2.4. Holds `term` at x 0.5 to 2.3, y 1.0 to 2.3.
- `shelf-2`: x 0.2 to 6.4, y 2.6 to 4.6, deeper because three servers and the fan stand on it. `kms` at x 0.4 to 2.1,
  `argo` at x 2.3 to 4.1, `flux` at x 4.3 to 6.0, all y 3.1 to 4.4. `tabs`: five small tabs fanned over the back edge
  of `kms`, y 2.7 to 3.1.
- `shelf-3`: x 0.2 to 6.4, y 4.8 to 6.3. `console` at x 0.6 to 4.4, y 4.9 to 6.2, its chat panel the right 1.2 tiles.
- `cluster`: x 8.4 to 11.8, y 0.9 to 2.4. `git`: x 8.4 to 11.8, y 4.8 to 6.3, with `stamp` on its top face.
- `change`: starts on the right edge of `argo`, runs right to x 7.4, y 3.5, stops one tile short of the `cluster` outline
  (x 7.4, y 2.4), and then, bent, runs down to `git` at x 8.4, y 5.5. It never crosses the cluster outline.
- `table`: x 6.6 to 11.8, y 0.2 to 6.3. The heading row is y 0.2 to 0.8; five rows of about 1.1 tiles follow, in the
  same order as the projects on the shelves, top to bottom: kubectl-ai, kubernetes-mcp-server, Argo CD MCP, Flux MCP,
  Lightspeed. A thin leader line joins each row to its project.

Links: only `change`. At `compare` the thin leaders from the table to the projects are the only other lines.

## Steps

"absent" means not on stage.

| step | shelves | term | kms and tabs | argo, flux | console | cluster, git, change, stamp | table |
|---|---|---|---|---|---|---|---|
| `shapes` | three empty shelves with stickers | absent | absent | absent | absent | absent | absent |
| `kubectl-ai` | as before | on shelf 1, loop ring inside | absent | absent | absent | absent | absent |
| `kms` | as before | on shelf 1 | on shelf 2, five tabs fanned, two lit | absent | absent | absent | absent |
| `gitops` | as before | on shelf 1 | on shelf 2, as before | both on shelf 2, next to `kms` | absent | `cluster` with the `drift` sticker; `git` with `stamp`; `change` runs from `argo` toward the cluster, stops short, bends to `git` | absent |
| `lightspeed` | as before | on shelf 1 | as before | as before | on shelf 3, chat panel docked | absent (hidden again) | absent |
| `compare` | as before, all five projects in place | as before | as before | as before | as before | absent | on stage: three headings, five rows, leader lines to the projects |
| `recap` | as `compare` | as before | as before | as before | as before | absent | as `compare` |

Cells of `table` (what the scene prints; the lesson does not state more than this):

| row | model | writes as | read-only by |
|---|---|---|---|
| kubectl-ai | hosted or local | `?` | asks before modifying commands: `skipPermissions` setting, false by default |
| kubernetes-mcp-server | `?` | `?` | a setting, best effort; RBAC to rely on |
| Argo CD MCP | `?` | `?` | `MCP_READ_ONLY` setting |
| Flux MCP | `?` | `?` | a read-only mode, impersonation |
| Lightspeed | providers it lists | `?` | `?` |

A `?` is an empty cell with a small question mark: the reader answers it from the project's own page. Nothing in the
lesson fills it.

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, stamp 400, plus 120 between
sequential beats. Every move stays under 8000 ms.

### `shapes` -> `kubectl-ai`

1. `enter` `term`: the terminal card arrives on shelf 1, 940 ms. Starts at 0.
2. `show` `loop`: the small ring appears inside it, 560 ms. Starts at 1060 ms, after beat 1. Ends at 1620 ms.

### `kubectl-ai` -> `kms`

1. `enter` `kms`: the server box arrives on shelf 2, 940 ms. Starts at 0.
2. `show` `tabs`: the fan of toolset tabs opens on it, 560 ms. Starts at 1060 ms, after beat 1.
3. `pulse` `tabs`: the two lit tabs pulse, the two on by default, 560 ms. Starts at 1740 ms, after beat 2. Ends at 2300 ms.

### `kms` -> `gitops`

1. `enter` `argo`: 940 ms. Starts at 0.
2. `enter` `flux`: 940 ms. Starts at 0, overlapping beat 1.
3. `show` `cluster`: the cluster outline appears with its `drift` sticker, 560 ms. Starts at 1060 ms, after beats 1 and 2.
4. `show` `git`: the repository appears, 560 ms. Starts at 1060 ms, overlapping beat 3.
5. `show` `change`: the arrow leaves `argo` toward the cluster and stops one tile short of it, 560 ms. Starts at 1740 ms.
6. `pulse` `cluster`: the `drift` sticker pulses: an edit made here would be undone, 560 ms. Starts at 2420 ms.
7. `move` `change`: the arrow's end bends away and runs to `git`, 820 ms. Starts at 3100 ms.
8. `stamp` `stamp`: the review stamp lands on `git`, 400 ms. Starts at 4040 ms. Ends at 4440 ms.

### `gitops` -> `lightspeed`

1. `hide` `cluster`: 420 ms. Starts at 0.
2. `hide` `git`, `change` and `stamp`: 420 ms. Starts at 0, overlapping beat 1.
3. `enter` `console`: the console window arrives on shelf 3, 940 ms. Starts at 540 ms, after beats 1 and 2.
4. `show` `console`: the chat panel docks in it, 560 ms. Starts at 1600 ms, after beat 3. Ends at 2160 ms.

### `lightspeed` -> `compare`

1. `show` `table`: the three headings, 560 ms. Starts at 0.
2. `show` `table`: row 1, kubectl-ai, with its leader line, 560 ms. Starts at 680 ms.
3. `show` `table`: row 2, kubernetes-mcp-server, 560 ms. Starts at 1360 ms.
4. `show` `table`: row 3, Argo CD MCP, 560 ms. Starts at 2040 ms.
5. `show` `table`: row 4, Flux MCP, 560 ms. Starts at 2720 ms.
6. `show` `table`: row 5, Lightspeed, 560 ms. Starts at 3400 ms. Ends at 3960 ms.

### `compare` -> `recap`

1. `pulse` `shelf-1`, `shelf-2` and `shelf-3`: the three shelf stickers pulse together once, 560 ms. Starts at 0, all three overlapping.

## Counts and labels

Counts on the stage: projects placed (0, 1, 2, 4, 5, 5, 5; limit 5), shapes seen (0, 1, 2, 2, 3, 3, 3; limit 3).

Scene labels: holdsTheLoop, serverOnly, inTheConsole, kubectlAi, kubernetesMcpServer, argoCdMcp, fluxMcp, lightspeed,
toolsets, cluster, git, review, drift, model, writesAs, readOnlyBy, you, serviceAccount, commit.

## Must not show

- Logos, or a brand colour for any project.
- Any project marked as best, first choice or recommended, or the shelves ranked.
- The agent's change arrow ending in the cluster at `gitops`.
- A filled `?` cell at `compare`: the lesson does not state those answers.

## Reduced motion and small screens

Each step still shows the shelves with the projects placed so far. With no animation the new project, or at `gitops`
the arrow already bent to Git with its stamp, simply appears. At `compare` the full table is shown at once. With
numbered markers in place of stickers, the three shelves are markers 1 to 3 and the caption list names each shelf and
each project placed.
