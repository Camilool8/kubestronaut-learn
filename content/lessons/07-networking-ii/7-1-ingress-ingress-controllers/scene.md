# Scene brief: 7.1 Ingress and Ingress controllers

The cluster edge runs down the middle of the stage. Outside it stands one client. Inside it stand two Services, `web` and `api`, each with two Pods. Chapter 6 would give each Service its own door in the wall. This lesson builds one door for both and puts a sorter behind it. The key picture is step `nothing`: the rule sheet exists, the doorway is empty, and the request stops at the wall. The rules are data, and nothing happens until a controller arrives.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `edge` | The cluster edge: a wall down the middle of the stage, with a doorway gap in it, and a frame around everything on its right | `boundary` (NEW) | none | `edge` ("cluster edge") |
| `client` | The one client, outside the wall | `identity` chip (NEW) | none | `client` ("client") |
| `door` | The empty doorway in the wall: an outline only, in the gap | `ghost` | none | none |
| `svc-web` | The Service `web` | `network` | `svc` | `svcWeb` ("Service web") |
| `svc-api` | The Service `api` | `network` | `svc` | `svcApi` ("Service api") |
| `web-1`, `web-2` | The Pods of `web`, ready, behind `svc-web` | `pod` | `pod` | none |
| `api-1`, `api-2` | The Pods of `api`, ready, behind `svc-api` | `pod-alt` | `pod` | none |
| `ing` | The Ingress `shop`: a flat sheet with two rule rows `row-root` and `row-api`. Appears in step `rules` | `config` | `ing` | `ingress` ("Ingress shop") on the sheet; `ruleRoot` and `ruleApi` on the rows; a second sticker line `noAddress` ("no address"), replaced by `address` ("address 192.0.2.10", made up) in step `controller` |
| `proxy` | The proxy that fills the doorway: a large block, taller and wider than a Service. Appears in step `controller` | `network`, large | none | `proxy` ("Ingress controller (proxy)") |
| `class` | A small chip beside the sheet. Appears in step `controller` | `config`, small | none | `ingressClass` ("IngressClass") |
| `l-watch` | The line from `proxy` to `ing`. Appears in step `controller` | link style `selector` | none | none |
| `request-1`, `request-2` | The requests: two small envelope chips that travel | `request` chip (NEW) | none | none |
| `secret` | The Secret sheet beside the proxy. Appears in step `tls` | `config` | `secret` | `tlsSecret` ("Secret shop-tls") |
| `lock` | A small padlock on the door. Appears in step `tls` | `lock` icon on a small chip (NEW) | `lock` (NEW) | none |
| `stamp-frozen` | The "frozen" mark on `ing`, drawn as the existing rotated stamp | stamp | none | `frozen` ("frozen") |
| `note-1`, `note-2`, `note-3` | Three small notes pinned to the edge of `ing`, each in a different colour. Appear in step `frozen` | `note` chip (NEW) | none | `annotation` ("annotation"), on each |

New elements, each marked NEW above:

- NEW `boundary` (`edge`): already asked for in earlier lessons. Nothing in the vocabulary draws "inside the cluster" against "outside it".
- NEW `identity` chip (`client`): already asked for in earlier lessons. A small chip for a party that is not a Pod, here the client outside the wall.
- NEW `request` chip (`request-1`, `request-2`): a small envelope that travels. No kind is small enough or reads as a message; a Pod would say "workload".
- NEW `lock` icon and chip: a padlock on the door. No icon in `ICON_IDS` says "encrypted"; `secret` stands for the certificate Secret, not for the door.
- NEW `note` chip (`note-1` to `note-3`): a small note in its own colour, one hue each. Every existing kind has one fixed hue per role, and these notes must differ from one another. Colour must not carry the meaning alone: each note has the `annotation` sticker.
- `proxy` has no icon: `ing` is the sheet of rules, and the `svc` icon would say it is a Service. It uses the `network` kind because it receives traffic. If the person who draws the scene wants an icon, it is a new one.
- `l-watch` uses the existing `selector` style (dashed). It is the nearest existing line; no new style is asked for.
- The "frozen" mark reuses the existing rotated stamp used for a retired ReplicaSet in lesson 4.4.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 7.6 tiles, so it fits a phone.

