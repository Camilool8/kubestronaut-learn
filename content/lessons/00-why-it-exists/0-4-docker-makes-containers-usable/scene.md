# Scene brief: 0.4 Docker makes containers usable

One application, followed from a laptop to a server. Three things arrive in order: a stack of layers (the image), a card of instructions (the Dockerfile) and a registry block. The same three layers appear in three places and never change. No Kubernetes object, no virtual machine, no command.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `laptop` | the developer's machine | `node` (a wide low plate) | none | Laptop (`laptop`) |
| `server` | the second machine | `node` | none | Server (`server`) |
| `tree` | the hand-made file system, only at `by-hand` | `ghost` (irregular, dashed) | none | built by hand (`byHand`) |
| `layer-base`, `layer-libs`, `layer-app` | the three image layers on the laptop; flat tiles that stack | `storage` | none | base (`base`), libraries (`libs`), app (`app`). The stack also carries the sticker image (`image`) |
| `dockerfile` | a card with three lines | `config` | none | Dockerfile (`dockerfile`) |
| `registry` | where images are stored; drawn larger than a machine plate's blocks and above the machines | `storage` | none | Registry (`registry`) |
| `reg-stack` | a copy of the three layers on the registry | `storage` (same three tiles and labels) | none | base, libraries, app (same keys) |
| `server-stack` | a copy of the three layers on the server | `storage` (same three tiles and labels) | none | base, libraries, app (same keys) |
| `ctr-laptop` | a running container on the laptop | `container` | none | container (`container`) |
| `ctr-server` | a running container on the server | `container` | none | container (`container`) |
| `rw-server` | the thin writable layer under `ctr-server` | `storage`, drawn thin with a dashed edge | none | writable layer (`writable`) |
| links | three from the Dockerfile's lines, one to each layer | `owner` style (dotted, from the one that makes to what it makes) | none | none |

NEW kind: none. NEW icon: none.

The `ghost` for `tree` is irregular (uneven edges) so it reads as "put together by hand", not as an empty slot like the retired ReplicaSet places in 4.4. This is a variation of the existing kind, not a new one.

## Layout

Floor about 12 by 8 tiles. Units are grid tiles, x to the right, y towards the viewer. Heights are for the artist to tune.

- `laptop`: plate at x 0, y 3.4, size 5.2 by 4.2, height about 0.4.
- `server`: plate at x 6.8, y 3.4, size 5.2 by 4.2, height about 0.4. Dimmed until `run-anywhere`.
- `registry`: block at x 3.8, y 0, size 4.4 by 2.4, height about 0.5, top centre, clear of both plates.
- `tree`: ghost at x 2.6, y 4.4, size 2.2 by 1.8, on the laptop plate. Only at `by-hand`.
- `layer-base`, `layer-libs`, `layer-app` (laptop stack): three tiles, each 2.0 by 1.4 and about 0.4 high, stacked at x 2.7, y 4.5 (base at the bottom).
- `dockerfile`: card 1.6 by 1.8, low, at x 0.4, y 4.3 on the laptop plate, left of the stack. Three lines on its top face.
- `reg-stack`: the same three tiles at x 5.0, y 0.6 on top of `registry`.
- `server-stack`: the same three tiles at x 8.6, y 4.5 on the server plate.
- `ctr-laptop`: 1.2 by 1.2, centred over the laptop stack (x 3.1, y 4.6). At `by-hand` it stands where the tree is; from `image` on it rests on top of `layer-app`.
- `rw-server`: 2.0 by 1.4 and about 0.12 high, on top of the `server-stack`, dashed edge.
- `ctr-server`: 1.2 by 1.2 on top of `rw-server`, centred over the server stack.
- Links: from each of the three lines of `dockerfile` to its tile, from the top line to `layer-app` down to `layer-base`.

The stickers of the three tiles and the `image` sticker sit on the laptop stack; the artist keeps them from covering one another. The copies carry the same three labels.

## Steps

"absent" means not on stage.

| step | laptop | server | tree | laptop stack | ctr-laptop | dockerfile and links | registry | reg-stack | server-stack | rw-server | ctr-server |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `by-hand` | on stage | on stage, dimmed, empty | on the plate under the container | absent | on the plate over the tree | absent | absent | absent | absent | absent | absent |
| `image` | as above | as above | absent | three tiles stacked, sticker image stamped | rests on top of the stack | absent | absent | absent | absent | absent | absent |
| `build` | as above | as above | absent | as above, `layer-app` pulsed | as above | card with three lines, three links, one to each tile | absent | absent | absent | absent | absent |
| `registry` | as above | as above | absent | as above | as above | as above | at the top centre | three tiles on the registry | absent | absent | absent |
| `run-anywhere` | as above | on stage, full colour | absent | as above | as above | as above | as above | as above | three tiles on the server | thin dashed layer on the server stack | on top of `rw-server`, ready |
| `recap` | as above | as above | absent | as above, pulsed | as above | as above | as above | as above, pulsed | as above, pulsed | as above | as above |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, stamp 400, plus 120 between sequential beats. Every step stays under 8000 ms.

