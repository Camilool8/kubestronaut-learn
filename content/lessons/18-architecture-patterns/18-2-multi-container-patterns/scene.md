# Scene brief: 18.2 Multi-container patterns

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `pod` | The large open Pod of lesson 4.1, about 8 by 6 tiles, on stage from the first step | `pod` | `pod`, at the back right corner of its top face | `report` ("Pod report") |
| `c-app` | The application container, a cube in the middle of the Pod. It never changes look or size | `container` | none | `app` |
| `pos-before`, `pos-beside`, `pos-output`, `pos-outgoing` | Four floor marks around `c-app`, one per position | `ghost` (dashed outline) | none | `before`, `beside`, `output`, `outgoing` |
| `helper` | One cube that holds each position in turn. Its sticker changes with the step: `fetchConfig` at `init`, `sidecar` at `sidecar`, `adapter` at `adapter`, `ambassador` at `ambassador` | `container` | none | as listed |
| `folder` | The `emptyDir` volume `work`, a low slab inside the Pod, in front of `c-app` | `storage` | `vol` (NEW) | `sharedVolume` |
| `file-mark` | A small page mark on `folder`: the file `app.conf` | none (a marker) | none | none |
| `m-app`, `m-helper` | Mount links from `folder` to `c-app` and to `helper` | `mount` link (solid) | none | none |
| `arrow` | A directional arrow between `c-app` and the helper's position. One head or two (NEW) | none (a marker) | none | none |
| `token-raw`, `token-std` | A small token that leaves `c-app`: `token-raw` has an odd, jagged shape, `token-std` a plain round one (`token`, NEW) | none (a marker) | none | `ownFormat`, `standardFormat` |
| `scraper` | The thing that reads the standard token, outside the Pod, right of it | `controller` | none | `scraper` |
| `backends` | Three small blocks outside the Pod, stacked at the right, the destinations of the forwarded call | `storage` | none | `backend` |
| `db` | A database block, outside the Pod at rest | `storage` | none | `database` |
| `db-ctl` | The controller `db` stands on, outside the Pod | `controller` | `sts` | `ownWorkload` |
| `db-cross` | A cross mark over `db` while it is tried at `pos-beside` (NEW use of the strike) | none (a marker) | none | none |
| `localhost-tag` | A small tag on the call between `c-app` and the helper at `pos-outgoing` | none (a marker) | none | `localhost` |
| `init-status` | A status line on the Pod's sticker while the init container runs | none | none | `initStatus` |

NEW icon `vol`: already asked for in lessons 4.1 and 4.2, reuse the same one. The storage icons `pv`, `pvc` and `sc`
are objects that outlive a Pod; an `emptyDir` is declared inside the Pod.

NEW marker, `file-mark`: the same small page mark as in 4.2. No existing mark says that a volume now holds a file.

NEW marker, `arrow`: a directional arrow with one head or two. Links have no direction (`owner` is dotted from owner to
owned, `selector` dashed, `mount` solid), and this lesson teaches which way the help flows, so a drawn direction is
needed.

NEW marker, `token` (name already used in earlier lessons) in two shapes, jagged and round: no existing mark shows that
output changed shape. The shapes differ so the change reads without colour.

NEW use of the strike on a block that is not a Pod: the cross over `db` reuses the Pod's strike drawing. A cross is
needed to say "not here" and the existing strike belongs to `terminating` Pods only.

NEW look, finished container: the grey cube with a check mark of lesson 4.2, used for `helper` at step `init`.

No new box kind is needed. `scraper`, `backends` and `db` have no icon: no existing icon names them. `backends` and
`db` use `storage` (they hold data); `scraper` uses `controller` (it acts on what it reads).

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 8 tiles, so it fits a phone.

- `pod`: at (1, 1), size 8 by 6, open. Positions below are relative to its corner and travel with it. The icon is at
  the back right corner of the top face; `init-status` is on the sticker.
- `c-app`: 1.4 by 1.4, at (3.3, 2.3), the middle of the Pod.
- Ghost positions, each 1.8 by 1.6 tiles, with the helper cube (1.2 by 1.2) centred in whichever it holds:
  - `pos-before`: at (0.4, 2.4), left of `c-app`.
  - `pos-beside`: at (3, 0.3), behind `c-app`.
  - `pos-output`: at (5.8, 0.6), to the right and back.
  - `pos-outgoing`: at (5.8, 3.2), to the right and front.
- `folder`: at (0.5, 4.6), size 3 by 1, in front, under `pos-before` and `c-app`. `file-mark`: on its top, centred.
- Links, both `mount`: `m-app` from the top of `folder` to the base of `c-app`; `m-helper` from the top of `folder` to the
  base of `helper`, passing in front of the positions.
- `arrow`: lies on the floor between the base of `c-app` and the helper's position, in the direction of the help.
  Before: from `pos-before` to `c-app`. Beside: both ways. Output: from `c-app` to `pos-output`, continuing to the
  edge of the Pod toward `scraper`. Outgoing: from `c-app` to `pos-outgoing`, continuing out of the Pod.
