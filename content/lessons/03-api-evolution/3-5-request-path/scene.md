# Scene brief: 3.5 The request path

One corridor runs left to right and is the API server. Five gates stand across it and stay on stage the whole lesson. One
request, a sheet labelled "create Pod web", starts at the entrance and walks the corridor, one gate per step. At each gate
the leaf that closed it swings open. The reader counts gates passed.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `corridor` | The API server, a long low platform from the sender to the store | `control-plane` (NEW) | none | `apiServer` ("API server") |
| `gate-1` | Frame across the corridor, gate 1 | `boundary` (NEW) | none | `gateAuthn` ("authentication") |
| `gate-2` | Frame across the corridor, gate 2 | `boundary` | none | `gateAuthz` ("authorization") |
| `gate-3` | Frame across the corridor, gate 3 | `boundary` | none | `gateMutate` ("mutating admission") |
| `gate-4` | Frame across the corridor, gate 4; its opening holds the two doors below | `boundary` | none | `gateValidate` ("validation") |
| `gate-5` | Frame across the corridor, gate 5, directly before the store | `boundary` | none | `gateStore` ("storage") |
| `leaf-1`, `leaf-2`, `leaf-3`, `leaf-5` | A panel that fills the opening of its gate while it is closed. `hide` opens the gate, `show` closes it. | `boundary` leaf, same face as its frame | none | none |
| `door-schema` | Left door of gate 4, a leaf | `boundary` leaf | none | `schema` ("schema") |
| `door-policy` | Right door of gate 4, a leaf | `boundary` leaf | none | `policy` ("policy") |
| `req` | The request sheet, a flat sheet | `config` | none | `req` ("create Pod web") |
| `tag` | A small name tag on `req` | `identity` (NEW) | none | `who` ("who: you") |
| `can-i` | A small card beside `req` at gate 2 | `config` | none | `canI` ("create pods: yes") |
| `new-line` | One extra line bar on the sheet; it has no text | `config`, thin bar on the `req` top | none | none |
| `added-mark` | A stamp on `new-line` | stamp | none | `added` ("added") |
| `store` | The store at the right end of the corridor | `storage` | none | `etcd` ("etcd") |
| `code` | A small chip that reads 201 | chip, small `config` | none | `created` ("201") |
| `sender` | The sender at the left end | `identity` | none | `sender` ("you") |
| `req-2` | A second sheet, same look as `req`, used by the dry run | `config` | none | `req` ("create Pod web") |

NEW kind `control-plane`: no existing kind fits the API server. `controller` (amber) means "keeps Pods running to a spec",
`node` (stone) is a machine Pods stand on, and `network` (orange) is the Service's traffic colour. It is the same kind lesson
2.4 asked for; reuse it unchanged.

NEW kind `boundary`: a frame across a path with a leaf that opens. No existing kind is a thing a request passes through:
`config` is a settings object and `ghost` is an empty outline. It was already asked for in an earlier lesson; reuse it
unchanged. The leaf is the same kind with its panel face.

NEW kind `identity`: a small marker for a caller or its name. No existing kind is a person or a credential: `config` and
`container` mean other roles. It was already asked for in an earlier lesson; reuse it unchanged.

No new icon is needed. The chip `code` shows only 201: the scene labels list has no key for 401 or 403, so the refusal
codes are in the step text only.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 5 tiles, so it fits a phone.

- `sender`: at (0, 2.2), size 1.2 by 1.2, height 0.4.
- `corridor`: at (1.4, 2), size 8.6 by 1.6, height 0.2, a long low platform. Its sticker sits above its left end.
- Gates: frames across the corridor, each 0.5 deep and 2.2 wide (from y 1.7 to 3.9), height 1.5, with an open arch.
  - `gate-1` at x 2.6, `gate-2` at x 4.1, `gate-3` at x 5.6, `gate-4` at x 7.0, `gate-5` at x 8.6.
  - `leaf-1`, `leaf-2`, `leaf-3`, `leaf-5`: the same footprint as the arch opening, thin (0.1), at their gate's x.
  - `gate-4` is wider along x (0.9 deep): `door-schema` at x 7.0 and `door-policy` at x 7.45, each 0.4 deep, filling its opening.
