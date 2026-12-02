# Scene brief: 5.2 Secrets

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `sec` | The Secret `db`, a flat sheet on the left with one row, `r-pw`. The row reads dots, then `czNjcjN0`, then `s3cr3t`. No padlock on it | `config` | `secret` | `secret` ("Secret db"); on `r-pw`: `rowHidden`, then `rowBase64`, then `rowPlain` |
| `api` | The API server, a block in the middle | `controller` | NEW `api` | `api` ("API server") |
| `etcd` | The store behind the API server, holding a copy of the row (`r-etcd`, always plain once drawn) | `storage` | none | `etcd` ("etcd") |
| `node` | The node, a wide low plate on the right | `node` | `node` | `node` ("Node") |
| `pod` | The Pod `app`, open, standing on the node | `pod` | `pod` | `pod` ("Pod app") |
| `c-app` | The container inside the Pod | `container` | none | none |
| `vol` | The mounted volume inside the Pod, drawn as memory | `storage` | NEW `vol` | `memory` ("memory (tmpfs)") |
| `copy` | A small copy of the row that travels from `sec` to `node` and into `c-app` | `config` | none | none |
| `eye-api`, `eye-etcd`, `eye-node`, `eye-app` | Four lamp-style eye marks, one on `api`, `etcd`, `node` and `c-app`. States: half open, open, narrowed, shuttered | NEW (`lamp`) | none | none |
| `types` | Three small config sheets `t-opaque`, `t-tls`, `t-docker`, fanned out below `sec` | `config` | `secret` | `typeOpaque`, `typeTls`, `typeDocker` |
| `shutters` | Two marks that close over `eye-etcd` (`sh-etcd`) and narrow `eye-api` (`sh-api`) | NEW (a mark over an eye) | none | `encrypted` on `sh-etcd`, `rbac` on `sh-api` |

New elements:

- NEW icon `api`: no existing icon draws the API server. Asked for in earlier lessons.
- NEW icon `vol`: `pvc`, `pv` and `sc` mean persistent storage objects. This volume is a plain directory filled from a Secret, so none of them fits. Asked for in earlier lessons.
- NEW `eyes` (the `lamp` name, already asked for): nothing in the vocabulary says "the plain value can be read here". An eye with an open, half-open or narrowed lid, so state never rests on hue alone.
- NEW `shutters`: nothing in the vocabulary says "access is limited". A lid mark that closes or narrows an eye.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 8 tiles, so it fits a phone.

- `sec`: at (0, 2.8), size 3 by 2. `r-pw` at (0.3, 3.3), size 2.4 by 0.7. Sticker above.
- `etcd`: at (4, 0.3), size 2.5 by 1.8, behind `api`. `r-etcd` at (4.3, 0.7), size 1.9 by 0.6. Sticker above.
- `api`: at (4, 3), size 2.5 by 2. Sticker below.
- `node`: at (7.5, 0.5), size 4.5 by 7. Sticker at its front edge.
- `pod`: at (8, 1.5), size 3.5 by 5.
- `c-app`: at (8.4, 2), size 1.6 by 1.6.
- `vol`: at (8.4, 4.2), size 2.8 by 1.6. Sticker below.
- `types`: `t-opaque` at (0, 5.7), `t-tls` at (1.1, 5.7), `t-docker` at (2.2, 5.7), each 1 by 1.2.
- Eyes, each 0.7 by 0.7, on the front face of its block: `eye-api` at (5.1, 4.4); `eye-etcd` at (5.1, 1.5); `eye-node` at (11, 6.4); `eye-app` at (8.7, 3).
- Shutters sit over their eye, same size and place.
- No links are drawn, except `l-mount` (mount style, from `vol` to `c-app`) from step `consume`.

## Steps

"hidden" means not drawn.