- `token-raw`: 0.5 tiles, starts on top of `c-app`. `token-std`: 0.5 tiles, ends on `scraper`.
- Outside the Pod, to the right: `scraper` at (10, 1.2), size 1.8 by 1.5. `backends`: three blocks, each 1.4 by 1,
  at (10, 3.2), (10, 4.4) and (10, 5.6).
- `db-ctl`: at (9.8, 3.2), size 2.4 by 2.4. `db`: 1.6 by 1.2, on top of `db-ctl`, at (10.2, 3.8). At rest it never
  stands inside the Pod.
- Stickers: `pod` leader to the Pod's top, label to the upper left. Cube, folder and outside-block stickers have short
  leaders. Position labels sit on the floor marks.

## Steps

"hidden" means not drawn. "Positions" are the four floor marks.

| step | `pod` and `init-status` | `c-app` | positions | `helper` | `arrow` | `folder`, `file-mark`, mounts | tokens, `scraper`, `localhost-tag` | `backends` | `db`, `db-ctl`, `db-cross` |
|---|---|---|---|---|---|---|---|---|---|
| `why` | open Pod, no status line | drawn, waiting (hollow light) | four empty, labelled | hidden | hidden | `folder` drawn empty, `m-app` | hidden | hidden | hidden |
| `init` | as before | green (running) | four, `pos-before` holding the helper | at `pos-before`, finished look (grey, check mark), sticker `fetchConfig` | one way, `pos-before` to `c-app` | `folder` with `file-mark`, `m-app` | hidden | hidden | hidden |
| `sidecar` | as before | green | four, `pos-beside` holding the helper | at `pos-beside`, green, sticker `sidecar` | two ways, `pos-beside` and `c-app` | `file-mark` gone from view, `m-app`, `m-helper` | hidden | hidden | hidden |
| `adapter` | as before | green | four, `pos-output` holding the helper | at `pos-output`, green, sticker `adapter` | one way, `c-app` to `pos-output`, on to `scraper` | `m-app`, `m-helper` | `token-std` resting on `scraper`; `scraper` drawn | hidden | hidden |
| `ambassador` | as before | green | four, `pos-outgoing` holding the helper | at `pos-outgoing`, green, sticker `ambassador` | one way, `c-app` to `pos-outgoing`, on out of the Pod | `m-app` | `localhost-tag` on the call; no tokens; `scraper` hidden | drawn, three | hidden |
| `when-not` | as before | green | four, all empty | hidden | hidden | `m-app` | hidden | hidden | `db-ctl` and `db` outside the Pod at rest; `db-cross` hidden |
| `recap` | as before | green | four, labelled; `pos-outgoing` holding the helper | at `pos-outgoing`, green, sticker `ambassador` | as `ambassador` | `m-app` | as `ambassador` | drawn, three | hidden |

`init-status` shows only while `helper` is running at `init`, never at rest.

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. No step comes near
8000 ms.

### `why` -> `init`

1. `enter` `helper`: the helper drops into `pos-before`, sticker `fetchConfig` (940 ms).
2. `show` `init-status`: the line "init running" appears on the Pod's sticker (560 ms). It overlaps beat 1 and starts
   with it.
3. `show` `m-helper`: the mount link from `folder` to the helper appears (560 ms), after beat 1 and a 120 ms gap.
4. `show` `file-mark`: the file mark appears on `folder`: the helper writes `app.conf` (560 ms). It overlaps beat 3 and
   starts with it.
5. `dim` `helper`: the helper goes to its finished look, grey with a check mark (420 ms), after beats 3 and 4 and a
   120 ms gap.
6. `hide` `m-helper` and `init-status` (420 ms). They overlap beat 5 and start with it.
7. `show` `arrow`: the one-way arrow from `pos-before` to `c-app` appears (560 ms), after beat 5 and a 120 ms gap.
8. `ready` `c-app`: the app's light turns green and pops (520 ms), after beat 7 and a 120 ms gap. The helper has
   finished before the app starts. Total about 3260 ms.

### `init` -> `sidecar`

1. `hide` `helper`: the finished helper fades out of `pos-before` (420 ms). `hide` `arrow` and `file-mark` overlap it
   and start with it.
2. `show` `helper`: the helper appears at `pos-beside`, sticker `sidecar` (560 ms), after beat 1 and a 120 ms gap.
3. `ready` `helper`: it turns green and pops (520 ms), after beat 2 and a 120 ms gap.
4. `show` `m-helper`: the mount link appears (560 ms). It overlaps beat 3 and starts with it.
5. `show` `arrow`: the two-way arrow between `pos-beside` and `c-app` appears (560 ms), after beat 3 and a 120 ms gap.
   Total about 2400 ms.

### `sidecar` -> `adapter`