- `store`: at (10.2, 2.1), size 1.6 by 1.4, height 0.8, `storage` kind, directly after `gate-5`.
- `req`: size 0.9 by 0.6, height 0.1. Resting places in the corridor centre (y 2.4): entrance (1.6, 2.4), at `gate-1` (2.5, 2.4), `gate-2` (4.0, 2.4), `gate-3` (5.5, 2.4), `gate-4` (6.9, 2.4), and on the `store` top (10.5, 2.5).
  - `tag`: on the front edge of `req`, size 0.4 by 0.3.
  - `new-line`: a thin bar (0.7 by 0.08) on the top of `req`, below its first lines.
  - `added-mark`: a stamp at the right end of `new-line`.
- `can-i`: at (3.9, 3.1), size 0.9 by 0.5, beside `req` when `req` is at `gate-2`.
- `code`: size 0.6 by 0.4. It appears at the `store` front (10.9, 3.6) and rests above `sender` at (0.3, 1.6).
- `req-2`: same size as `req`. It rests before `gate-5` at (8.0, 2.4).
- No links: the corridor itself carries the path from left to right.
- Stickers: `apiServer` above the corridor's left end; each gate's sticker above its frame, staggered high and low so the
  four on the left do not touch (gates 1 and 3 high, 2 and 4 low, 5 high); `etcd` above the store; `sender` below the sender;
  `req`, `who`, `canI` and `added` to the side of their block, below the corridor; `created` above `code`.

## Steps

State at each step. "closed" means its leaf is drawn. "open" means its leaf is hidden. "hidden" means not drawn.

| step | gates 1 to 3 | gate 4 (doors) | gate 5 | `req` and its marks | `can-i`, `code` | `req-2` | count |
|---|---|---|---|---|---|---|---|
| `request` | all closed | both doors closed | closed | `req` at the entrance; no `tag`, no `new-line` | both hidden | hidden | gates 0 |
| `authn` | gate 1 open; 2 and 3 closed | closed | closed | `req` at `gate-1`; `tag` shown | hidden | hidden | gates 1 |
| `authz` | gates 1 and 2 open; 3 closed | closed | closed | `req` at `gate-2`; `tag` shown | `can-i` shown; `code` hidden | hidden | gates 2 |
| `mutate` | gates 1 to 3 open | closed | closed | `req` at `gate-3`; `tag` shown; `new-line` shown with `added-mark` | `can-i` stays shown; `code` hidden | hidden | gates 3 |
| `validate` | open | both doors open | closed | `req` at `gate-4`, with `tag` and `new-line` | `can-i` stays shown; `code` hidden | hidden | gates 4 |
| `stored` | open | open | open | `req` on the `store` top, with `tag` and `new-line` | `can-i` stays shown; `code` (201) rests at `sender` | hidden | gates 5 |
| `dry-run` | open | open | closed again | `req` stays on the `store`, unchanged | `can-i` stays shown; `code` hidden | before `gate-5`, turned back | gates 4 |
| `recap` | open | open | open | `req` on the `store`, unchanged | `can-i` stays shown; `code` (201) rests at `sender` | hidden | gates 5 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats that overlap are
named. Every step stays under 8000 ms.

### `request` -> `authn`

1. `move` `req`: from the entrance to `gate-1` (820 ms).
2. `pulse` `gate-1`: the gate checks the request (560 ms), after beat 1 and a 120 ms gap.
3. `hide` `leaf-1`: gate 1 opens (420 ms); starts with beat 2.
4. `show` `tag`: the name tag appears on `req` (560 ms), after beats 2 and 3 and a 120 ms gap. Total about 2180 ms.

### `authn` -> `authz`

1. `move` `req`: from `gate-1` to `gate-2` (820 ms).
2. `pulse` `gate-2`: the gate checks the request (560 ms), after beat 1 and a 120 ms gap.
3. `hide` `leaf-2`: gate 2 opens (420 ms); starts with beat 2.
4. `show` `can-i`: the card "create pods: yes" appears (560 ms), after beats 2 and 3 and a 120 ms gap. Total about 2180 ms.

### `authz` -> `mutate`

1. `move` `req`: from `gate-2` to `gate-3` (820 ms).
2. `pulse` `gate-3`: the gate acts on the request (560 ms), after beat 1 and a 120 ms gap.
3. `hide` `leaf-3`: gate 3 opens (420 ms); starts with beat 2.
4. `show` `new-line`: a new line is written onto the sheet (560 ms), after beats 2 and 3 and a 120 ms gap.
5. `stamp` `added-mark`: the line is marked "added" (400 ms), after beat 4 and a 120 ms gap. Total about 2580 ms.

