# Scene brief: 3.5 Alpha, beta, GA and feature gates

Three shelves stay on stage for the whole lesson, left to right: alpha, beta, stable. One crate, the made-up feature
`FeatureX`, climbs from the first shelf to the third. Each shelf carries the same three lamps: on by default, may
change, may vanish. A lamp shows a tick when the stage keeps that promise and a cross when it does not, so the lamps are
the badge and the crate moving is one feature living through the stages. The reader counts the ticks: 0, 1, 3.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `shelf-alpha`, `shelf-beta`, `shelf-stable` | three low platforms, left to right | `node` | none | alpha (`alpha`), beta (`beta`), stable (`stable`) |
| `crate` | the feature, a small box that stands on a shelf | `config` | none | FeatureX (`feature`) |
| `lamp-alpha-d`, `lamp-beta-d`, `lamp-stable-d` | the "on by default" lamp of each shelf | `lamp` (NEW) | none | on by default (`lampDefault`) |
| `lamp-alpha-c`, `lamp-beta-c`, `lamp-stable-c` | the "may change" lamp of each shelf | `lamp` (NEW) | none | may change (`lampChange`) |
| `lamp-alpha-v`, `lamp-beta-v`, `lamp-stable-v` | the "may vanish" lamp of each shelf | `lamp` (NEW) | none | may vanish (`lampVanish`) |
| `chip-version` | small chip that rides beside the crate; reads the API version form of the stage | `config` | none | `chipVersionAlpha`, then `chipVersionBeta`, then `chipVersionStable` |
| `chip-gate` | small chip that rides beside the crate; reads the gate state | `config` | none | `gateOff`, then `gateOn`, then `gateLocked` |
| `timer` | a sticker on `shelf-beta` with a bar that is mostly used up | no box, a sticker and a bar | none | beta clock (`timer`) |
| `table` | small table of three rows under the shelves | `mini-table` (NEW) | none | header (`tableHead`); rows are data, not labels (see Counts and labels) |
| `badge-alpha`, `badge-beta`, `badge-stable` | three small stickers in a row | none, sticker only | none | alpha, beta, stable (`alpha`, `beta`, `stable`) |

NEW element `lamp`: a small round light on a shelf, with a mark inside it: a tick (promise kept), a cross (not kept),
or the cross faded to 40% (`dim`: kept for now, with a deadline). `config` and the other kinds are for objects and
settings; none of them reads as an indicator that has states. The mark, not the hue, carries the meaning. 4.4's Pod
light is tied to a Pod's status and sits on a Pod face, so it does not fit. If another lesson has built `lamp` first,
reuse it unchanged.

NEW element `mini-table`: a flat panel with a header row and three body rows of three cells (gate, stage, default).
No existing kind draws text in cells. It is drawn from the lesson's labels and the three rows below; the rows are the
only real names and numbers on the stage.

`shelf-*` use `node` as a low plain platform with no icon. `boundary` would also do but is NEW; `node` is not.

No new icon is needed.

## Layout

Units are grid tiles, x to the right, y towards the viewer. The scene spans about 10.2 by 8 tiles.

- `shelf-alpha`: x 0, y 0.8, size 3.0 by 2.8, height about 0.3. `shelf-beta`: x 3.6, y 0.8. `shelf-stable`: x 7.2, y 0.8.
- `lamp-<shelf>-d`, `-c`, `-v`: along the back of each shelf, x shelf + 0.3, +1.1 and +1.9, y 1.0, each 0.6 by 0.6, height about 0.25.
- `crate`: x shelf + 0.3, y 2.0, size 0.9 by 0.9, height about 0.6. It rests on `shelf-alpha` first.
- `chip-version`: x shelf + 1.5, y 1.9, size 1.3 by 0.6, flat. `chip-gate`: x shelf + 1.5, y 2.7, size 1.3 by 0.6, flat. Both move by the same distance as `crate`.
- `timer`: on the front edge of `shelf-beta`, x 3.9, y 3.3, size 2.4 by 0.4.
- `table`: x 1.2, y 4.8, size 7.8 by 3.0, flat panel, three rows.
- `badge-alpha`: x 0.5, y 2.4. `badge-beta`: x 4.1, y 2.4. `badge-stable`: x 7.7, y 2.4. Each 2.0 by 1.2, where the shelf stood.
- No links in this scene.

## Steps

"absent" means not on stage. A lamp is `tick`, `cross` or `dim`.