1. `hide` `helper` and `arrow`: the sidecar and its arrow fade out of `pos-beside` (420 ms).
2. `show` `helper`: the helper appears at `pos-output`, sticker `adapter`, green (560 ms), after beat 1 and a 120 ms
   gap.
3. `show` `token-raw`: the odd-shaped token appears on `c-app` (560 ms), after beat 2 and a 120 ms gap.
4. `move` `token-raw`: the token travels to the helper at `pos-output` (820 ms), after beat 3 and a 120 ms gap.
5. `hide` `token-raw` and `show` `token-std`: at the helper the odd shape is replaced by the round one (560 ms), after
   beat 4 and a 120 ms gap. `pulse` `helper` overlaps it and starts with it.
6. `move` `token-std`: the round token leaves the Pod and travels to `scraper` (820 ms), after beat 5 and a 120 ms
   gap. `show` `scraper` and `show` `arrow` overlap beat 6 and start with it.
   Total about 4200 ms.

### `adapter` -> `ambassador`

1. `hide` `helper`, `arrow`, `token-std` and `scraper`: all leave (420 ms).
2. `show` `helper`: the helper appears at `pos-outgoing`, sticker `ambassador`, green (560 ms), after beat 1 and a
   120 ms gap.
3. `show` `backends`: the three backends appear outside the Pod (560 ms). It overlaps beat 2 and starts with it.
4. `show` `arrow`: the one-way arrow from `c-app` toward `pos-outgoing` and out of the Pod appears (560 ms), after
   beat 2 and a 120 ms gap.
5. `hop` `c-app`: the app sends the call (420 ms), after beat 4 and a 120 ms gap. `show` `localhost-tag` overlaps it
   and starts with it.
6. `move` `localhost-tag`: the call travels through the helper and out of the Pod to one backend (820 ms), after
   beat 5 and a 120 ms gap. `pulse` on that backend overlaps its arrival.
   Total about 3700 ms.

### `ambassador` -> `when-not`

1. `hide` `helper`, `arrow`, `backends` and `localhost-tag`: they leave (420 ms).
2. `show` `db-ctl`: its controller appears outside the Pod (560 ms), after beat 1 and a 120 ms gap. Overlapping it,
   `enter` `db` drops the database at `pos-beside`, inside the Pod (940 ms): it starts as an offset from its resting
   place outside.
3. `shake` `db`: the database is refused (480 ms), after beat 2 and a 120 ms gap.
4. `stamp` `db-cross`: the cross lands on `db` (400 ms), after beat 3 and a 120 ms gap.
5. `hide` `db-cross` (420 ms), after beat 4 and a 120 ms gap. `move` `db` overlaps it and starts with it: the database
   travels out of the Pod to rest on `db-ctl` (820 ms).
   Total about 3900 ms.

### `when-not` -> `recap`

1. `hide` `db` and `db-ctl`: they leave (420 ms).
2. `show` `helper`: the helper appears at `pos-outgoing`, sticker `ambassador` (560 ms), after beat 1 and a 120 ms gap.
   `show` `arrow` and `backends` overlap it and start with it.
3. `pulse` `pod`: the whole Pod pulses once, `c-app` unchanged inside (560 ms), after beat 2 and a 120 ms gap.
   Total about 1800 ms.

## Counts and labels

Counts on the stage (two):

- `helpers`, "Helper roles shown", limit 4.
- `changes`, "Changes to the application image", limit 0.

Scene label keys (texts in `en.yaml`, kept short): `report`, `app`, `before`, `beside`, `output`, `outgoing`,
`fetchConfig`, `sidecar`, `adapter`, `ambassador`, `sharedVolume`, `localhost`, `ownFormat`, `standardFormat`,
`scraper`, `backend`, `database`, `ownWorkload`, `initStatus`.

## Must not show

- The application's image changing: `c-app` keeps one look and one sticker from first step to last.
- The init container still running when the app starts.
- The database inside the Pod at rest.

## Reduced motion and small screens

Each step's still state has to say where the app is, which position the helper holds and the direction of its arrow,
without any animation. The counts line carries helpers and changes.

- `why`: Pod open, `app` in the middle, four empty labelled positions; helpers 0, changes 0.
- `init`: helper at `before`, finished look, arrow toward `app`, file on `emptyDir work`; helpers 1, changes 0.
- `sidecar`: helper at `beside`, two-way arrow with `app`; helpers 2, changes 0.
- `adapter`: helper at `output`, arrow from `app` outward, a round `name value` token at `scraper`; helpers 3, changes 0.
- `ambassador`: helper at `outgoing`, arrow from `app` out of the Pod, three backends outside; helpers 4, changes 0.
- `when-not`: all four positions empty, `database` outside on its own controller; helpers 4, changes 0.
- `recap`: as `ambassador`, with all four positions labelled; helpers 4, changes 0.

Where numbered markers replace stickers, the caption list repeats each sticker: the Pod, the four position names, the
helper's current name, `app`, the volume, and, where drawn, `scraper`, `backend` and `database` with its controller.
