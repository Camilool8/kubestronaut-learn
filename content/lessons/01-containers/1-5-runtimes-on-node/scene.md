# Scene brief: 1.5 Runtimes on the node

One node stays on stage the whole lesson. A request token travels down a chain on it: kubelet, CRI socket, runtime,
runc. At each hop the Pod box beside the chain gains one more part: a sandbox, image layers, a lit container. At the
end a switch sends a second token to a second low-level runtime. The reader counts hops from 0 to 4.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `node` | the machine | `node` | `node` | Node (`node`) |
| `kubelet` | the agent on the node | `controller` | none | kubelet (`kubelet`) |
| `sock-cri` | the opening between the kubelet and the runtime | `socket` (NEW, from lesson 0.9) | none | CRI (`cri`) |
| `runtime` | the container runtime | `controller` | none | containerd or CRI-O (`runtime`) |
| `runc` | the low-level runtime, drawn small | `controller` | none | runc (`runc`) |
| `runsc` | the second low-level runtime, drawn small | `controller` | none | runsc (`runsc`) |
| `switch` | a small selector mark between the runtime and the two low-level runtimes | none: a small mark | none | RuntimeClass (`runtimeClass`) |
| `token` | the request; travels the chain | `token` (NEW) | none | stamped: RunPodSandbox (`tokSandbox`), CreateContainer (`tokCreate`), StartContainer (`tokStart`) |
| `token-2` | the second request, to runsc; no stamp | `token` (NEW) | none | none |
| `pod` | the Pod, outline at first, solid from `sandbox` on | `pod` | `pod` | Pod (`pod`) |
| `sandbox` | a base tile inside the Pod | `ghost` | none | sandbox (`sandbox`) |
| `net` | a small marker inside the Pod | `network` marker | none | 10.1.0.9, made up (`podIp`) |
| `layers` | three tiles stacked inside the Pod under the container | `storage` | none | image layers (`layers`) |
| `ctr` | the container | `container` | none | app (`ctr`) |
| `pod-2` | the second Pod, with a thicker wall | `pod-alt` | `pod` | Pod untrusted (`pod2`) |

NEW element `socket`: first needed by lesson 0.9, where it is a named gap between two parts. Nothing in the
vocabulary draws an interface: `ghost` marks an empty slot and a link joins things already attached. If 0.9 is built
first, reuse it unchanged.

NEW element `token`: a small marker that travels along the chain, with a sticker that can change. Nothing in the
vocabulary moves along links: a link is a fixed line, and a `flow` of beads is a runtime effect, not an actor that
rests at a place. The token is an actor, so `move` and `stamp` work on it and the camera frames where it rests.

No new box kind and no new icon are needed. The vocabulary does not name `switch`; the builder draws it as a small,
low selector mark.

## Layout

Floor about 13 by 9 tiles. Units are grid tiles, x to the right, y towards the viewer. Small enough for a phone: the
chain runs along the back of the node and the Pod box sits in front of it.

- `node`: plate at x 0, y 0, size 12 by 8, height about 0.4.
- `kubelet`: x 0.6, y 0.8, size 2 by 1.2, height about 0.7.
- `sock-cri`: x 3.0, y 0.9, size 0.6 by 1.0, flat, in the gap between `kubelet` and `runtime`.
- `runtime`: x 4.0, y 0.8, size 2.2 by 1.2, height about 0.7.
- `switch`: x 6.5, y 1.0, size 0.6 by 0.8, height about 0.3. Absent until `runtime-class`.
- `runc`: x 7.6, y 0.4, size 1.4 by 0.9, height about 0.4.
- `runsc`: x 7.6, y 1.8, size 1.4 by 0.9, height about 0.4. Absent until `runtime-class`.
- `pod`: x 0.6, y 3.4, size 4.4 by 3.6, drawn as a low tray (height about 0.3) so what is inside stands on its top.
- `sandbox`: inside the Pod, x 0.9, y 3.7, size 3.8 by 0.5, flat, dashed outline.
- `net`: inside the Pod, x 3.9, y 3.7, small marker on the sandbox tile.
- `layers`: inside the Pod, x 1.2, y 4.6, three tiles each 1.6 by 1.6 and about 0.15 high, stacked.
- `ctr`: inside the Pod, x 1.4, y 4.8, size 1.2 by 1.2, height about 0.8, standing on the top layer.
- `pod-2`: x 8.4, y 4.4, size 2.8 by 2.4, drawn as a low tray with a visibly thicker wall.
- `token` rests at the kubelet, in the CRI gap on the way, at the runtime, and at runc. `token-2` runs from the runtime through `switch` to `runsc`.
- Links: none. The dimmed parts are not linked to the kubelet: the chain is read by the token's path.

