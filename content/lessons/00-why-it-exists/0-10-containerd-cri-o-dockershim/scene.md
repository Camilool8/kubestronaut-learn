# Scene brief: 0.10 containerd, CRI-O and the dockershim story

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `node` | The machine all chains stand on | `node` | `node` | `node` ("Node"); at step `today` a sub-label `runtimeLabel` ("containerd://2.x"; the command printed containerd://2.3.4 on kind and containerd://2.3.4-k3s1 on k3s, so the form matches) |
| `kubelet` | Block at the top of the chain | `controller` | none | `kubelet` |
| `dockershim` | The adapter inside the old chain; later a ghost with a stamp | `controller`, then `ghost` | none | `dockershim`; stamp `removedStamp` ("removed in 1.24", parameter `v`) |
| `dockerd` | Docker Engine | `controller`, then `ghost` | none | `dockerd` ("Docker Engine") |
| `containerd` | The containerd runtime | `controller` | none | `containerd` |
| `crio` | The CRI-O runtime, second chain | `controller` | none | `crio` ("CRI-O") |
| `runc-1` | runc under containerd, drawn small | `controller` | none | `runc` |
| `runc-2` | runc under CRI-O, drawn small | `controller` | none | `runc` |
| `ctr-1` | Container at the end of the first chain | `container` | none | `container` |
| `ctr-2` | Container at the end of the second chain | `container` | none | `container` |
| `sock-cri` | The CRI socket from lesson 0.9 (the same NEW `socket` element) | `socket` (NEW) | none | `cri` ("CRI") |
| `image` | The OCI image, a small stack at the side | `storage` | none | `image` ("OCI image") |
| `build` | Small block next to `image` | `config` | none | `build` ("docker build") |
| `cri-dockerd` | Small dashed tile beside the Docker Engine ghost | `ghost` | none | `criDockerd` ("cri-dockerd") |

NEW element `socket`: a small connector block that sits between the kubelet and a runtime. It is the same element lesson 0.9 adds; this lesson reuses it and adds nothing to it. No existing kind fits: a socket is a point of contact between two programs, not a role such as controller, network or storage, and the `network` kind already means a Service sending traffic to Pods.

No new box kind or icon beyond `socket` is needed. `controller` serves every program block because each one keeps a container running to a request, and the stickers name them; no existing icon names a runtime, so none is used.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone. Blocks in a chain are 2 by 1 tiles, low, with 0.5 tile between them. Links run along each chain from top to bottom.

- `node`: at (0, 0), size 12 by 8, low plate. Icon at its top left corner; sticker label below the front edge.
- First chain, in column x = 4 (centre), from the back to the front:
  - `kubelet`: at (4, 0.5), size 2 by 1.
  - `dockershim`: at (4, 2), size 2 by 1 (step `with-docker` only; then it is lifted out).
  - `dockerd`: at (4, 3.5), size 2 by 1 (same).
  - `containerd`: at (4, 5), size 2 by 1 at step `with-docker`; at (4, 2) from step `containerd` on.
  - `runc-1`: size 1.2 by 0.8, at (4.4, 6.5) at step `with-docker`; at (4.4, 3.5) from step `containerd` on.
  - `ctr-1`: size 1 by 1, at (4.5, 7) at step `with-docker`; at (4.5, 4.7) from step `containerd` on.
- `sock-cri`: a small connector at (4.6, 1.2), between `kubelet` and `containerd` from step `containerd` on; its sticker is `cri`.
- Second chain (from step `cri-o`), column x = 8: `crio` at (8, 2), `runc-2` at (8.4, 3.5), `ctr-2` at (8.5, 4.7). It uses the same `sock-cri` (a link runs from the socket to `crio`). One connector is drawn for simplicity: in a real node each runtime has its own socket path, and what the two share is the CRI, so no text may say they share a socket; the kubelet is not drawn twice.
- Lifted-out blocks (step `containerd` on): `dockershim` at (0.5, 2) and `dockerd` at (0.5, 3.5), to the left of the chain, off the main column. `cri-dockerd`: at (0.7, 5), size 1.2 by 0.6, below `dockerd`.
- `image`: at (10, 0.5), size 1.2 by 1.2, a small stack at the right edge. It never moves. `build`: at (10, 2.2), size 1 by 0.8, below it.
- Links: two `selector`-style dashed links from `image` to `ctr-1` and `ctr-2` (step `same-image`); a solid link between each pair of blocks in a chain.
- Stickers: leaders go left for the lifted-out blocks and right for the second chain; the `node` sticker is below the plate.

## Steps

"hidden" means not drawn.

| step | `node` | `kubelet`, `sock-cri` | `dockershim`, `dockerd` | `containerd`, `runc-1`, `ctr-1` | `crio`, `runc-2`, `ctr-2` | `image`, `build`, `cri-dockerd` | counts |
|---|---|---|---|---|---|---|---|
| `with-docker` | drawn, empty plate, no sub-label | `kubelet` at the top; `sock-cri` hidden | in the chain, full colour | `containerd`, `runc-1`, `ctr-1` at their long-chain places | hidden | `image` drawn at the side; `build`, `cri-dockerd` hidden | hops 4, images 1 |
| `containerd` | drawn | `kubelet`; `sock-cri` drawn between it and `containerd` | moved out to the left, still full colour | moved up, closing the gap | hidden | `image` unchanged; others hidden | hops 2, images 1 |
| `cri-o` | drawn | `kubelet`; `sock-cri` drawn, linked to both runtimes | at the left, unchanged | drawn, pulsed | drawn as the second chain | `image` unchanged | hops 2, images 1 |
| `removed` | drawn | as `cri-o` | `dockershim` dimmed to a ghost with the `removedStamp`; `dockerd` dimmed to a ghost | drawn | drawn | `image` unchanged; `cri-dockerd` drawn, dashed | hops 2, images 1 |
| `same-image` | drawn | as `cri-o` | ghosts | drawn | drawn | `image` pulsed and linked to `ctr-1` and `ctr-2`; `build` drawn next to it; `cri-dockerd` drawn | hops 2, images 1 |
| `today` | drawn, with the `runtimeLabel` sub-label | as `cri-o` | ghosts | drawn, highlighted | dimmed | `image` unchanged | hops 2, images 1 |
| `recap` | drawn, sub-label kept | as `cri-o` | ghosts | drawn | back at full colour | `image` pulsed once, links kept | hops 2, images 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### `with-docker` -> `containerd`

1. `move` `dockershim`: out of the chain to the left (820 ms).
2. `move` `dockerd`: out of the chain to the left (820 ms). Beats 1 and 2 overlap and start together.
3. `show` `sock-cri`: the CRI socket appears between `kubelet` and `containerd` (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `move` `containerd`: up to close the gap (820 ms), after beat 3 and a 120 ms gap.
5. `move` `runc-1`: up with it (820 ms).
6. `move` `ctr-1`: up with it (820 ms). Beats 4, 5 and 6 overlap and start together. The count `hops` changes from 4 to 2. Total about 2380 ms.

### `containerd` -> `cri-o`

1. `enter` `crio`: the CRI-O block drops in beside the first chain (940 ms).
2. `enter` `runc-2`: its runc drops in (940 ms).
3. `enter` `ctr-2`: its container drops in (940 ms). Beats 1, 2 and 3 overlap and start together.
4. `pulse` `containerd`: the first chain pulses (560 ms), after beats 1 to 3 and a 120 ms gap.
5. `pulse` `crio`: the second chain pulses (560 ms), after beat 4 and a 120 ms gap. Total about 2300 ms.

### `cri-o` -> `removed`

1. `stamp` `dockershim`: the `removedStamp` lands on the lifted-out block (400 ms).
2. `dim` `dockershim`: it fades to a ghost (420 ms), after beat 1 and a 120 ms gap.
3. `dim` `dockerd`: Docker Engine fades to a ghost (420 ms). Beats 2 and 3 overlap and start together.
4. `show` `cri-dockerd`: the small dashed tile appears beside Docker Engine (560 ms), after beats 2 and 3 and a 120 ms gap. Total about 1620 ms.

### `removed` -> `same-image`

1. `pulse` `image`: the image tile pulses (560 ms).
2. `show` `image`: the links from the image to `ctr-1` and `ctr-2` fade in (560 ms), after beat 1 and a 120 ms gap.
3. `enter` `build`: the small docker build block drops in next to the image (940 ms), after beat 2 and a 120 ms gap. Total about 2300 ms.

### `same-image` -> `today`

1. `dim` `crio`: the second chain dims (420 ms).
2. `dim` `runc-2`: (420 ms).
3. `dim` `ctr-2`: (420 ms). Beats 1, 2 and 3 overlap and start together.
4. `show` `node`: the `runtimeLabel` sub-label appears on the node plate (560 ms), after beats 1 to 3 and a 120 ms gap.
5. `pulse` `containerd`: the first chain's runtime pulses (560 ms), after beat 4 and a 120 ms gap. Total about 2200 ms.

### `today` -> `recap`

1. `undim` `crio`: the second chain returns to full colour (420 ms).
2. `undim` `runc-2`: (420 ms).
3. `undim` `ctr-2`: (420 ms). Beats 1, 2 and 3 overlap and start together.
4. `pulse` `image`: the image tile pulses once (560 ms), after beats 1 to 3 and a 120 ms gap. Total about 1100 ms.

## Counts and labels

Counts on the stage (two):

- `hops`, "Programs between the kubelet and the container" (short: programs in between), no limit.
- `images`, "Image formats" (short: image format), limit 1, formula "OCI".

Scene label keys (texts in `en.yaml`): `node`, `runtimeLabel`, `kubelet`, `dockershim`, `removedStamp` (parameter `v`, "removed in {v}", where `v` is 1.24), `dockerd`, `containerd`, `crio`, `runc`, `container`, `cri`, `image`, `build`, `criDockerd`.

## Must not show

- The image changing or being rebuilt.
- Docker crossed out as a company or product: only dockershim is removed.
- Pods or other Kubernetes objects.
- A version number for dockershim's removal other than 1.24, the one on the stamp.

## Reduced motion and small screens

- Each still picture must read by counting the blocks between the kubelet and the container, and by the image tile staying the same at the side.
- `with-docker`: four blocks sit between the kubelet and the container; the image is at the side.
- `containerd`: two blocks in between; the two lifted-out blocks stand apart.
- `cri-o`: two chains with two blocks in between each; the image is the same.
- `removed`: the lifted-out blocks are ghosts, and the stamp carries the release in text.
- `same-image`: links from the image to both chains; the docker build block sits next to it.
- `today`: the node's label names the runtime; the second chain is dimmed.
- `recap`: both chains at full colour; the image is unchanged.
- With numbered markers in place of stickers, the caption list gives the order of the chain from the kubelet down.
