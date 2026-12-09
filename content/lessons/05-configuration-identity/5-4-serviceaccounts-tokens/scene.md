# Scene brief: 5.4 ServiceAccounts and tokens

The Pod `app` and the API server stay on stage for the whole lesson, with two gates between them: `gate-1` ("who are you?")
and `gate-2` ("may you?"), the first gates of lesson 3.5. The lesson builds what the Pod needs to get through: an identity
chip, a badge issued for this one Pod, and the moment the badge is shown. Gate 1 opens. Gate 2 never does, so the reader
sees that an identity is not a permission. Two counts: identities in the namespace, and the HTTP status of the Pod's request.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `cluster-edge` | A dashed outline on the floor that marks the edge of the cluster: it holds the Pod, the chips, the gates and the API server; the CI job stands outside it | `ghost` | none | none |
| `ns-area` | A dashed outline around the Pod and the two identity chips: the namespace | `ghost` | `ns` | none |
| `pod` | The Pod `app`, open | `pod` | `pod` | `pod` ("Pod app") |
| `c-app` | The container inside the Pod | `container` | none | none |
| `tray` | A low tray inside the Pod: the projected volume that holds the badge, `ca.crt` and `namespace` | `storage` | `vol` (NEW) | none |
| `ca-crt`, `ns-file` | Small chips in the tray for the two files that sit beside the token | `config` | none | `caCrt` ("ca.crt"), `namespace` ("namespace") |
| `api` | The API server | `controller` | `api` (NEW) | `api` ("API server") |
| `gate-1`, `gate-2` | Two upright gates in a row between the Pod and the API server; each is either shut or open | `boundary` (NEW) | none | `gateWho` ("who are you?"), `gateMay` ("may you?") |
| `sa-default` | Identity chip `default`, present from the first step | `identity` (NEW) | `sa` (NEW) | `saDefault` ("default") |
| `sa-runner` | Identity chip `runner`, enters at `create` | `identity` (NEW) | `sa` (NEW) | `saRunner` ("runner") |
| `link-runner` | A link from the Pod to `sa-runner`: the Pod names this account | link `selector` | none | none |
| `badge` | The Pod's token: a small flat badge with a timer; rests in the tray | `token` (NEW) | none | `badge` ("token"); its timer carries `timer` ("expires") |
| `badge-call` | A copy of the badge that carries the request to the gates; hidden at rest | `token` (NEW) | none | none |
| `badge-ci` | A second badge, with its own timer, issued by `kubectl create token`; rests beside `ci` | `token` (NEW) | none | `badge` ("token"), timer `timer` |
| `ci` | The CI job chip, outside the cluster edge | `identity` (NEW) | none | `ci` ("CI job") |
| `legacy` | A ghost config sheet, the token Secret, drawn faint and crossed out | `ghost` | `secret` | `legacy` ("token Secret, no expiry") |
| `code` | The status chip: the response coming back from the API | `token` (NEW) | none | `forbidden` ("403") |

New kinds and icons, each one line:

- NEW kind `boundary`: an upright gate that is shut or open. No existing kind is upright or has an open state; `network` is a
  traffic sender. The name was already asked for in an earlier lesson.
- NEW kind `identity`: a small chip that stands for who a caller is. No existing kind is an identity, and `config` already
  means settings a Pod reads.
- NEW kind `token`: a small flat badge, a credential rather than data. `config` is mint settings, and a badge must read as
  something carried and shown. Already asked for in an earlier lesson.
- NEW icon `vol`: a volume, for the tray. `pvc`, `pv` and `sc` name persistent storage objects and this tray is a Pod volume.
  Already asked for in an earlier lesson.
- NEW icon `api`: the API server. `node` and `svc` name other things. Already asked for in an earlier lesson.
- NEW icon `sa`: a ServiceAccount. No listed icon names it. Already asked for in an earlier lesson.

