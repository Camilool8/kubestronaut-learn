# Scene brief: 12.2 Authentication

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `building` | The API server, drawn as one building with three desks inside, one entrance at the front | `control-plane` (NEW) | `api` (NEW) | `apiServer` ("API server") |
| `desk-1` | The first desk, inside `building`, at the left | `controller` | none | `authentication` |
| `desk-2` | The second desk, in the middle. Dark in every step | `controller` | none | `authorization` |
| `desk-3` | The third desk, at the right. Dark in every step | `controller` | none | `admission` |
| `card` | The small card that leaves the first desk: two lines, whose text changes by step | `identity` (NEW) | none | two lines, `username` and `groups` |
| `caller-admin` | The person at a terminal, in front of the building at the left | `app` (NEW) | none | `kubectl` |
| `cert` | A client certificate, held by `caller-admin` | `config` | none | `clientCertificate`, sub `commonName`, `organization` ("CN, O") |
| `pod` | A Pod that shows a token | `pod` | `pod` | `pod` |
| `tok` | The ServiceAccount token the Pod holds, a small tag beside it | `token` (NEW) | none | `token` |
| `idp` | An identity provider, outside the building at the right, that issues tokens to people | `identity-provider` (NEW) | none | `identityProvider` |
| `anon` | A bead with no badge | bead (an actor, no box kind) | none | none |
| `req` | The request bead that waits at the first desk in step `three-desks` | bead (an actor, no box kind) | none | none |
| `tag-401` | A small tag at the first desk, step `three-desks` only | label, not a block | none | `unauthorized401` ("401") |

The identity provider and the second token (the one that travels from `idp` to `caller-admin`) are drawn with `idp` and
`tok`: the token that flows is a runtime `flow` bead, not another actor.

NEW kind `control-plane`: the vocabulary reserves a look for control plane components but defines no kind. The API
server needs one; no existing kind reads as "the component every request goes through". Lesson 12.3 asks for the same
kind and draws the same building.

NEW kind `identity`: the card is about who is calling. No existing kind is about identity; `config` means settings a
Pod reads.

NEW kind `app`: the caller's terminal. Nothing existing stands for a client outside the cluster.

NEW kind `token`: a small tag for a signed token. `config` reads as settings a Pod mounts, which a token held
by a caller is not, and `secret` is a resource icon, not a kind.

NEW kind `identity-provider`: a block outside the cluster that issues tokens to people. `cloud` from lesson 11.5 would
fit, but it is only asked for in that lesson's draft and is not in the engine yet (`BOX_KINDS` has none), so it cannot
be reused. If 11.5 lands first, reuse `cloud` and drop this one.

NEW icon `api`: the upstream community icon for the API server. No existing icon stands for it (already asked for by
lesson 12.3).

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone. Positions
are absolute.

- `building`: at (0.8, 0), size 10.4 by 3.2, at the back. The three desks stand on it.
  - `desk-1`: at (1.4, 0.7), size 2.8 by 1.6.
  - `desk-2`: at (4.6, 0.7), size 2.8 by 1.6.
  - `desk-3`: at (7.8, 0.7), size 2.8 by 1.6.
- `card`: at (2.2, 3.6), size 2 by 1, in front of the building under `desk-1`. It rests there until step `limits`; in
  `limits` it moves right to (4.9, 3.6), in front of `desk-2`.
- `req`: waits at (3.0, 3.4), just outside the front edge of the building under `desk-1`. It moves to the counter of
  `desk-1` at (2.6, 2.4).
- `tag-401`: at (1.4, 2.4), size 0.8 by 0.4, to the left of the first desk's counter.
- `caller-admin`: at (0.2, 5.0), size 1.8 by 1.3, front left. Drawn from the first step.
- `cert`: at (2.1, 5.4), size 1.4 by 1.0, to the right of `caller-admin`. Appears in step `cert`.
- `pod`: at (3.8, 5.2), size 1.2 by 1.2. Appears in step `sa-token`.
- `tok`: at (5.1, 5.4), size 0.9 by 0.7, beside `pod`.
- `anon`: at (6.4, 5.2), size 0.8 by 0.8. Appears in step `anonymous`.
- `idp`: at (8.4, 5.0), size 3.2 by 1.6, outside the building at the right. Appears in step `oidc`.
- Links: none. A proof moves to the first desk as a hop or a bead, not as a drawn line.
- The token from `idp` runs as a `flow` along y = 7.0: from `idp` left to `caller-admin`, then up to the counter of
  `desk-1`. It stays below the Pod and the other proofs.
