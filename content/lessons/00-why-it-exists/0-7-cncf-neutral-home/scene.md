# Scene brief: 0.7 The CNCF: a neutral home

The Kubernetes wheel from lesson 0.6 starts inside the Google block and ends on the top shelf of the foundation. No
Kubernetes API object appears anywhere.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `google` | a company block, where the wheel starts | `set` | none | Google (`google`) |
| `co-a`, `co-b`, `co-c` | other company blocks, anonymous | `set` | none | Company A (`coA`), Company B (`coB`), Company C (`coC`) |
| `wheel` | the Kubernetes project: the same seven-spoke wheel as lesson 0.6 | `controller` | none | Kubernetes (`kubernetes`) |
| `cncf` | the foundation, a large block above the companies, a home for projects. Same actor at both stages: a `ghost` outline at lesson 0.6's position (the box labelled "a foundation?") at `one-owner`, a `set` drawn large from `foundation` on | `ghost`, then `set` | none | CNCF (`cncf`), with the sub-label "part of the Linux Foundation" (`lf`) |
| `board` | the Governing Board | `controller` | none | Governing Board (`board`) |
| `toc` | the Technical Oversight Committee | `controller` | none | TOC (`toc`) |
| `steering` | the Steering Committee and the SIGs, drawn as one body | `controller` | none | Steering Committee and SIGs (`steering`) |
| `shelf-sandbox`, `shelf-incubating`, `shelf-graduated` | three shelves inside `cncf`, lowest to highest | `set` | none | sandbox (`sandbox`), incubating (`incubating`), graduated (`graduated`) |
| `other-1`, `other-2` | unnamed projects on the lower shelves | `ghost` | none | none |
| `grad` | a stamp on the wheel, like the retired ReplicaSet's `rev N` stamp | stamp | none | graduated (`gradStamp`) |

No new box kind and no new icon is needed. Every actor above uses a kind and a style that exist in
`docs/visual-vocabulary.md`. The wheel is the artwork drawn for lesson 0.6, reused as is.

Links, by existing line style: dashed (`selector` style) means a relationship that is not settled; solid (`mount`
style) means a settled one. Links: `wheel` to each of `co-a`, `co-b`, `co-c` (dashed at `one-owner`, solid from
`foundation`), `board` to each company block (solid), `toc` to the `cncf` project area (solid), `steering` to `wheel`
(solid).

## Layout

Floor about 12 by 8 tiles. Units are grid tiles, x to the right, y towards the viewer. Heights are for the artist to tune.

- Company blocks, each 2.4 by 1.8, low, in one row at y 5.8: `google` x 0.4, `co-a` x 3.4, `co-b` x 6.4, `co-c` x 9.4.
- `wheel`: 1.4 by 1.4. At `one-owner`, on top of `google`, centred on it (x 0.9, y 6.0). From `foundation` to `who-decides`, on the `cncf` plate at x 4.0, y 2.2. At `maturity` and `recap`, on `shelf-graduated` at x 9.0, y 1.0.
- `cncf`: x 0.4, y 0.4, size 11.2 by 4.6, height about 0.3. At `one-owner` it is the dashed ghost outline of the same footprint, with no height.
- `board`: 2.2 by 1.0 at x 0.9, y 0.9, on the `cncf` plate. `toc`: 2.2 by 1.0 at x 3.6, y 0.9. They sit in one row, the same size, with no link between them. `steering`: 2.8 by 1.0 at x 3.2, y 3.7, beside the wheel's `foundation` place.
- Shelves, a staircase on the right half of `cncf`, each 3.0 by 1.1: `shelf-sandbox` x 8.2, y 3.5, height 0.3; `shelf-incubating` x 8.2, y 2.3, height 0.8; `shelf-graduated` x 8.2, y 1.1, height 1.3. Their stickers sit at their front edges.
- `other-1`: 0.9 by 0.9 on `shelf-sandbox`, x 9.0, y 3.6. `other-2`: 0.9 by 0.9 on `shelf-incubating`, x 9.0, y 2.4.
- Links run: `board` down to the four company blocks, crossing the front edge of `cncf`; `toc` to the left half of the `cncf` plate, where `wheel` stood (the project area); `steering` to `wheel`, stretching when the wheel moves to the shelf. `wheel` to `co-a`, `co-b`, `co-c` at `one-owner`.
- `grad`: on the wheel's front face, as the `rev N` stamp is on a retired ReplicaSet.

## Steps

State of each actor at each step. "absent" means not on stage.

