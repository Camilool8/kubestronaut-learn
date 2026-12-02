# Scene brief: 6.4 DNS and CoreDNS

The stage shows the journey of one question, "where is web?", not the request that follows. Three things stay on stage once they have appeared: the Pod's resolver file, the DNS Service and the CoreDNS Pods with their Corefile.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `ns-shop` | Plot of ground for namespace `shop`. Holds `client` and `svc-web` | NEW `namespace` | `ns` | `nsShop` ("Namespace shop") |
| `ns-tools` | Plot of ground for namespace `tools`. Holds `client-2`. Appears at step `other-namespace` | NEW `namespace` | `ns` | `nsTools` ("Namespace tools") |
| `client` | The client Pod, in `shop`. Opens to show `resolv-sheet` | `pod-alt` | `pod` | `client` ("Pod client") |
| `resolv-sheet` | The client's resolver file: a flat sheet of three lines, opened from the client: `nameserver 10.96.0.10`, `search shop.svc.cluster.local svc.cluster.local cluster.local`, `options ndots:5` (the address is made up) | `config` | `cm` | none. The three lines are fixed text drawn on the sheet; the label list has no keys for them |
| `client-2` | A second client Pod, in `tools`. Appears at step `other-namespace` and leaves at `coredns` | `pod-alt` | `pod` | `client2` ("Pod client") |
| `svc-web` | Service `web` in `shop`, with a name plate next to its address | `network` | `svc` | `svcWeb` ("Service web"); the plate is `plate` ("web.shop.svc.cluster.local") |
| `svc-dns` | The DNS Service. At steps 1 to 3 it is the DNS block at the side of the stage | `network` | `svc` | `svcDns` ("Service kube-dns") |
| `coredns-1`, `coredns-2` | The two CoreDNS Pods behind `svc-dns`. Appear at step `coredns` | `pod` | `pod` | `coredns` ("CoreDNS"), on each |
| `corefile` | The Corefile as a flat config sheet, with a block for the default server block. Line 5 lights at step `coredns` | `config` | `cm` | `corefile` ("Corefile") |
| `stub` | A second small block on the `corefile` sheet. Appears at step `change` | `config` | `cm` | `stub` ("corp.example:53 { forward . 10.0.0.53 }") |
| `boundary` | The edge of the cluster: a line along the right of the stage | NEW `boundary` | none | none |
| `upstream` | A block outside the cluster edge. Appears at step `outside` | `node` | `node` | `upstream` ("upstream resolver") |
| `question` | A small chip that hops and gains suffixes. Shows the name being asked | NEW `question chip` | none | its text is one of `qShort`, `qSuffix1`, `qNamespace`, `qOutside` |
| `answer` | A small chip that carries the address back | NEW `question chip` (same look, filled) | none | `answer` ("10.96.12.7", made up) |
| `check-1`, `check-2`, `check-3` | Three check marks: one on `resolv-sheet`, one on `svc-dns`, one on the CoreDNS Pods. Step `headless-and-debug` only | NEW `check mark` | none | none |

New kinds and icons to add:

- `namespace` (box kind): already asked for in earlier lessons; a low plot of ground that other blocks stand on. No existing kind fits: `node` is a machine, and a namespace is not.
- `boundary`: already asked for in earlier lessons; the cluster edge. No existing link style or kind draws an edge.
- `question chip`: NEW. A small flat chip that carries text and can hop. No existing kind fits: the kinds are objects, not a message in transit.
- `check mark`: NEW. A tick that says "checked". No marker in the vocabulary means a passed check.

## Layout

Scene about 13 by 9 tiles. x runs right, y runs down, from the top left. Sizes are width by depth.

- `ns-shop`: at (0, 0), 5 by 4. Holds `client` at (1, 1), 1 by 1, and `svc-web` at (3, 1), 1.5 by 1. `resolv-sheet` opens at (1, 2.3), 2.5 by 1, in front of `client`.
- `ns-tools`: at (0, 6), 5 by 3. Holds `client-2` at (1, 7), 1 by 1.
- `svc-dns`: at (6, 1.5), 2 by 1.
- `coredns-1` at (8.7, 0.5) and `coredns-2` at (8.7, 2.7), each 1 by 1.
- `corefile`: at (6, 4.5), 3 by 2.5. `stub` sits on it at (6.3, 6.2), 2.4 by 0.6.
- `boundary`: a line at x = 11, from y = 0 to y = 9.
- `upstream`: at (11.6, 3), 1.2 by 1, outside the boundary.
- `check-1` on `resolv-sheet` at (3.2, 2.3); `check-2` on `svc-dns` at (7.2, 1.5); `check-3` between the CoreDNS Pods at (9.4, 1.8), each 0.5 by 0.5.