- Stickers: `building` above its roof; the desk stickers on the desks' front faces; `card` has two lines inside it;
  the others with short leaders.

## Steps

"dark" means drawn at the dimmed state, not lit. "drawn" means drawn at full state. "hidden" means not drawn.

| step | `building`, `desk-2`, `desk-3` | `desk-1` | `card` | `caller-admin` | `cert` | `pod`, `tok` | `idp` | `anon` | `req`, `tag-401` | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `three-desks` | drawn; `desk-2`, `desk-3` dark | drawn, lit | hidden | drawn | hidden | hidden | hidden | hidden | `req` waits in front of `desk-1`; `tag-401` shown | methods 0, named 0 |
| `no-users` | drawn; desks 2 and 3 dark | lit | drawn under `desk-1`, lines `username` and `groups` empty | drawn | hidden | hidden | hidden | hidden | both hidden | methods 0, named 1 |
| `cert` | same | lit | the `commonName` and `organization` marks sit on its two lines | drawn | drawn, held up, `CN, O` | hidden | hidden | hidden | hidden | methods 1, named 1 |
| `sa-token` | same | lit | `username` line reads `system:serviceaccount:default:default` | drawn | drawn | drawn | hidden | hidden | hidden | methods 2, named 2 |
| `oidc` | same | lit | `username` line `jane` (`jane`), `groups` line `dev` (`dev`) | drawn | drawn | drawn | drawn | hidden | hidden | methods 3, named 3 |
| `anonymous` | same | lit | `username` line `system:anonymous` (`anonymous`) | drawn | drawn | drawn | drawn | drawn, at the counter of `desk-1` | hidden | methods 3, named 4 |
| `limits` | same | dimmed | moved to (4.9, 3.6), in front of `desk-2`, text unchanged | drawn | drawn | drawn | drawn | drawn | hidden | methods 3, named 4 |
| `recap` | same | dimmed | in front of `desk-2`, same text | drawn | drawn | drawn | drawn | drawn | hidden | methods 3, named 4 |

The card's `groups` line shows the groups from the label keys: `dev` for `jane`. For the certificate step it shows the
`organization` mark, for the Pod step it shows no text, and for the anonymous step it shows no text: the page text names
those groups and no label key exists for them. The card's `username` line for the Pod step needs the text
`system:serviceaccount:default:default`, which has no key in `scene.labelKeys`; it needs one added, or a label param.
`systemAuthenticated` is listed as a label key and is not placed on a block in any step.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. A bead's flow is a runtime
effect, not an engine action; allow it about 1200 ms across the short routes and 1800 ms for the token from `idp`. No
step comes near 8000 ms.

### Opening of `three-desks`

This is how step `three-desks` plays when it is first reached, since no step comes before it.

1. `enter` `building`: the building drops in with its three desks and its sticker (940 ms). `desk-2` and `desk-3` land
   dark.
2. `show` `caller-admin`: the terminal fades in at the front left (560 ms), with beat 1 (they overlap and start
   together).
3. `show` `tag-401`: the `401` tag fades in at the first desk (560 ms), after beat 1 and a 120 ms gap.
4. `move` `req`: the bead moves from `caller-admin` to the front of `desk-1` and waits there (820 ms), after beat 3 and
   a 120 ms gap. Total about 2.5 s.

### `three-desks` -> `no-users`

1. `move` `req`: the bead moves to the counter of `desk-1` (820 ms).
2. `hide` `tag-401`: the `401` tag fades out (420 ms), with beat 1 (they overlap and start together).
3. `pulse` `desk-1`: the first desk pulses as the bead reaches it (560 ms), after beat 1 and a 120 ms gap.
4. `hide` `req`: the bead fades out, replaced by the card (420 ms), after beat 3 and a 120 ms gap.
5. `enter` `card`: the card drops out in front of `desk-1` with its two empty lines (940 ms). Beats 4 and 5 overlap and
   start together. Total about 2.9 s.

### `no-users` -> `cert`

1. `enter` `cert`: the certificate drops in beside `caller-admin` (940 ms).
2. `hop` `cert`: it is held up toward the first desk (420 ms), after beat 1 and a 120 ms gap.
3. `pulse` `desk-1`: the first desk pulses (560 ms), after beat 2 and a 120 ms gap.
4. `show` `card`: the `commonName` and `organization` marks fade in on the card's two lines (560 ms). Beats 3 and 4
   overlap and start together. Total about 2.2 s.

