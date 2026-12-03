# Scene brief: 12.10 Runtime security, audit logs and detection

One attack is played once with no recorder, then replayed with a different recorder switched on. A horizon line splits
the stage: above it is everything that goes through the API server, below it everything that happens inside containers
on a node. The reader counts the steps of the attack that left a record.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `horizon` | a horizontal line across the whole stage, the border between the two halves | NEW `boundary` (already asked for) | none | `through the API` above the line (`throughApi`), `inside containers` below it (`insideContainers`) |
| `api` | the API server | NEW `control-plane` (already asked for) | NEW icon `api` (already asked for) | API server (`apiServer`) |
| `node` | a machine, the plate the Pod and the sensor stand on | `node` | `node` | Node (`node`) |
| `pod` | the Pod where the shell opens | `pod` | `pod` | none |
| `kernel` | a band along the node's front edge: the kernel that every container on it shares | NEW `os` (already asked for) | none | Kernel (`kernel`) |
| `attacker` | the intruder holding a stolen token | NEW `intruder` (asked for in 12.1) | none | Attacker (`attacker`) |
| `step-list`, `step-create`, `step-shell`, `step-read` | the four attack steps, small chips: `list secrets`, `create pod` above the line; `shell`, `read file` below it | NEW `token` (already asked for), drawn small and flat | none | `listSecrets`, `createPod`, `shell`, `readFile` |
| `rec-audit` | the audit recorder, a lamp on `api`, on or dark | NEW `lamp` (already asked for) | none | audit (`audit`) |
| `rec-rt` | the runtime recorder, a lamp on `node`, on or dark | NEW `lamp` | none | runtime sensor (`runtimeSensor`) |
| `log-audit` | the audit log; it holds up to two record marks, `log-audit.1` and `log-audit.2` | `storage`, small | none | none |
| `log-rt` | the runtime log; it holds up to two alert marks, `log-rt.1` and `log-rt.2` | `storage`, small | none | alert (`alert`) on its marks |
| `ladder` | the four policy rows None, Metadata, RequestResponse, Metadata, with three beads (`bead-1` a `watch` by kube-proxy, `bead-2` a Secrets request, `bead-3` a Pod request) that fall and stop | NEW `mini-table` (already asked for) | none | `none`, `metadata`, `requestResponse` on the rows; `request` is declared for the fourth level and is not drawn |
| `store` | the log store, outside the cluster, with a magnifier mark | `storage`, drawn outside the cluster area | none | log store (`logStore`) |
| `timeline` | the merged line with four marks, one per attack step | NEW `mini-table`, drawn as a line with four marks | none | timeline (`timeline`) |
| `fence` | a dashed fence around `pod` | NEW `boundary` | none | isolate (`isolate`) |

New kinds and icons that this lesson needs and that earlier lessons already asked for: `boundary`, `control-plane`, `os`, `lamp`, `mini-table`, `token`, icon `api`.

NEW kind `intruder` (asked for in 12.1): no existing kind means a person or process that attacks. `pod` and `app` would read as part of the cluster.

No other new kind or icon is needed. The record and alert marks inside the logs are small parts of their log block, not separate kinds.

## Layout

Floor about 12 by 8 tiles. Units are grid tiles, x to the right, y towards the viewer. Heights are for the artist to tune. The horizon runs along y 4.0 for the whole width.

- `horizon`: line at y 4.0, x 0 to 12. Sticker `throughApi` above it at the left, `insideContainers` below it at the left.
- `attacker`: 1.2 by 1.2 at x 0, y 1.6.
- `step-list`: chip 1.7 by 0.6 at x 1.5, y 0.8. `step-create`: same size at x 1.5, y 2.4. Both above the line.
- `step-shell`: chip 1.7 by 0.6 at x 1.5, y 5.0. `step-read`: same size at x 1.5, y 6.4. Both below the line.
- `api`: 3.2 by 2.4 at x 4.2, y 0.6.
- `rec-audit`: lamp 0.8 by 0.8 on the top of `api`, at x 4.4, y 0.8.
- `log-audit`: 2.4 by 1.0 at x 8.6, y 2.6. Its two marks sit inside it.
- `ladder`: 3.6 by 2.2 at x 8.4, y 0.2, four rows 0.5 high. Visible at `levels` only.
- `store`: 1.8 by 1.4 at x 10.0, y 0.4, with the magnifier on it. Visible from `cost` to the end.
- `node`: plate 5.6 by 3.0 at x 3.6, y 4.6.
- `pod`: 1.4 by 1.4 on the node at x 4.8, y 5.3.
- `kernel`: band 5.6 by 0.5 along the node's front edge, at x 3.6, y 7.0.
- `rec-rt`: lamp 0.8 by 0.8 on the node at x 3.8, y 4.8.
- `log-rt`: 2.2 by 1.0 at x 9.6, y 5.0. Its two marks sit inside it.
- `timeline`: 5.6 by 0.8 at x 3.0, y 3.1, on the horizon side of the upper half, four marks evenly spaced.
- `fence`: dashed outline 2.0 by 2.0 at x 4.5, y 5.0, around `pod`.
- Links: none. The attack steps are tied to the line with the sticker leader lines only.

