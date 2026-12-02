# Scene brief: 3.9 How Kubernetes changes

A calendar strip of about eighteen months stays on stage for steps 1 to 4. Five group tiles stand around it. A proposal
crate lands on it, then release blocks appear on it, three to a year, and a frame slides along it to show which three
releases are supported. At step 5 the strip is replaced by one cluster, and the reader sees how far apart the versions of
its parts may be. At step 7 the strip comes back with a badge over it. The reader counts supported releases (always 3) and
the allowed gap for the part being discussed. The lesson closes chapter 3.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `strip` | a long low platform with month ticks, the calendar | `boundary` (NEW) | none | none |
| `rel-a`, `rel-b`, `rel-c` | release blocks 1.35, 1.36, 1.37, evenly spaced on the strip | `set` | none | `relA`, `relB`, `relC` |
| `rel-d` | the block for the release after 1.37, not yet released | `set` | none | `relD` |
| `window` | a frame over three blocks | `boundary` (NEW) | none | supported (`window`) |
| `groups` (`group-a` to `group-e`) | five small tiles around the strip | `config` | none | `sigA` to `sigE` |
| `kep` | a flat sheet that becomes a small crate | `config` | none | KEP (`kep`) |
| `api` | the API server | `controller` | `api` (NEW) | `api` with `{v}`; no range bar, it is the reference |
| `kubelet-1`, `kubelet-2` | two kubelets, each on a node plate | `node` plate, kubelet block `controller` | `node` | `kubelet` with `{v}`, bar `rangeKubelet` |
| `sched` | the scheduler | `controller` | none | `sched` with `{v}`, bar `rangeControl` |
| `kcm` | the controller manager | `controller` | none | `kcm` with `{v}`, bar `rangeControl` |
| `kubectl` | the command-line client | `identity` (NEW) | none | `kubectl` with `{v}`, bar `rangeKubectl` |
| `badge` | a small sticker over the strip | none, sticker only | none | `badge` |

Every cluster part carries a version chip (the `{v}` in its sticker) and a range bar: a short bar with the allowed
versions in its sticker (`{newest}` to `{oldest}`).

NEW kind `boundary`: a flat low frame or platform with no icon, used for the strip and the window. `node` is a machine
for Pods and `set` holds Pods, so neither reads as a calendar or a frame. If an earlier lesson has built `boundary`,
reuse it unchanged.

NEW icon `api`: the API server. The vocabulary lists `api` among the icons reserved for later lessons; no existing icon
names it.

NEW kind `identity`: a chip for a client. If another lesson has built `identity`, reuse it. `config` is for settings a
Pod reads, which a client is not.

## Layout

Units are grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 8 tiles. The strip and the
cluster view use the same floor area; only one is on stage at a time.

- `strip`: x 1, y 3, size 10 by 1.6, height about 0.2, month ticks along the front edge.
- `rel-a`, `rel-b`, `rel-c`, `rel-d`: size 1.8 by 1.2, height about 0.4, on the strip at y 3.2, x 1.6, 4.1, 6.6 and 9.1 (2.5 apart).
- `window`: a frame 7.2 by 1.8 around three blocks: x 1.3, y 3.0 at first; after the slide x 3.8.
- `group-a` to `group-e`: size 1.6 by 1.2 each, height 0.3. `group-a` x 0, y 0.4; `group-b` x 2.6, y 0.4; `group-c` x 5.2, y 0.4; `group-d` x 7.8, y 0.4; `group-e` x 10.4, y 0.4 (above the strip).
- `kep`: size 1.0 by 0.8, starts on `group-a`, lands on the strip at x 1.6, y 3.4 as a crate of height 0.5.
- `api`: x 5, y 3, size 2 by 2, height 0.8, centre of the cluster view.
- `kubelet-1`: node plate x 1, y 1, size 3 by 2; `kubelet-2`: node plate x 8.5, y 1, size 3 by 2. A kubelet block 1.2 by 1.2 stands on each plate.
- `sched`: x 4.5, y 0.5, size 1.4 by 1.2; `kcm`: x 6.5, y 0.5, size 1.4 by 1.2.
- `kubectl`: x 5.2, y 6.2, size 1.6 by 0.8.
- Range bars: flat bars 1.6 by 0.3 in front of each part (`kubelet-*` x plate + 0.7, y plate + 2.2; `sched` and `kcm` y 1.9; `kubectl` y 7.2).
- `badge`: over the strip at x 4.2, y 1.6.
- Links: none.

## Steps

"absent" means not on stage. The version in a chip is the number in the label.

| step | strip, window | rel-a, rel-b, rel-c, rel-d | groups, kep | cluster parts | badge |
|---|---|---|---|---|---|
| `who` | strip on stage, empty; no window | absent | five tiles on stage, no kep | absent | absent |
| `kep` | strip | absent | tiles; `kep` crate on the strip | absent | absent |
| `cadence` | strip | `rel-a`, `rel-b`, `rel-c` on the strip, labelled 1.35, 1.36, 1.37; `rel-d` absent | tiles; crate on the strip | absent | absent |
| `window` | strip; `window` over `rel-b`, `rel-c`, `rel-d` after the slide | `rel-d` on stage; `rel-a` dimmed with `eol` sticker | tiles; crate | absent | absent |
| `skew` | absent | absent | absent | `api` 1.36; `kubelet-1` 1.36, `kubelet-2` 1.35; `sched` 1.36; `kcm` 1.36; `kubectl` 1.37; every range bar relative to `api` 1.36 (kubelets 1.36 to 1.33, `sched` and `kcm` 1.36 to 1.35, `kubectl` 1.37 to 1.35) | absent |
| `order` | absent | absent | absent | end state: `api` 1.37, `sched` 1.37, `kcm` 1.37, `kubelet-1` 1.37, `kubelet-2` 1.36, `kubectl` 1.37; bars shifted up one minor | absent |
| `read-a-badge` | strip, `window` over `rel-a`, `rel-b`, `rel-c` | `rel-a`, `rel-b`, `rel-c` on the strip; `rel-d` absent; `rel-b`, `rel-c` lit; `rel-a` not lit | tiles absent; crate absent | absent | `badge` on stage over the strip |
| `recap` | strip, window over `rel-a`, `rel-b`, `rel-c` | as above, all three at full opacity, none lit | absent | absent | absent |

