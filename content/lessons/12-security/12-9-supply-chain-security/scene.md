# Scene brief: 12.9 Supply chain security

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `belt` | The conveyor, a flat plate with the five stations along it; the parcel travels on it from left to right | `conveyor` (NEW) | none | none |
| `st-source` | Station 1, a block on the belt | `controller` | none | `source` |
| `st-build` | Station 2 | `controller` | none | `build` |
| `st-registry` | Station 3 | `controller` | none | `registry` |
| `st-admission` | Station 4 | `controller` | none | `admission` |
| `st-run` | Station 5 | `controller` | none | `run` |
| `parcel` | The image, the one object that rides the belt | `container` | none | `image` |
| `papers` | Four small chips that ride on the parcel: digest, SBOM + scan, signature, provenance. Provenance sits on the signature seal, as a certificate | `config` (four chips) | none | chip texts `digest`, `sbomScan`, `signature`, `provenance` |
| `attacker` | Lesson 12.1's fifth attacker, beside the belt | `intruder` (NEW) | none | `attacker` |
| `log` | The public log, at the back | `storage` | none | `transparencyLog` |
| `checkpoint` | A gate across the belt at `st-admission` | `gate` (NEW) | none | `checkpoint`, second line `noLatest` |
| `pod` | The running Pod, at `st-run` | `pod` | `pod` | none |
| `fake` | A parcel that is not the real one: the swapped parcel at `registry`, then the unsigned parcel at `admission` (one actor, used twice) | `ghost` | none | `tag` at `digest`; `turnedBack` at `admit` |

NEW kind `conveyor`: a line with stations along which one object travels. Nothing existing shows a pipeline outside
the cluster: `node` is a machine that holds Pods and `network` sends traffic to Pods.

NEW kind `intruder`: the attacker asked for in 12.1. No existing kind is about someone acting against the system.

NEW kind `gate`: the checkpoint asked for in 9.2. No existing kind stands across a path and decides what passes.

No new icon is needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles, so it fits a phone. Positions are
absolute.

- `belt`: at (0, 3), size 12 by 2, a flat plate. The back half (y 3 to 4) holds the stations, the front half (y 4 to 5)
  is the lane the parcel travels in.
- Stations, each 1.4 by 1.2, at y 3.2: `st-source` at (0.3, 3.2), `st-build` at (2.7, 3.2), `st-registry` at (5.1, 3.2),
  `st-admission` at (7.5, 3.2), `st-run` at (9.9, 3.2).
- `parcel`: 0.9 by 0.9 in the lane. Its resting places, as the x of its left edge, at y 4.05: source 0.55, build 2.95,
  registry 5.35, admission 7.75, run 10.15.
- `papers`: four chips, each 0.55 by 0.4, in a row at y 5.2 just in front of the lane, starting 0.6 tiles left of the
  parcel's left edge and 0.6 apart. They move with the parcel in the same beat. A chip not yet added is hidden.
- `attacker`: 1 by 1, at y 6.3 in front of the station it is beside. Places as for the parcel (x of left edge):
  source 0.5, build 2.9, registry 5.3, admission 7.7.
- `log`: 2.4 by 1.2 at (2.1, 0.5), at the back above `st-build`. Its sticker is above it.
- `checkpoint`: 0.4 by 2 at (7.1, 3), a gate across the belt just before `st-admission`. The parcel passes through it.
- `pod`: 1 by 1 at (10.1, 4.0), in the lane at `st-run`, where the parcel ends.
- `fake`: 0.9 by 0.9 in the lane, 1.1 tiles to the left of the parcel's resting place at `st-registry` in step
  `digest` (x 4.25), and at (6.3, 4.05) in front of the checkpoint in step `admit`.
- The signature seal is the `signature` chip. The provenance certificate is the `provenance` chip, drawn touching it.
- A line runs from the seal to `log` as a runtime bead flow, not a link.
- Stickers: the five stations above their blocks; `image` on the parcel; `transparencyLog` above `log`; `attacker`
  below the attacker; `checkpoint` above the gate with `noLatest` as its second line; `tag` and `turnedBack` on `fake`.

