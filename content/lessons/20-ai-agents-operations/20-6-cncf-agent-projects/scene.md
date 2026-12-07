# Scene brief: 20.6 CNCF agent projects and Agent Sandbox

## Actors

Four headings run across the top. Below them one cluster holds one failing Pod, and the same cluster serves all four jobs.
Each of the first three jobs is shown on it for one step, and the fourth turns the picture round to the node's kernel.

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `h-find`, `h-investigate`, `h-build`, `h-contain` | The four headings across the top, empty until a project is placed. Drawn at every step. A placed heading is lit; the first three also carry a tag | `config` | none | `find`, `investigate`, `build`, `contain`; tag `cncfSandbox` on the first three once lit |
| `cluster` | An outline round everything below the headings. Drawn at every step | `boundary` (NEW, asked for earlier) | none | none |
| `node` | A wide plate along the bottom of the cluster that the Pods stand on, with a band along its front edge for the kernel | `node` | `node` | `kernel` on the band |
| `bad` | The failing Pod, on the left, drawn at every step | `pod`, red state | `pod` | `failing` |
| `magnifier` | A lens that sweeps the cluster and tags `bad`. Step `analyzer` | `lens` (NEW) | none | `analyzer` |
| `speech` | A speech card from a model, placed after the tag. Step `analyzer` | `config` | none | `explanation` |
| `bell` | An alert marker above the cluster floor. Step `investigator` | `bell` (NEW) | none | `alert` |
| `ring`, `ring-bead` | A ring round the bell, and a small marker that travels once round it. Step `investigator` | `loop-ring` (NEW, asked for earlier) | none | three labels on the ring: `metrics`, `logs`, `events` |
| `findings` | The findings card, pinned under the bell. Step `investigator` | `config` | none | `findings` |
| `agent-crd` | A manifest card that enters the cluster. Step `framework` | `config` | none | `agent` |
| `ctrl` | A controller that turns the card into a Pod. Step `framework` | `controller` | `deploy` | `controller` |
| `agent-pod` | The running agent. Steps `framework` onward | `pod` | `pod` | `agent` from `untrusted` |
| `token` | A small key on top of `agent-pod` | `token` (NEW, asked for earlier) | none | none |
| `run-pod` | A plain Pod that receives the code, standing on the node. Step `untrusted` only | `pod` | `pod` | none |
| `scroll` | A scroll of code the agent hands to `run-pod`. Step `untrusted` only | `config` | none | `generatedCode` |
| `sandbox` | The Sandbox, a controller card in the fourth column. Steps `sandbox` onward | `controller` | none | `sandbox` (reads "Sandbox scratch") |
| `sb-pod` | The one Pod the Sandbox owns. Steps `sandbox` onward | `pod` | `pod` | `scratch` |
| `outline-life` | A thick outline round `sb-pod` at `sandbox`; at `isolation` the outer layer, normal weight | `boundary` (NEW, asked for earlier) | none | `lifecycle` (reads "lifecycle: Sandbox"), from `isolation` |
| `outline-iso` | The inner layer, dashed. Step `isolation` onward | `boundary`, dashed | none | `isolation`, with the tag `runtimeClass` |
| `link-own`, `link-own2` | Links from `ctrl` to `agent-pod` and from `sandbox` to `sb-pod` | `owner` link | none | none |

NEW kind `bell`: an alert marker, a small bell. A `lamp` (asked for in 1.1) can stand in, drawn lit with the sticker `alert`,
if a bell is not added. It is a status light on a process, and here nothing is lit or unlit: an alert is an event the
investigation starts from, so a bell fits better. The failing Pod is already red, so a red lamp would repeat its colour.

NEW kind `lens`: a magnifier, a ring on a short handle. Nothing existing shows a tool that scans. A small `config` card
with the sticker `analyzer` can stand in.

NEW state `risk` on the node's kernel band: a dashed ink outline that pulses, with a "!" mark beside the sticker. It is
used from step `untrusted`. No existing state says "shared and exposed", and a glow in one hue alone would not be enough.

