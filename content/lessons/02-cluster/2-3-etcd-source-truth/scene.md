# Scene brief: 2.3 etcd, the source of truth

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `api` | The API server, at the back centre | `control-plane` (NEW) | none | `api` ("API server"); status sticker `noWrite` ("cannot write") from step `lose-two` |
| `e1` | The etcd member that is the leader; in the middle of the row | `storage` | none | `etcd`; state sticker `leader` |
| `e2` | An etcd member, left of `e1` | `storage` | none | `etcd`; state sticker `down` from step `lose-two` |
| `e3` | An etcd member, right of `e1` | `storage` | none | `etcd`; state sticker `down` from step `lose-one` until step `odd` |
| `keys` | Three small key tiles inside each member (`keys-e1`, `keys-e2`, `keys-e3`), drawn small | `config` | none | `keyPath` ("/registry/pods/default/web"), on the first tile of each member |
| `token` | A moving marker for a request: the write | `token` (NEW element, from lesson 1.5) | none | `write` ("write"); stamp `committed` ("committed") |
| `token-e2`, `token-e3` | Copies of the write token that travel from `e1` to `e2` and `e3` | `token` | none | none |
| `table` | A four-row table beside the members, with a header row and one row per size (`row-1`, `row-3`, `row-4`, `row-5`) | `mini-table` (NEW element) | none | header cells `tMembers` ("members"), `tQuorum` ("quorum"), `tLose` ("can lose") |
| `wall` | A wall around `e1`, `e2` and `e3` with one door facing `api`, solid | `boundary` (NEW) | none | `wall` ("API server only") |
| `kubectl` | A small tile outside the wall, left of `api` | `config` | none | `kubectl` ("kubectl") |
| `sched` | A small tile outside the wall, right of `api` | `controller` | none | `scheduler` ("scheduler") |
| `link-kubectl`, `link-sched` | A link from each tile to `api` | `selector` link (dashed) | none | none |

NEW kind `control-plane`: the vocabulary reserves a look for control plane components but defines no kind. The API
server needs one, and no existing kind reads as the component every request goes through. (12.3 asks for the same
kind; add it once.)

NEW kind `boundary`: a solid wall drawn around a group of blocks, with a gap for one door. No existing kind encloses
other blocks; `node` and `ghost` would read as a machine or an empty slot.

NEW element `token`: a small moving marker for a request, from lesson 1.5. No block kind is a thing that travels, and
the engine's links do not carry anything.

NEW element `mini-table`: a small table of numbers on the stage. Nothing in the vocabulary shows tabular data.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone. Positions
are absolute.

- `api`: at (1.8, 0), size 4 by 1.2, at the back above the middle member.
- `kubectl`: at (0, 0.1), size 1.4 by 1, left of `api`, outside the wall. Hidden until step `one-client`.
- `sched`: at (6.4, 0.1), size 1.6 by 1, right of `api`, outside the wall. Hidden until step `one-client`.
- `wall`: at (0, 2.6), size 7.6 by 2.8. The door is a gap in the back edge at x 3.2 to 4.4, facing `api`. Hidden until
  step `one-client`.
- `e2`: at (0.4, 3.2), size 2 by 1.6, left.
- `e1`: at (2.8, 3.2), size 2 by 1.6, in the middle, centred under `api` (both centres at x 3.8).
- `e3`: at (5.2, 3.2), size 2 by 1.6, right.
- `keys-e1`, `keys-e2`, `keys-e3`: three tiles of 0.4 by 0.4 on each member's top face, at the member's x + 0.3, 0.8
  and 1.3 and y + 0.5. Only `keys-e1` is shown at step `store`.
- `table`: at (7.8, 2.8), size 4.2 by 3: a header and four rows of 0.5 tiles. Hidden except in step `odd`.
- The token travels from `api` straight down to `e1`, then `token-e2` goes left to `e2` and `token-e3` right to `e3`.
- Links, both `selector` (dashed): `link-kubectl` from `kubectl` to the left end of `api`, `link-sched` from `sched` to
  the right end of `api`. No link ends at a member.
- Stickers: `api` above its block; `etcd` and `leader` or `down` at the front edge of each member with short leaders;
  `wall` at the front edge of the wall.

