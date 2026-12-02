# Scene brief: 7.3 TLS at the edge with cert-manager

One certificate, `shop.example.com`, and a calendar bar for its life along the bottom of the stage. Above the bar are the door from the last two lessons and the Secret it reads. A person tends the bar first and forgets. A controller tends it second and renews by itself. The reader counts days left.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `door` | The cluster's entry point (the Ingress or Gateway of 7.1 and 7.2), standing on a small edge strip. Carries `lock` and, from step 7, `tag` on its rule sheet | `network` (inside a NEW `boundary` for the cluster edge) | `ing` | `door` ("Entry point") |
| `lock` | A lock mark on the door's top face. Neutral at `edge-tls`, `cert-manager` and `issuer`; red at `by-hand`; green from `certificate` | NEW `lock mark` | none | none |
| `secret` | The Secret the door reads. Two rows | `config` | `secret` | `secret` ("Secret shop-tls"), rows `tlsCrt` ("tls.crt") and `tlsKey` ("tls.key") |
| `bar` | A long low platform along the bottom: the certificate's life. Three ticks | NEW `boundary` strip | none | labels `issued` (left end), `renew` (at two thirds), `expires` (right end) |
| `marker` | A small block that rides on `bar`: the day today | NEW `marker` | none | none |
| `person` | A person chip. Arrives at `by-hand`, too late | NEW `identity` chip | none | `person` ("person") |
| `cm` | The cert-manager controller. Enters at `cert-manager` | `controller` | `cm` | `certManager` ("cert-manager") |
| `sheet-issuer` | First sheet. Empty at `cert-manager`; filled at `issuer` | `config` | `cm` | `issuer` ("Issuer lab-issuer"), sub-line `selfSigned` ("self-signed") |
| `sheet-cert` | Second sheet. Empty at `cert-manager`; filled at `certificate`. Also the sheet the annotation points to at `annotation` | `config` | `cm` | `certificate` ("Certificate shop"); a small `ready` ("ready") mark from `certificate` |
| `ghost-acme` | Dashed outline of a third sheet beside `sheet-issuer`. Appears at `issuer` | `ghost` | none | `acme` ("ACME issuer") |
| `tag` | A small note on the door's rule sheet. Appears at `annotation` | NEW `note tag` | none | `annotation` ("cert-manager.io/cluster-issuer") |

New kinds and icons to add:

- `boundary`: already asked for in earlier lessons; the cluster edge the door stands on. Reuse that name.
- `boundary` strip (the bar): NEW. A long low strip with three ticks and a rider. `node` is a machine and `set` holds Pods; nothing in the vocabulary is a timeline.
- `marker`: NEW. A small block that slides along a strip. No existing kind is a pointer on a scale.
- `identity`: already asked for in earlier lessons; reused here for the `person` chip.
- `lock mark`: NEW. A padlock on a block's top face that can be neutral, red or green. No marker in the vocabulary carries a pass or fail state on a solid block. It is paired with a shape (open or closed shackle) so colour is not the only signal.
- `note tag`: NEW. A small flat tag that sits on another block. The existing kinds are objects, and a tag is a note about one.

The door's rule sheet is not in the blueprint's actor list. Treat it as a flat sheet on the door's top face that carries `tag`; it needs no actor of its own.

## Layout

Scene about 12 by 8 tiles. x runs right, y runs down, from the top left. Sizes are width by depth.

- `door`: at (0, 0), 3 by 2.5. `lock` on its top face at (1.2, 0.4), 0.6 by 0.6. `tag` on its top face at (1.6, 1.4), 1.2 by 0.5.
- `secret`: at (4, 0.5), 2.5 by 1.5.
- `cm`: at (8, 0), 2 by 1.5.
- `ghost-acme`: at (4, 2.8), 2 by 1.
- `sheet-issuer`: at (6.5, 2.8), 2 by 1.
- `sheet-cert`: at (9, 2.8), 2 by 1.
- `person`: at (0.5, 4.2), 1 by 1.
- `bar`: at (0, 6), 12 by 1. Ticks at x = 0 (`issued`), x = 8 (`renew`) and x = 12 (`expires`). `marker` rides on it, 0.5 by 0.5.

Links: a `mount` link, solid, from `secret` to `door`. An `owner` link, dotted, from `cm` to `secret`, which pulses when the controller writes it. A `selector` link, dashed, from `cm` to `sheet-issuer` and `sheet-cert` (the watch line). At `annotation` a `selector` link from `tag` to `sheet-cert`.

## Steps