- `edge`: the wall runs along x = 3.5 from y = 0 to y = 7.6, with the doorway gap from y = 2.8 to y = 5.0. A frame runs from the wall to (12.0, 0) and (12.0, 7.6), around everything on the right.
- `client`: at (0.3, 3.4), size 1.8 by 1.2. Sticker above. Outside the wall.
- `door`: at (3.2, 2.8), size 0.8 by 2.2, in the gap.
- `proxy`: at (3.0, 2.8), size 1.4 by 2.2, standing in the doorway over `door` (`door` is hidden once `proxy` is there).
- `lock`: at (3.6, 2.3), size 0.5 by 0.5, on top of the wall above the doorway.
- `ing`: at (5.0, 0.3), size 2.6 by 1.6: a header and two rows of 0.5. Sticker on the header; the address line under it.
- `note-1`, `note-2`, `note-3`: at (7.3, 0.3), (7.3, 0.9), (7.3, 1.5), each 0.9 by 0.5, overlapping the right edge of `ing`.
- `class`: at (4.8, 2.1), size 1.3 by 0.5, under `ing`, left of `svc-web`.
- `svc-web`: at (6.2, 2.8), size 1.8 by 1.2. `web-1` at (9.0, 2.6) and `web-2` at (10.4, 2.6), each 1.0 by 1.0.
- `svc-api`: at (6.2, 5.0), size 1.8 by 1.2. `api-1` at (9.0, 4.8) and `api-2` at (10.4, 4.8), each 1.0 by 1.0.
- `secret`: at (4.8, 6.5), size 1.6 by 0.9, below the proxy, inside the frame.
- `request-1`, `request-2`: each 0.5 by 0.35. They start at (2.3, 3.7) and (2.3, 4.2), in front of `client`. In step `nothing` `request-1` stops at (3.0, 3.7), in front of the wall.
- Traffic outlines (the existing dashed orange outline): from step `controller`, under `svc-web`, `web-1`, `web-2`, `svc-api`, `api-1` and `api-2`.
- Links: `l-watch` runs from the top of `proxy` to the left edge of `ing`.

## Steps

"hidden" means not drawn. The address is made up.

| step | `edge`, `door`, `client` | `ing`, `stamp-frozen`, `note-*` | `proxy`, `class`, `l-watch` | `request-*` | `svc-*`, Pods, outlines | `secret`, `lock` | count |
|---|---|---|---|---|---|---|---|
| `one-door` | `edge` drawn; `door` drawn empty; `client` drawn | hidden | hidden | hidden | both Services and four ready Pods; no outlines | hidden | reachable 0 |
| `rules` | as `one-door` | `ing` drawn with both rows and the `noAddress` line | hidden | hidden | as `one-door` | hidden | reachable 0 |
| `nothing` | as `rules` | as `rules` | hidden | `request-1` at the wall, in front of `door`; `request-2` hidden | as `one-door` | hidden | reachable 0 |
| `controller` | `door` hidden (the proxy stands in it) | `ing` with the `address` line in place of `noAddress` | `proxy` in the doorway, `class` beside the sheet, `l-watch` drawn | hidden | both Services and four Pods, with outlines | hidden | reachable 2 |
| `routed` | as `controller` | as `controller` | as `controller` | `request-1` on `web-1`; `request-2` on `api-1` | as `controller` | hidden | reachable 2 |
| `tls` | as `controller` | as `controller` | as `controller` | as `routed` | as `controller` | `secret` drawn; `lock` on the door | reachable 2 |
| `frozen` | as `controller` | `stamp-frozen` on `ing`; `note-1` to `note-3` pinned to it | as `controller` | as `routed` | as `controller` | as `tls` | reachable 2 |
| `recap` | as `controller` | as `frozen` | as `controller` | as `routed` | as `controller` | as `tls` | reachable 2 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms. A `hop` rises and lands where it started, so a request that travels uses `move`.

### `one-door` -> `rules`

1. `enter` `ing`: the rule sheet drops in at the edge (940 ms).
2. `show` `row-root`: the first row appears (560 ms), after beat 1 and a 120 ms gap.
3. `show` `row-api`: the second row appears (560 ms), after beat 2 and a 120 ms gap. Total about 2300 ms.

### `rules` -> `nothing`

