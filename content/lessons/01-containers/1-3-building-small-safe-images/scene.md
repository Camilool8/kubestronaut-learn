# Scene brief: 1.3 Building small, safe images

One small Go program is built into an image three times. The image is a box with its contents drawn as tiles: the
app, and everything else that came along. Each build removes tiles the running app never needed. The reader counts
the tiles in the final image box besides the app, watches the count reach zero, then reads the badge on the app tile.
The last step reaches the same image with a builder instead of a Dockerfile. The sizes shown are made up and the
scene says so; only the direction matters.

## Actors

The Dockerfile is shown in the lesson's code panel (`lesson.yaml` `code`, language `dockerfile`), not drawn in the scene. Read every mention of the `card` actor below as the code panel: where the brief says the card gains a line, the panel's line is rewritten for that step (`codeLines`), and where it says the card fades, the panel dims. The `df…` labels are no longer scene labels.

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `card` | the Dockerfile; its lines are labels that change per step | `config` | none | Dockerfile (`dockerfile`) |
| `img-build` | the first image box, the build stage, drawn as an open box | `set` | none | build stage (`buildStage`) |
| `img-final` | the final image box, drawn as an open box; it also carries a base label and a size label | `set` | none | image (`image`) |
| `t-app` | the app binary, a flat tile | `storage` | none | app (`app`) |
| `t-compiler` | the compiler, a flat tile | `storage` | none | compiler (`compiler`) |
| `t-pkg` | the package manager, a flat tile | `storage` | none | package manager (`pkg`) |
| `t-shell` | the shell, a flat tile, in the build stage box | `storage` | none | shell (`shell`) |
| `t-libs` | the system libraries, a flat tile, in the build stage box | `storage` | none | system libraries (`libs`) |
| `t-pkg-f` | a copy of the package manager tile that comes with the slim base, in the final box | `storage` | none | package manager (`pkg`) |
| `t-shell-f` | a copy of the shell tile that comes with the slim base, in the final box | `storage` | none | shell (`shell`) |
| `t-libs-f` | a copy of the system libraries tile that comes with the slim base, in the final box | `storage` | none | system libraries (`libs`) |
| `badge` | a small badge on `t-app` | none (a label chip) | none | root (`asRoot`) or 65532 (`asUser`) |
| `pin` | a pin marker on the final box's base label | none (a marker) | none | pinned (`pin`) |
| `rebuild` | a small circular arrow | none (a marker) | none | rebuild (`rebuild`) |
| `builder` | the Buildpacks builder | `controller` | none | builder (`builder`) |

Card lines (label keys), as Dockerfile A and B: `dfFromSingle`, `dfFromBuild`, `dfCopy`, `dfWorkdir`, `dfRun`, `dfFromSlim`,
`dfFromFinal`, `dfCopyFrom`, `dfUser`, `dfCmd`. Size labels on the boxes: `sizeFat`, `sizeSlim`, `sizeMin` (made up:
the scene says so). Base labels: `baseSlim`, `baseDistroless`.

NEW elements, none a new box kind or resource icon:

- NEW `badge`: a small chip on top of a tile that holds one word. No existing kind or icon is a label chip on another
  block; a sticker names a block but cannot change its word while the block stays, and the badge must change from
  `root` to `65532`.
- NEW `pin`: a pin marker on a label. Nothing in the vocabulary marks a label as fixed; the state markers describe Pods
  and ReplicaSets only.
- NEW `rebuild`: a circular arrow. The vocabulary has links (owner, selector, mount) but nothing that says "again".

No new kind and no new Kubernetes icon is needed: `config`, `set`, `storage` and `controller` already exist, and this
lesson draws no Kubernetes object. A Dockerfile is not a resource, so `card` has no icon.

Two deviations from the blueprint, for the builder to know: `t-pkg-f`, `t-shell-f` and `t-libs-f` are separate actors because
the blueprint's `t-pkg`, `t-shell` and `t-libs` stay in the build stage box while their copies enter the final box. The text of
`dfRun` is Dockerfile B's `RUN CGO_ENABLED=0 go build -o /app /src` at every step, so at `fat` the card's RUN line
carries `CGO_ENABLED=0` that Dockerfile A does not have; fixing that needs one more label key.

## Layout

Floor about 12 by 8.5 tiles. Units are grid tiles, x to the right, y towards the viewer. Every block is low (height
0.3 for the card, 0.7 for the open boxes, 0.2 for tiles) so the scene reads from above on a phone.