## Steps

"hidden" means not drawn. The parcel's place is the station it is at; papers ride with it.

| step | belt and stations | `parcel` | `papers` | `attacker` | `log` | `checkpoint` | `fake` | `pod` | counts |
|---|---|---|---|---|---|---|---|---|---|
| `chain` | drawn | at source, no papers | all hidden | beside source, loitering | hidden | hidden | hidden | hidden | blind 4, papers 0 |
| `digest` | drawn | at registry | `digest` chip | beside registry | hidden | hidden | hidden again; it was swapped in and pushed off during the move | hidden | blind 3, papers 1 |
| `sbom-scan` | drawn | back at build | `digest`, `sbomScan` | beside build | hidden | hidden | hidden | hidden | blind 2, papers 3 |
| `sign` | drawn | at build | `digest`, `sbomScan`, `signature` (the seal) | beside build | drawn | hidden | hidden | hidden | blind 1, papers 4 |
| `provenance` | drawn | at build | all four; `provenance` touches the seal | beside build | drawn | hidden | hidden | hidden | blind 1, papers 4 |
| `admit` | drawn | at run, hidden once the Pod is up | all four, hidden with the parcel | beside admission | drawn | drawn, with `noLatest` | hidden again; it was turned back during the move | drawn, ready | blind 0, papers 4 |
| `recap` | drawn | hidden | all four, hidden | beside admission | drawn | drawn | hidden | drawn, ready | blind 0, papers 4 |

In `admit` and `recap` the papers stay on the stage as a row of four chips left in front of `st-run`, where the
parcel was, so the reader still sees what the Pod arrived with.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. A bead's flow is a
runtime effect, not an engine action; allow about 900 ms. No step comes near 8000 ms.

### Opening of `chain`

This is how step `chain` plays when it is first reached, since no step comes before it.

1. `enter` `belt`: the belt and its five stations drop in together (940 ms).
2. `enter` `parcel`: the parcel drops into the lane at source (940 ms), after beat 1 and a 120 ms gap.
3. `enter` `attacker`: the attacker drops in beside source (940 ms). It starts with beat 2 and overlaps it.
4. `hop` `attacker`: the attacker hops once and looks at the parcel (420 ms), after beats 2 and 3 and a 120 ms gap.
   Total about 2.4 s.

### `chain` -> `digest`

1. `move` `parcel`: the parcel travels along the belt from source to registry, 4.8 tiles right (820 ms).
2. `move` `attacker`: the attacker follows to registry, 4.8 tiles right (820 ms). It starts with beat 1 and overlaps
   it.
3. `enter` `fake`: the swapped parcel drops into the lane to the left of the real one, with its `tag` sticker (940 ms),
   after beats 1 and 2 and a 120 ms gap.
4. `stamp` `papers`: the `digest` chip is stamped onto the real parcel (400 ms), after beat 3 and a 120 ms gap.
5. `shake` `fake`: the swapped parcel shakes because it does not match the digest (480 ms), after beat 4 and a
   120 ms gap.
6. `remove` `fake`: the swapped parcel lifts and fades off the belt (560 ms), after beat 5 and a 120 ms gap. Total
   about 4.2 s.

### `digest` -> `sbom-scan`

1. `move` `parcel`: the parcel, with its digest chip, goes back from registry to build, 2.4 tiles left (820 ms).
2. `move` `attacker`: the attacker follows to build, 2.4 tiles left (820 ms). It starts with beat 1 and overlaps it.
3. `hop` `parcel`: the parcel hops once as it is opened (420 ms), after beats 1 and 2 and a 120 ms gap.
4. `stamp` `papers`: the `sbomScan` chip is stamped on (400 ms), after beat 3 and a 120 ms gap. Total about 1.9 s.

### `sbom-scan` -> `sign`

1. `show` `log`: the transparency log fades in at the back, with its sticker (560 ms).
2. `stamp` `papers`: the seal, the `signature` chip, is pressed onto the parcel (400 ms), after beat 1 and a 120 ms
   gap.
