# Scene brief: 18.6 Event-driven architectures

Lesson 18.1's shop, orders and payments come back with a new notifier service, first joined by request lines, then by a noticeboard in the middle, then each with a small sidecar. No Kubernetes API object is drawn except as a diagram of Knative Eventing at `on-kubernetes`.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `s-shop` | the shop service | `pod` | `pod` | "shop" (`shop`) |
| `s-orders` | the orders service | `pod` | `pod` | "orders" (`orders`) |
| `s-pay` | the payments service | `pod` | `pod` | "payments" (`payments`) |
| `s-notify` | the notifier service | `pod` | `pod` | "notifier" (`notifier`) |
| `s-fraud` | the fraud-check service, new at `decoupled` | `pod-alt` | `pod` | "fraud-check" (`fraudCheck`) |
| `lines` | three solid request links, shop to orders, orders to payments, payments to notifier | link style `mount` (solid) | none | "request" (`request`) on the first; "waiting" (`waiting`) on each blocked service |
| `board` | the noticeboard in the middle of the stage | NEW `noticeboard` | none | "broker" (`broker`) from `event` on; "subscriber" (`subscriber`) on a reader at `event` |
| `note` | one note on the board, with a header of four fields at `cloudevents` | `config` | none | "order placed" (`orderPlaced`); header cells "id" (`id`), "source" (`source`), "type" (`type`), "specversion" (`specversion`) |
| `pile` | stacked notes waiting at the notifier | `config`, stacked | none | "waiting notes" (`pile`); at `costs` the duplicate carries "same id, ignored" (`duplicate`) and the swapped pair "swapped order" (`outOfOrder`) |
| `source` | the event source feeding the board | `controller` | none | "source" (`eventSource`) |
| `triggers` | three cards, each with a filter, pointing to three services | `config` | none | "trigger" (`trigger`), with a filter sticker "filter" (`filter`) on each; "sink" (`sink`) on the services they point to |
| `sidecars` | a small container beside each of the five services | `container` | none | "runtime sidecar" (`runtimeSidecar`) on the group; "publish" (`publish`) on one |
| `board-b` | a second board, a different kind from `board` | NEW `noticeboard` | none | "a different broker" (`anyBroker`) |

NEW kind `noticeboard`: a shared surface in the middle of the stage where notes are pinned and several readers pick them up. Nothing in the vocabulary fits. `network` sends traffic to Pods and reads as a Service, which is a different idea (one address in front of Pods). `storage` means data beyond a Pod's life. `config` is a settings card. If the engine prefers, reuse the queue of lesson 11.2 instead of a new kind. The two boards must look alike but not identical, so `board-b` reads as "a different broker" without a product logo.

No new icons are needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12.1 by 8 tiles, so it fits a phone.

- Service row at y 5.6, each 1.6 by 1.4: `s-shop` (0.3, 5.6), `s-orders` (3.3, 5.6), `s-pay` (6.3, 5.6), `s-notify` (9.3, 5.6). The gaps of 1.4 tiles hold the request lines.
- `lines`: three straight lines in the gaps, from the right edge of one service to the left edge of the next, at y 6.3.
- `board`: 8.6 by 1.4 at (1.6, 3.2), low, between the stage's top and the service row. `board-b`: same size and place.
- `note`: 1.0 by 0.7, pinned at (2.0, 3.5) on the board near `s-orders`; with its header it grows to 1.0 by 1.0.
- `pile`: three stacked notes, 0.8 by 0.6, at (9.4, 4.4), in front of the board above `s-notify`.
- `s-fraud`: 1.6 by 1.4 at (9.3, 0.6), above the board's right end, with a short selector link down to the board.
- `source`: 1.4 by 1.0 at (0.3, 1.0), with a link to the board's left end.
- `triggers`: three cards, each 1.2 by 0.6, at y 4.6 above `s-shop`, `s-pay` and `s-notify`, x = service x + 0.2, each with a short link down to its service.
- `sidecars`: five small containers, 0.9 by 0.7, to the right of each service at (service x + 1.9, 5.7), and for `s-fraud` at (11.2, 0.9).
- Links run: request lines between the row at `calls`; reader links from the board to each reader as notes are picked up; selector links for the source and the triggers at `on-kubernetes`.

## Steps

| step | services | lines | board and note | pile | s-fraud | source, triggers | sidecars, board-b |
|---|---|---|---|---|---|---|---|
| `calls` | four in a row, `s-notify` stalled (hollow, dashed ring), the other three marked "waiting" | three solid lines, a request running down and the reply back | hidden | hidden | hidden | hidden | hidden |
| `event` | four, all ready, none waiting | hidden | board visible, "broker"; note pinned by `s-orders`; three readers (`s-shop`, `s-pay`, `s-notify`) each hold a copy, one has "subscriber" | hidden | hidden | hidden | hidden |
| `decoupled` | `s-notify` red, then ready again | hidden | board, note | notes stack beside `s-notify`, then drain | enters, joins the board | hidden | hidden |
| `costs` | four plus `s-fraud`, all ready | hidden | board, note | a duplicate note at one reader labelled "same id, ignored"; two notes crossed, labelled "swapped order" | present | hidden | hidden |
| `cloudevents` | same | hidden | note with a four-field header above its body | hidden | present | hidden | hidden |
| `on-kubernetes` | same, `s-notify` at zero Pods (ghost outline) until a note arrives, then ready | hidden | board labelled "broker", note | hidden | present | source feeds board; three trigger cards with filters point to three services | hidden |
| `portable` | same | hidden | board hidden; note on `board-b` | hidden | present | hidden | five sidecars; services link only to them; `board-b` "a different broker" behind |
| `recap` | same | hidden | `board-b`, note | hidden | present | hidden | same |

