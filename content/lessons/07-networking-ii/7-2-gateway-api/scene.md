# Scene brief: 7.2 Gateway API

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `edge` | The cluster edge: a rounded frame around everything except the client, with a doorway in its front edge where the proxy stands | `boundary` (NEW) | none | none (the scene label `edge`, "cluster edge", sits on the frame) |
| `owner-provider`, `owner-operator`, `owner-dev` | Three owner chips in a column at the left, one beside each sheet: the infrastructure provider, the cluster operator, the application developer | `identity` chip (NEW) | none | `provider`, `operator`, `developer` |
| `sheet-class` | The top sheet. Drawn as an empty ghost outline from step `three-roles`; filled in at step `add-on` | `config` (empty: `ghost`) | none | `gatewayClass` ("GatewayClass eg") once filled |
| `sheet-gw` | The middle sheet. Empty until step `gateway` | `config` (empty: `ghost`) | none | `gateway` ("Gateway shop") once filled |
| `sheet-route` | The bottom sheet. Empty until step `route` | `config` (empty: `ghost`) | none | `httpRoute` ("HTTPRoute web") once filled |
| `ctrl` | The controller, a block behind the top sheet. Enters at step `add-on` | `controller` | none | `controller` ("Gateway controller") |
| `proxy` | The proxy, a block in the doorway of `edge`, in front of the Gateway sheet. Enters at step `gateway` | `network` | none | `proxy` ("proxy") |
| `programmed` | A small mark on `sheet-gw`, shown with the proxy | mark on a block | none | `programmed` ("Programmed") |
| `accepted` | A small mark on `l-route-gw`, shown when the route attaches | mark on a block | none | `accepted` ("Accepted") |
| `svc-web`, `svc-canary` | The two Services behind the proxy, always on stage | `network` | `svc` | `svcWeb` ("Service web"), `svcCanary` ("Service web-canary") |
| `pod-web-1`, `pod-web-2` | The web Pods behind `svc-web`, ready | `pod` | `pod` | none |
| `pod-canary` | The one canary Pod behind `svc-canary`, ready | `pod-alt` | `pod` | none |
| `client` | The client, outside the edge, in front of the doorway | `identity` chip (NEW) | none | `client` ("client") |
| `req-1` .. `req-10` | Ten small request beads that travel from `client` through `proxy` to a Service | request bead (NEW) | none | none |
| `ns-2` | A second namespace: a rounded plot inside the edge, holding its own route sheet. Enters at step `across` | `namespace` (NEW) | none | `ns2` ("second namespace") |
| `sheet-route-2` | The route sheet inside `ns-2`, filled | `config` | none | none |
| `grant` | A handshake mark on `l-ns2-gw`, the two sides agreeing | handshake mark (NEW) | none | `grant` ("both sides agree") |
| `sheet-grpc`, `sheet-tls` | Two small route sheets in other colours than `sheet-route`. Enter at step `beyond-http` | `config` | none | `grpcRoute` ("GRPCRoute"), `tlsRoute` ("TLSRoute") |
| `l-class-gw`, `l-route-gw`, `l-ns2-gw`, `l-grpc-gw`, `l-tls-gw` | Links from a sheet up to the Gateway sheet it refers to (`l-class-gw` joins the Gateway sheet to the class sheet) | link style `selector` | none | none |
| `l-svc-web`, `l-svc-canary` | Selector links from each Service to its Pods | link style `selector` | none | none |
| `l-client-proxy`, `l-proxy-web`, `l-proxy-canary` | Request arrows: client to proxy, proxy to each Service. `l-proxy-web` carries `weight90`, `l-proxy-canary` carries `weight10` as stickers | link style arrow (NEW, the same as `l-call` of lesson 6.2) | none | `weight90` ("weight 90"), `weight10` ("weight 10") |

New elements, each marked NEW above:

- NEW `boundary`: already asked for in earlier lessons. Nothing in the vocabulary draws "inside the cluster" against "outside it". The doorway is a gap in its front edge, not a separate element.
- NEW `identity` chip: already asked for in earlier lessons. A small chip for a party that is not a Pod: here three owners and the client.
- NEW `namespace`: already asked for in earlier lessons. A plot that groups objects; no box kind does that.
- NEW handshake mark: two sides agreeing. No existing mark says "consent".
- NEW request bead: a small dot. The vocabulary has the `flow` effect of beads, but a beat must name an actor to `move`, so the ten beads are actors that look like `flow` beads.
- NEW link style arrow: `selector` means "matches", `mount` means a volume, `owner` means ownership. None says "sends requests to". It is the one asked for in lesson 6.2.
- The sheets have no icon. The `ing` icon would say Ingress, which must not appear. If the person who draws the scene wants one for the Gateway API kinds, it is a new icon.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12.4 by 8 tiles, so it fits a phone. Positions are a starting point for the person who draws it.