| step | door, lock | secret | bar, marker | person | cm | sheet-issuer | sheet-cert | ghost-acme | tag |
|---|---|---|---|---|---|---|---|---|---|
| `edge-tls` | Visible. Lock neutral | Visible, both rows | Visible, marker at `issued`, bar full | Hidden | Hidden | Hidden | Hidden | Hidden | Hidden |
| `by-hand` | Visible. Lock red | Visible, dimmed | Marker at `expires`, bar run out | Visible, beside the bar, late | Hidden | Hidden | Hidden | Hidden | Hidden |
| `cert-manager` | Visible. Lock neutral | Hidden | Marker back at `issued`, bar full | Hidden | Visible, watch line to both sheets | Visible, empty | Visible, empty | Hidden | Hidden |
| `issuer` | Visible. Lock neutral | Hidden | Marker at `issued` | Hidden | Visible | Filled: `issuer`, `selfSigned` | Empty | Visible | Hidden |
| `certificate` | Visible. Lock green | Visible, both rows, written by `cm` | Marker at `issued` | Hidden | Visible, just pulsed | Filled | Filled, `ready` mark | Visible | Hidden |
| `renew` | Visible. Lock green | Visible, replaced | Marker went to `renew`, now back at `issued` | Hidden | Visible, just pulsed | Filled | Filled, `ready` mark | Visible | Hidden |
| `annotation` | Visible. Lock green | Visible | Marker at `issued` | Hidden | Visible | Filled | Filled, `ready` mark | Visible | Visible, with arrow to `sheet-cert` |
| `recap` | Visible. Lock green | Visible | Marker at `issued` | Hidden | Visible | Filled | Filled, `ready` mark | Visible | Hidden |

## Motion

Beats run in order, 120 ms apart, unless a line says they overlap.

### `edge-tls` -> `by-hand`

1. `move` `marker`: slides along `bar` to `expires` (820 ms).
2. `stamp` `lock`: it turns red (400 ms).
3. `dim` `secret`: the Secret steps back, as it is now out of date (420 ms), starting with beat 2 (overlaps it).
4. `enter` `person`: the chip drops in beside the bar, too late (940 ms).

Total about 2700 ms.

### `by-hand` -> `cert-manager`

1. `hide` `person` and `secret`: both leave (420 ms), starting together.
2. `move` `marker`: back to `issued` (820 ms), starting with beat 1 (overlaps it).
3. `stamp` `lock`: it returns to neutral (400 ms).
4. `enter` `cm`: the controller drops in (940 ms).
5. `show` `sheet-issuer` and `sheet-cert`, empty, with the watch line (560 ms).

Total about 3100 ms.

### `cert-manager` -> `issuer`

1. `stamp` `sheet-issuer`: the first sheet fills in (400 ms).
2. `show` `ghost-acme`: the dashed ACME sheet appears beside it (560 ms), starting with beat 1 (overlaps it).

Total about 560 ms.

### `issuer` -> `certificate`

1. `stamp` `sheet-cert`: the second sheet fills in, with its `ready` mark (400 ms).
2. `pulse` `cm`: the controller acts (560 ms).
3. `stamp` `secret`: the Secret appears, with its two rows (400 ms).
4. `stamp` `lock`: it turns green (400 ms).

Total about 2000 ms.

### `certificate` -> `renew`

1. `move` `marker`: slides along `bar` to `renew` (820 ms).
2. `pulse` `cm`: the controller acts (560 ms).
3. `stamp` `secret`: the Secret appears again, replaced (400 ms).
4. `move` `marker`: back to `issued`, the bar full again (820 ms).

Total about 2900 ms.

### `renew` -> `annotation`

1. `show` `tag`: the note appears on the door's rule sheet (560 ms).
2. `show` the `selector` link from `tag` to `sheet-cert`: the arrow (560 ms).
3. `pulse` `sheet-cert`: the sheet it points to (560 ms).

Total about 1800 ms.

### `annotation` -> `recap`

1. `hide` `tag` and its arrow (420 ms). Nothing else moves.

Total 420 ms.

## Counts and labels

Counts on the stage: `days` ("Days until the certificate expires", short "days left"), max 90 (a floor of 0 cannot be declared next to a max; see the report). It reads 90 at `edge-tls`, 0 at `by-hand`, 90 at `cert-manager`, `issuer`, `certificate`, `annotation` and `recap`, and 30 at `renew` (duration 90 days, `renewBefore` 30 days).

Scene labels: `door` "Entry point", `secret` "Secret shop-tls", `tlsCrt` "tls.crt", `tlsKey` "tls.key", `issued` "issued", `renew` "renew", `expires` "expires", `person` "person", `certManager` "cert-manager", `issuer` "Issuer lab-issuer", `selfSigned` "self-signed", `acme` "ACME issuer", `certificate` "Certificate shop", `ready` "ready", `annotation` "cert-manager.io/cluster-issuer".

## Must not show

- A browser trusting the self-signed certificate.
- The private key leaving the cluster: `tls.key` stays inside `secret`.
- Let's Encrypt as the only ACME service: the ghost sheet says "ACME issuer", with no service name.
- Real domain names other than `example.com`.

## Reduced motion and small screens

- With reduced motion each step shows its final state at once. Each still shows the lock colour, whether the Secret exists, and the days left. `edge-tls`: lock neutral, Secret there, 90. `by-hand`: lock red, Secret dimmed, 0. `cert-manager` and `issuer`: lock neutral, no Secret, 90. `certificate`: lock green, Secret there, 90. `renew`: lock green, Secret replaced, 30. `annotation` and `recap`: lock green, Secret there, 90.
- With numbered markers in place of stickers, markers go on `door`, `secret`, `bar`, `person`, `cm`, `sheet-issuer`, `sheet-cert`, `ghost-acme` and `tag`. The caption list gives the lock state, whether the Secret exists and the days left at every step, so nothing depends on sticker text or colour.
