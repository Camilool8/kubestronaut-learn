# Scene vocabulary: proposal

Status: proposed, not built. Nothing here is in the engine yet. Once agreed, each piece moves into `docs/visual-vocabulary.md` as it is built, and this file is deleted when the last one lands.

## Why

The 147 lesson drafts each carry a scene brief (`scene.md`). The briefs were written one lesson at a time, and almost all of them ask for something the engine cannot draw: 140 of 147 need at least one new thing, under 110 different names. Many of those names are the same drawing asked for twice ("a solid line with an arrowhead" appears under ten names), and many are one-off props.

This proposal merges the 110 names into 23 building blocks. With all 23 built, every brief can be drawn. No new motion is needed: every brief uses only the 13 actions the engine already has.

## The building blocks

"Lessons" is how many of the 147 briefs need the block. The last column lists the requested names it replaces, with the number of lessons that asked for each.

## New box kinds

A box kind is a role with its own colour (a face set in `scene.css`). Add one only for a new role.

| Name | What it draws | Lessons | Replaces these requests |
|---|---|---|---|
| `control-plane` | The control plane: a plate, and the component blocks that stand on it (API server, scheduler, controller manager, etcd). Told apart by icon, like controllers are today. | 45 | `control-plane` (44), `api` (3) |
| `app` | A program that is not a Kubernetes object: a plain process, `kubectl`, a client, a language model, an agent, a console window. The sticker says which. | 28 | `app` (21), `model` (3), `c-app` (2), `agent` (2), `window` (1), `app for kubectl` (1) |
| `cloud` | A service outside the cluster: a cloud API that hands out machines, an identity provider, a key service. | 5 | `cloud` (4), `identity-provider` (1) |
| `layer` | A flat slab that other things stand on and share: the operating system or kernel under a machine, a shared layer under two tenants. A virtual machine is a `container` box with a `layer` inside. | 12 | `os` (8), `layer` (3), `vm` (1) |
| `device` | Hardware inside a node that is counted, not scheduled onto: a GPU, a CPU core. | 7 | `device` (6), `core` (1) |
| `person` | A figure for a human. One variant, marked, for an attacker. A crowd is a field of small ones. | 19 | `person` (13), `intruder` (4), `crowd` (1) |
| `node-alt` | A second face set for the `node` kind, for the Windows node of 14.9, with a sticker so hue does not carry it alone. | 1 | `os-windows` (1) |

## New flat elements

Not blocks: outlines, plates and small parts. None needs a new colour; they draw in ink and the existing faces.

