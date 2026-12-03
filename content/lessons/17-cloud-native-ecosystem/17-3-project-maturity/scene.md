# Scene brief: 17.3 Project maturity: Sandbox, Incubating, Graduated, Archived

One made-up project, the box `meshy`, rises through three shelves and collects cards of evidence on the way. A second
box leaves sideways into a storeroom. No Kubernetes API object appears. Nothing here is a real project's record except
the three names on the top shelf, which the CNCF projects page lists as graduated.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `shelf-sandbox`, `shelf-incubating`, `shelf-graduated` | three stacked plates, lowest to highest, a staircase | NEW layer (asked for in 12.8) | none | Sandbox (`sandbox`), Incubating (`incubating`), Graduated (`graduated`) |
| `storeroom` | the place for archived projects, beside the shelves | `ghost` | none | Archived (`archived`) |
| `box` | the made-up project | `container` | none | meshy (`meshy`) |
| `cards` | five chips, one per kind of evidence: `neutral-home`, `adopters`, `active-maintainers`, `two-organisations`, `security-audit` | `config` | none | neutral home (`neutralHome`), adopters (`adopters`), active maintainers (`activeMaintainers`), two organisations (`twoOrganisations`), security audit (`securityAudit`) |
| `peers` | three small boxes on the top shelf: `peer-argo`, `peer-buildpacks`, `peer-cert-manager` | `container` | none | Argo (`peerArgo`), Buildpacks (`peerBuildpacks`), cert-manager (`peerCertManager`) |
| `box-2` | a second project box, on the middle shelf, that goes to the storeroom | `container` | none | none (its label is the greyed name `box-2`, not a label key) |
| `lamps` | the maintainer lamps on `box-2`, lit then dark | NEW lamp (already asked for) | none | none |
| `toc` | the Technical Oversight Committee, shown as a person | NEW person (asked for in 13.5) | none | TOC (`toc`), with a short `vote` (`vote`) sticker while it votes |
| `check` | the count sticker next to `box` | none (a sticker only) | none | check yourself: n (`checkYourself`) |

NEW layer: a stacked plate that several boxes sit on at three heights. `set` is a low slab that holds Pods and `node` is
a machine plate, so each would carry the wrong meaning. It was asked for in 12.8.

Peer names are label keys added beyond the blueprint's list, because the names on the shelf need text from `en.yaml`.

## Layout

Floor about 12 by 8.4 tiles. Units are grid tiles, x to the right, y towards the viewer.

- `shelf-graduated`: 7.4 by 1.6 at x 0.6, y 2.0, height 1.3. `shelf-incubating`: 7.4 by 1.6 at x 0.6, y 3.8, height 0.8.
  `shelf-sandbox`: 7.4 by 1.6 at x 0.6, y 5.6, height 0.3. Stickers sit on the front edges.
- `storeroom`: 3.0 by 3.2 dashed ghost at x 8.8, y 4.0, no height. Its sticker is on its front edge.
- `box`: 1.0 by 1.0. At `why-levels` on the floor at x 1.2, y 7.2. At `sandbox` on `shelf-sandbox` at x 1.2, y 5.8. At
  `incubating` on `shelf-incubating` at x 1.2, y 4.0. From `graduated` on `shelf-graduated` at x 1.2, y 2.2. `check` sits
  on the box's right side.
- `cards`: each 1.2 by 0.5. A card rides on the box's top, stacked, while the box climbs. At `using` and `recap` each card
  rests on its own shelf: `neutral-home` on `shelf-sandbox` at x 2.8, y 5.8; `adopters` and `active-maintainers` on
  `shelf-incubating` at x 2.8 and 4.2, y 4.0; `two-organisations` and `security-audit` on `shelf-graduated` at x 2.8 and
  4.2, y 2.2.
- `peers`: each 0.9 by 0.9 on `shelf-graduated` at y 2.3 and x 5.2, 6.2, 7.2 (Argo, Buildpacks, cert-manager).
- `box-2`: 1.0 by 1.0 on `shelf-incubating` at x 6.2, y 4.0. It ends inside `storeroom` at x 9.8, y 5.2. `lamps`: two
  small lamps on its front face.
- `toc`: 1.0 by 1.0 on the floor at x 9.4, y 2.2, right of `shelf-graduated`.
- No links. Nothing here is owned or selected by anything.

## Steps