- `edge`: from (-0.3, -0.3) to (12.4, 6.6). The doorway is a gap in its front edge from x 5.0 to x 7.2.
- `owner-provider` at (0.2, 0.45), `owner-operator` at (0.2, 1.95), `owner-dev` at (0.2, 3.45), each 1.4 by 0.9.
- `sheet-class` at (1.9, 0.3), `sheet-gw` at (1.9, 1.8), `sheet-route` at (1.9, 3.3), each 3.2 by 1.2, a 0.3 gap between them. Each stands in the row of its owner chip, so the stack reads from the back edge inward.
- `l-class-gw` and `l-route-gw` run in the 0.3 gaps between the sheets, along their right half.
- `ctrl` at (5.5, 0.2), size 1.6 by 1.0, beside `sheet-class`.
- `proxy` at (5.4, 5.0), size 1.6 by 1.2, in the doorway. `client` at (5.4, 7.1), size 1.6 by 0.8, below the edge. `l-client-proxy` runs between them.
- `svc-web` at (7.6, 2.9), `svc-canary` at (10.6, 2.9), each 1.8 by 1.1. `pod-web-1` at (7.4, 1.2), `pod-web-2` at (8.8, 1.2), `pod-canary` at (10.8, 1.2), each 1.0 by 1.0. `l-svc-web` and `l-svc-canary` run from each Service to its Pods.
- `l-proxy-web` and `l-proxy-canary` run from the top of `proxy` to the front of each Service.
- `ns-2` at (7.8, 4.5), size 4.2 by 1.8. `sheet-route-2` at (8.0, 4.8), size 2.6 by 1.1, inside it. `l-ns2-gw` runs from the left of `sheet-route-2` along y 4.9 to x 5.3, then up to the right edge of `sheet-gw`. `grant` sits at the middle of that link.
- `sheet-grpc` at (5.5, 1.5), `sheet-tls` at (5.5, 2.5), each 1.5 by 0.8, right of `sheet-gw`. `l-grpc-gw` and `l-tls-gw` are short links to the right edge of `sheet-gw`.
- `programmed` at the top right of `sheet-gw`. `accepted` at the middle of `l-route-gw`.

## Steps

"Empty" means the sheet is drawn as a ghost outline with no sticker. "Hidden" means not drawn. "Always" means drawn at every step, in its resting state.

| step | owner chips | `sheet-class`, `ctrl` | `sheet-gw`, `proxy` | `sheet-route` | backend side: `client`, `svc-web`, `svc-canary`, Pods | `ns-2`, `grant` | `sheet-grpc`, `sheet-tls` | counts |
|---|---|---|---|---|---|---|---|---|
| `three-roles` | three chips drawn, each beside its sheet | `sheet-class` empty; `ctrl` hidden | `sheet-gw` empty; `proxy` hidden; no `l-class-gw` | empty; no `l-route-gw` | always: `edge` drawn, `client` outside, Services with their Pods, selector links; no request arrows, no beads | hidden | hidden | routes 0, % to canary 0 |
| `add-on` | as before | `sheet-class` filled (`gatewayClass`); `ctrl` drawn (`controller`) | as before | as before | as before | hidden | hidden | 0, 0 |
| `gateway` | as before | as before | `sheet-gw` filled (`gateway`) with `l-class-gw`; `proxy` drawn in the doorway; `programmed` shown | as before | as before | hidden | hidden | 0, 0 |
| `route` | as before | as before | as before | `sheet-route` filled (`httpRoute`) with `l-route-gw`; `accepted` shown | as before | hidden | hidden | routes 1, 0 |
| `weights` | as before | as before | as before | as before | `l-client-proxy`, `l-proxy-web` (`weight90`), `l-proxy-canary` (`weight10`) drawn; ten beads have run: nine ended at `svc-web`, one at `svc-canary`, then they are gone | hidden | hidden | 1, 10 |
| `across` | as before | as before | as before | as before | as `weights`, beads gone | `ns-2` drawn with `sheet-route-2` and `l-ns2-gw`; `grant` on the link | hidden | 1, 10 |
| `beyond-http` | as before | as before | as before | as before | as `weights` | as `across` | both drawn with `l-grpc-gw`, `l-tls-gw` | 1, 10 |
| `recap` | as `beyond-http` | as `beyond-http` | as `beyond-http` | as `beyond-http` | as `beyond-http` | as `beyond-http` | as `beyond-http` | 1, 10 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms. Beats that overlap are named; the rest run in order.

### `three-roles` -> `add-on`

1. `stamp` `sheet-class`: the filled sheet stamps onto its empty outline, and `gatewayClass` appears on it (400 ms).
2. `enter` `ctrl`: the controller block drops in behind the sheet (940 ms), after beat 1 and a 120 ms gap. Total about 1460 ms.

### `add-on` -> `gateway`