| step | shelves | crate, chip-version, chip-gate | lamps | timer | table | badges |
|---|---|---|---|---|---|---|
| `two-labels` | all three on stage, empty | `chip-version` reads `chipVersionAlpha` and `chip-gate` reads `gateOff`, beside the shelves; no crate | absent | absent | absent | absent |
| `alpha` | as above | on `shelf-alpha`; chips read `chipVersionAlpha`, `gateOff` | alpha shelf: default `cross`, change `cross`, vanish `cross`; the other shelves' lamps absent | absent | absent | absent |
| `beta` | as above | on `shelf-beta`; chips read `chipVersionBeta`, `gateOn` | alpha as above; beta: default `tick`, change `cross`, vanish `dim`; stable absent | absent | absent | absent |
| `beta-clock` | `shelf-beta` pulsed once | as above | as above | on `shelf-beta`, bar mostly used up | absent | absent |
| `stable` | as above | on `shelf-stable`; `chip-version` reads `chipVersionStable`, `chip-gate` reads `gateLocked` and is greyed | all three shelves; stable: three `tick` | absent | absent | absent |
| `gates` | as above | as above | as above | absent | on stage, header and three rows | absent |
| `badge` | absent | absent | absent | absent | absent | on stage, three in a row |
| `recap` | absent | absent | absent | absent | absent | as above |

The table rows, as the 1.37 reference lists them: `ImageVolumeWithDigest`, alpha, false; `HPAScaleToZero`, beta, true; `JobManagedBy`, stable, true.

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, stamp 400, dim 420, plus 120
between sequential beats. Every step stays under 8000 ms. Beats run in order unless noted.

### `two-labels` -> `alpha`

1. `enter` `crate`: the feature arrives on the alpha shelf. (0 to 940)
2. `show` `lamp-alpha-d`, `lamp-alpha-c`, `lamp-alpha-v`: the three lamps of the alpha shelf appear, each with a cross. The three overlap each other. (1060 to 1620)

### `alpha` -> `beta`

1. `move` `crate`: the crate goes from the alpha shelf to the beta shelf. (0 to 820)
2. `move` `chip-version`, `move` `chip-gate`: the chips go with it, and their labels change to `chipVersionBeta` and `gateOn` where they land. Both overlap beat 1.
3. `show` `lamp-beta-d`, `lamp-beta-c`, `lamp-beta-v`: the beta lamps appear, a tick, a cross and a cross. They overlap each other. (940 to 1500)
4. `dim` `lamp-beta-v`: its cross fades to 40%: not dropped, but on a deadline. (1620 to 2040)

### `beta` -> `beta-clock`

1. `show` `timer`: the timer sticker and its bar appear on the beta shelf. (0 to 560)
2. `pulse` `shelf-beta`: the shelf draws attention to the timer. (680 to 1240)

### `beta-clock` -> `stable`

1. `move` `crate`: the crate goes from the beta shelf to the stable shelf. (0 to 820)
2. `move` `chip-version`, `move` `chip-gate`: the chips go with it; `chip-version` now reads `chipVersionStable`. Both overlap beat 1.
3. `hide` `timer`: the clock is gone because the crate left beta. It overlaps beat 1. (0 to 420)
4. `show` `lamp-stable-d`, `lamp-stable-c`, `lamp-stable-v`: three ticks. They overlap each other. (940 to 1500)
5. `stamp` `chip-gate`: the chip greys out and reads `gateLocked`. (1620 to 2020)

### `stable` -> `gates`

1. `show` `table`: the three-row table appears below the shelves. (0 to 560)

### `gates` -> `badge`

1. `hide` `table`, `hide` `shelf-alpha`, `hide` `shelf-beta`, `hide` `shelf-stable`, `hide` `crate`, `hide` `chip-version`, `hide` `chip-gate`, and `hide` of the nine lamps: the stage clears, the shelves shrinking into the badges. All overlap each other. (0 to 420)
2. `show` `badge-alpha`, `badge-beta`, `badge-stable`: the three badges appear in a row. They overlap each other. (540 to 1100)

### `badge` -> `recap`

1. No beat. The scene is unchanged.

## Counts and labels

- `promises`: max 3. The count is the number of ticks on the lamps of the shelf that holds the crate: 0 at `two-labels` and `alpha`, 1 at `beta` and `beta-clock`, 3 from `stable` on. A `dim` lamp is not counted.
- Labels: `alpha`, `beta`, `stable`, `feature`, `lampDefault`, `lampChange`, `lampVanish`, `chipVersionAlpha`, `chipVersionBeta`, `chipVersionStable`, `gateOff`, `gateOn`, `gateLocked`, `timer`, `tableHead`.
- Only the lamps of the shelf that holds the crate carry stickers; the others read by position.
- The engine has no action that runs a bar down. The timer's bar is drawn already mostly used up when it appears.

## Must not show

- A real feature name on the crate: it is `FeatureX`.
- A feature going backwards: the crate only moves right.
- Dates or release numbers on the shelves. The table carries the only real rows.
- A hue-only lamp: tick, cross and dim differ by mark, not by colour.

## Reduced motion and small screens

- Under reduced motion each beat is a 150 ms fade. Each step still shows which shelf holds the crate (the crate and its two chips stand on that shelf) and the three lamp states of that shelf.
- `two-labels`: three empty shelves and two chips. `alpha`: crate on alpha, three crosses. `beta`: crate on beta, tick, cross, dim. `beta-clock`: the same, with the timer. `stable`: crate on stable, three ticks, the gate chip reads locked on.
- With numbered markers in place of stickers, a marker caption names each lamp by position (on by default, may change, may vanish) and says tick, cross or dim.
- `gates`: the table is text; its three rows are the same on every screen size.
