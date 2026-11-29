# Scene brief: 0.6 Kubernetes is born

A timeline fills from left to right, from 2013 to July 2015. Each step lights one point and adds the people or
companies involved: a private idea, then a public project, then a shared one. No Kubernetes resource appears; the
wheel is the project itself. Every date on stage comes from the lesson text.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `line` | a horizontal timeline along the bottom with three points, plus a smaller tick for July 2014 between the last two | NEW `timeline` | none | 2013 (`y2013`), June 2014 (`jun2014`), July 2014 (`jul2014`), July 2015 (`jul2015`) |
| `google` | a company block | `set` (a plain grouping block) | none | Google (`google`) |
| `box` | the closed internal project inside `google`, present at `inside` | `ghost` | none | internal (`internal`) |
| `wheel` | the project, drawn as a plain seven-spoke ship's wheel | `controller` | none (the wheel is the drawing itself) | Project Seven (`seven`) until `public`, then Kubernetes (`kubernetes`) |
| `commit` | a small mark beside the wheel | `stamp` shape (as the `rev N` stamp) | none | first commit (`commit`) |
| `co-1` | a company block | `set` | none | Microsoft (`microsoft`) |
| `co-2` | a company block | `set` | none | Red Hat (`redhat`) |
| `co-3` | a company block | `set` | none | IBM (`ibm`) |
| `co-4` | a company block | `set` | none | Docker (`docker`) |
| `more` | a small tile naming the three other companies the post lists; not a company block | `ghost` | none | Mesosphere, CoreOS, SaltStack (`more`) |
| `link-1` .. `link-4` | one link from each company block to `wheel` | solid link (the `mount` style) | none | none |
| `v1` | a stamp on the wheel | `stamp` shape | none | v1.0 (`v1`) |
| `foundation` | a dashed empty block above the wheel, visible at `v1` and `recap` | `ghost` | none | a foundation? (`foundation`) |

NEW kind `timeline`: no existing kind is a flat strip with lit points. `node` is a machine, and `set` is a holder of
Pods; either would mislead. It is a low bar with round points that light, and the lit part is drawn in the controller
amber or the ink, never by hue alone: a lit point is filled and larger, an unlit one is an empty ring.

`commit` and `v1` reuse the stamp shape the vocabulary draws for a retired ReplicaSet's `rev N`. No new icon is
needed, and no new link style: the four links are the solid `mount` line, the nearest plain line, and the step text
says they mean "joined the project".

The blueprint named no kind for `line`, `commit`, `v1` or the links; these are the choices above.

## Layout

Floor about 12 by 8 tiles. Units are grid tiles, x to the right, y towards the viewer. Heights are for the artist to
tune.

- `line`: bar at x 0.5, y 7.0, size 11 by 0.4, low. Points on it: `y2013` at x 1.0, `jun2014` at x 4.6, `jul2015`
  at x 11.0. The July 2014 tick is smaller, at x 6.3 (kept off the middle so the labels do not touch).
- `google`: block at x 0.3, y 1.8, size 3.4 by 3.2. Stays on stage from `inside` to `recap`.
- `box`: ghost at x 1.3, y 3.0, size 1.4 by 1.4, inside `google`.
- `wheel`: 1.8 by 1.8. At `seven` it stands inside `google` at x 1.2, y 2.7. From `public` it rests in the centre at
  x 5.4, y 2.7. The `move` is 4.2 tiles to the right.
- `commit`: stamp 1.2 by 0.6 at x 3.9, y 3.4, left of the wheel's resting place.
- `co-1`: block at x 8.0, y 0.8, size 1.7 by 1.3. `co-2`: x 9.9, y 0.8. `co-3`: x 8.0, y 2.8. `co-4`: x 9.9, y 2.8.
- `more`: ghost tile at x 8.0, y 4.8, size 3.6 by 0.8 (wide enough for three company names).
- `v1`: stamp on the wheel's top face, 1.0 wide.
- `foundation`: dashed ghost at x 4.9, y 0.5, size 2.8 by 1.4, above the wheel.
- Links: `link-1` .. `link-4` run from each company block's near edge to the wheel's right side, as straight lines.

## Steps

"absent" means not on stage.

| step | line | google | box | wheel | commit | co-1..co-4 | more | links | v1 | foundation |
|---|---|---|---|---|---|---|---|---|---|---|
| `inside` | only `y2013` lit | on stage | present, closed | absent | absent | absent | absent | absent | absent | absent |
| `seven` | `y2013` lit | on stage | absent | in `google`, sticker Project Seven, seven spokes lit in turn | absent | absent | absent | absent | absent | absent |
| `public` | `y2013` and `jun2014` lit | on stage, empty | absent | in the centre, sticker Kubernetes | stamped beside the wheel | absent | absent | absent | absent | absent |
| `joined` | adds the `jul2014` tick | on stage | absent | in the centre | present | four blocks around the wheel | present | four, one per company | absent | absent |
| `v1` | all points lit, `jul2015` last | on stage | absent | in the centre, carries the stamp | present | four blocks | present | four | stamped on the wheel | dashed, empty, above the wheel |
| `recap` | all points lit, each pulsed once | on stage | absent | as `v1` | present | four blocks | present | four | present | present |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, stamp 400, plus 120 between
sequential beats. Every step stays under 8000 ms.

