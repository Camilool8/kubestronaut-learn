# Scene brief: 0.8 The orchestration wars, and Docker after them

Three lanes, one per way of running containers on many machines. Then Kubernetes flags are planted, and the Docker block
steps aside. No Kubernetes API object appears. The lesson states announcements and dates only: the picture must not rank
the tools.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `lane-swarm`, `lane-mesos`, `lane-k8s` | three lanes, each an outlined column | `ghost` | none | none |
| `swarm` | the Docker Swarm orchestrator block, on top of its lane | `controller` | none | Docker Swarm (`swarm`) |
| `mesos` | the Apache Mesos orchestrator block | `controller` | none | Apache Mesos (`mesos`) |
| `k8s` | the Kubernetes orchestrator block; may carry the seven-spoke wheel from lesson 0.6 | `controller` | none, or the wheel | Kubernetes (`kubernetes`) |
| `machines` | two small plates under each block, six in all (`machines-swarm`, `machines-mesos`, `machines-k8s`) | `node` | none | none |
| `tool` | a tool tile under the Kubernetes lane | `config` | none | your tooling (`tool`) |
| `tool-ghost-1`, `tool-ghost-2` | dashed copies of the tool tile under the Swarm and Mesos lanes | `ghost` | none | your tooling (`tool`) |
| `flag-mesos` | a small Kubernetes flag planted on the Mesos lane | `config` | none | Kubernetes (`flag`) |
| `flag-docker` | a small Kubernetes flag planted on the `swarm` block | `config` | none | Kubernetes (`flag`) |
| `azure`, `aws` | two cloud blocks, each carrying a flag of its own | `set` | none, no logos | Azure: AKS (`aks`), AWS: EKS (`eks`) |
| `build`, `run` | a label on the Docker block, and a label on the arrow from it to the Kubernetes lane (the arrow is `link-run`, solid, `mount` style) | label | none | build (`build`), run (`run`) |

One change from the blueprint, for the fact sheet could not support it. The Mesos sticker reads "Apache Mesos", not
"Mesos + Marathon", because the Mesos page does not name Marathon. The `azure` and `aws` blocks each carry their own flag
as part of the block, so four flags are planted at `converge`: Mesos, Docker, Azure and AWS.

No new box kind and no new icon is needed. The lanes are `ghost` outlines, the blocks reuse `controller`, the plates
`node`, the tool tile `config`, the cloud blocks `set`, all as listed in `docs/visual-vocabulary.md`. The Kubernetes flag
is a small marker drawn on its host block, not a resource, so it takes neither a kind nor an icon from the vocabulary.

## Layout

Floor about 12 by 8 tiles. Units are grid tiles, x to the right, y towards the viewer. Heights are for the artist to tune.

- Lanes, each 3.6 by 5.2, no height, in one row at y 0.7: `lane-swarm` x 0.4, `lane-mesos` x 4.2, `lane-k8s` x 8.0.
- Blocks, each 2.2 by 1.4, height about 0.5, at y 1.1, centred in their lane: `swarm` x 1.1, `mesos` x 4.9, `k8s` x 8.7.
- Machine plates, each 2.2 by 1.2, low, two per lane stacked at y 2.8 and y 4.4, same x as the block above.
- `tool`: 1.2 by 1.0 at x 9.2, y 6.3, under `lane-k8s`. `tool-ghost-1` at x 1.6, y 6.3 and `tool-ghost-2` at x 5.4, y 6.3, same size.
- `flag-mesos`: on the top face of `mesos`, 0.5 by 0.5, at x 5.7, y 1.3.
- `flag-docker`: on the top face of `swarm`, 0.5 by 0.5, at x 1.9, y 1.3.
- `azure`: 2.8 by 1.4 at x 3.0, y 6.2. `aws`: 2.8 by 1.4 at x 6.4, y 6.2. Each carries a flag on its top face. They stand in the front strip, so they do not hide any lane.
- `link-run`: a solid arrow along the back strip, y 0.35, from the `swarm` block's resting place at the left edge (x 0.4) to the front of `lane-k8s` (x 9.8). `run` sits at its middle. `build` is a sticker on the `swarm` block at its new place.
- At `docker-after` the `swarm` block rests at x 0.4, y 1.1: the left edge of the floor, on the left side of its lane.

## Steps

"absent" means not on stage.