Links: a `selector` link from `svc-dns` to `coredns-1` and `coredns-2`. `corefile` has a `mount` link to the CoreDNS Pods. The `question` chip travels along these paths and has no link of its own.

## Steps

| step | ns-shop, client | resolv-sheet | svc-web | svc-dns | ns-tools, client-2 | coredns-1/2, corefile | upstream, boundary | question, answer | checks |
|---|---|---|---|---|---|---|---|---|---|
| `names` | Visible. Client shut | Hidden | Visible, plate `web.shop.svc.cluster.local` next to its address | Visible, `svcDns` | Hidden | Hidden | Hidden | Hidden | Hidden |
| `resolv` | Visible. Client open | Visible, three lines | Visible, plate | Visible | Hidden | Hidden | Hidden | `question` reads `qSuffix1`; `answer` comes back with it | Hidden |
| `other-namespace` | Visible. Client shut; sheet dimmed | Dimmed | Visible, plate | Visible | Visible. At `client-2`: `qNamespace` with `answer` | Hidden | Hidden | At `client-2`: `qNamespace` and `answer` | Hidden |
| `coredns` | Visible | Dimmed | Visible | Visible | Hidden | Visible. Line 5 of `corefile` lit | `upstream`, `boundary` hidden | Hidden | Hidden |
| `outside` | Visible | Visible | Hidden | Visible | Hidden | Visible, lines 9 and 10 lit | `upstream` and `boundary` visible | `question` reads `qOutside`; `answer` back at the client | Hidden |
| `change` | Visible | Dimmed | Hidden | Visible | Hidden | Visible, `stub` added and lit | Visible | An unlabelled `question` rests at `stub` | Hidden |
| `headless-and-debug` | Visible | Visible | Hidden | Visible | Hidden | Visible | Visible | Hidden | `check-1`, `check-2`, `check-3` visible |
| `recap` | Visible | Visible | Hidden | Visible | Hidden | Visible, `stub` kept | Visible | Hidden | Hidden |

## Motion

Beats run in order, 120 ms apart, unless a line says they overlap.

### `names` -> `resolv`

1. `show` `resolv-sheet`: the client opens and its three-line file appears (560 ms).
2. `show` `question`: the chip appears at the client reading `qShort` (560 ms).
3. `hop` `question`: it gains the first suffix and reads `qSuffix1` (420 ms).
4. `move` `question`: it travels to `svc-dns` (820 ms).
5. `show` `answer`: the answer chip appears at `svc-dns` (560 ms).
6. `move` `question`: it travels back to the client carrying `answer` (820 ms).

Total about 4340 ms.

### `resolv` -> `other-namespace`

1. `hide` `question` and `answer`: both leave the client (420 ms).
2. `dim` `resolv-sheet`: the first client's file steps back (420 ms). Starts with beat 1.
3. `enter` `ns-tools`: the second plot drops in (940 ms).
4. `enter` `client-2`: it drops in on the plot (940 ms). Starts 470 ms after beat 3 starts (overlaps it).
5. `show` `question`: reads `qShort` at `client-2` (560 ms).
6. `move` `question`: to `svc-dns` (820 ms).
7. `shake` `question`: no answer comes back (480 ms).
8. `hop` `question`: it gains the namespace and reads `qNamespace` (420 ms).
9. `move` `question`: to `svc-dns` again (820 ms).
10. `show` `answer`: the answer appears (560 ms).
11. `move` `question`: back to `client-2` carrying `answer` (820 ms).

Total about 7300 ms.

### `other-namespace` -> `coredns`