## Steps

"hidden" means not drawn. "lit" is full opacity and "dim" is the dimmed state (0.4).

| step | `api` | `e1` | `e2` | `e3` | keys | token and stamps | `wall` | `table` | `kubectl`, `sched` and links | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `store` | drawn, lit | drawn, lit, no leader sticker | hidden | hidden | `keys-e1` drawn | none | hidden | hidden | hidden | members up 1, quorum 1, can lose 0 |
| `three` | drawn, lit | lit, `leader` sticker | drawn, lit | drawn, lit | all three members hold the keys | none | hidden | hidden | hidden | members up 3, quorum 2, can lose 1 |
| `write` | lit | lit, `leader` | lit | lit | as `three` | token has returned to `api`; stamp `committed` shown | hidden | hidden | hidden | members up 3, quorum 2, can lose 1 |
| `lose-one` | lit | lit, `leader` | lit | dim, `down` sticker | as `three` | second token has returned to `api`; stamp `committed` shown | hidden | hidden | hidden | members up 2, quorum 2, can lose 0 |
| `lose-two` | drawn, with sticker `noWrite` | lit, `leader` | dim, `down` | dim, `down` | the surviving member still shows its keys | token turned back to `api`; no `committed` stamp | hidden | hidden | hidden | members up 1, quorum 2, can lose 0 |
| `odd` | lit, `noWrite` gone | lit, `leader` | lit, `down` gone | lit, `down` gone | as `three` | none | hidden | drawn: header and rows 1, 3, 4, 5; `row-4` dim | hidden | members up 3, quorum 2, can lose 1 |
| `one-client` | lit | lit, `leader` | lit | lit | as `three` | none | drawn, with one door facing `api` | hidden | drawn; each link ends at `api` | members up 3, quorum 2, can lose 1 |
| `recap` | lit | lit, `leader` | lit | lit | as `three` | none | drawn | hidden | drawn | members up 3, quorum 2, can lose 1 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `store` -> `three`

1. `enter` `e2`: the second member drops in left of `e1`, with its `etcd` sticker (940 ms).
2. `enter` `e3`: the third member drops in right of `e1`, with its `etcd` sticker (940 ms). Beats 1 and 2 overlap and
   start together.
3. `stamp` `e1`: the `leader` sticker lands on the middle member (400 ms), after beats 1 and 2 and a 120 ms gap.
4. `show` `keys-e2` and `keys-e3`: copies of the key tiles fade in inside the two new members (560 ms), after beat 3 and
   a 120 ms gap. Both overlap and start together. Total about 2140 ms.

### `three` -> `write`

1. `move` `token`: the write token travels from `api` to `e1` (820 ms).
2. `move` `token-e2` and `token-e3`: copies travel from `e1` to `e2` and to `e3` (820 ms), after beat 1 and a 120 ms
   gap. The two moves overlap and start together.
3. `stamp` `token`: the `committed` stamp lands when `e2` has its copy, at the end of beat 2 (400 ms), after a 120 ms
   gap.
4. `pulse` `e1` and `e2`: the two members that make the quorum pulse once (560 ms). It overlaps beat 3 and starts with
   it. The quorum value on the counts line is the same number it was; the pulse is on the members.
5. `move` `token`: the stamped token returns from `e1` to `api` (820 ms), after beats 3 and 4 and a 120 ms gap. Total
   about 3280 ms.

### `write` -> `lose-one`

1. `hide` `token`: the stamped token and its `committed` stamp fade out (420 ms).
2. `dim` `e3`: the third member dims (420 ms), after beat 1 and a 120 ms gap.
3. `stamp` `e3`: the `down` sticker lands on it (400 ms), after beat 2 and a 120 ms gap.
4. `move` `token`: a second write token travels from `api` to `e1` (820 ms), after beat 3 and a 120 ms gap.
5. `move` `token-e2`: a copy travels from `e1` to `e2` only (820 ms), after beat 4 and a 120 ms gap. No copy goes to
   `e3`.
6. `stamp` `token`: the `committed` stamp lands when `e2` has its copy (400 ms), after beat 5 and a 120 ms gap.
7. `move` `token`: the token returns to `api` (820 ms), after beat 6 and a 120 ms gap. Total about 3980 ms.

