# Scene brief: 0.11 Ten years on: the core shrinks, the edges grow

One circle, the Kubernetes core, stays in the middle for the whole lesson. Three vendor tiles start inside it and leave: two stop behind
sockets and one, dockershim, is removed. Then two extension tiles attach from outside. The circle is never emptied: the API server, scheduler and
controllers are still in it.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `core` | the Kubernetes core, a circle in the centre | NEW element `core-ring` | none | Kubernetes core (`core`) |
| `marks` | three small plain marks inside the circle: the API server, scheduler and controllers, never labelled | part of `core-ring`, flat marks in the ring's own ink | none | none |
| `cloud` | the cloud provider integrations | `network` | none | cloud providers (`cloud`) |
| `storage` | the storage drivers | `storage` | none | storage drivers (`storage`) |
| `shim` | dockershim, shown only until it is removed | `controller` | none | dockershim (`shim`) |
| `sock-csi`, `sock-ccm`, `sock-crd` | socket marks on the circle's edge | NEW element `socket` | none | CSI (`csi`), cloud controller manager (`ccm`), CRD (`crd`) |
| `your-api` | an extension tile outside the circle | `config` | none | your API (`yourApi`) |
| `gateway` | a second extension tile on the same CRD socket | `config` | none | Gateway API (`gateway`) |
| `ring-1`, `ring-2`, `ring-3` | three zone labels, from the centre outward; ring-1 is the core circle itself, ring-2 a dashed circle around it, ring-3 the floor beyond ring-2 | `ring-1` and `ring-2` use `core-ring`; `ring-3` is a label only | none | core (`zoneCore`), behind an interface (`zoneInterface`), extension (`zoneExtension`) |

NEW element `core-ring`: a round region drawn as a circle outline with a soft fill. The vocabulary's blocks are all
rectangular tiles, and a region that things leave needs a visible edge. `ring-2` reuses it as a dashed, unfilled outline.

NEW element `socket`: a small mark on the circle's edge with a short stem. It is the same element as in lessons 0.9 and 0.10.
No existing kind means "an interface where something plugs in".

No new box kind and no new icon is needed. The tiles carry no icon: a resource icon would say these are a Service or a
volume, and they are not.

## Layout

Floor about 12 by 8 tiles. Units are grid tiles, x to the right, y towards the viewer. The circle's centre is (6, 4).

- `core`: circle of radius 2.0 (x 4 to 8, y 2 to 6). `ring-2`: dashed circle of radius 3.6 around the same centre (x 2.4 to 9.6, y 0.4 to 7.6).
- `marks`: three marks 0.35 by 0.35 on the row y 2.6, at x 5.4, 5.95 and 6.5. Always visible.
- Inside the circle (`grew-inside`), tiles 1.0 by 1.0 on the row y 3.5: `cloud` x 4.35, `storage` x 5.5, `shim` x 6.65.
- `shim` leaves the circle towards x 7.55, y 1.45 and is then removed; it has no socket and is not on stage from the end of `moved-out`.
- Outside (from `moved-out` on), same size: `storage` x 8.4, y 3.5; `cloud` x 7.55, y 5.55.
- `sock-csi` at (8.0, 4.0), `sock-ccm` at (7.41, 5.41): on the circle's edge, each on the line to its tile.
- `sock-crd` at (4.0, 4.0), on the left of the circle's edge.
- `your-api`: 1.2 by 1.2 at x 0.8, y 2.4. `gateway`: 1.2 by 1.2 at x 0.8, y 4.4. Both are outside `ring-2`.
- Links: a solid `mount` link from `sock-crd` to each of `your-api` and `gateway`, arriving with the tile. No other links.
- Zone labels at `read-the-course`: `ring-1` anchored at the circle's centre, `ring-2` at the top of the dashed circle (6, 0.4), `ring-3` at (1.4, 1.4).

## Steps

"absent" means not on stage.