1. `hide` `client-2`, `ns-tools`, `question` and `answer`: the second plot leaves (420 ms).
2. `enter` `coredns-1`: it drops in behind `svc-dns` (940 ms).
3. `enter` `coredns-2`: it drops in (940 ms). Starts 470 ms after beat 2 starts (overlaps it).
4. `show` `corefile`: the sheet appears beside them (560 ms).
5. `pulse` `corefile`: line 5 lights (560 ms).

Total about 2870 ms.

### `coredns` -> `outside`

1. `show` `question`: reads `qOutside` at the client (560 ms).
2. `move` `question`: to `svc-dns` (820 ms).
3. `move` `question`: to `coredns-1` (820 ms).
4. `show` `boundary` and `upstream`: the cluster edge and the resolver outside it (560 ms).
5. `pulse` `corefile`: lines 9 and 10 light (560 ms). Starts with beat 4.
6. `shake` `question`: at `coredns-1`, three times, once for each search entry on the resolver sheet: refused (900 ms).
7. `move` `question`: leaves through `forward` to `upstream` (820 ms).
8. `show` `answer`: appears at `upstream` (560 ms).
9. `move` `answer`: travels back along the same path to the client (820 ms).

Total about 6300 ms; beat 5 overlaps beat 4 and adds nothing.

### `outside` -> `change`

1. `hide` `question` and `answer`: both leave (420 ms).
2. `dim` `resolv-sheet` (420 ms). Starts with beat 1.
3. `pulse` `corefile`: the sheet pulses (560 ms).
4. `show` `stub`: the second small block appears on the sheet (560 ms).
5. `show` `question`: an unlabelled chip appears at the client (560 ms).
6. `move` `question`: to `svc-dns` (820 ms).
7. `move` `question`: to `coredns-1` (820 ms).
8. `move` `question`: along a new branch to `stub` (820 ms).
9. `pulse` `stub`: the new block answers (560 ms).

Total about 5960 ms.

### `change` -> `headless-and-debug`

1. `hide` `question`: the chip leaves (420 ms).
2. `undim` `resolv-sheet` (420 ms). Starts with beat 1.
3. `stamp` `check-1` on `resolv-sheet` (400 ms).
4. `stamp` `check-2` on `svc-dns` (400 ms).
5. `stamp` `check-3` on the CoreDNS Pods (400 ms).

Total about 1980 ms.

### `headless-and-debug` -> `recap`

The blueprint gives no motion for this move; this is the least that works.

1. `hide` `check-1`, `check-2` and `check-3` (420 ms). They start together. Nothing else moves.

Total 420 ms.

## Counts and labels

No counts on the stage. The number of names tried was dropped because no page or cluster run settled it.

Scene labels: `client` "Pod client", `client2` "Pod client", `nsShop` "Namespace shop", `nsTools` "Namespace tools", `svcWeb` "Service web", `plate` "web.shop.svc.cluster.local", `svcDns` "Service kube-dns", `coredns` "CoreDNS", `corefile` "Corefile", `upstream` "upstream resolver", `qShort` "web?", `qSuffix1` "web.shop.svc.cluster.local?", `qNamespace` "web.shop?", `qOutside` "example.com?", `answer` "10.96.12.7", `stub` "corp.example:53 { forward . 10.0.0.53 }".

Gap: step `change` needs a chip that reads `corp.example?`, and the label list has no key for it. Add one or keep the unlabelled chip.

## Must not show

- The web request itself: only the question and its answer.
- CoreDNS storing records in a file.
- Namespaces drawn as firewalls: the plots have no walls and no gate.
- Real public IP addresses: the addresses (`10.96.0.10`, `10.96.12.7`, `10.0.0.53`) are made up.

## Reduced motion and small screens

- With reduced motion each step shows its final state at once, and each still shows the name being asked. `names`: no question. `resolv`: the chip reads `web.shop.svc.cluster.local?` with the answer. `other-namespace`: `web.shop?` with the answer at `client-2`. `outside`: `example.com?` with the answer. `change`: the chip at `stub`.
- With numbered markers in place of stickers, markers go on `client`, `resolv-sheet`, `svc-web`, `svc-dns`, `coredns-1`, `corefile`, `stub`, `upstream` and `question`. The caption list gives the text of the chip at every step, so nothing depends on sticker text.