### `lose-one` -> `lose-two`

1. `hide` `token`: the stamped token fades out (420 ms).
2. `dim` `e2`: the second member dims (420 ms), after beat 1 and a 120 ms gap.
3. `stamp` `e2`: the `down` sticker lands on it (400 ms), after beat 2 and a 120 ms gap.
4. `move` `token`: a write token travels from `api` to `e1` (820 ms), after beat 3 and a 120 ms gap.
5. `shake` `token`: the token shakes at `e1` (480 ms), after beat 4 and a 120 ms gap. It gets no `committed` stamp.
6. `move` `token`: the token is turned back and returns to `api` (820 ms), after beat 5 and a 120 ms gap.
7. `stamp` `api`: the `noWrite` sticker lands on the API server (400 ms), after beat 6 and a 120 ms gap. Total about 4460 ms.

### `lose-two` -> `odd`

1. `undim` `e2` and `e3`: both followers return to full opacity (420 ms).
2. `hide` the `down` stickers on `e2` and `e3`, and `noWrite` on `api`, and the turned-back `token` (420 ms). It
   overlaps beat 1 and starts with it.
3. `show` `table`: the header, then `row-1`, `row-3`, `row-4` and `row-5` fade in one after the other (560 ms each, 120
   ms between), after beat 2 and a 120 ms gap.
4. `dim` `row-4`: the row for 4 members dims (420 ms), after the last row and a 120 ms gap. Total about 3440 ms.

### `odd` -> `one-client`

1. `hide` `table`: the table fades out (420 ms).
2. `enter` `wall`: the wall drops around the three members, with its door facing `api` (940 ms), after beat 1 and a
   120 ms gap.
3. `enter` `kubectl`: its tile drops in left of `api` (940 ms), after beat 2 and a 120 ms gap.
4. `enter` `sched`: its tile drops in right of `api` (940 ms). It overlaps beat 3 and starts with it.
5. `show` `link-kubectl` and `link-sched`: both links fade in and end at `api` (560 ms), after beats 3 and 4 and a 120
   ms gap. Total about 3100 ms.

### `one-client` -> `recap`

1. `pulse` `e1`, `e2` and `e3`: the three members pulse together once (560 ms). Total about 560 ms.

## Counts and labels

Counts on the stage (three):

- `members`, "etcd members running", short "members up", no limit.
- `quorum`, "Members that must agree (quorum)", short "quorum", formula `(n / 2) + 1`, no limit.
- `tolerate`, "Failures the cluster can still take", short "can lose", no limit.

Scene label keys (texts in `en.yaml`): `api`, `noWrite`, `etcd`, `leader`, `down`, `keyPath`, `write`, `committed`,
`tMembers`, `tQuorum`, `tLose`, `wall`, `kubectl`, `scheduler`.

## Must not show

- Any component other than the API server linked to etcd.
- Data lost when members fail: the surviving member keeps its keys.
- Real key contents or Secret values: the path on the tiles is made up.
- etcd on worker nodes.

## Reduced motion and small screens

Each still picture has to read from how many members are lit, where the `leader` sticker is, and whether the last
write was stamped `committed` or turned back. The counts line carries "members up", "quorum" and "can lose".

- `store`: one member, with keys; no leader sticker; members up 1, quorum 1, can lose 0.
- `three`: three members, all lit; `leader` on the middle one; members up 3, quorum 2, can lose 1.
- `write`: three lit; the last write stamped `committed`; 3, 2, 1.
- `lose-one`: two lit, one dim with `down`; the last write stamped `committed`; 2, 2, 0.
- `lose-two`: one lit with `leader`, two dim with `down`; the last write turned back and `noWrite` on the API server;
  1, 2, 0.
- `odd`: three lit again; the table with the row for 4 dimmed; 3, 2, 1.
- `one-client`: three lit inside the wall; `kubectl` and `scheduler` linked to the API server only; 3, 2, 1.
- `recap`: the same picture as `one-client`.

Where numbered markers replace stickers, the caption list repeats each sticker: the API server, the three members with
their leader and down states, the key path, the write token and its stamp, the table headers, the wall, kubectl and the
scheduler.