1. `stamp` `sheet-gw`: the Gateway sheet stamps onto its outline (400 ms). `show` `l-class-gw` starts together with it (560 ms): the link up to the class sheet.
2. `enter` `proxy`: the proxy drops into the doorway (940 ms), after beat 1 ends and a 120 ms gap.
3. `show` `programmed`: the mark appears on the Gateway sheet (560 ms), after beat 2 and a 120 ms gap. Total about 2200 ms.

### `gateway` -> `route`

1. `stamp` `sheet-route`: the route sheet stamps onto its outline (400 ms).
2. `show` `l-route-gw`: the link snaps up from the route sheet to the Gateway sheet (560 ms), after beat 1 and a 120 ms gap.
3. `show` `accepted`: the mark appears on the link (560 ms), after beat 2 and a 120 ms gap. Total about 2200 ms.

### `route` -> `weights`

1. `show` `l-client-proxy`, `l-proxy-web`, `l-proxy-canary`: the three arrows appear, with `weight90` and `weight10` on the last two (560 ms, together).
2. `move` `req-1` .. `req-10`: each bead leaves `client`, passes through `proxy` and ends at a Service (820 ms each). `req-1` to `req-6` and `req-8` to `req-10` end at `svc-web`; `req-7` ends at `svc-canary`. Each bead starts 150 ms after the one before it, so they overlap. The first starts after beat 1 and a 120 ms gap; the last ends about 2170 ms after the first starts.
3. `pulse` `svc-web`, `pulse` `svc-canary`: both Services pulse once (560 ms, together), after the last bead lands and a 120 ms gap. Total about 3500 ms.

### `weights` -> `across`

1. `enter` `ns-2`: the second namespace drops in (940 ms). `show` `sheet-route-2` starts together with it (560 ms).
2. `show` `l-ns2-gw`: the link runs from the new route sheet to the Gateway sheet (560 ms), after beat 1 and a 120 ms gap.
3. `stamp` `grant`: the handshake mark stamps onto the link (400 ms), after beat 2 and a 120 ms gap. Total about 2140 ms.

### `across` -> `beyond-http`

1. `enter` `sheet-grpc`: the gRPC route sheet drops in (940 ms).
2. `enter` `sheet-tls`: the TLS route sheet drops in (940 ms). It starts 300 ms after beat 1 starts, so the two overlap.
3. `show` `l-grpc-gw`, `show` `l-tls-gw`: both links appear (560 ms, together), after beat 2 ends and a 120 ms gap. Total about 1920 ms.

### `beyond-http` -> `recap`

1. `pulse` `sheet-class`: the class sheet pulses (560 ms).
2. `pulse` `sheet-gw`: the Gateway sheet pulses (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `sheet-route`: the route sheet pulses (560 ms), after beat 2 and a 120 ms gap. Total about 1920 ms.

## Counts and labels

Counts on the stage: `attached` ("Routes attached to the Gateway", short "routes"), limit 1; it reads 0 until step `route` and 1 from then on. `canary` ("Share sent to the canary", short "% to canary"), limit 100; it reads 0 until step `weights` and 10 from then on.

Scene labels: `edge` "cluster edge", `provider` "infrastructure provider", `operator` "cluster operator", `developer` "application developer", `gatewayClass` "GatewayClass eg", `gateway` "Gateway shop", `httpRoute` "HTTPRoute web", `controller` "Gateway controller", `proxy` "proxy", `programmed` "Programmed", `accepted` "Accepted", `svcWeb` "Service web", `svcCanary` "Service web-canary", `weight90` "weight 90", `weight10` "weight 10", `client` "client", `ns2` "second namespace", `grant` "both sides agree", `grpcRoute` "GRPCRoute", `tlsRoute` "TLSRoute".

## Must not show

- An Ingress object, or the `ing` icon (lesson 7.1 covers it).
- The Gateway sheet carrying traffic: requests go through the proxy, and no bead or arrow touches a sheet.
- Weights on Pods: `weight90` and `weight10` sit on the arrows to the Services, never on a Pod.
- A vendor logo, or the name of an implementation, anywhere in the scene.

## Reduced motion and small screens

- With reduced motion each step shows its final state at once. Each still shows which sheets are filled in and linked: step `add-on` the filled class sheet, `gateway` the Gateway sheet linked to it, `route` the route sheet linked to the Gateway. From step `weights` the arrows show weight 90 and weight 10 and the Services carry the result, and the stage count reads 10 for the canary. Step `across` shows the second namespace with its linked sheet and the handshake mark; `beyond-http` shows the two extra sheets linked.
- With numbered markers in place of stickers, markers go on the three owner chips, the three sheets, `ctrl`, `proxy`, `client`, both Services, `ns-2`, `grant`, both extra sheets and the two weight arrows. The caption list names which sheets are filled in and linked at each step and, from step `weights`, the canary share, so nothing depends on sticker text.
