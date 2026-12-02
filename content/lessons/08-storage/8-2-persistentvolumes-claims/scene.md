# Scene brief: 8.2 PersistentVolumes and claims

The stage has two sides that stay throughout. On the left is the cluster's shelf of disks (PersistentVolumes). On the
right is one namespace, where a claim ticket and a Pod live. A disk sits on the shelf. A ticket is written. The two
are tied with one cord. The Pod plugs into the ticket, never into the disk. Then the Pod is deleted, then the ticket,
and the reader watches what is left on the shelf and in what state. The two counts are claims bound and copies of the
data.

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `shelf` | A low platform on the left that holds disks. A plain plate with no icon, so it is not read as a Node | `node` | none | `cluster` ("cluster") |
| `disk` | The PersistentVolume, a block standing on the shelf. Its phase tag is a stamp on the sticker | `storage` | `pv` | `pv` ("PV disk-1") plus a phase tag: `available` ("Available, 5Gi"), `bound` ("Bound") or `released` ("Released") |
| `ns` | The namespace, a flat plot on the right with a plain outline (NEW, see below) | namespace (NEW) | `ns` | `namespace` ("namespace") |
| `ticket` | The PersistentVolumeClaim, a low block standing in `ns`. Its phase tag is a stamp on the sticker | `config` | `pvc` | `pvc` ("PVC data") plus a phase tag: `bound` ("Bound") |
| `cord` | A link from `ticket` to `disk`: the one-to-one binding. It crosses from the namespace to the shelf | link, `owner` style | none | none |
| `pod` | The Pod standing in `ns`, below `ticket` | `pod` | `pod` | `pod` ("Pod app") |
| `link-mount` | A link from `ticket` to `pod`: the Pod mounts the claim | link, `mount` style | none | none |
| `file` | A small file mark on the top face of `disk` | small mark on `disk` | none | `file` ("file") |
| `tiles` | Four small tiles in a row, for the four access modes. Each carries a tiny sketch of nodes and Pods attached to one disk: `tile-rwo`, `tile-rox`, `tile-rwx`, `tile-rwop` | `config` | none | `rwo` ("ReadWriteOnce"), `rox` ("ReadOnlyMany"), `rwx` ("ReadWriteMany"), `rwop` ("ReadWriteOncePod") |

NEW element `namespace`: a flat plot with an outline, standing for a namespace. No existing box kind is a plot that
holds other blocks, and `node` already means a machine. The element was asked for in earlier lessons; reuse it
unchanged. The `ns` icon already exists.

No new kind or icon besides this is needed. `shelf` borrows the `node` kind as a plain plate. If it reads as a machine
in testing, replace it with the NEW `boundary` strip that earlier lessons asked for.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans about 12 by 9 tiles, small enough for a phone.

- `shelf`: at (0, 1), size 4 by 5, a low plate. Sticker at the front left.
- `disk`: at (1, 2.6), size 2 by 2, height about 1, standing on `shelf`. Sticker at the back. The `file` mark is 0.5 by
  0.5 at (1.7, 3.3) on its top face.
- `ns`: at (5.5, 0.5), size 6.5 by 6, a flat plot with an outline. Sticker at the back right.
- `ticket`: at (6.2, 1.2), size 2 by 1.5, low, in `ns`. Sticker at the back.
- `pod`: at (8.6, 3.8), size 2 by 2, in `ns`, below and to the right of `ticket`. Sticker at the front.
- `tiles`: a row at y 7 to 8.6, each 2.4 by 1.6 and low, at x 0.5, 3.4, 6.3 and 9.2. Each sticker sits at the front.
- Links:
  - `cord`: from the left edge of `ticket` (6.2, 1.95) to the right edge of `disk` (3, 3.6). It leaves the namespace
    plot and reaches the shelf.
  - `link-mount`: from the bottom edge of `ticket` (7.5, 2.7) to the top of `pod` (9.4, 3.8).

## Steps

"hidden" means not on stage. Counts are claims bound and copies of the data.