| step | `sec` | `api` and `eye-api` | `etcd` and `eye-etcd` | `node`, `pod`, `c-app`, `vol`, `copy` | `eye-node`, `eye-app` | `types` | `shutters` | counts |
|---|---|---|---|---|---|---|---|---|
| `same-shape` | sheet with `r-pw` reading `rowHidden` | `api` drawn; no eye | hidden | hidden | hidden | hidden | hidden | readable in 0 |
| `create` | `r-pw` reads `rowBase64` | `eye-api` half open | hidden | hidden | hidden | hidden | hidden | readable in 1 |
| `not-encryption` | `r-pw` reads `rowPlain` | `eye-api` fully open | hidden | hidden | hidden | hidden | hidden | readable in 1 |
| `at-rest` | as before | `eye-api` open | `etcd` drawn with `r-etcd` in clear; `eye-etcd` open | hidden | hidden | hidden | hidden | readable in 2 |
| `consume` | as before | open | open | all drawn; `vol` labelled `memory`; `copy` rests in `c-app`; `l-mount` drawn | both open | hidden | hidden | readable in 4 |
| `types` | as before | open | open | as `consume` | both open | three sheets drawn | hidden | readable in 4 |
| `close` | as before | `eye-api` narrowed by `sh-api` | `eye-etcd` shuttered by `sh-etcd` | as `consume` | both open | hidden | drawn | readable in 4 |
| `recap` | as `close` | as `close` | as `close` | as `close` | both open | hidden | as `close` | readable in 4 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560, remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near 8000 ms.

### `same-shape` -> `create`

1. `stamp` `sec`: the sheet is stamped as created, and the row text changes to `rowBase64` (400 ms).
2. `show` `eye-api`: the half-open eye appears on the API server (560 ms), after beat 1 and a 120 ms gap. Total about 1080 ms.

### `create` -> `not-encryption`

1. `pulse` `sec`: the sheet pulses (560 ms). The row text changes to `rowPlain` at the same time, as a change of text, not a cipher.
2. The eye on `api` opens fully, as a change of state, together with beat 1. Total about 560 ms.

### `not-encryption` -> `at-rest`

1. `enter` `etcd`: the store drops in behind the API server with `r-etcd` already in clear (940 ms).
2. `show` `eye-etcd`: the second eye opens on it (560 ms), after beat 1 and a 120 ms gap. Total about 1620 ms.

### `at-rest` -> `consume`

1. `enter` `node`, `pod`, `c-app`, `vol`: the node and the Pod with its container and volume drop in (940 ms). They run together. `l-mount` is drawn with them.
2. `move` `copy`: a copy of the row travels from `sec` to `node` (820 ms), after beat 1 and a 120 ms gap.
3. `show` `eye-node`: the third eye opens on the node (560 ms), after beat 2 and a 120 ms gap.
4. `move` `copy`: the copy continues into `c-app` (820 ms). It starts together with beat 3.
5. `show` `eye-app`: the fourth eye opens on the container (560 ms), after beat 4 and a 120 ms gap. Total about 3500 ms.

### `consume` -> `types`

1. `show` `types`: the three sheets fan out below the Secret, each with its type sticker (560 ms). They run together. Total about 560 ms.

### `types` -> `close`

1. `hide` `types`: the three sheets fade out (420 ms).
2. `show` `shutters`: the shutter closes over the etcd eye and the other narrows the API eye (560 ms), after beat 1 and a 120 ms gap. Total about 1100 ms.

### `close` -> `recap`

1. `pulse` `eye-app`: the container eye pulses once (560 ms). Nothing else moves. Total about 560 ms.

## Counts and labels

Counts on the stage: `readable` ("readable in", places the plain value can be read), limit 4. It reads 0, 1, 1, 2, 4, 4, 4, 4 over the eight steps.

Scene labels: `secret` "Secret db", `rowHidden` "password: ••••••", `rowBase64` "password: czNjcjN0", `rowPlain` "password: s3cr3t", `api` "API server", `etcd` "etcd", `node` "Node", `pod` "Pod app", `memory` "memory (tmpfs)", `typeOpaque` "Opaque", `typeTls` "kubernetes.io/tls", `typeDocker` "kubernetes.io/dockerconfigjson", `rbac` "RBAC", `encrypted` "encrypted". The value `s3cr3t` is an obviously made-up example.

## Must not show

- A padlock on the Secret object itself.
- Base64 drawn as a cipher: the row text changes, nothing is scrambled or unscrambled.
- The kubelet writing the value to disk.
- Real-looking credentials.

## Reduced motion and small screens

- With reduced motion each step shows its final state at once, and the count reads as in the Steps table. Step `create` shows `rowBase64` and one half-open eye. Step `not-encryption` shows `rowPlain` and one open eye. Step `at-rest` shows two open eyes. Steps `consume` and `types` show four open eyes. Steps `close` and `recap` show the etcd eye shuttered, the API eye narrowed, the node and container eyes open.
- With numbered markers in place of stickers, markers go on `sec`, `api`, `etcd`, `node`, `pod`, `vol` and the three type sheets. The caption list gives the row text and each eye's state at every step, so nothing depends on sticker text.