1. `show` `request-1`: the request appears in front of `client` (560 ms).
2. `move` `request-1`: it travels to the wall, in front of the empty doorway (820 ms), after beat 1 and a 120 ms gap.
3. `shake` `request-1`: it shakes and stays, because nothing stands in the doorway (480 ms), after beat 2 and a 120 ms gap. Total about 2100 ms.

### `nothing` -> `controller`

1. `enter` `proxy`: the proxy drops into the doorway (940 ms). `hide` `door` and `hide` `request-1` start together with it (420 ms).
2. `enter` `class`: the IngressClass chip drops in beside the sheet (940 ms), after beat 1 and a 120 ms gap.
3. `show` `l-watch`: the line from the proxy to the rule sheet appears (560 ms), after beat 2 and a 120 ms gap.
4. `stamp` `ing`: the sheet's second sticker line changes from `noAddress` to `address` (400 ms), after beat 3 and a 120 ms gap. `show` the traffic outlines under both Services and their Pods starts together with it (560 ms). Total about 3360 ms.

### `controller` -> `routed`

1. `show` `request-1`, `request-2`: both requests appear in front of `client`, one above the other (560 ms, together).
2. `move` `request-1`: client to `proxy` (820 ms), after beat 1 and a 120 ms gap.
3. `move` `request-1`: `proxy` to `svc-web` (820 ms), after beat 2 and a 120 ms gap. `move` `request-2` from `client` to `proxy` (820 ms) and `pulse` `proxy` (560 ms) start together with it.
4. `move` `request-1`: `svc-web` to `web-1` (820 ms), after beat 3 and a 120 ms gap. `move` `request-2` from `proxy` to `svc-api` (820 ms) starts together with it.
5. `move` `request-2`: `svc-api` to `api-1` (820 ms), after beat 4 and a 120 ms gap. Total about 4320 ms.

### `routed` -> `tls`

1. `enter` `secret`: the Secret sheet drops in beside the proxy (940 ms).
2. `show` `lock`: the lock appears on the door (560 ms), after beat 1 and a 120 ms gap. Total about 1620 ms.

### `tls` -> `frozen`

1. `stamp` `stamp-frozen`: the "frozen" mark lands on the rule sheet (400 ms).
2. `show` `note-1`, `note-2`, `note-3`: the three notes appear on the sheet (560 ms, together), after beat 1 and a 120 ms gap. Total about 1080 ms.

### `frozen` -> `recap`

No beats. The recap keeps the picture of step `frozen` unchanged.

## Counts and labels

Counts on the stage: `reachable` (Services reachable through the one address), limit 2. It reads 0 until the proxy fills the doorway and 2 from step `controller` on.

Scene labels: `edge` "cluster edge", `client` "client", `svcWeb` "Service web", `svcApi` "Service api", `ingress` "Ingress shop", `ruleRoot` "shop.example.com / → web", `ruleApi` "shop.example.com /api → api", `proxy` "Ingress controller (proxy)", `ingressClass` "IngressClass", `address` "address 192.0.2.10", `noAddress` "no address", `tlsSecret` "Secret shop-tls", `frozen` "frozen", `annotation` "annotation".

## Must not show

- The Ingress object itself carrying traffic. Requests pass through `proxy`, never through `ing`.
- A named controller's logo. The proxy block carries no brand mark, not Traefik's and not NGINX's.
- TLS passing through to the Pods. The lock sits on the door only; no lock or key on a Service or a Pod.
- A Gateway, or any Gateway API object (lesson 7.2).

## Reduced motion and small screens

- With reduced motion each step shows its final state at once. Each still must show whether the doorway holds a proxy and which Services the client can reach. Step `one-door` shows an empty doorway and no outlines: the client reaches neither Service. Step `rules` adds the rule sheet with `noAddress`, the doorway still empty. Step `nothing` adds the request in front of the wall. Step `controller` shows the proxy in the doorway, the `address` line and the outlines under both Services: the client reaches both. Step `routed` shows the two requests resting on `web-1` and `api-1`. Step `tls` adds the Secret and the lock. Steps `frozen` and `recap` add the frozen mark and the notes.
- With numbered markers in place of stickers, markers go on `edge`, `client`, `svc-web`, `svc-api`, `ing`, `proxy`, `class`, `secret` and each `note`. The caption list says at every step whether the doorway is empty or holds the proxy, whether the sheet shows `noAddress` or `address`, and which Services the client reaches, so nothing depends on sticker text, outline or colour.