### `cert` -> `sa-token`

1. `enter` `pod`: the Pod drops in at the front (940 ms).
2. `enter` `tok`: the token tag drops in beside it (940 ms). Beats 1 and 2 overlap and start together.
3. `hop` `tok`: the token is held up toward the first desk (420 ms), after beats 1 and 2 and a 120 ms gap.
4. `pulse` `desk-1`: the first desk pulses (560 ms), after beat 3 and a 120 ms gap.
5. `show` `card`: the card's text changes to `system:serviceaccount:default:default` (560 ms). Beats 4 and 5 overlap
   and start together. Total about 2.2 s.

### `sa-token` -> `oidc`

1. `enter` `idp`: the identity provider drops in outside the building at the right (940 ms).
2. `pulse` `idp`: it pulses as it issues a token (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `caller-admin`: the terminal pulses as the token passes through it (560 ms). The token's `flow` runs from
   `idp` along the bottom of the scene to `caller-admin` and on to `desk-1`, about 1800 ms; this beat starts 600 ms
   into the flow, which starts with beat 2's end plus 120 ms.
4. `pulse` `desk-1`: the first desk pulses when the token arrives (560 ms), after the flow and a 120 ms gap.
5. `show` `card`: the card's text changes to `jane` and `dev` (560 ms). Beats 4 and 5 overlap and start together.
   Total about 4.3 s.

### `oidc` -> `anonymous`

1. `enter` `anon`: the bead with no badge drops in at the front (940 ms).
2. `move` `anon`: it moves to the counter of `desk-1` (820 ms), after beat 1 and a 120 ms gap.
3. `pulse` `desk-1`: the first desk pulses (560 ms), after beat 2 and a 120 ms gap.
4. `show` `card`: the card's text changes to `system:anonymous` (560 ms). Beats 3 and 4 overlap and start together.
   Total about 2.6 s.

### `anonymous` -> `limits`

1. `move` `card`: the card moves toward `desk-2`, from (2.2, 3.6) to (4.9, 3.6) (820 ms).
2. `dim` `desk-1`: the first desk dims as the card leaves it (420 ms), after beat 1 and a 120 ms gap. `desk-2` and
   `desk-3` do not change: they stay dark. Total about 1.4 s.

### `limits` -> `recap`

1. `pulse` `card`: the card pulses once (560 ms).
The second and third desks do not change: they stay dark. Total about 560 ms.

## Counts and labels

Counts on the stage (two):

- `methods`, "Kinds of proof shown so far", short "kinds of proof", limit 3.
- `named`, "Requests given a name", short "identified", limit 4.

Scene label keys (texts in `en.yaml`): `apiServer`, `authentication`, `authorization`, `admission`, `username`,
`groups`, `kubectl`, `clientCertificate`, `commonName`, `organization`, `pod`, `token`, `identityProvider`, `jane`,
`dev`, `anonymous`, `unauthorized401`, `systemAuthenticated`.

## Must not show

- A User object in the cluster: there is none.
- The first desk granting or denying an action: the `401` tag is shown only in step `three-desks`, on a request it
  cannot identify, and never as a decision about what a name may do.
- `desk-2` or `desk-3` lit: both stay dark in every step.
- The token's contents.

## Reduced motion and small screens

Each still state has to show the three desks, which proof is at the first desk and what the card reads. The counts line
carries "kinds of proof" and "identified".

- `three-desks`: the three desks, the first lit and the others dark; a bead in front of the first desk; the `401` tag;
  0 and 0.
- `no-users`: the card under the first desk with its `username` and `groups` lines empty; 0 and 1.
- `cert`: the certificate held up at the first desk; `CN, O` marks on the card; 1 and 1.
- `sa-token`: the Pod and its token at the first desk; the card reads `system:serviceaccount:default:default`; 2 and 2.
- `oidc`: the identity provider outside the building and a token at the first desk; the card reads `jane`, `dev`;
  3 and 3.
- `anonymous`: the bead with no badge at the first desk; the card reads `system:anonymous`; 3 and 4.
- `limits`: the card in front of the second desk, which is dark; the first desk dimmed; 3 and 4.
- `recap`: the same picture as `limits`.

Where numbered markers replace stickers, the caption list repeats each sticker: the API server, the three desks, the
card with its two lines, `kubectl`, the certificate with `CN, O`, the Pod, the token and the identity provider.