At `window` the strip carries four blocks and `window` covers the three newest. At `read-a-badge` the strip returns with
the three supported blocks, as at `cadence`, and the window covers them.

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between sequential beats. Every step stays under 8000 ms.
Beats run in order unless noted.

### `who` -> `kep`

1. `enter` `kep`: the proposal sheet appears on `group-a`. (0 to 940)
2. `move` `kep`: the sheet travels from `group-a` onto the strip and lands as a crate. (1060 to 1880)

### `kep` -> `cadence`

1. `enter` `rel-a`: the 1.35 block drops onto the strip. (0 to 940)
2. `enter` `rel-b`: the 1.36 block follows. (1060 to 2000)
3. `enter` `rel-c`: the 1.37 block follows. (2120 to 3060)

### `cadence` -> `window`

1. `show` `window`: the frame appears over `rel-a`, `rel-b` and `rel-c`. (0 to 560)
2. `enter` `rel-d`: the block for the next release drops onto the strip. (680 to 1620)
3. `move` `window`: the frame slides one block to the right, over `rel-b`, `rel-c` and `rel-d`. (1740 to 2560)
4. `dim` `rel-a`: the block that fell out of the frame dims, and its `eol` sticker shows. It overlaps beat 3. (1740 to 2160)

### `window` -> `skew`

1. `hide` `strip`, `hide` `rel-a`, `hide` `rel-b`, `hide` `rel-c`, `hide` `rel-d`, `hide` `window`, `hide` `kep`, `hide` `group-a` to `group-e`: the calendar clears. All overlap each other. (0 to 420)
2. `enter` `api`: the API server appears in the middle. (540 to 1480)
3. `enter` `kubelet-1`, `enter` `kubelet-2`, `enter` `sched`, `enter` `kcm`, `enter` `kubectl`: the other parts appear around it, each with its chip and bar. They overlap each other. (1600 to 2540)

### `skew` -> `order`

1. `stamp` `api`: the chip changes from 1.36 to 1.37. (0 to 400)
2. `stamp` `sched`, `stamp` `kcm`: both chips change to 1.37, and the bars shift with `api`. They overlap each other. (520 to 920)
3. `stamp` `kubelet-1`: its chip changes to 1.37. (1040 to 1440)
4. `stamp` `kubelet-2`: its chip changes to 1.36. (1560 to 1960)
5. `stamp` `kubectl`: its bar shifts with `api`; its chip stays 1.37. It overlaps beat 1. (0 to 400)

### `order` -> `read-a-badge`

1. `hide` `api`, `hide` `kubelet-1`, `hide` `kubelet-2`, `hide` `sched`, `hide` `kcm`, `hide` `kubectl`: the cluster clears. All overlap each other. (0 to 420)
2. `show` `strip`, `show` `rel-a`, `show` `rel-b`, `show` `rel-c`, `show` `window`: the calendar returns with the three supported blocks and the frame. They overlap each other. (540 to 1100)
3. `show` `badge`: the badge appears over the strip. (1220 to 1780)
4. `pulse` `rel-b`, `pulse` `rel-c`: the two lit blocks draw attention. They overlap each other. (1900 to 2460)

### `read-a-badge` -> `recap`

1. `hide` `badge`: the badge goes. (0 to 420)
2. `undim` `rel-b`, `undim` `rel-c`: the two lit blocks return to a plain look. It overlaps beat 1. (0 to 420)

## Counts and labels

- `supported`: max 3. The number of blocks inside the frame: 3 at every step.
- `skew`: max 3. The allowed gap of the part being discussed: 0 where no cluster part is discussed, 3 at `skew` (the kubelet), 1 at `order` (the scheduler and controller managers).
- Labels: `sigA`, `sigB`, `sigC`, `sigD`, `sigE`, `kep`, `relA`, `relB`, `relC`, `relD`, `window`, `eol`, `api`, `kubelet`, `sched`, `kcm`, `kubectl`, `rangeKubelet`, `rangeControl`, `rangeKubectl`, `badge`. The cluster labels take `{v}`, and the range labels take `{newest}` and `{oldest}`.
- The versions in the chips are a made-up cluster; the numbers `1.35`, `1.36` and `1.37` on the strip are real.

## Must not show

- Release dates that the sources did not give. The only date on stage is the end of life of 1.35, `2027-02-28`.
- A kubelet newer than the API server.
- An upgrade that skips a minor version: each chip moves one minor.
- Company logos.

## Reduced motion and small screens

- Under reduced motion each beat is a 150 ms fade. At `window`, `cadence` and `read-a-badge` the stage still shows which three releases are supported: the frame stands over 1.35, 1.36 and 1.37 (or over 1.36, 1.37 and next, at `window`).
- At `skew` and `order` each step still shows each part's version in its chip and its allowed range in its bar. At `skew`: the API server at 1.36, kubelets at 1.36 and 1.35, scheduler and controller manager at 1.36, kubectl at 1.37. At `order`: all at 1.37 except `kubelet-2` at 1.36.
- With numbered markers in place of stickers, the caption list repeats each chip and bar as text.