### `mutate` -> `validate`

1. `move` `req`: from `gate-3` to `gate-4` (820 ms).
2. `hide` `door-schema`: the schema door opens (420 ms), after beat 1 and a 120 ms gap.
3. `pulse` `gate-4`: first pulse, the schema check (560 ms), starts with beat 2.
4. `hide` `door-policy`: the policy door opens (420 ms), after beats 2 and 3 and a 120 ms gap.
5. `pulse` `gate-4`: second pulse, the policy check (560 ms), starts with beat 4. Total about 3060 ms.

### `validate` -> `stored`

1. `move` `req`: from `gate-4` through the opening of `gate-5` onto the `store` top, along a path at even speed (820 ms).
2. `hide` `leaf-5`: gate 5 opens (420 ms); starts with beat 1, so the leaf is open before the sheet reaches it.
3. `pulse` `store`: the store takes the sheet (560 ms), after beat 1 and a 120 ms gap.
4. `show` `code`: the chip 201 appears at the store front (560 ms), after beat 3 and a 120 ms gap.
5. `move` `code`: from the store front back to `sender`, lifted along an arc (820 ms); starts with beat 4.
6. `hop` `code`: the chip hops once on arrival (420 ms), after beat 5. Total about 3240 ms.

### `stored` -> `dry-run`

1. `hide` `code`: the 201 chip of the first request leaves (420 ms).
2. `enter` `req-2`: a second sheet drops in at the entrance (940 ms); starts with beat 1.
3. `move` `req-2`: from the entrance along the corridor, through gates 1 to 4, to just before `gate-5`, along a path at even speed (820 ms), after beat 2 and a 120 ms gap.
4. `show` `leaf-5`: gate 5 closes again in front of the second sheet (560 ms); starts with beat 3.
5. `hop` `req-2`: the sheet hops once and turns back (420 ms), after beats 3 and 4 and a 120 ms gap. `store` and `req` do not move. Total about 3000 ms.

### `dry-run` -> `recap`

1. `hide` `req-2`: the second sheet leaves (420 ms).
2. `hide` `leaf-5`: gate 5 opens again (420 ms); starts with beat 1.
3. `show` `code`: the 201 chip returns above `sender` (560 ms), after beats 1 and 2 and a 120 ms gap.
4. `pulse` `store`: the stored sheet pulses once (560 ms), starts with beat 3. Total about 1100 ms.

## Counts and labels

Counts on the stage (one):

- `passed`, "Gates passed" (short "gates"), limit 5. It follows the request: 0 at `request`, then 1, 2, 3, 4, 5 as each gate opens, 4 at `dry-run` (the dry run stops before storage) and 5 at `recap`.

Scene labels (texts in `en.yaml`): `apiServer`, `gateAuthn`, `gateAuthz`, `gateMutate`, `gateValidate`, `gateStore`, `req`,
`who`, `canI`, `added`, `schema`, `policy`, `etcd`, `created`, `sender`.

## Must not show

- The scheduler, the kubelet or any container: nothing runs in this lesson.
- Admission before authorization: the gates stay in the order authentication, authorization, mutating admission, validation, storage.
- A read request passing admission.
- Webhooks as blocks.
- A second stored sheet in the store: the dry run leaves the store as it was.
- A real-looking user name on `tag`: "you" is made up.

## Reduced motion and small screens

Each still picture reads by which gate `req` stands at, how many leaves are open, and the count.

- `request`: `req` at the entrance, all five gates closed; gates 0.
- `authn`: `req` at gate 1, which is open, with the name tag; gates 1.
- `authz`: `req` at gate 2, which is open, the "create pods: yes" card beside it; gates 2.
- `mutate`: `req` at gate 3, which is open, with the new line stamped "added"; gates 3.
- `validate`: `req` at gate 4, both doors open; gates 4.
- `stored`: `req` in the store, all five gates open, the 201 chip at the sender; gates 5.
- `dry-run`: a second sheet before gate 5, which is closed, and the first sheet unchanged in the store; gates 4.
- `recap`: as `stored`, with the second sheet gone; gates 5.

Where numbered markers replace stickers, the caption list repeats each sticker: API server, the five gates, the two doors
of gate 4, the request sheet, its name tag, the "create pods: yes" card, "added", etcd, 201 and "you".