NEW kind `boundary`, `loop-ring`, `token`: each was asked for in an earlier lesson. Reuse the same look and names. The
boundary takes two styles here, heavy (a thicker edge) and dashed (the ghost slot's dash, `3 3`). `ring-bead` is the
marker that goes with `ring`, as in lesson 20.1.

The project names (K8sGPT, HolmesGPT, kagent, Agent Sandbox) are not scene labels; the step labels carry them. The heading
is lit and tagged once its project is placed.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 8 tiles, so it fits a phone.

- Headings, each 2.6 by 0.8, at y 0.0: `h-find` at x 0.2, `h-investigate` at x 3.2, `h-build` at x 6.2, `h-contain` at x 9.2. The four columns under them share the same x ranges.
- `cluster`: at (0.0, 1.1), 12.0 by 6.9, round everything below the headings.
- `node`: at (0.3, 4.8), 11.4 by 3.0. The `kernel` band runs along its front edge.
- `bad`: at (1.0, 5.4), 1.0 by 1.0, on `node`, column 1.
- Column 1: `magnifier` at (0.6, 2.2), 0.8 by 0.8, and it moves to (1.1, 4.3) over `bad`. `speech` at (1.6, 2.5), 1.4 by 0.8.
- Column 2: `ring` at (3.4, 1.5), 2.2 by 2.2. `bell` at (4.1, 2.2), 0.8 by 0.8, in the middle of the ring. `ring-bead` runs round `ring`. `findings` at (4.0, 3.8), 1.6 by 0.8, under the ring.
- Column 3: `agent-crd` at (6.4, 1.5), 1.4 by 0.8. `ctrl` at (6.4, 2.9), 1.4 by 1.0. `agent-pod` at (6.8, 5.4), 1.0 by 1.0, on `node`; `token` on its top face. `link-own` runs from `ctrl` down to `agent-pod`.
- Column 4: `scroll` at (7.4, 4.2), 0.8 by 0.8 when it enters (beside `agent-pod`), then at (9.8, 4.2) over `run-pod`. `run-pod` at (9.6, 5.4), 1.0 by 1.0, on `node`.
- `sandbox`: at (9.4, 2.2), 2.0 by 1.0. `sb-pod` at (9.6, 5.4), 1.0 by 1.0, where `run-pod` stood. `link-own2` runs from `sandbox` down to `sb-pod`.
- `outline-life`: at (9.2, 5.0), 2.2 by 1.8, round `sb-pod`. `outline-iso`: at (9.4, 5.2), 1.8 by 1.4, inside it.
- `run-pod` and `sb-pod` never show together. The only links are `link-own` and `link-own2`; no line runs from the speech card to the Pod.

## Steps

"hidden" means not drawn. `cluster`, `node`, the four headings and `bad` are drawn at every step. "dim" means drawn at the
engine's dimmed opacity.

| step | headings | `bad`, `node` | `magnifier`, `speech` | `bell`, `ring`, `findings` | `agent-crd`, `ctrl`, `agent-pod`, `token` | `scroll`, `run-pod` | `sandbox`, `sb-pod`, outlines | counts |
|---|---|---|---|---|---|---|---|---|
| `four-jobs` | four, empty, none lit | `bad` red with `failing`; `node` with `kernel`, no risk mark | hidden | hidden | hidden | hidden | hidden | projects 0, sandbox Pods 0 |
| `analyzer` | `h-find` lit with tag | stay | lens over `bad`, tag drawn; then `speech` beside it | hidden | hidden | hidden | hidden | 1, 0 |
| `investigator` | `h-find`, `h-investigate` lit with tags | stay | stay | bell, ring with three labels, findings card pinned under the bell | hidden | hidden | hidden | 2, 0 |
| `framework` | three lit with tags | stay | stay | stay | `agent-crd` and `ctrl` with `link-own`; `agent-pod` with `token` | hidden | hidden | 3, 0 |
| `untrusted` | three lit; `h-contain` not lit | `bad` dim; `node` kernel band with the risk mark | dim | dim | `agent-crd`, `ctrl`, `link-own` hidden; `agent-pod` stays, now labelled `agent` | `scroll` over `run-pod`; `run-pod` on `node` | hidden | 3, 0 |
| `sandbox` | four lit; `h-contain` has no tag | stay, dim; risk mark stays | dim | dim | `agent-pod` stays | hidden | `sandbox` labelled "Sandbox scratch", `link-own2`, `sb-pod` ready and labelled `scratch`, `outline-life` thick, no label | 4, 1 |
| `isolation` | stay | stay, dim; risk mark stays | dim | dim | stay | hidden | stay; `outline-life` normal weight with `lifecycle`; `outline-iso` dashed with `isolation` and `runtimeClass` | 4, 1 |
| `recap` | four lit | `bad` and `node` undimmed; risk mark stays | undimmed | undimmed | `agent-pod` stays | hidden | stay | 4, 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats marked "together"
start at the same moment. Where a beat names several actors, they start 200 ms apart. No step comes near 8000 ms. Step
`four-jobs` is a resting state: nothing plays into it.

### `four-jobs` -> `analyzer`

1. `show` `h-find`: the heading lights and takes its `cncfSandbox` tag (560 ms). It runs together with beat 2.
2. `show` `magnifier`: the lens appears at the left of the cluster (560 ms), together with beat 1.
3. `move` `magnifier`: it sweeps over the cluster and stops over `bad` (820 ms), after beat 2 and a 120 ms gap.
4. `pulse` `bad`: the Pod is tagged as the one the lens found (560 ms), after beat 3 and a 120 ms gap.
5. `show` `speech`: only now the speech card appears beside the tag, since the explanation comes after the finding (560 ms), after beat 4 and a 120 ms gap. Total about 2900 ms.

### `analyzer` -> `investigator`

1. `show` `h-investigate`: the heading lights and takes its tag (560 ms). It runs together with beat 2.
2. `show` `bell`: the alert bell appears (560 ms), together with beat 1.
3. `show` `ring`: the ring appears round the bell with its three labels (560 ms), after beat 2 and a 120 ms gap.
4. `move` `ring-bead`: the marker travels once round the ring, past `metrics`, `logs` and `events` (820 ms), after beat 3 and a 120 ms gap.
5. `show` `findings`: the card appears under the bell (560 ms), after beat 4 and a 120 ms gap.
6. `pulse` `bell`: the bell pulses once, since the findings are pinned to it (560 ms), after beat 5 and a 120 ms gap. Total about 3600 ms.

### `investigator` -> `framework`

1. `show` `h-build`: the heading lights and takes its tag (560 ms). It runs together with beat 2.
2. `enter` `agent-crd`: the Agent card drops into the cluster (940 ms), together with beat 1.
3. `enter` `ctrl`: the controller drops in beneath it (940 ms), after beat 2 and a 120 ms gap.
4. `show` `link-own`: the owner link runs from the controller toward the floor (560 ms), after beat 3 and a 120 ms gap.
5. `enter` `agent-pod`: the Pod drops onto the node (940 ms), after beat 4 and a 120 ms gap.
6. `show` `token`: the small key appears on top of the Pod (560 ms), after beat 5 and a 120 ms gap. Total about 4500 ms.

### `framework` -> `untrusted`

1. `dim` `magnifier`, `speech`, `bell`, `ring`, `findings`, `bad`: the first two jobs fade back, 200 ms apart (420 ms each).
2. `hide` `agent-crd`, `ctrl`, `link-own`: the build mechanism leaves (420 ms each), together with beat 1.
3. `show` the label `agent` on `agent-pod` (560 ms), after beat 2 and a 120 ms gap.
4. `enter` `run-pod`: a plain Pod drops onto the node in column 4 (940 ms), after beat 3 and a 120 ms gap.
5. `show` `scroll`: the scroll appears beside `agent-pod` (560 ms), after beat 4 and a 120 ms gap.
6. `move` `scroll`: the agent hands the scroll across to `run-pod` (820 ms), after beat 5 and a 120 ms gap.
7. `pulse` `node`: the kernel band takes its risk mark and pulses once; the mark stays (560 ms), after beat 6 and a 120 ms gap. Total about 5400 ms.

### `untrusted` -> `sandbox`

1. `hide` `scroll`, `run-pod`: the plain Pod and the code leave (420 ms each, together).
2. `show` `h-contain`: the heading lights, without the CNCF tag (560 ms), after beat 1 and a 120 ms gap. It runs together with beat 3.
3. `enter` `sandbox`: the Sandbox card drops into the fourth column (940 ms), together with beat 2.
4. `show` `link-own2`: the owner link runs from the card to the floor (560 ms), after beat 3 and a 120 ms gap.
5. `enter` `sb-pod`: the one Pod drops onto the node (940 ms), after beat 4 and a 120 ms gap.
6. `show` `outline-life`: the thick outline appears round the Pod (560 ms), after beat 5 and a 120 ms gap.
7. `ready` `sb-pod`: its light turns green (520 ms), after beat 6 and a 120 ms gap. Total about 5300 ms.

### `sandbox` -> `isolation`

1. `show` `outline-iso`: the dashed inner layer appears inside the outline, and the outer outline relaxes to normal weight (560 ms).
2. `show` the stickers `lifecycle` on `outline-life`, and `isolation` with the tag `runtimeClass` on `outline-iso` (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `outline-iso`: the dashed layer pulses once, since nothing fills it on this cluster (560 ms), after beat 2 and a 120 ms gap. Total about 1900 ms.

### `isolation` -> `recap`

1. `undim` `magnifier`, `speech`, `bell`, `ring`, `findings`, `bad`: the first two jobs come back (420 ms each), 200 ms apart.
2. `pulse` `h-find`, `h-investigate`, `h-build`, `h-contain`: the four headings pulse one after the other, 200 ms apart (560 ms each, last ends at 1700 ms), after beat 1 and a 120 ms gap. Total about 1800 ms.

## Counts and labels

Two counts on the stage:

- `projects` ("projects"): projects placed under the four headings, limit 4. 0 at `four-jobs`, 1 at `analyzer`, 2 at `investigator`, 3 at `framework` and `untrusted`, 4 from `sandbox`.
- `sandboxPods` ("sandbox Pods"): Pods the Sandbox owns, limit 1. 0 until `sandbox`, 1 from `sandbox`.

Scene labels: `find`, `investigate`, `build`, `contain`, `failing`, `analyzer`, `explanation`, `alert`, `metrics`, `logs`,
`events`, `findings`, `agent`, `controller`, `generatedCode`, `kernel`, `sandbox`, `scratch`, `lifecycle`, `isolation`,
`runtimeClass`, `cncfSandbox`.

## Must not show

- A logo of any project, or of any model.
- The model finding the problem in step `analyzer`. The lens finds `bad` first, and `speech` appears only after it, with no line from the card to the Pod.
- The Sandbox outline drawn as full isolation when no runtime is installed. At `sandbox` the thick outline has no isolation label. At `isolation` the inner layer is dashed, and the risk mark on the kernel band stays.
- The `cncfSandbox` tag on `h-contain`. Agent Sandbox is a Kubernetes SIG project, not one of the three tagged here.

## Reduced motion and small screens

Each step still shows the four headings, the projects placed so far (lit headings, and the count), and the Sandbox's Pod once it exists.

- `four-jobs`: four empty headings, the cluster with the failing Pod. Projects 0, sandbox Pods 0.
- `analyzer`: `h-find` lit, the lens on the failing Pod, the speech card beside it. Projects 1, sandbox Pods 0.
- `investigator`: two headings lit, the bell inside its ring with `metrics`, `logs`, `events`, and the findings card under it. Projects 2.
- `framework`: three headings lit, the Agent card, the controller and the Pod with its key. Projects 3.
- `untrusted`: three headings lit, the first two jobs dimmed, the scroll over a plain Pod on the node, the kernel band with its risk mark. Projects 3, sandbox Pods 0.
- `sandbox`: four headings lit, the Sandbox card and its one Pod `scratch` inside a thick outline. Projects 4, sandbox Pods 1.
- `isolation`: the same Pod in two layers, `lifecycle` outside and a dashed `isolation` layer inside. With numbered markers in place of stickers, marker 1 is the outer layer and marker 2 the dashed inner one.
- `recap`: the four lit headings, the first two jobs back at full strength, the Sandbox's Pod in its two layers. Projects 4, sandbox Pods 1.