| Name | What it draws | Lessons | Replaces these requests |
|---|---|---|---|
| `region` | A line drawn around other actors, or a flat plate that holds them. Options: rectangle or circle, solid, thin or dashed line, optional soft fill, optional tab for a label, nestable. It covers the boundary (cgroup, namespace, trust zone), the Namespace plate (with the `ns` icon), the nested rings of 12.1, a zone of nodes and a release frame. | 66 | `boundary` (48), `namespace` (15), `core-ring` (4), `ring` (3), `region-map` (2), `haze` (1), `zone` (1), `waiting-room` (1), `release-frame` (1), `overlay-sheet` (1), `table` (1), `floor-plan` (1), `workbench` (1), `divider` (1), `partition` (1), `slices` (1), `mps` (1) |
| `chip` | A small flat tile carried by or attached to another actor, with an optional word. Three looks: `token` (a credential), `identity` (who is calling: a person, a controller, a client) and plain (a tag, a badge, a taint, a plugin). | 39 | `token` (19), `identity` (15), `chip` (3), `tag` (2), `envelope` (1), `badge` (1), `taint` (1), `commit dot` (1), `blob-tile` (1) |
| `mini-table` | A small panel of rows and cells holding text, with an optional header; a cell can be lit, dimmed or struck. It covers routing tables, lists that `kubectl` prints, the API server's drawers, a checklist grid, a log strip and a noticeboard. | 44 | `mini-table` (38), `drawer` (4), `text-strip` (2), `queue` (1), `ticker` (1), `noticeboard` (1), `checklist-board` (1), `log-strip` (1) |
| `gauge` | A bar with a capacity, a fill and optional marks (a floor, a ceiling, a needle). Horizontal or upright, on its own or on a block. It covers requests against capacity, scores, queue lengths and progress. | 28 | `gauge` (21), `bar` (2), `queue-bar` (2), `marks` (1), `staircase` (1), `model-bar` (1), `fill` (1), `limit-mark` (1), `fill1` (1), `progress-bar` (1) |
| `chart` | A small plate with one line over time and an optional threshold line. | 4 | `chart` (4) |
| `track` | A path with stations that an actor travels along: a conveyor (belt with direction ticks) or a timeline (bar with points that light). | 12 | `conveyor` (8), `timeline` (2), `road` (2), `pipe` (1) |
| `lamp` | A small light with three states (off or not checked, on, failed) and an optional mark inside. Several can sit on one block. The Pod status light stays as it is. | 18 | `lamp` (17) |
| `mark` | One small glyph plate with a set of glyphs: check, cross, warning, lock, question, bell, magnet, clock, lens, weight, seal, scale. Replaces eighteen one-off requests. | 28 | `turn-clock` (4), `magnet` (3), `bell` (3), `balance` (2), `lens` (2), `lock` (2), `weight` (1), `snapshot-box` (1), `crack` (1), `tick` (1), `clash` (1), `tick-mark` (1), `check` (1), `warn` (1), `clock` (1), `which-mark` (1), `warning` (1), `risk` (1) |
| `gate` | Something that stands across a path and is open or closed: an admission check, a policy level, a metrics tap. | 13 | `gate` (12), `tap` (1) |
| `socket` | A plug point on a block, empty or filled: where a runtime, a network plugin or a storage driver attaches. | 11 | `socket` (11) |
| `loop-ring` | A ring around a controller with three arcs (observe, compare, act) that can turn; a small unlabelled variant. | 8 | `loop-ring` (8) |
| `tree` | A branching path on the ground with tiles as its nodes: a file system, a cgroup hierarchy, an API path. | 6 | `tree` (6) |

## New link styles, effects and icons

| Name | What it draws | Lessons | Replaces these requests |
|---|---|---|---|
| `arrow` | A solid link with an arrowhead and an optional label, for "acts on": writes, calls, sends a request to, can reach, feeds, requires. Ten requests asked for the same line under ten names. | 16 | `arrow` (2), `write` (2), `call` (2), `l-call` (2), `bracket` (1), `contract-line` (1), `request-arrow` (1), `reach` (1), `feeds` (1), `requires` (1), `change-arrow` (1) |
| `weak-link` | A short-dashed link that can be drawn cut: a mirror copy, a connection that may fail. The one tube (7.5) is this link drawn thick, clear or opaque. | 3 | `thin-link` (1), `tube` (1), `mirror` (1) |
| `bead` | The existing `flow` beads with a chosen length and label, so a packet or a long request can be told from a short one; and one ring that spreads and stops (18.1). | 6 | `packet` (3), `request` (2), `ripple` (1) |
| icons | Seven more icons from the Kubernetes community set the engine already vendors from: `api` (32 lessons), `vol` (13), `sa`, `rb`, `c-role`, `role`, `hpa`. To confirm against the upstream commit when vendoring. `lock`, `file` and `rollout` are not in that set and become glyphs of `mark`. | 45 |  |

## What is drawn with what already exists

These requests need no engine work, only a decision written into the brief when the scene is built:

- Role, RoleBinding and ClusterRole (`access`, 2 lessons): the `config` kind with the `role`, `rb` and `c-role` icons. This widens `config` from "settings a Pod reads" to "an object that holds settings or rules".
- A virtual machine: a `container` box with a `layer` inside.
- A staircase of release steps (16.5): `gauge` segments of rising height.
- A snapshot of etcd (14.3): the `storage` kind with a seal `mark`.
- A sealed or open envelope for a Secret (12.7): a `chip` with the lock `mark`, open or closed.
- An identity provider (12.2): `cloud`.
- A round table (17.2), a floor plan (18.4), a workbench (20.7): a `region`, with `ghost` slots where parts are laid.