| step | core, marks | cloud | storage | shim | sock-csi | sock-ccm | sock-crd | your-api | gateway | ring-2 | zone labels |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `grew-inside` | circle with three marks | inside the circle | inside the circle | inside the circle | absent | absent | absent | absent | absent | absent | absent |
| `moved-out` | circle with three marks, unchanged | outside, behind `sock-ccm` | outside, behind `sock-csi` | left the circle and removed | on the edge | on the edge | absent | absent | absent | absent | absent |
| `extend` | unchanged | as above | as above | absent | present | present | on the left edge | outside, joined to `sock-crd` | absent | absent | absent |
| `gateway` | unchanged | as above | as above | absent | present | present | present | present | outside, joined to `sock-crd`, pulsed once | absent | absent |
| `read-the-course` | unchanged, pulsed once | as above | as above | absent | present, pulsed once with `sock-ccm` | present, pulsed once with `sock-csi` | present | present, pulsed once with `gateway` | present, pulsed once with `your-api` | dashed circle shown | `ring-1`, `ring-2`, `ring-3` shown |
| `recap` | unchanged, pulsed once | as above | as above | absent | present | present | present | present | present | dashed circle still shown | still shown |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, plus 120 between sequential beats.
Every step stays under 8000 ms.

### `grew-inside` -> `moved-out`

1. `move` `shim` out of the circle towards the upper right, 820 ms. Starts at 0.
2. `remove` `shim`, 420 ms. Starts at 940, after beat 1. It is not placed behind any socket.
3. `move` `storage` out to its place behind `sock-csi`, 820 ms. Starts at 1480, after beat 2.
4. `show` `sock-csi`, 560 ms. Overlaps beat 3, starting at 1480.
5. `move` `cloud` out to its place behind `sock-ccm`, 820 ms. Starts at 2420, after beat 3.
6. `show` `sock-ccm`, 560 ms. Overlaps beat 5, starting at 2420. Ends at 3240 ms.

The circle does not change in any beat. The inside count drops from 3 to 0 and the outside count rises to 2 as the last tile lands.

### `moved-out` -> `extend`

1. `show` `sock-crd` on the left of the circle's edge, 560 ms. Starts at 0.
2. `enter` `your-api` outside the circle, 940 ms, with its link to the socket. Starts at 680 ms, after beat 1. Ends at 1620 ms.

### `extend` -> `gateway`

1. `enter` `gateway` below `your-api`, with its link to `sock-crd`, 940 ms. Starts at 0.
2. `pulse` `gateway`, 560 ms. Starts at 1060 ms, after beat 1. Ends at 1620 ms.

### `gateway` -> `read-the-course`

1. `show` `ring-1`, the core label, 560 ms. Starts at 0.
2. `pulse` `core`, 560 ms. Starts at 280 ms. Overlaps beat 1.
3. `show` `ring-2`, the dashed circle and its label, 560 ms. Starts at 960 ms, after beat 2.
4. `pulse` `sock-csi` and `sock-ccm` together, 560 ms. Starts at 1240 ms. Overlaps beat 3.
5. `show` `ring-3`, its label, 560 ms. Starts at 1920 ms, after beat 4.
6. `pulse` `your-api` and `gateway` together, 560 ms. Starts at 2200 ms. Overlaps beat 5. Ends at 2760 ms.

### `read-the-course` -> `recap`

1. `pulse` `core` once, 560 ms. Starts at 0.

## Counts and labels

Two counts on the stage, in this order, neither with a limit or a floor:

- inside the core (`inside`): 3, 0, 0, 0, 0, 0.
- attached outside (`outside`): 0, 2, 3, 4, 4, 4.

Scene labels: `core` = Kubernetes core, `cloud` = cloud providers, `storage` = storage drivers, `shim` = dockershim,
`csi` = CSI, `ccm` = cloud controller manager, `crd` = CRD, `yourApi` = your API, `gateway` = Gateway API, `zoneCore` = core,
`zoneInterface` = behind an interface, `zoneExtension` = extension.

## Must not show

- The core circle shrinking to nothing, or drawn as empty. The API server, scheduler and controllers are still in it; draw them as plain unlabelled marks if anything.
- Vendor names or logos.
- A count of CNCF projects.
- Gateway API drawn inside the circle.
- Dockershim behind a socket, or any tile behind a CRI socket: it was removed, not moved.

## Reduced motion and small screens

Each still picture must read by where the tiles are, inside the circle or outside it behind a labelled socket:

- `grew-inside`: three tiles inside the circle.
- `moved-out`: two tiles outside, each behind its own labelled socket; dockershim is gone; the circle holds only its marks.
- `extend`: as above, plus `your-api` outside, behind the CRD socket.
- `gateway`: `your-api` and `gateway` both outside, on the same CRD socket.
- `read-the-course`: the same picture with three zone labels, core, behind an interface and extension, placed from the centre outward.
- `recap`: as `read-the-course`.

The counts line carries inside and outside at every step, so the numbers do not depend on the stickers.