| step | google | co-a, co-b, co-c | wheel | cncf | links | board | toc | steering | shelves | other-1, other-2 | grad |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `one-owner` | on stage, wheel on top | on stage | inside `google` | empty dashed outline (`ghost`), no sticker `lf` | wheel to each of the three companies, dashed | absent | absent | absent | absent | absent | absent |
| `foundation` | on stage, now one company block among four | on stage | inside `cncf`, at x 4.0, y 2.2 | on stage as a large `set`, stickers `cncf` and `lf` | wheel to the three companies, solid | absent | absent | absent | absent | absent | absent |
| `who-decides` | as above | as above | as above | as above | solid links remain; `board` to the four companies, `toc` to the project area, `steering` to the wheel | on stage | on stage | on stage | absent | absent | absent |
| `maturity` | as above | as above | on `shelf-graduated` | as above | as above, the steering link stretched to the wheel | on stage | on stage | on stage | three shelves, bottom to top | one on each of the two lower shelves | on the wheel |
| `recap` | as above | as above | as `maturity` | as above | as above | each pulsed once | each pulsed once | each pulsed once | as `maturity` | as `maturity` | as `maturity` |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, stamp 400, plus 120 between
sequential beats. Every step stays under 8000 ms.

### `one-owner` -> `foundation`

1. `enter` `cncf`: the foundation lands as a large `set` where the ghost outline stood (the outline is the same actor and is replaced as it lands), 940 ms. Starts at 0. Ends at 940 ms.
2. `move` `wheel` from `google` up into `cncf`, with an arc, 820 ms. Starts at 1060 ms, after beat 1. Ends at 1880 ms.
3. `show` the three links of the wheel, dashed becoming solid, as one beat: the relationships are settled, 560 ms. Starts at 2000 ms, after beat 2. Ends at 2560 ms.

### `foundation` -> `who-decides`

1. `enter` `board`, 940 ms. Starts at 0. Ends at 940 ms.
2. `show` the four links of `board` to the company blocks, as it lands, 560 ms. Starts at 1060 ms, after beat 1. Ends at 1620 ms.
3. `enter` `toc`, 940 ms. Starts at 1740 ms, after beat 2. Ends at 2680 ms.
4. `show` the link of `toc` to the project area, 560 ms. Starts at 2800 ms, after beat 3. Ends at 3360 ms.
5. `enter` `steering`, 940 ms. Starts at 3480 ms, after beat 4. Ends at 4420 ms.
6. `show` the link of `steering` to `wheel`, 560 ms. Starts at 4540 ms, after beat 5. Ends at 5100 ms.

No beats overlap: each body arrives alone, so the reader sees which link belongs to which body.

### `who-decides` -> `maturity`

1. `show` `shelf-sandbox`, 560 ms. Starts at 0. Ends at 560 ms.
2. `show` `shelf-incubating`, 560 ms. Starts at 680 ms, after beat 1. Ends at 1240 ms.
3. `show` `shelf-graduated`, 560 ms. Starts at 1360 ms, after beat 2. Ends at 1920 ms.
4. `show` `other-1` and `other-2` together, on the two lower shelves, 560 ms. Starts at 2040 ms, after beat 3. Ends at 2600 ms.
5. `move` `wheel` to the top shelf, with an arc, 820 ms; the steering link stretches with it. Starts at 2720 ms, after beat 4. Ends at 3540 ms.
6. `stamp` `grad` on the wheel, 400 ms. Starts at 3660 ms, after beat 5. Ends at 4060 ms.

### `maturity` -> `recap`

1. `pulse` `board`, 560 ms. Starts at 0. Ends at 560 ms.
2. `pulse` `toc`, 560 ms. Starts at 680 ms, after beat 1. Ends at 1240 ms.
3. `pulse` `steering`, 560 ms. Starts at 1360 ms, after beat 2. Ends at 1920 ms.

## Counts and labels

Two counts on the stage, in this order:

- company blocks holding the wheel (`owners`, short "wheel holders"), limit 1: 1, 0, 0, 0, 0. It goes from 1 to 0 at `foundation` and stays there.
- CNCF maturity levels (`levels`, short "maturity levels"), limit 3: 0, 0, 0, 3, 3. It reaches 3 at `maturity`, as the three shelves appear.

Scene labels: `google` = Google, `coA` = Company A, `coB` = Company B, `coC` = Company C, `kubernetes` = Kubernetes,
`cncf` = CNCF, `lf` = part of the Linux Foundation, `board` = Governing Board, `toc` = TOC, `steering` = Steering
Committee and SIGs, `sandbox` = sandbox, `incubating` = incubating, `graduated` = graduated, `gradStamp` = graduated.

## Must not show

- Real company logos, or any company name other than Google.
- A count of CNCF projects or members. It changes monthly.
- Money amounts.
- The Governing Board drawn above the TOC, or linked to it, as its boss. They stand side by side, the same size.

## Reduced motion and small screens

Each step's still picture must show where the wheel is and which body links to what:

- `one-owner`: the wheel is inside the `google` block; three dashed links join it to the other companies; an empty dashed outline stands where the foundation will be.
- `foundation`: the wheel is inside the `cncf` block; Google is one of four equal company blocks; all links are solid; the count of company blocks holding the wheel reads 0.
- `who-decides`: the wheel is inside `cncf`; `board` links to the four company blocks, `toc` to the project area, `steering` to the wheel.
- `maturity`: the wheel stands on the top shelf of three, with the graduated stamp; two unnamed tiles are on the lower shelves; the steering link still reaches the wheel.
- `recap`: as `maturity`, with the three bodies visible.

The counts line carries both numbers at every step, so they do not depend on the stickers.