## Steps

"absent" means not on stage. "dim" is the dimmed look (opacity 0.4).

| step | node, kubelet | sock-cri | runtime | runc | runsc, switch | token | pod, sandbox, net | layers | ctr | pod-2, token-2 |
|---|---|---|---|---|---|---|---|---|---|---|
| `kubelet` | on stage | dim | dim | dim | absent | at the kubelet, no stamp | `pod` as an outline only; `sandbox`, `net` absent | absent | absent | absent |
| `cri` | as above | lit | lit, sticker visible | dim | absent | at the runtime, no stamp | as above | absent | absent | absent |
| `sandbox` | as above | lit | lit | dim | absent | at the runtime, stamped RunPodSandbox | solid Pod box, `sandbox` tile and `net` inside | absent | absent | absent |
| `create-start` | as above | lit | lit | dim | absent | at the runtime, stamped CreateContainer | as above | three tiles stacked | on stage, not lit | absent |
| `runc` | as above | lit | lit | lit, then dim | absent | at runc, stamped StartContainer | as above | as above | lit (ready) | absent |
| `runtime-class` | as above | lit | lit | dim | `runsc` on stage, `switch` on stage | at runc (rest), `token-2` at runsc | as above | as above | lit | `pod-2` on stage with a thicker wall, `token-2` at runsc |
| `recap` | as above | lit | lit | dim | as above | as above | as above | as above | lit | as above |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, stamp 400, dim
420, undim 420, plus 120 between sequential beats. Every step stays under 8000 ms. Beats run in order unless noted.

### `kubelet` -> `cri`

1. `undim` `sock-cri`: the CRI gap lights up, 420 ms. Starts at 0.
2. `undim` `runtime`: the runtime block lights up and its sticker appears, 420 ms. Overlaps beat 1 (starts at 0).
3. `move` `token`: from the kubelet through the CRI gap to the runtime, 820 ms. Starts at 540. Ends at 1360. This is hop 1.

### `cri` -> `sandbox`

1. `stamp` `token`: the sticker RunPodSandbox lands on the token, 400 ms. Starts at 0.
2. `enter` `pod`: the outline becomes a solid Pod box on the node, 940 ms. Starts at 520. Ends at 1460.
3. `enter` `sandbox`: the base tile lands inside the Pod box, 940 ms. Starts at 1580. Ends at 2520.
4. `show` `net`: the network marker with 10.1.0.9, 560 ms. Starts at 2640. Ends at 3200. This is hop 2.

### `sandbox` -> `create-start`

1. `move` `token`: back to the kubelet, 820 ms. Starts at 0.
2. `stamp` `token`: CreateContainer replaces the old sticker, 400 ms. Starts at 940.
3. `move` `token`: from the kubelet to the runtime again, 820 ms. Starts at 1460. Ends at 2280. This is hop 3.
4. `enter` `layers`: first tile, 940 ms. Starts at 2400.
5. `enter` `layers`: second tile, 940 ms. Starts at 2880, while the first one settles (beats 4 to 6 overlap in that way).
6. `enter` `layers`: third tile, 940 ms. Starts at 3360. Ends at 4300.
7. `enter` `ctr`: the container cube lands on the top tile, not lit, 940 ms. Starts at 4420. Ends at 5360.