### `by-hand` -> `image`

1. `hide` `tree`: the hand-made file tree goes, 420 ms. Starts at 0.
2. `move` `ctr-laptop`: the container lifts to the height of the future stack top, 820 ms. Starts at 0 and overlaps beat 1. Ends at 820 ms.
3. `enter` `layer-base`: the first layer drops onto the plate under the container, 940 ms. Starts at 940 ms, after beat 2.
4. `enter` `layer-libs`: stacks on the base, 940 ms. Starts at 2000 ms, after beat 3.
5. `enter` `layer-app`: stacks on the libraries, 940 ms. Starts at 3060 ms, after beat 4. The container rests on it.
6. `stamp` the sticker image on the stack: the stack becomes an image, 400 ms. Starts at 4120 ms, after beat 5. Ends at 4520 ms.

### `image` -> `build`

1. `enter` `dockerfile`: the card with three lines lands left of the stack, 940 ms. Starts at 0.
2. `show` the link from the first line to `layer-base`, 560 ms. Starts at 1060 ms, after beat 1.
3. `show` the link from the second line to `layer-libs`, 560 ms. Starts at 1740 ms, after beat 2.
4. `show` the link from the third line to `layer-app`, 560 ms. Starts at 2420 ms, after beat 3.
5. `pulse` `layer-app`: the one rebuilt; the two below do not move. 560 ms. Starts at 3100 ms, after beat 4. Ends at 3660 ms.

### `build` -> `registry`

1. `enter` `registry`: the block drops in at the top centre, 940 ms. Starts at 0.
2. `show` `reg-stack` at the position of the laptop stack: the copy starts on the laptop, 560 ms. Starts at 1060 ms, after beat 1.
3. `move` `reg-stack`: the copy travels from the laptop up to the registry, 820 ms. Starts at 1740 ms, after beat 2. Ends at 2560 ms. The laptop stack stays in place.

### `registry` -> `run-anywhere`

1. `undim` `server`: the server plate comes to full colour, 420 ms. Starts at 0.
2. `show` `server-stack` at the registry's position: a second copy starts on the registry (the registry keeps `reg-stack`), 560 ms. Starts at 540 ms, after beat 1.
3. `move` `server-stack`: the copy travels from the registry down onto the server, 820 ms. Starts at 1220 ms, after beat 2. Ends at 2040 ms.
4. `enter` `rw-server`: the thin writable layer lands on the server stack, 940 ms. Starts at 2160 ms, after beat 3.
5. `enter` `ctr-server`: the container lands on it, 940 ms. Starts at 3220 ms, after beat 4.
6. `ready` `ctr-server`: the container is running, 520 ms. Starts at 4280 ms, after beat 5. Ends at 4800 ms.

### `run-anywhere` -> `recap`

1. `pulse` the three tiles of the laptop stack, the three tiles of `reg-stack` and the three tiles of `server-stack`: the same layers in three places, 560 ms each. All nine start at 0 and overlap one another. Ends at 560 ms.

## Counts and labels

Three counts on the stage:

- image layers (`layers`): 0, 3, 3, 3, 3, 3. No limit or floor.
- machines (`machines`): 1, 1, 1, 1, 2, 2. No limit or floor.
- built by hand (`handbuilt`): 1, 0, 0, 0, 0, 0. Limit 1.

Scene labels: `laptop` = Laptop, `server` = Server, `byHand` = built by hand, `base` = base, `libs` = libraries, `app` = app, `image` = image, `dockerfile` = Dockerfile, `registry` = Registry, `container` = container, `writable` = writable layer.

## Must not show

- Kubernetes objects or icons.
- A virtual machine or a guest operating system.
- The layers changing between machines: the three tiles are identical wherever they appear.
- More than three layers.
- Any real image name or tag. Lesson 1.2 does that.

## Reduced motion and small screens

Each still picture must show where the three-layer stack exists:

- `by-hand`: nowhere. A hand-made tree under the container on the laptop; the server is empty and dimmed.
- `image`: on the laptop only, stamped image.
- `build`: on the laptop only, with the Dockerfile card linked to the three layers.
- `registry`: on the laptop and in the registry.
- `run-anywhere`: in all three places, with a thin writable layer and a container on the server stack.
- `recap`: in all three places.

The counts line carries image layers (0, 3) and machines (1, 2), so those numbers do not depend on the stickers or on the motion.