| step | shelves | storeroom | box and check | cards | peers | box-2 and lamps | toc |
|---|---|---|---|---|---|---|---|
| `why-levels` | three, empty | empty ghost outline | `box` on the floor, no sticker count shown | none | absent | absent | absent |
| `sandbox` | as above | as above | on `shelf-sandbox`; check yourself: 4 | `neutral-home` on the box | absent | absent | absent |
| `incubating` | as above | as above | on `shelf-incubating`; check yourself: 2 | three on the box | absent | absent | absent |
| `graduated` | as above | as above | on `shelf-graduated`; check yourself: 0 | five on the box | three on the top shelf | absent | on stage, `vote` sticker |
| `archived` | as above | holds `box-2`, label grey | as `graduated` | five on the box | as above | in the storeroom, lamps dark | on stage, no `vote` sticker |
| `using` | as above | as above | as `graduated` | each card on its own shelf | as above | as above | on stage |
| `recap` | as above | as above | as `using` | as `using` | as above | as above | on stage |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, dim 420, plus 120 between
sequential beats. Every step stays under 8000 ms. The first step shows its state at once.

### `why-levels` -> `sandbox`

1. `show` `cards` (`neutral-home`) on the box: the first piece of evidence.
2. `move` `box` to `shelf-sandbox`, with the card riding on it. Starts with beat 1; no gap.
3. `pulse` `check` as it reads 4.

Total about 560 + 820 + 120 + 560 with beats 1 and 2 overlapping: about 1500 ms.

### `sandbox` -> `incubating`

1. `show` `cards` (`adopters`) on the box.
2. `show` `cards` (`active-maintainers`) on the box. Starts with beat 1.
3. `move` `box`, with its three cards, to `shelf-incubating`. After beats 1 and 2.
4. `pulse` `check` as it reads 2.

Total about 560 + 120 + 820 + 120 + 560 = 2180 ms.

### `incubating` -> `graduated`

1. `show` `cards` (`two-organisations`) on the box.
2. `show` `cards` (`security-audit`) on the box. Starts with beat 1.
3. `enter` `peers`, all three at once, on the top shelf. Starts with beat 1.
4. `show` `toc`, with its `vote` sticker. After beats 1 to 3.
5. `pulse` `toc`: the vote.
6. `move` `box`, with its five cards, to `shelf-graduated`, beside `peers`.
7. `pulse` `check` as it reads 0.

Beats 1 to 3 overlap (940 ms, the longest is the entrance). Total about 940 + 120 + 560 + 120 + 560 + 120 + 820 + 120 +
560 = 3920 ms.

### `graduated` -> `archived`

1. `hide` `toc` sticker `vote`: the vote is over.
2. `enter` `box-2` on `shelf-incubating`, lamps lit. Starts with beat 1.
3. `dim` `lamps` on `box-2`: the maintainers have gone. After beat 2.
4. `move` `box-2` sideways into `storeroom`. After beat 3.
5. `dim` `box-2` label: it greys out. Starts with beat 4.

Total about 940 + 120 + 420 + 120 + 820 = 2420 ms.

### `archived` -> `using`

1. `move` each of the five `cards` from the box to its own shelf, all at once.

Total about 820 ms.

### `using` -> `recap`

1. `pulse` `shelf-sandbox`.
2. `pulse` `shelf-incubating`. After beat 1.
3. `pulse` `shelf-graduated`. After beat 2.
4. `pulse` `storeroom`. After beat 3.

Total about 4 x 560 + 3 x 120 = 2600 ms.

## Counts and labels

Two counts on the stage, from the facts:

- `evidence` ("evidence"): the kinds of evidence shown, limit 5.
- `risk` ("check yourself"): the things an adopter must check alone, limit 5.

Scene labels (keys in `en.yaml`): `sandbox`, `incubating`, `graduated`, `archived`, `meshy`, `neutralHome`, `adopters`,
`activeMaintainers`, `twoOrganisations`, `securityAudit`, `toc`, `vote`, `checkYourself` (with `{n}`), `peerArgo`, `peerBuildpacks`, `peerCertManager`.

## Must not show

- A level above Graduated.
- The storeroom deleting a project's code. `box-2` goes in whole, greyed, not crossed out or removed.
- A real project on a shelf other than the one a cited page states. Argo, Buildpacks and cert-manager go on the top
  shelf only.
- Any other real project name, on a shelf.

## Reduced motion and small screens

Each step still shows the three shelves, where `box` stands and which cards it holds.

- `why-levels`: three empty shelves, the storeroom outline, `box` on the floor.
- `sandbox`: `box` on the bottom shelf with one card; check yourself reads 4.
- `incubating`: `box` on the middle shelf with three cards; check yourself reads 2.
- `graduated`: `box` on the top shelf with five cards, beside the three named boxes; `toc` with its vote sticker.
- `archived`: `box-2` inside the storeroom with a greyed label and dark lamps; `box` still on the top shelf.
- `using`: each card on its own shelf.
- `recap`: as `using`.

With numbered markers in place of stickers, the markers follow the shelves bottom to top, then the storeroom, `box`,
then the cards.