## Build order

Ordered so that each batch makes the most lessons buildable. Seven lessons need nothing new and can be built today: 0.4, 0.7, 0.8, 1.2, 1.4, 3.1, 3.8.

| Batch | Blocks | Lessons buildable after it |
|---|---|---|
| 0 | none | 7 |
| 1 | `region`, `chip`, icons, `control-plane` | 33 |
| 2 | `socket`, `app`, `mini-table`, `gauge` | 54 |
| 3 | `lamp`, `arrow`, `mark`, `person` | 85 |
| 4 | `layer`, `loop-ring`, `gate`, `track` | 115 |
| 5 | `device`, `bead`, `tree`, `cloud`, `chart`, `weak-link`, `node-alt` | 147 |

Each batch is one pull request that adds its blocks to a gallery page showing every block in dark and light, at desktop and phone width. The blocks are reviewed there, as pictures, before any lesson uses them.

This order follows lesson count, not course order. Chapters 0 to 2 need only `app`, `region`, `socket`, `control-plane`, `layer`, `track`, `chip`, `lamp`, `tree`, `loop-ring` and `mini-table`, so if publishing from chapter 0 matters more than volume, `layer`, `track`, `tree` and `loop-ring` move up.

## Decisions to make

1. **Colours for six new roles.** The nine existing kinds already use amber, slate, blue, purple, orange, stone, teal, mint and rose. Proposal: `control-plane` and `device` get a hue of their own; `app`, `cloud`, `layer` and `person` are neutral (ink and greys) and are told apart by shape. To be settled on the gallery page, dark theme first.
2. **How a person is drawn.** Every shape so far is a block. A figure is the first that is not. Proposal: a simple peg (a short cylinder with a round head), with a marked variant for the attacker.
3. **One `mark` with glyphs, or separate props.** Proposal: one. The cost is that the two-pan scale (14.6, 18.1) shows a tilt as two states, not as a moving beam.
4. **`app` for a language model and an agent.** Proposal: yes, with stickers. The alternative is a kind of their own for chapters 19 and 20.
5. **`config` for RBAC objects**, as described above.

## Limits of this list

- The counts come from a script that reads the briefs' "NEW" lines. About 25 requests are written as free text without a name ("a digit painted on a floor mark", "a band along the node's front edge"). Each was read and fits `mark`, `chip`, `region` or `arrow`, but they are not in the table one by one. Five lessons whose requests were all of this kind (4.6, 4.9, 9.3, 10.6, 17.3) were added by hand.
- A brief's wording is a request, not a design. Where a block's options do not cover what a lesson needs, the scene builder says so and the block grows; the brief is then corrected.
- The upstream icon names are from memory of the Kubernetes community icon set and are confirmed when they are vendored.

## Every requested name