### `create-start` -> `runc`

1. `stamp` `token`: StartContainer replaces the old sticker, 400 ms. Starts at 0.
2. `undim` `runc`: the runc block lights up, 420 ms. Overlaps beat 1 (starts at 0).
3. `move` `token`: from the runtime to runc, 820 ms. Starts at 540. Ends at 1360. This is hop 4.
4. `ready` `ctr`: the container lights up, 520 ms. Starts at 1480. Ends at 2000.
5. `dim` `runc`: runc goes back to the dimmed look, 420 ms. Overlaps beat 4 (starts at 1480).

### `runc` -> `runtime-class`

1. `enter` `runsc`: the second small block lands beside runc, 940 ms. Starts at 0.
2. `show` `switch`: the RuntimeClass selector between the runtime and the two blocks, 560 ms. Starts at 1060.
3. `enter` `pod-2`: the second Pod with the thicker wall, 940 ms. Starts at 1740. Ends at 2680.
4. `show` `token-2`: a second token at the runtime, 560 ms. Starts at 2800.
5. `move` `token-2`: through the switch to runsc, along a path, 820 ms. Starts at 3480. Ends at 4300. The counts do not change: they follow the first Pod.

### `runtime-class` -> `recap`

1. `pulse` `kubelet`, 560 ms. Starts at 0.
2. `pulse` `sock-cri`, 560 ms. Starts at 680.
3. `pulse` `runtime`, 560 ms. Starts at 1360.
4. `pulse` `runc`, 560 ms. Starts at 2040. Ends at 2600.

No beat overlaps another here.

## Counts and labels

Two counts on the stage, in this order:

- hops (`hop`), limit 4: 0, 1, 2, 3, 4, 4, 4.
- containers running (`running`), no limit or floor: 0, 0, 0, 0, 1, 1, 1.

Scene labels: `node` = Node, `kubelet` = kubelet, `cri` = CRI, `runtime` = containerd or CRI-O, `runc` = runc,
`runsc` = runsc, `runtimeClass` = RuntimeClass, `tokSandbox` = RunPodSandbox, `tokCreate` = CreateContainer,
`tokStart` = StartContainer, `pod` = Pod, `sandbox` = sandbox, `podIp` = 10.1.0.9, `layers` = image layers, `ctr` =
app, `pod2` = Pod untrusted.

## Must not show

- Docker or dockershim anywhere.
- runc as a long-running daemon: it dims after starting the container.
- The kubelet linked directly to runc.
- The pause container drawn as an app container: the sandbox base tile stands for it.
- Real IP addresses presented as real: 10.1.0.9 is made up.

## Reduced motion and small screens

Each still picture must read by how far down the chain the token is and what is inside the Pod box (nothing, the
sandbox, layers and an unlit cube, a lit cube). The counts line carries hops and containers running at every step,
so the numbers do not depend on the stickers.

- `kubelet`: the token at the kubelet, the rest of the chain dimmed, the Pod only an outline. Counts 0 and 0.
- `cri`: the token at the runtime, the CRI gap and runtime lit, the Pod still an outline. Counts 1 and 0.
- `sandbox`: the token stamped RunPodSandbox at the runtime, a solid Pod with the sandbox tile and the network marker, no container. Counts 2 and 0.
- `create-start`: the token stamped CreateContainer at the runtime, three layers and an unlit cube in the Pod. Counts 3 and 0.
- `runc`: the token at runc, a lit cube, runc dimmed. Counts 4 and 1.
- `runtime-class`: as `runc`, plus runsc, the switch, and the second Pod with a thicker wall with its token at runsc. Counts 4 and 1.
- `recap`: as `runtime-class`.