## Motion

Every move is well under 8000 ms.

### `calls` -> `event`

1. `hide` `lines`: the three request lines fade out. 420 ms.
2. `enter` `board`: the noticeboard drops into the middle. 940 ms.
3. `show` `note`: orders pins the note "order placed". 560 ms.
4. `move` `note`: the note settles on the board. 820 ms, overlapping beat 3's last half.
5. `pulse` `s-shop`, `s-pay`, `s-notify`: the three readers each pick up a copy, together. 560 ms. The blocked marks leave at this beat.

Total: 420 + 120 + 940 + 120 + 560 + 120 + 820 + 120 + 560 = 3780 ms (beat 4 starts with beat 3's second half, so the real total is a little shorter).

### `event` -> `decoupled`

1. `shake` `s-notify`: the notifier fails and turns red. 480 ms.
2. `show` `pile`: the notes start to stack beside it. 560 ms.
3. `pulse` `pile`: the stack grows. 560 ms. At the same time `pulse` `s-pay` shows the others carrying on. 560 ms.
4. `ready` `s-notify`: the notifier returns. 520 ms.
5. `hide` `pile`: the pile drains. 420 ms.
6. `enter` `s-fraud`: the fraud-check service arrives. 940 ms.
7. `pulse` `board`: it reads the same note, and `s-orders` does not move. 560 ms.

Total: 480 + 120 + 560 + 120 + 560 + 120 + 520 + 120 + 420 + 120 + 940 + 120 + 560 = 4760 ms.

### `decoupled` -> `costs`

1. `show` `note`: a second copy of the same note appears. 560 ms.
2. `move` `note`: it travels to one reader. 820 ms.
3. `shake` `s-pay`: the reader recognises the id and ignores the repeat. 480 ms.
4. `move` `pile`: two notes cross and arrive in swapped order. 820 ms.

Total: 560 + 120 + 820 + 120 + 480 + 120 + 820 = 3040 ms.

### `costs` -> `cloudevents`

1. `stamp` `note`: the four-field header is stamped above the note's body. 400 ms.
2. `pulse` `note`: the note pulses once. 560 ms.

Total: 400 + 120 + 560 = 1080 ms.

### `cloudevents` -> `on-kubernetes`

1. `pulse` `board`: the board is relabelled "broker". 560 ms.
2. `enter` `source`: the source drops in and feeds the board. 940 ms.
3. `enter` `triggers`: the three trigger cards drop in, starting halfway through beat 2 (470 ms after it starts). 940 ms.
4. `ready` `s-notify`: the notifier, at zero Pods, wakes as a note arrives. 520 ms.

Total: 560 + 120 + 470 + 940 + 120 + 520 = about 2730 ms.

### `on-kubernetes` -> `portable`

1. `enter` `sidecars`: a small sidecar appears beside each service. 940 ms.
2. `hide` `board`: the board fades out. 420 ms.
3. `enter` `board-b`: a different board drops in at the same place, starting with beat 2. 940 ms.
4. `pulse` `board-b`: nothing else on the stage changes. 560 ms.

Total: 940 + 120 + 940 + 120 + 560 = 2680 ms (beat 3 overlaps beat 2).

### `portable` -> `recap`

1. `pulse` `board-b`: the board. 560 ms.
2. `pulse` `sidecars`: the sidecars, together. 560 ms.

Total: 560 + 120 + 560 = 1240 ms.

## Counts and labels

Counts on the stage:

- `waiting`, "blocked" (max 3): services blocked waiting on another, 3 at `calls`, 0 after.
- `readers`, "reactors" (max 3): services that react to one event, 0 at `calls`, 3 after.

`s-fraud` joins as a fourth reader at `decoupled`. The `readers` count stays at 3: it counts the services that reacted to the first event, and `s-fraud` is drawn as the newcomer that shows a reader can be added later.

Scene labels: `shop`, `orders`, `payments`, `notifier`, `fraudCheck`, `request`, `waiting`, `orderPlaced`, `broker`, `subscriber`, `pile`, `duplicate`, `outOfOrder`, `id`, `source`, `type`, `specversion`, `eventSource`, `trigger`, `filter`, `sink`, `runtimeSidecar`, `publish`, `anyBroker`.

## Must not show

- The producer waiting for a consumer.
- An event addressed to a named service.
- A product logo on the board.

## Reduced motion and small screens

Each step still shows the services, the board with its notes and who is blocked. At `calls`, four services in a row with the last stalled and the three before it marked waiting. At `event`, the board with one note and three readers, none waiting. At `decoupled`, the notifier red with its pile, then back, and the new fraud-check at the board. At `costs`, a duplicate ignored, and a swapped pair. At `cloudevents`, the note with its four-field header. At `on-kubernetes`, the source, the broker, three triggers and a service at zero Pods. At `portable`, a sidecar by each service and a different board. Numbered markers in place of stickers keep the order: 1 request, 2 broker, 3 pile, 4 duplicate, 5 header, 6 trigger, 7 sidecar.