The `code` chip uses the `token` kind only so no further kind is added; the builder may use another small chip shape if it
reads as a response and not as a badge. `badge-call` is an addition to the actor list of the blueprint, see "Layout".

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12.6 by 8 tiles.

- `cluster-edge`: at (0, 0), size 10.4 by 8.
- `ns-area`: at (0.3, 0.3), size 4.9 by 7.4.
- `sa-default`: at (0.8, 0.8), size 1.5 by 0.9. `sa-runner`: at (2.9, 0.8), size 1.5 by 0.9. Both stand north of the Pod.
- `pod`: at (0.8, 2.6), size 3.9 by 3.4, low plate, open. `c-app`: at (1.1, 3.0), size 1.5 by 1.6, left part of the Pod.
- `tray`: at (3.0, 3.0), size 1.5 by 2.6, inside the Pod, right part. Inside it, each 0.6 by 0.5: `badge` at (3.1, 3.2),
  `ca-crt` at (3.1, 4.0), `ns-file` at (3.1, 4.8). The `badge` timer is a small ring on its corner.
- `gate-1`: at (5.6, 2.6), size 0.5 by 3.4. `gate-2`: at (6.9, 2.6), size 0.5 by 3.4. Both stand across the path between the
  Pod and the API server.
- `api`: at (8.0, 3.2), size 2.0 by 2.0. `badge` starts here when it is issued (step `token`), and so does `badge-ci` (step `mint`).
- `ci`: at (11.0, 6.0), size 1.5 by 0.9, outside the edge. `badge-ci` rests at (11.0, 5.2), size 0.6 by 0.5.
- `legacy`: at (11.0, 3.4), size 1.5 by 1.1, outside the edge, drawn faint with a strike.
- `code`: rests at (1.9, 6.3), size 1.0 by 0.5, in front of the Pod. It starts at `gate-2`, at (7.0, 4.0).
- `badge-call`: starts in the tray at (3.1, 3.2) and moves along the floor line to `gate-1` at (5.4, 3.9) and `gate-2`
  at (6.7, 3.9).
- Link: `link-runner` runs from the Pod's north edge to `sa-runner`. It is the only link.

## Steps

"hidden" means not on stage. `ns-area`, `cluster-edge`, `pod`, `c-app`, `api` and `sa-default` are drawn in every row, and
`gate-1`, `gate-2` are on stage in every row (gate 2 is always shut). Counts: accounts / HTTP status.

| step | `sa-runner`, `link-runner` | `tray`, `ca-crt`, `ns-file` | `badge` | `gate-1` | `badge-call` | `code` | `ci`, `badge-ci`, `legacy` | counts |
|---|---|---|---|---|---|---|---|---|
| `who` | hidden | hidden | hidden | shut | hidden | hidden | hidden | 1 / 0 |
| `create` | shown, linked to the Pod | hidden | hidden | shut | hidden | hidden | hidden | 2 / 0 |
| `token` | shown | shown in the Pod | in the tray, with its timer | shut | hidden | hidden | hidden | 2 / 0 |
| `call` | shown | shown | in the tray | open | hidden | `403` at the Pod | hidden | 2 / 403 |
| `mint` | shown | shown | in the tray | open | hidden | `403` at the Pod | `ci` and `badge-ci` shown, `legacy` shown and crossed out | 2 / 403 |
| `opt-out` | shown, still linked | hidden | hidden | shut | hidden | hidden | as `mint` | 2 / 0 |
| `recap` | shown | shown | in the tray | open | hidden | `403` at the Pod | as `mint` | 2 / 403 |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between sequential beats. Every step stays under 8000 ms.
Beats run in order unless noted. `hop` rises and lands where it started, so it cannot carry an actor from one place to
another: where the blueprint says an actor hops from A to B, this brief uses `move`.

### `who` -> `create`

1. `enter` `sa-runner`: the second identity chip drops into the namespace beside `sa-default` (940).
2. `show` `link-runner`: a line runs from the Pod to `sa-runner`, the account the Pod names (560).