- `card`: x 0, y 0, size 4.5 by 4. Its lines run down it in order, one per line, 0.45 apart from y 0.4, so eight lines fit.
- `img-build`: x 5.5, y 0, size 6 by 4. Sticker `buildStage` is hidden at `fat` and appears from `two-stage`.
- Tiles are 1.6 by 1.2. In `img-build`: `t-app` x 6, y 0.5; `t-compiler` x 7.8, y 0.5; `t-pkg` x 9.6, y 0.5; `t-shell`
  x 6, y 2.2; `t-libs` x 7.8, y 2.2.
- `img-final`: x 5.5, y 4.5, size 6 by 3.5. At `fat` it is absent. Its base label and size label sit on its front
  edge, left and right.
- In `img-final`: `t-app` rests at x 6, y 5 from `two-stage` on; `t-shell-f` x 7.8, y 5; `t-libs-f` x 9.6, y 5; `t-pkg-f` x 6, y 6.3.
- `badge`: 1 by 0.4 on the top of `t-app`, at its back-right corner. It follows `t-app` when it moves.
- `pin`: 0.5 by 0.5 on the front-left of `img-final`'s base label, x 5.5, y 7.5.
- `rebuild`: 0.8 by 0.8 at x 4.65, y 2.8, between the card and `img-build`.
- `builder`: x 0, y 4.5, size 4.5 by 3, beside `img-final`. It takes the Dockerfile's role; it is drawn below the card so
  its link to `img-final` is short.
- Links: `builder` to `img-final`, a mount-style solid line (2px, round ends), horizontal at y 6.2, from x 4.5 to x 5.5.
  No other links.

## Steps

"absent" means not on stage. In `img-build`, "dimmed" means the box and the tiles still inside it are at 0.4 opacity.

| step | card | img-build and its tiles | img-final | t-app and badge | t-pkg-f, t-shell-f, t-libs-f | base label and size | pin, rebuild | builder |
|---|---|---|---|---|---|---|---|---|
| `fat` | `dfFromSingle`, `dfCopy`, `dfWorkdir`, `dfRun`, `dfCmd` | on stage, no sticker; `t-app`, `t-compiler`, `t-pkg`, `t-shell`, `t-libs` inside; `sizeFat` | absent | in `img-build`; badge `asRoot` | absent | `sizeFat` on `img-build` | absent | absent |
| `two-stage` | `dfFromBuild`, `dfCopy`, `dfWorkdir`, `dfRun`, `dfFromSlim`, `dfCopyFrom`, `dfCmd` | dimmed, sticker `buildStage`, holds `t-compiler`, `t-pkg`, `t-shell`, `t-libs`; no size | on stage, sticker `image`; holds `t-app`, `t-pkg-f`, `t-shell-f`, `t-libs-f` | in `img-final`; badge `asRoot` | all three present | `baseSlim`, `sizeSlim` | absent | absent |
| `minimal` | `dfFromBuild`, `dfCopy`, `dfWorkdir`, `dfRun`, `dfFromFinal`, `dfCopyFrom`, `dfCmd` | as above | holds `t-app` only | in `img-final`; badge `asRoot` | removed (all three) | `baseDistroless`, `sizeMin` | absent | absent |
| `non-root` | adds `dfUser` between `dfCopyFrom` and `dfCmd` | as above | as above | badge `asUser` | absent | as above | absent | absent |
| `keep-fresh` | as above | as above | as above | as above | absent | as above | `pin` on the base label; `rebuild` beside the card | absent |
| `buildpacks` | dimmed | as above | as above, pulsed | as above | absent | as above | `pin` stays; `rebuild` dimmed with the card | on stage, sticker `builder`, linked to `img-final` |
| `recap` | undimmed | as above | as above | as above | absent | as above | `pin` stays; `rebuild` undimmed | stays, linked |

## Motion

Durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, remove 560, stamp 400, dim 420,
undim 420, plus 120 between sequential beats. Beats run in order, each starting 120 ms after the previous one ends,
unless noted. Every step stays under 8000 ms.

### `fat` -> `two-stage`