| step | lane-swarm, swarm, machines-swarm | lane-mesos, mesos, machines-mesos | lane-k8s, k8s, machines-k8s | tool | tool ghosts | flag-mesos | flag-docker | azure, aws (each with its flag) | build, link-run, run |
|---|---|---|---|---|---|---|---|---|---|
| `three-ways` | lit | lit | lit | absent | absent | absent | absent | absent | absent |
| `cost-of-choice` | lit | lit | lit | on stage under the Kubernetes lane | on stage, dashed | absent | absent | absent | absent |
| `converge` | lit | lit | lit | hidden | hidden | planted on `mesos` | planted on `swarm` | on stage, flags carried | absent |
| `docker-after` | lit; the `swarm` block moved to the left edge | lit | lit | hidden | hidden | planted | planted | on stage | `build` on the `swarm` block; `link-run` with `run` to the Kubernetes lane |
| `recap` | as `docker-after` | as `docker-after` | lit, pulsed once | hidden | hidden | planted | planted | on stage | as `docker-after` |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, stamp 400, dim 420, plus 120
between sequential beats. Every step stays under 8000 ms.

### `three-ways` -> `cost-of-choice`

1. `enter` `tool` under `lane-k8s`: the tool tile lands under the Kubernetes lane, 940 ms. Starts at 0. Ends at 940 ms.
2. `show` `tool-ghost-1` and `tool-ghost-2` together: the dashed copies appear under the other two lanes, 560 ms. They overlap each other. Start at 1060 ms, after beat 1. End at 1620 ms.

### `cost-of-choice` -> `converge`

1. `hide` `tool`, `tool-ghost-1` and `tool-ghost-2` together, 420 ms. They overlap. Starts at 0. Ends at 420 ms.
2. `stamp` `flag-mesos` on the `mesos` block: the flag is planted, 400 ms. Starts at 540 ms, after beat 1. Ends at 940 ms.
3. `stamp` `flag-docker` on the `swarm` block: the flag is planted, 400 ms. Starts at 1060 ms, after beat 2. Ends at 1460 ms.
4. `enter` `azure` carrying its flag, 940 ms. Starts at 1580 ms, after beat 3. Ends at 2520 ms.
5. `enter` `aws` carrying its flag, 940 ms. Starts at 2640 ms, after beat 4. Ends at 3580 ms.

No beats overlap in this move except beat 1's three tiles: each flag arrives alone, in date order (Mesosphere, Docker, then Azure, then AWS).

### `converge` -> `docker-after`

1. `move` `swarm` to the left edge of the floor (about 0.7 tile left), 820 ms. Starts at 0. Ends at 820 ms.
2. `show` the `build` label on `swarm`, the `link-run` arrow and the `run` label together, 560 ms. They overlap. Start at 940 ms, after beat 1. End at 1500 ms.

### `docker-after` -> `recap`

1. `pulse` `k8s`, 560 ms. Starts at 0. Ends at 560 ms.

## Counts and labels

Two counts on the stage, in this order:

- orchestrators shown (`choices`, short "orchestrators"), limit 3: 3, 3, 3, 3, 3. It is the number of lanes on the stage. It does not change: no lane dims or leaves.
- vendors that added Kubernetes in 2017 (`adopters`, short "adopted in 2017"), no limit: 0, 0, 4, 4, 4. It is the number of planted flags: the Mesos flag, the Docker flag and the flags on the Azure and AWS blocks. It reaches 4 at `converge`.

Scene labels: `swarm` = Docker Swarm, `mesos` = Apache Mesos, `kubernetes` = Kubernetes, `tool` = your tooling,
`flag` = Kubernetes, `aks` = Azure: AKS, `eks` = AWS: EKS, `build` = build, `run` = run.

## Must not show

- Any lane crossed out, broken, dimmed or falling: no source states that Swarm or Mesos stopped being used.
- Company logos, on the cloud blocks or anywhere.
- Market share numbers.
- A crown, trophy or podium.

## Reduced motion and small screens

Each step's still picture must show how many lanes are on the stage and how many flags are planted:

- `three-ways`: three lit lanes, each with its block and two plates; no flags.
- `cost-of-choice`: three lit lanes; the tool tile under the Kubernetes lane and a dashed copy under each of the other two; no flags.
- `converge`: three lit lanes; four flags planted: one on the Mesos lane, one on the Docker Swarm lane, one on each of the two cloud blocks.
- `docker-after`: three lit lanes; four flags; the Docker block at the left edge labelled build, with an arrow labelled run to the Kubernetes lane.
- `recap`: as `docker-after`.

The counts line carries both numbers at every step (lanes shown, flags planted), so they do not depend on the stickers.