Total about 1620 ms.

### `create` -> `token`

1. `enter` `tray`: the empty tray drops into the Pod (940).
2. `show` `badge` at `api`: the badge is issued at the API server (560).
3. `move` `badge`: it travels from `api` over the gates, lifted a little on the way, into the tray (820). `show` `ca-crt` and
   `ns-file` start together at the middle of this beat (560 each) and overlap its end.
4. `show` the timer on `badge`: the small ring on the badge appears (560).

Total about 3240 ms.

### `token` -> `call`

1. `show` `badge-call` in the tray: a copy of the badge appears over the original (560). The original stays in the tray.
2. `move` `badge-call` to `gate-1` (820).
3. `pulse` `gate-1`: the gate opens (560). It stays open.
4. `move` `badge-call` to `gate-2` (820).
5. `shake` `gate-2`: the gate does not open (480).
6. `show` `code` at `gate-2` (560), then `move` `code` back to the Pod (820). `hide` `badge-call` (420) starts at the same
   time as the `move` of `code`.

Total about 5340 ms.

### `call` -> `mint`

1. `enter` `ci`: the CI job chip drops in outside the cluster edge (940).
2. `show` `badge-ci` at `api`: a second badge, with its own timer, is issued (560).
3. `move` `badge-ci` to `ci` (820).
4. `show` `legacy`: the ghost token Secret appears, already crossed out (560).

Total about 3240 ms.

### `mint` -> `opt-out`

1. `hide` `badge` (420), `hide` `ca-crt` and `ns-file` (420) and `hide` `tray` (420): all three start together. The Pod
   keeps its link to `sa-runner`.
2. `hide` `code` (420): starts with beat 1.
3. `pulse` `gate-1` (560): the gate shuts again. The Pod is not approaching it.

Total about 1100 ms.

### `opt-out` -> `recap`

1. `show` `tray`, `badge`, `ca-crt`, `ns-file` and `code` (560 each): all start together. The recap returns to the picture of
   the step `call`, with the CI job still on stage.
2. `pulse` `gate-1` (560): the gate opens.

Total about 1240 ms.

## Counts and labels

Two counts on the stage. `accounts`, "ServiceAccounts in the namespace", limit 2 (`max: 2`): 1, 2, 2, 2, 2, 2, 2. `status`,
"HTTP status", no limit: 0, 0, 0, 403, 403, 0, 403, where 0 means no request has been made yet.

Scene labels (`labelKeys`): `pod` "Pod app", `api` "API server", `gateWho` "who are you?", `gateMay` "may you?", `saDefault`
"default", `saRunner` "runner", `badge` "token", `timer` "expires", `caCrt` "ca.crt", `namespace` "namespace" (the file in the
tray), `ci` "CI job", `legacy` "token Secret, no expiry", `forbidden` "403".

## Must not show

- Gate 2 opening. No Role exists in this lesson.
- A token's content, not even a made-up string. The badge is a shape.
- A user object. People are mentioned in the text only.
- The token Secret as the normal way. `legacy` is faint and crossed out.
- A permission, a Role or a RoleBinding anywhere.

## Reduced motion and small screens

Each step must still show which account the Pod is linked to, whether it holds a badge, and the status chip.

- `who`: the Pod has no link and no badge; only `default` is on stage; no status chip.
- `create`: the Pod is linked to `runner`; no badge; no status chip.
- `token`: the Pod is linked to `runner` and holds a badge in the tray; no status chip.
- `call`: the Pod is linked to `runner`, holds its badge, and the `403` chip is at the Pod; gate 1 is open and gate 2 shut.
- `mint`: as `call`, and a second badge and a crossed-out sheet sit outside the cluster edge, with the CI job.
- `opt-out`: the Pod is linked to `runner`, has no tray and no badge, and there is no status chip; gate 1 is shut.
- `recap`: as `call`, with the CI job still outside.