## Steps

State of each actor at each step. "absent" means not on stage.

| step | horizon, attacker, node, pod, kernel | step chips | rec-audit | rec-rt | log-audit | log-rt | ladder | store | timeline | fence |
|---|---|---|---|---|---|---|---|---|---|---|
| `assume` | present; attacker holds the stolen token | all four present, plain, none marked as recorded | absent | absent | absent | absent | absent | absent | absent | absent |
| `audit` | as above | all four present; `step-list` and `step-create` marked as recorded | on | absent | present, two records | absent | absent | absent | absent | absent |
| `levels` | as above | as above | on | absent | present, two records | absent | present, three beads at their rows | absent | absent | absent |
| `cost` | as above | as above | on | absent | present, two records | absent | absent | present, two copies of the records in it, magnifier | absent | absent |
| `blind` | as above | the two lower chips replayed, not marked as recorded | dark | absent | present, two records | absent | absent | present | absent | absent |
| `runtime` | as above | all four marked as recorded | dark | on | present, two records | present, two alerts | absent | present | absent | absent |
| `respond` | as above | all four marked as recorded | dark | on | absent | absent | absent | present | present, four marks | present, around `pod` |
| `recap` | as above | as above | dark | on | absent | absent | absent | present | present, four marks | present |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, dim 420, undim 420, plus 120 between sequential beats. Every step stays under 8000 ms.

### Intro of `assume`

1. `enter` `attacker`: the intruder with the stolen token arrives, 940 ms. Starts at 0.
2. `pulse` `step-list`: the first attack step, 560 ms. Starts at 1060 ms, after beat 1.
3. `pulse` `step-create`: the second step, above the line, 560 ms. Starts at 1740 ms.
4. `pulse` `step-shell`: the third step, below the line, 560 ms. Starts at 2420 ms.
5. `pulse` `step-read`: the fourth step, below the line, 560 ms. Starts at 3100 ms. Ends at 3660 ms. No recorder reacts.

### `assume` -> `audit`

1. `show` `rec-audit`: the audit lamp on the API server lights up, 560 ms. Starts at 0.
2. `pulse` `step-list`: replay of the first step, 560 ms. Starts at 680 ms, after beat 1.
3. `show` `log-audit.1`: a record drops into the audit log, with `log-audit` shown at the same moment, 560 ms. Starts at 800 ms. Overlaps beat 2.
4. `pulse` `step-create`: replay of the second step, 560 ms. Starts at 1480 ms, after beat 2.
5. `show` `log-audit.2`: the second record, 560 ms. Starts at 1600 ms. Overlaps beat 4. Ends at 2160 ms.

### `audit` -> `levels`

1. `show` `ladder`: the four rows, 560 ms. Starts at 0.
2. `move` `bead-1`: falls and stops at the None row, 820 ms. Starts at 680 ms, after beat 1.
3. `move` `bead-2`: falls and stops at the Metadata row, 820 ms. Starts at 1100 ms. Overlaps beat 2.
4. `move` `bead-3`: falls and stops at the RequestResponse row, 820 ms. Starts at 1520 ms. Overlaps beat 3. Ends at 2340 ms.

### `levels` -> `cost`