3. `pulse` `log`: the log pulses (560 ms) as a bead runs from the seal to it, after beat 2 and a 120 ms gap. The bead's
   flow runs with this beat. Total about 1.8 s.

### `sign` -> `provenance`

1. `stamp` `papers`: the `provenance` certificate is stamped onto the seal (400 ms). Total about 0.4 s.

### `provenance` -> `admit`

1. `enter` `checkpoint`: the gate drops in across the belt before admission, with `noLatest` on its sticker (940 ms).
2. `move` `attacker`: the attacker walks from build to admission, 4.8 tiles right (820 ms). It starts with beat 1 and
   overlaps it.
3. `enter` `fake`: an unsigned parcel drops into the lane in front of the gate (940 ms), after beats 1 and 2 and a
   120 ms gap.
4. `stamp` `fake`: its `turnedBack` sticker is stamped on (400 ms), after beat 3 and a 120 ms gap.
5. `remove` `fake`: the unsigned parcel lifts and fades off the belt (560 ms). It starts with beat 4 and overlaps it.
6. `move` `parcel`: the real parcel, with its papers, travels from build to admission, 4.8 tiles right (820 ms), after
   beats 4 and 5 and a 120 ms gap.
7. `pulse` `checkpoint`: the gate pulses as it reads the papers (560 ms), after beat 6 and a 120 ms gap.
8. `move` `parcel`: the parcel passes through to run, 2.4 tiles right (820 ms), after beat 7 and a 120 ms gap.
9. `enter` `pod`: the Pod drops in at run (940 ms), after beat 8 and a 120 ms gap.
10. `hide` `parcel`: the parcel fades out as the Pod takes its place (420 ms). It starts with beat 9 and overlaps it.
11. `ready` `pod`: the Pod's light turns on (520 ms), after beat 9 and a 120 ms gap. Total about 6.9 s.

### `admit` -> `recap`

1. `pulse` `checkpoint`: the gate pulses once (560 ms).
2. `pulse` `pod`: the Pod pulses once (560 ms). It starts with beat 1 and overlaps it. Total about 560 ms.

## Counts and labels

Counts on the stage (two):

- `blind`, "Stations where a swap goes unnoticed", short "blind spots", limit 4.
- `papers`, "Evidence travelling with the image", short "papers", limit 4.

Scene label keys (texts in `en.yaml`): `source`, `build`, `registry`, `admission`, `run`, `image`, `digest`,
`sbomScan`, `signature`, `provenance`, `attacker`, `transparencyLog`, `checkpoint`, `turnedBack`, `tag`, `noLatest`.

The `papers` count and the four chips differ on purpose: `digest`, the contents list, the scan report and the
signature each count once, and the `provenance` certificate sits on the seal and adds no count of its own.

## Must not show

- A scan making an image safe: the scan paper shows no tick and no word such as clean or safe.
- A signature attached at the registry by the attacker passing the checkpoint.
- A real product logo, for any tool.

## Reduced motion and small screens

Each still state has to read from which station the parcel is at and which papers it carries. The counts line
carries "blind spots" and "papers".

- `chain`: five stations, the parcel at source with no papers, the attacker beside it; blind 4, papers 0.
- `digest`: the parcel at registry with the `digest` chip; the swapped parcel is gone; blind 3, papers 1.
- `sbom-scan`: the parcel at build with `digest` and `SBOM + scan`; blind 2, papers 3.
- `sign`: the parcel at build with the seal added and the transparency log in view; blind 1, papers 4.
- `provenance`: the same, with the provenance certificate touching the seal; blind 1, papers 4.
- `admit`: the checkpoint at admission with `no :latest`, the four papers in a row, and the Pod running at run; blind 0,
  papers 4.
- `recap`: the same picture as `admit`.

Where numbered markers replace stickers, the caption list repeats each sticker: the five stations, the image, the four
papers, the attacker, the transparency log and the checkpoint.
