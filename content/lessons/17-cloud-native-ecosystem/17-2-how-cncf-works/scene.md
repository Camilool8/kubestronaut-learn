# Scene brief: 17.2 How the CNCF works

One round table with a project in the middle. Three chairs fill one at a time, each by a different kind of power. No Kubernetes API object appears.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `table` | the round plate the project stands on; the foundation's ground | `node` plate reused (NEW `table` only if the artist wants a round one) | none | "vendor-neutral projects" (`neutral`), sub-label "part of the Linux Foundation" (`linuxFoundation`) |
| `project` | the project in the middle of the table | `config` | none | "a project" (`project`) |
| `co-a`, `co-b`, `co-c` | three company blocks at the edge, anonymous | `controller` | none | "company" (`company`) on each |
| `chair-board` | first chair, Governing Board | `person` (NEW) | none | "Governing Board" (`governingBoard`) |
| `chair-toc` | second chair, TOC | `person` (NEW) | none | "Technical Oversight Committee" (`toc`), with "technical vision" (`technicalVision`) and "accepts projects" (`acceptsProjects`) as small sub-stickers |
| `chair-eu` | third chair, end users | `person` (NEW) | none | "End users" (`endUsers`) |
| `coins` | a coin stack beside `chair-board` | sticker | none | "trademark policy" (`trademark`) is not on the coins; the coins carry no text |
| `budget` | a small card on the table's left edge | `config` | none | "budget" (`budget`) |
| `arm-board`, `arm-toc` | the chairs' arms, drawn as links (style `owner`, dotted) from a chair to what it reaches; `arm-board` ends at `budget`, `arm-toc` ends at `project` | link | none | none; `arm-board` carries "trademark policy" (`trademark`) |
| `stamp` | the mark `arm-toc` leaves on the project, like the `rev N` stamp of lesson 4.4 | sticker (stamp) | none | no text: the blueprint names the sticker "level", but the fact sheet does not support maturity levels, so it carries a plain ring mark |
| `tag-1`..`tag-5` | five small groups standing behind the TOC's chair | small `person` group (NEW kind reused) | none | one sticker "TAGs" (`tags`) on the group |
| `card` | the card passed from `chair-eu` to `chair-toc` | `config` | none | "operates it" (`runsInProduction`) |
| `maintainers` | a small group of figures inside the opened `project` | small `person` group (NEW kind reused) | none | "maintainers" (`maintainers`) |
| `services` | one sticker on a line from the table to the project | sticker | none | "KubeCon + CloudNativeCon" (`events`) |

NEW kind `person`: a figure for a human role or group. Asked for in 13.5 and reused here three times for the chairs, plus
small groups for the TAGs and the maintainers. `pod`, `node` and `controller` are machines and workloads, not people.

NEW kind `table` (optional): a round plate. The `node` plate is a wide low rectangle and can stand in; ask for a round
one only if the rectangle reads as a machine.

Blueprint items left out because the fact sheet has no support: the `legal`, `infrastructure` and `audits` service
stickers (their label keys are not declared), and a stamp text naming a level.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 8 tiles, so it fits a phone.

- `table`: at (3.0, 2.2), size 6.0 by 4.2, low.
- `project`: at (5.2, 3.6), size 1.6 by 1.6, centred on the table. At `maintainers` it is drawn open at (4.8, 3.4), size 2.4 by 2.0.
- `co-a`: (0.2, 0.4), `co-b`: (0.2, 6.4), `co-c`: (10.2, 6.4), each 1.6 by 1.2. No company touches the table.
- Chairs, each 1.4 by 1.0, in one row at y 0.9: `chair-board` (3.2, 0.9), `chair-toc` (5.3, 0.9), `chair-eu` (7.4, 0.9).
- `coins`: 0.6 by 0.6 at (2.4, 1.0). `budget`: 1.0 by 0.6 at (3.2, 2.9), on the table's left edge.
- `tag-1`..`tag-5`: each 0.9 by 0.6 in a row at y 0.0 from x 3.0 to x 8.4, 1.35 apart, behind the chairs.
- `card`: 0.9 by 0.5, resting beside `chair-eu` at (8.9, 1.0); travels to (6.7, 1.0).
- `maintainers`: three figures, 1.2 by 0.8 together, inside the open `project` at (5.4, 3.8).
- `services`: sticker on a line from the table's front edge (6.0, 6.4) to the project.
- Links run: `arm-board` from `chair-board` to `budget`, ending before the table's centre; `arm-toc` from `chair-toc` straight down to `project`; the service line from the table's front edge to `project` (style `mount`, solid).

## Steps