1. `hide` `ladder`: 420 ms. Starts at 0.
2. `show` `store`: the log store outside the cluster, 560 ms. Starts at 0. Overlaps beat 1.
3. `move` a copy of `log-audit.1` to `store`: a record leaves the cluster, 820 ms. Starts at 680 ms, after beat 2.
4. `move` a copy of `log-audit.2` to `store`, 820 ms. Starts at 800 ms. Overlaps beat 3.
5. `pulse` `store`: the magnifier, the store can be searched, 560 ms. Starts at 1740 ms, after beat 4. Ends at 2300 ms.

### `cost` -> `blind`

1. `dim` `rec-audit`: the lamp goes dark, 420 ms. Starts at 0.
2. `pulse` `step-shell`: replay of the third step, 560 ms. Starts at 540 ms, after beat 1.
3. `pulse` `step-read`: replay of the fourth step, 560 ms. Starts at 1220 ms, after beat 2. Ends at 1780 ms. No record appears in `log-audit`.

### `blind` -> `runtime`

1. `show` `rec-rt`: the runtime sensor lamp on the node lights up, 560 ms. Starts at 0.
2. `show` `log-rt`: the runtime log, 560 ms. Starts at 0. Overlaps beat 1.
3. `pulse` `step-shell`: replay, 560 ms. Starts at 680 ms, after beats 1 and 2.
4. `show` `log-rt.1`: an alert drops into the runtime log, 560 ms. Starts at 800 ms. Overlaps beat 3.
5. `pulse` `step-read`: replay, 560 ms. Starts at 1360 ms, after beat 3.
6. `show` `log-rt.2`: the second alert, 560 ms. Starts at 1480 ms. Overlaps beat 5. Ends at 2040 ms.

### `runtime` -> `respond`

1. `move` the marks of `log-audit` to `timeline`: two records join the line, 820 ms. Starts at 0.
2. `move` the marks of `log-rt` to `timeline`: two alerts join it, 820 ms. Starts at 0. Overlaps beat 1.
3. `show` `timeline`: the line with four marks, 560 ms. Starts at 700 ms. Overlaps the end of beats 1 and 2.
4. `hide` `log-audit` and `log-rt`: the two logs are now one line, 420 ms. Starts at 1380 ms, after beat 3.
5. `enter` `fence`: a fence drops around `pod`, 940 ms. Starts at 1920 ms, after beat 4.
6. `pulse` `pod`: the Pod is isolated, 560 ms. Starts at 2980 ms, after beat 5. Ends at 3540 ms.

### `respond` -> `recap`

1. `pulse` `timeline`: the whole story on one line, 560 ms. Starts at 0.
2. `pulse` `fence`: 560 ms. Starts at 680 ms, after beat 1. Ends at 1240 ms.

## Counts and labels

Two counts on the stage, in this order:

- Attack steps recorded (`seen`, short `recorded`), limit 4: 0, 2, 2, 2, 2, 4, 4, 4.
- Attack steps taken (`total`, short `taken`), limit 4: 4 at every step.

Scene labels: `throughApi` = through the API, `insideContainers` = inside containers, `apiServer` = API server, `node` = Node, `kernel` = Kernel, `attacker` = Attacker, `listSecrets` = list secrets, `createPod` = create pod, `shell` = shell, `readFile` = read file, `audit` = audit, `runtimeSensor` = runtime sensor, `none` = None, `metadata` = Metadata, `request` = Request, `requestResponse` = RequestResponse, `logStore` = log store, `alert` = alert, `timeline` = timeline, `isolate` = isolate.

## Must not show

- The audit lamp lighting for a step below the line.
- A Secret's value inside an audit record. The record shows the requesting user and the request, never the content.
- The sensor blocking the attack. It raises alerts only; the steps still happen.

## Reduced motion and small screens

Each step still shows the horizon, which recorder is on and which of the four steps left a record.

- `assume`: the split stage with four unmarked chips and no lamp.
- `audit`: the audit lamp on, the two upper chips marked as recorded, two records in the audit log.
- `levels`: the ladder with its three beads at their rows.
- `cost`: the log store outside the cluster, holding the two records.
- `blind`: the audit lamp dark, the two lower chips unmarked.
- `runtime`: the sensor lamp on, all four chips marked, two alerts in the runtime log.
- `respond` and `recap`: one timeline with four marks and the fence around the Pod.

With numbered markers in place of stickers, the caption list names the horizon halves, the two lamps and the log store.