### `inside` -> `seven`

1. `hide` `box`: the closed box opens and goes. Starts at 0, ends at 420.
2. `enter` `wheel`: the wheel appears in the place of the box, in the Google block, with the sticker Project Seven.
   Starts at 540, ends at 1480.
3. `pulse` `wheel`: one pulse, with the seven spokes lighting one by one inside it as a single beat. Starts at 1600,
   ends at 2160.

All three run in order.

### `seven` -> `public`

1. `show` `line`: the point `jun2014` lights. Starts at 0, ends at 560.
2. `move` `wheel`: it leaves `google` for the centre, 4.2 tiles to the right. Starts at 0, ends at 820. Beats 1 and 2
   overlap, because the point lights as the wheel goes public. The sticker changes to Kubernetes where it lands.
3. `stamp` `commit`: the first commit mark lands beside the wheel. Starts at 940, ends at 1340.

### `public` -> `joined`

1. `show` `line`: the July 2014 tick appears. Starts at 0, ends at 560.
2. `enter` `co-1`: Microsoft drops in. Starts at 680, ends at 1620.
3. `show` `link-1`: its link to the wheel. Starts at 1620, ends at 2180.
4. `enter` `co-2`: Red Hat. Starts at 1740, ends at 2680.
5. `show` `link-2`. Starts at 2680, ends at 3240.
6. `enter` `co-3`: IBM. Starts at 2800, ends at 3740.
7. `show` `link-3`. Starts at 3740, ends at 4300.
8. `enter` `co-4`: Docker. Starts at 3860, ends at 4800.
9. `show` `link-4`. Starts at 4800, ends at 5360.
10. `show` `more`: the tile naming Mesosphere, CoreOS and SaltStack. Starts at 4800, ends at 5360.

Beats 3, 5, 7 and 9 each overlap the next company's `enter`, so the companies keep arriving while the links draw.
Beat 10 overlaps beat 9. The rest run in order.

### `joined` -> `v1`

1. `show` `line`: the last point, `jul2015`, lights. Starts at 0, ends at 560.
2. `stamp` `v1`: the v1.0 stamp lands on the wheel. Starts at 680, ends at 1080.
3. `show` `foundation`: the dashed empty block appears above the wheel. Starts at 1200, ends at 1760.

All three run in order.

### `v1` -> `recap`

1. `pulse` `line`: the `y2013` point. Starts at 0, ends at 560.
2. `pulse` `line`: the `jun2014` point. Starts at 680, ends at 1240.
3. `pulse` `line`: the `jul2015` point. Starts at 1360, ends at 1920.

All three run in order. The July 2014 tick does not pulse.

## Counts and labels

Counts on the stage:

- Companies named as part of the project (`backers`): 1 at `inside`, `seven` and `public`; 8 at `joined`, `v1` and
  `recap` (Google, the four company blocks and the three companies in the tile). No max or floor. The stage shows the step's value; the one-by-one
  rise at `joined` is told by the company blocks arriving.
- Months since the first public commit (`months`): 0 until `public`, 1 at `joined`, 13 at `v1` and `recap`.

Scene labels (keys): `y2013`, `jun2014`, `jul2014`, `jul2015`, `google`, `internal`, `seven`, `kubernetes`, `commit`,
`more`, `v1`, `foundation`, `microsoft`, `redhat`, `ibm`, `docker`.

## Must not show

- The Star Trek character, or any copyrighted artwork.
- The official Kubernetes logo in full colour. A plain seven-spoke wheel in the diagram's own style is enough.
- Company logos. Names in text only.
- The CNCF by name before lesson 0.7's hand-off. The foundation block says only "a foundation?".
- Any date that is not in the lesson text.

## Reduced motion and small screens

Each still picture must read from the lit points of the timeline and the number of company blocks around the wheel.

- `inside`: one lit point, 2013, and a closed box inside the Google block.
- `seven`: the same single lit point, and a wheel with seven spokes in the Google block.
- `public`: two lit points, and the wheel outside the Google block with the first commit mark.
- `joined`: the July 2014 tick, and four company blocks around the wheel.
- `v1`: all points lit, the v1.0 stamp on the wheel, and the dashed empty foundation block above it.
- `recap`: the same picture as `v1`, with the three points pulsed once; with no motion, it reads as `v1`.

With numbered markers in place of stickers, the caption list names the points (2013, June 2014, July 2014, July 2015),
the four companies, the stamp and the empty foundation block.