| Requested name | Lessons | Becomes |
|---|---|---|
| `boundary` | 0.2, 0.3, 1.1, 2.3, 3.5, 3.7, 3.9, 5.4, 6.2, 6.4, 6.5, 7.1, 7.2, 7.3, 7.4, 7.6, 8.2, 8.3, 8.4, 8.5, 8.6, 9.4, 9.6, 10.3, 12.6, 12.8, 12.10, 13.5, 14.2, 14.4, 14.6, 15.1, 15.3, 16.1, 16.3, 16.4, 17.4, 17.6, 18.3, 18.4, 19.4, 19.8, 20.1, 20.2, 20.3, 20.4, 20.5, 20.6 | `region` |
| `control-plane` | 0.5, 1.6, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 3.5, 5.5, 6.3, 7.7, 9.7, 10.1, 11.4, 12.1, 12.2, 12.3, 12.4, 12.5, 12.7, 12.8, 12.10, 12.11, 13.1, 13.2, 13.3, 13.4, 13.5, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7, 15.2, 15.4, 18.4, 18.5, 19.3, 20.1, 20.2, 20.4 | `control-plane` |
| `mini-table` | 2.3, 3.4, 3.6, 6.2, 6.3, 6.4, 6.6, 7.7, 9.2, 9.5, 10.1, 10.3, 10.4, 10.5, 11.2, 11.4, 11.5, 12.6, 12.10, 12.11, 13.2, 13.3, 13.4, 14.2, 14.3, 14.4, 14.5, 14.7, 14.8, 15.3, 15.4, 16.1, 16.6, 17.4, 17.5, 17.6, 19.8, 20.5 | `mini-table` |
| `app` | 0.1, 0.2, 0.3, 0.5, 1.1, 10.5, 11.1, 12.2, 12.4, 13.2, 13.4, 14.2, 14.4, 14.5, 14.7, 15.1, 15.2, 16.2, 17.6, 18.3, 18.5 | `app` |
| `gauge` | 9.1, 9.2, 9.5, 10.1, 10.2, 10.5, 11.1, 11.2, 11.4, 11.5, 12.1, 15.2, 15.5, 16.5, 16.6, 17.1, 17.5, 18.4, 18.7, 19.5, 19.8 | `gauge` |
| `token` | 1.5, 2.3, 2.4, 2.5, 2.6, 5.4, 7.5, 12.1, 12.2, 12.10, 16.3, 16.4, 18.4, 20.1, 20.2, 20.3, 20.4, 20.6, 20.7 | `chip` |
| `lamp` | 1.1, 3.6, 4.3, 5.2, 7.5, 8.1, 8.5, 9.5, 10.5, 12.6, 12.10, 12.11, 13.3, 14.1, 14.2, 14.7, 15.4 | `lamp` |
| `namespace` | 3.2, 5.5, 6.5, 7.2, 8.2, 8.3, 9.2, 12.3, 12.4, 12.5, 12.8, 16.2, 20.2, 20.3, 20.7 | `region` |
| `identity` | 3.3, 3.5, 3.9, 4.5, 5.4, 5.5, 6.2, 6.4, 7.1, 7.2, 7.3, 7.7, 8.6, 12.2, 12.3 | `chip` |
| `person` | 13.5, 15.5, 16.1, 16.3, 16.4, 16.6, 17.2, 19.4, 19.8, 20.1, 20.2, 20.3, 20.7 | `person` |
| `gate` | 9.2, 12.5, 12.6, 12.9, 12.11, 13.4, 14.6, 16.3, 16.6, 17.4, 19.3, 19.4 | `gate` |
| `socket` | 0.9, 0.10, 0.11, 1.5, 6.1, 7.4, 7.7, 8.4, 13.1, 14.1, 20.1 | `socket` |
| `conveyor` | 12.1, 12.9, 14.8, 16.3, 16.4, 16.6, 17.4, 18.1 | `track` |
| `loop-ring` | 2.2, 2.5, 6.1, 13.3, 16.4, 20.1, 20.5, 20.6 | `loop-ring` |
| `os` | 0.1, 7.7, 9.1, 9.5, 12.6, 12.10, 14.1, 18.5 | `layer` |
| `device` | 9.7, 13.1, 19.1, 19.2, 19.3, 19.5 | `device` |
| `tree` | 1.6, 3.4, 8.1, 12.6, 14.1, 14.5 | `tree` |
| `cloud` | 11.5, 12.7, 13.5, 16.4 | `cloud` |
| `intruder` | 12.1, 12.6, 12.9, 12.10 | `person` |
| `drawer` | 13.2, 13.3, 13.4, 13.5 | `mini-table` |
| `chart` | 15.2, 15.3, 15.5, 16.5 | `chart` |
| `core-ring` | 0.11, 12.1, 12.11, 20.3 | `region` |
| `turn-clock` | 19.2, 19.5, 20.2, 20.7 | `mark` |
| `magnet` | 10.2, 10.3, 14.9 | `mark` |
| `layer` | 12.8, 14.7, 18.4 | `layer` |
| `bell` | 15.5, 16.6, 20.6 | `mark` |
| `model` | 20.1, 20.2, 20.3 | `app` |
| `ring` | 20.2, 20.4, 20.7 | `region` |
| `api` | 2.4, 5.2, 6.3 | `control-plane` |
| `chip` | 6.4, 13.1, 19.7 | `chip` |
| `packet` | 6.3, 7.4, 7.7 | `bead` |
| `timeline` | 0.6, 15.3 | `track` |
| `access` | 12.3, 12.7 | `icons` |
| `balance` | 14.6, 18.1 | `mark` |
| `text-strip` | 17.1, 20.3 | `mini-table` |
| `region-map` | 17.4, 18.5 | `region` |
| `bar` | 17.5, 18.7 | `gauge` |
| `queue-bar` | 19.1, 19.6 | `gauge` |
| `tag` | 3.3, 5.3 | `chip` |
| `c-app` | 5.1, 8.1 | `app` |
| `road` | 16.6, 19.7 | `track` |
| `arrow` | 6.6, 18.3 | `arrow` |
| `agent` | 16.4, 20.3 | `app` |
| `lens` | 6.3, 20.6 | `mark` |
| `request` | 7.1, 19.6 | `bead` |
| `lock` | 7.1, 19.7 | `mark` |
| `write` | 3.3, 11.1 | `arrow` |
| `call` | 13.1, 20.1 | `arrow` |
| `l-call` | 6.2, 7.2 | `arrow` |
| `marks` | 9.2 | `gauge` |
| `core` | 9.6 | `device` |
| `haze` | 9.6 | `region` |
| `zone` | 10.4 | `region` |
| `bracket` | 10.4 | `arrow` |
| `queue` | 11.2 | `mini-table` |
| `waiting-room` | 11.3 | `region` |
| `identity-provider` | 12.2 | `cloud` |
| `envelope` | 12.7 | `chip` |
| `weight` | 13.5 | `mark` |
| `snapshot-box` | 14.3 | `mark` |
| `pipe` | 15.1 | `track` |
| `tap` | 15.2 | `gate` |
| `ticker` | 15.4 | `mini-table` |
| `release-frame` | 16.1 | `region` |
| `overlay-sheet` | 16.2 | `region` |
| `staircase` | 16.5 | `gauge` |
| `table` | 17.2 | `region` |
| `crowd` | 17.5 | `person` |
| `contract-line` | 18.1 | `arrow` |
| `ripple` | 18.1 | `bead` |
| `floor-plan` | 18.4 | `region` |
| `thin-link` | 18.5 | `weak-link` |
| `vm` | 18.5 | `layer` |
| `noticeboard` | 18.6 | `mini-table` |
| `crack` | 19.1 | `mark` |
| `request-arrow` | 19.1 | `arrow` |
| `model-bar` | 19.5 | `gauge` |
| `tick` | 19.6 | `mark` |
| `checklist-board` | 19.8 | `mini-table` |
| `log-strip` | 20.2 | `mini-table` |
| `window` | 20.5 | `app` |
| `workbench` | 20.7 | `region` |
| `badge` | 1.3 | `chip` |
| `clash` | 3.3 | `mark` |
| `taint` | 4.7 | `chip` |
| `tick-mark` | 4.8 | `mark` |
| `check` | 4.8 | `mark` |
| `tube` | 7.5 | `weak-link` |
| `warn` | 8.1 | `mark` |
| `fill` | 9.4 | `gauge` |
| `limit-mark` | 9.4 | `gauge` |
| `divider` | 9.4 | `region` |
| `app for kubectl` | 11.1 | `app` |
| `os-windows` | 14.9 | `node-alt` |
| `commit dot` | 16.4 | `chip` |
| `partition` | 19.2 | `region` |
| `fill1` | 19.2 | `gauge` |
| `slices` | 19.2 | `region` |
| `clock` | 19.2 | `mark` |
| `mps` | 19.2 | `region` |
| `which-mark` | 19.2 | `mark` |
| `progress-bar` | 19.7 | `gauge` |
| `blob-tile` | 19.7 | `chip` |
| `warning` | 20.1 | `mark` |
| `risk` | 20.6 | `mark` |
| `mirror` | 4.7 | `weak-link` |
| `reach` | 12.1 | `arrow` |
| `feeds` | 16.2 | `arrow` |
| `requires` | 17.6 | `arrow` |
| `change-arrow` | 20.5 | `arrow` |