| step | `shelf`, `ns` | `disk` and its tag | `file` | `ticket` and its tag | `cord` | `pod`, `link-mount` | `tiles` | counts |
|---|---|---|---|---|---|---|---|---|
| `two-objects` | drawn, empty | hidden | hidden | hidden | hidden | hidden | hidden | 0 / 0 |
| `available` | as above | in, tag `available` | hidden | hidden | hidden | hidden | hidden | 0 / 0 |
| `bound` | as above | in, tag `bound` | hidden | in, tag `bound` | shown | hidden | hidden | 1 / 0 |
| `used` | as above | in, tag `bound` | shown | in, tag `bound` | shown | in, `link-mount` to `ticket` | hidden | 1 / 1 |
| `access-modes` | as above | in, tag `bound` | shown | in, tag `bound` | shown | in, `link-mount` | shown, four tiles | 1 / 1 |
| `pod-gone` | as above | in, tag `bound` | shown | in, tag `bound` | shown | gone | hidden | 1 / 1 |
| `released` | as above | in, tag `released` | shown | gone | hidden | gone | hidden | 0 / 1 |
| `recap` | as above | in, tag `released` | shown | gone | hidden | gone | hidden | 0 / 1 |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between sequential beats. Every step stays under 8000 ms.
Beats run in order unless noted. Times are start times in ms from the start of the step.

### `two-objects` -> `available`

1. `enter` `disk` (0 ms): the disk drops onto the shelf.
2. `stamp` `disk` (1060 ms): the tag "Available, 5Gi" is stamped on its sticker.

Total about 1460 ms.

### `available` -> `bound`

1. `enter` `ticket` (0 ms): the ticket drops into the namespace plot.
2. `show` `cord` (1060 ms): the cord appears between the ticket and the disk.
3. `stamp` `ticket` (1740 ms): the tag "Bound" is stamped on the ticket.
4. `stamp` `disk` (1740 ms): the tag on the disk changes from "Available, 5Gi" to "Bound". Beats 3 and 4 overlap.

Total about 2140 ms.

### `bound` -> `used`

1. `enter` `pod` (0 ms): the Pod drops into the namespace plot.
2. `show` `link-mount` (1060 ms): the mount link appears between the ticket and the Pod.
3. `show` `file` (1060 ms): the file mark appears on the disk. Beats 2 and 3 overlap.

Total about 1620 ms.

### `used` -> `access-modes`

1. `show` `tiles` (0 ms): the four tiles appear together.

Total about 560 ms.

### `access-modes` -> `pod-gone`

1. `hide` `tiles` (0 ms): the four tiles leave together.
2. `terminate` `pod` (0 ms): the Pod fades. Beats 1 and 2 overlap.
3. `remove` `pod` (680 ms): the Pod lifts and is gone.
4. `hide` `link-mount` (680 ms): the mount link goes with it. Beats 3 and 4 overlap.

Total about 1240 ms.

### `pod-gone` -> `released`

1. `terminate` `ticket` (0 ms): the ticket fades.
2. `remove` `ticket` (680 ms): the ticket lifts and is gone.
3. `hide` `cord` (680 ms): the cord is cut and goes. Beats 2 and 3 overlap.
4. `stamp` `disk` (1360 ms): the tag changes from "Bound" to "Released". The disk and the file mark stay.

Total about 1760 ms.

### `released` -> `recap`

No beats. The scene holds the state of `released`.

## Counts and labels

Two counts, shown under the scene:

- `bound`: "Claims bound" (short "bound"), limit 1. One claim per volume.
- `data`: "Copies of the data" (short "data kept"), limit 1.

Scene labels (`scene.labelKeys`), with the text in `en.yaml`: `cluster` ("cluster"), `namespace` ("namespace"), `pv`
("PV disk-1"), `pvc` ("PVC data"), `available` ("Available, 5Gi"), `bound` ("Bound"), `released` ("Released"),
`pending` ("Pending"), `pod` ("Pod app"), `file` ("file"), `rwo` ("ReadWriteOnce"), `rox` ("ReadOnlyMany"), `rwx`
("ReadWriteMany"), `rwop` ("ReadWriteOncePod"). The key `pending` is declared but no step shows it.

## Must not show

- The Pod linked directly to the disk.
- Two claims on one volume.
- The Released volume binding to a new claim.
- A StorageClass block (that is lesson 8.3).

## Reduced motion and small screens

Each still must show the phase tags of `disk` and `ticket`, and whether the file mark exists.

- `two-objects`: empty shelf and empty plot; no tags, no file mark.
- `available`: `disk` with the tag "Available, 5Gi"; no ticket, no file mark.
- `bound`: `disk` and `ticket` both tagged "Bound", joined by the cord; no file mark.
- `used`: both tagged "Bound", the Pod with its mount link to the ticket, the file mark present.
- `access-modes`: as `used`, plus the four mode tiles, each named by its sticker or numbered marker.
- `pod-gone`: both tagged "Bound", no Pod, the file mark present.
- `released`: `disk` tagged "Released" with the file mark; no ticket, no cord.
- `recap`: as `released`.

On a phone with numbered markers in place of stickers, the caption list must repeat the phase tags next to the names
"PV disk-1" and "PVC data".