| step | table | project | companies | chair-board, coins, budget, arm-board | chair-toc, arm-toc, stamp | tags | chair-eu, card | maintainers, services |
|---|---|---|---|---|---|---|---|---|
| `neutral` | visible, empty, "vendor-neutral projects" | visible, closed | three at the edge, none touching | hidden | hidden | hidden | hidden | hidden |
| `board` | same | closed | same | chair filled, coins and budget visible, arm reaches budget, stops short of project | hidden | hidden | hidden | hidden |
| `toc` | same | closed, stamped | same | same, arm unchanged | chair filled, arm reaches project, stamp on project | hidden | hidden | hidden |
| `tags` | same | stamped | same | same | same | five groups visible | hidden | hidden |
| `end-users` | same | stamped | same | same | same | same | chair filled, card at the TOC's chair | hidden |
| `maintainers` | same | open, stamped, maintainers inside | same | same | same | same | same, card at rest | service line and "KubeCon + CloudNativeCon" sticker visible |
| `recap` | same | same | same | same | same | same | same | same |

## Motion

Every move is well under 8000 ms.

### `neutral` -> `board`

1. `enter` `chair-board`: the first chair, Governing Board, drops in. 940 ms.
2. `show` `coins`: the coin stack appears beside it, overlapping beat 3 (they start together). 560 ms.
3. `show` `budget`: the budget card appears on the table's edge. 560 ms.
4. `show` `arm-board`: the arm reaches the budget card and stops short of the project. 560 ms.
5. `pulse` `budget`: the card pulses once to say this is what the chair reaches. 560 ms.

Total: 940 + 120 + 560 + 120 + 560 + 120 + 560 = 2980 ms.

### `board` -> `toc`

1. `enter` `chair-toc`: the second chair drops in. 940 ms.
2. `show` `arm-toc`: its arm reaches the project. 560 ms.
3. `stamp` `stamp`: the project is stamped with a plain ring mark. 400 ms.
4. `pulse` `project`: the project pulses once. 560 ms.

Total: 940 + 120 + 560 + 120 + 400 + 120 + 560 = 2820 ms.

### `toc` -> `tags`

1. `enter` `tag-1`..`tag-5`: the five groups drop in one after another, each starting halfway through the one before (470 ms apart). The last ends at 4 x 470 + 940 = 2820 ms.

Total: 2820 ms.

### `tags` -> `end-users`

1. `enter` `chair-eu`: the third chair drops in. 940 ms.
2. `show` `card`: the "operates it" card appears beside it. 560 ms.
3. `move` `card`: the card travels to the TOC's chair. 820 ms.
4. `pulse` `chair-toc`: the TOC's chair pulses once as it receives the card. 560 ms.

Total: 940 + 120 + 560 + 120 + 820 + 120 + 560 = 3240 ms.

### `end-users` -> `maintainers`

1. `move` `project`: the project block widens in place as it opens. 820 ms.
2. `show` `maintainers`: the small group appears inside it, overlapping beat 1's last half. 560 ms.
3. `show` `services`: the service line and its sticker appear. 560 ms.
4. `pulse` `services`: the sticker pulses once. 560 ms.

Total: 820 + 120 + 560 + 120 + 560 + 120 + 560 = 2860 ms.

### `maintainers` -> `recap`

1. `pulse` `chair-board`: the three chairs pulse one after another, board first. 560 ms.
2. `pulse` `chair-toc`: second. 560 ms.
3. `pulse` `chair-eu`: third. 560 ms.

Total: 560 + 120 + 560 + 120 + 560 = 1920 ms.

## Counts and labels

Counts on the stage:

- `vendorVotes`, "Board tech decisions" (max 0): technical decisions the Governing Board makes, 0 at every step.

Scene labels: `project`, `company`, `governingBoard`, `toc`, `endUsers`, `tags`, `maintainers`, `budget`, `trademark`, `technicalVision`, `acceptsProjects`, `runsInProduction`, `events`, `linuxFoundation`, `neutral`.

## Must not show

- The board's arm touching the project.
- A company block seated at the table as such.
- A TAG touching the project or voting on it.
- A level or a maturity name on the stamp.
- Legal, infrastructure or audit services: the fact sheet does not support them.

## Reduced motion and small screens

Each step still shows which chairs are filled and what each arm reaches. At `board`, the Governing Board's chair is filled and its arm ends at the budget card, short of the project. At `toc`, the TOC's chair is filled and its arm ends at the stamped project. At `tags`, five groups stand behind the TOC's chair, touching nothing. At `end-users`, the third chair is filled and the card sits at the TOC's chair. At `maintainers`, the project is open with its maintainers and one service line. Numbered markers in place of stickers keep the order: 1 Governing Board, 2 TOC, 3 TAGs, 4 end users, 5 maintainers.