1. `show` `card`: the first line changes to `dfFromBuild`, and `dfFromSlim` and `dfCopyFrom` appear. 560 ms. Starts at 0.
2. `enter` `img-final`: the final image box lands below the first. 940 ms. Starts at 680.
3. `move` `t-app`: from `img-build` into `img-final`, with its badge. 820 ms. Starts at 1740.
4. `enter` `t-pkg-f`: the package manager that comes with the slim base. 940 ms. Starts at 2680.
5. `enter` `t-shell-f`: the shell that comes with the slim base. 940 ms. Starts at 3740.
6. `enter` `t-libs-f`: the system libraries that come with the slim base. 940 ms. Starts at 4800. Ends at 5740.
7. `dim` `img-build` with `t-compiler`, `t-pkg`, `t-shell`, `t-libs` inside, and `show` its sticker `buildStage`: they
   run together, 420 ms and 560 ms. Start at 5860.
8. `show` the base label `baseSlim` and `sizeSlim` on `img-final`, replacing `sizeFat`. 560 ms. Starts at 5860, so it
   overlaps beat 7. Ends at 6420.

### `two-stage` -> `minimal`

1. `show` `card`: the `dfFromSlim` line becomes `dfFromFinal`. 560 ms. Starts at 0.
2. `remove` `t-pkg-f`: the package manager leaves the final box. 560 ms. Starts at 0, so it overlaps beat 1.
3. `remove` `t-shell-f`: the shell leaves. 560 ms. Starts at 680.
4. `remove` `t-libs-f`: the system libraries leave. 560 ms. Starts at 1360. Ends at 1920.
5. `stamp` `baseDistroless` on `img-final`: the base label changes to `distroless`. 400 ms. Starts at 2040.
6. `show` `sizeMin`, replacing `sizeSlim`. 560 ms. Starts at 2040, so it overlaps beat 5. Ends at 2600.

### `minimal` -> `non-root`

1. `show` `card`: the `dfUser` line. 560 ms. Starts at 0.
2. `hide` `badge`: the `root` badge goes. 420 ms. Starts at 680.
3. `stamp` `badge` on `t-app`: the badge reads `65532`. 400 ms. Starts at 680, so it overlaps beat 2 and lands as the
   old one goes. Ends at 1080.

### `non-root` -> `keep-fresh`

1. `stamp` `pin` on the base label. 400 ms. Starts at 0.
2. `show` `rebuild` beside the card. 560 ms. Starts at 520.
3. `pulse` `rebuild`: the circular arrow, once. 560 ms. Starts at 1200. Ends at 1760.

### `keep-fresh` -> `buildpacks`

1. `dim` `card`, and `dim` `rebuild` with it. 420 ms. Both start at 0.
2. `enter` `builder`. 940 ms. Starts at 540.
3. `show` `builder`'s link to `img-final`. 560 ms. Starts at 1600.
4. `pulse` `img-final`: the final box is the same one, now reached by another route. 560 ms. Starts at 2280. Ends at 2840.

### `buildpacks` -> `recap`

1. `undim` `card`, and `undim` `rebuild` with it. 420 ms. Both start at 0.
2. `pulse` `t-app`: the one thing the image is for. 560 ms. Starts at 540. Ends at 1100.

## Counts and labels

Three counts on the stage, in this order:

- extras (`extras`), no limit or floor: 4, 3, 0, 0, 0, 0, 0.
- stages (`stages`), no limit or floor: 1, 2, 2, 2, 2, 2, 2.
- as root (`root`), limit 1: 1, 1, 1, 0, 0, 0, 0.

Scene labels: `buildStage` = build stage, `image` = image, `baseSlim` = debian slim,
`baseDistroless` = distroless, `sizeFat` = ≈ 800 MB, `sizeSlim` = ≈ 80 MB, `sizeMin` = ≈ 10 MB, `app` = app,
`compiler` = compiler, `pkg` = package manager, `shell` = shell, `libs` = system libraries, `asRoot` = root,
`asUser` = 65532, `pin` = pinned, `rebuild` = rebuild, `builder` = builder.

The three size labels are made up. The scene says so on stage, for example in the caption "sizes are made up".

## Must not show

- Real image sizes presented as measured: the three sizes are invented and marked as such.
- The build stage being pushed to a registry: only the final image box is an output.
- A Kubernetes object: this lesson has no cluster, so no Pod, Deployment or node appears.
- Vendor logos, on the base, the builder or the tiles.

## Reduced motion and small screens

Each still picture must read by counting the tiles inside the final image box and by the badge on the app tile: five
tiles at `fat` (in the only box), four at `two-stage`, one from `minimal` on. The counts line carries extras,
stages and as root at every step, so the numbers do not depend on the stickers. Under reduced motion the base label,
the size label and the pin appear by fading; the badge changes word without scaling. With numbered markers in place of
stickers, the caption list names the five tiles, the two boxes, the badge, the pin and the builder.
