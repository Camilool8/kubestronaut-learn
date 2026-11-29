# Scene brief: 1.2 Images, layers, tags and digests

One image, read from its name down to its bytes. The scene has two places: a registry above and a node below. The tag arrow is the thing to watch: it moves, while the digest arrow never does. No Deployment, no Service.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `ref` | the image reference drawn large as three joined labels, only at `name`; the registry part is dimmed | `config` | none | three labels: default registry (`refRegistry`), nginx (`refRepo`), 1.27 (`refTag`) |
| `registry` | where images are stored; drawn large | `storage` | none | Registry (`registry`) |
| `tag` | a small tag marker inside the registry | none given (see below) | none | 1.27 (`tag`) |
| `tag-arrow` | the arrow from `tag` to a manifest card | link, `selector` style (dashed) | none | none |
| `man-a` | the first manifest card | `config` | none | manifest (`manifest`) |
| `man-b` | the second image's manifest card, from `shared` | `config` | none | manifest (`manifest`) |
| `man-new` | the patched build's manifest card, from `tag-moves` | `config` | none | manifest (`manifest`) |
| `cfg-a` | the config tile of the first image, drawn small | `config` | none | config (`cfg`) |
| `l1`, `l2`, `l3` | the three layer tiles of the first image; flat tiles | `storage` | none | layer (`layer`) |
| `l4` | the extra layer of the second image | `storage` | none | layer (`layer`) |
| `lk-a-cfg`, `lk-a-l1`, `lk-a-l2`, `lk-a-l3` | links from `man-a` to its config and layers | link, `owner` style (dotted) | none | none |
| `lk-b-l1`, `lk-b-l2`, `lk-b-l4` | links from `man-b` to two shared layers and its new one | link, `owner` style | none | none |
| `d-l1`, `d-l2`, `d-l3`, `d-cfg` | digest labels on three layer tiles and the config tile | label on the tile | none | sha256:9b1c… (`dLayer`) |
| `d-man` | digest label on `man-a` (the old card keeps it for the rest of the lesson) | label on the card | none | sha256:4f2a… (`dManifest`) |
| `pin-arrow` | a fixed arrow from the digest label to `man-a` | link, `owner` style | none | sha256:4f2a… (`dManifest`) |
| `node` | the machine that pulls | `node` | `node` | Node (`node`) |
| `n1`, `n2`, `n3` | the layers as stored on the node; copies of `l1` to `l3`, stacked | `storage` | none | layer (`layer`) |
| `n4` | the second image's extra layer on the node, beside the stack | `storage` | none | layer (`layer`) |
| `pod` | the Pod, on top of the `n1` to `n3` stack | `pod` | `pod` | Pod web (`pod`) |
| `ctr` | the container cube inside `pod` | `container` | none | nginx (`ctr`) |

NEW kind: none. NEW icon: none.

The tag marker has no box kind in the blueprint. It is a small flag, not a block, and the person who draws the scene decides how it looks. It is not a new kind unless they decide it needs one.

## Layout

Floor about 12 by 8 tiles. Units are grid tiles, x to the right, y towards the viewer. Heights are for the artist to tune.

- `ref`: three joined labels at x 1, y 1.4, spanning 10 by 1.6. Only at `name`; the registry takes this area when it enters.
- `registry`: block at x 0, y 0, size 12 by 4, height about 0.5, across the top.
- `tag`: marker at x 0.6, y 1.4 on the registry, size 1.4 by 0.9.
- `man-a`: card at x 3.0, y 0.4, size 1.8 by 1.0.
- `man-b`: card at x 3.0, y 1.7, size 1.8 by 1.0.
- `man-new`: card at x 3.0, y 2.8, size 1.8 by 1.0.
- `cfg-a`: small tile at x 5.4, y 0.5, size 1.0 by 0.8.
- `l1`, `l2`, `l3`: tiles at x 6.8, 8.2, 9.6, y 0.5, each 1.2 by 1.0 and about 0.3 high.
- `l4`: tile at x 9.6, y 2.4, size 1.2 by 1.0, below `l3`.
- `tag-arrow`: from `tag` to the card it points at. At `manifest` it ends at `man-a`; at `tag-moves` it ends at `man-new`.
- `pin-arrow`: from a digest label at x 1.0, y 3.0 (on the registry, left of the cards) to `man-a`, passing clear of the tag arrow.
- Links `lk-a-*`: from `man-a` to `cfg-a`, `l1`, `l2`, `l3`. Links `lk-b-*`: from `man-b` to `l1`, `l2`, `l4`. `man-new` has no links.
- `node`: plate at x 0.6, y 4.8, size 10.8 by 3.0, height about 0.4, below the registry.
- `n1`, `n2`, `n3`: three tiles, each 1.8 by 1.4 and about 0.3 high, stacked at x 2.0, y 5.4, `n1` at the bottom.
- `n4`: one tile, 1.8 by 1.4, at x 5.6, y 5.4 on the node plate, beside the stack.
- `pod`: 1.8 by 1.4 on top of the `n1` to `n3` stack. `ctr`: a cube of about 0.8 inside it.
- Digest labels sit on the tile or card they name. Line 8's text changes in the code panel, not in the scene.

## Steps

"absent" means not on stage.

| step | ref | registry, tag, tag-arrow | manifests | cfg-a, l1, l2, l3 and links | digest labels | l4 and links | pin-arrow | node, n1 to n3 | n4 | pod |
|---|---|---|---|---|---|---|---|---|---|---|
| `name` | on stage, registry part dimmed | absent | absent | absent | absent | absent | absent | absent | absent | absent |
| `manifest` | absent | registry, tag; tag-arrow to `man-a` | `man-a` | all four tiles with `man-a`'s four links | absent | absent | absent | absent | absent | absent |
| `digest` | absent | as above | as above | as above | `dLayer` on `l1`, `l2`, `l3`, `cfg-a`; `dManifest` on `man-a` | absent | absent | absent | absent | absent |
| `pull` | absent | as above | as above | as above | as above | absent | absent | node; three layer tiles stacked on it | absent | on top of the stack, ready |
| `shared` | absent | as above | `man-a`, `man-b` | as above | as above | `l4`; `man-b` links to `l1`, `l2`, `l4` | absent | as above | one tile beside the stack | as above |
| `tag-moves` | absent | tag-arrow now to `man-new` | `man-a` (with its digest label), `man-b`, `man-new` | as above | as above | as above | absent | as above | as above | as above |
| `pin` | absent | as above | as above | as above | as above | as above | fixed arrow to `man-a`, labelled `dManifest`; `man-a` pulsed once | as above | as above | as above |
| `recap` | absent | as above, tag-arrow pulsed | as above | as above | as above | as above | as above, pulsed | as above | as above | as above |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, stamp 400, ready 520, plus 120 between sequential beats. Every step stays under 8000 ms. Beats that start together are marked as overlapping; the rest run in order.

### `name` -> `manifest`

1. `hide` `ref`: the large reference goes, 420 ms. Starts at 0. It is not in the highlights of the design, but the registry needs its place.
2. `enter` `registry`: the registry drops in, 940 ms. Starts at 540 ms, after beat 1.
3. `show` `tag`: the tag marker appears, 560 ms. Starts at 1600 ms, after beat 2.
4. `show` `tag-arrow`: the arrow appears, 560 ms. Starts at 1600 ms and overlaps beat 3.
5. `enter` `man-a`: the manifest card lands where the arrow points, 940 ms. Starts at 2280 ms, after beats 3 and 4.
6. `show` `cfg-a` and `lk-a-cfg`: the config tile and its link, 560 ms. Starts at 3340 ms, after beat 5.
7. `show` `l1` and `lk-a-l1`: first layer, 560 ms. Starts at 4020 ms, after beat 6.
8. `show` `l2` and `lk-a-l2`: second layer, 560 ms. Starts at 4700 ms, after beat 7.
9. `show` `l3` and `lk-a-l3`: third layer, 560 ms. Starts at 5380 ms, after beat 8. Ends at 5940 ms.

### `manifest` -> `digest`

1. `stamp` `d-l1`: the digest label lands on the first layer, 400 ms. Starts at 0.
2. `stamp` `d-l2`: second layer, 400 ms. Starts at 520 ms.
3. `stamp` `d-l3`: third layer, 400 ms. Starts at 1040 ms.
4. `stamp` `d-cfg`: the config tile, 400 ms. Starts at 1560 ms.
5. `stamp` `d-man`: the manifest card, 400 ms. Starts at 2080 ms, after beat 4. Ends at 2480 ms.

### `digest` -> `pull`

1. `enter` `node`: the node plate drops in under the registry, 940 ms. Starts at 0.
2. `show` `n1`: a copy of `l1` appears on its tile, 560 ms. Starts at 1060 ms, after beat 1.
3. `move` `n1`: the copy travels down onto the node and rests at the bottom of the stack, 820 ms. Starts at 1740 ms, after beat 2.
4. `show` `n2`: a copy of `l2` appears, 560 ms. Starts at 1740 ms and overlaps beat 3.
5. `move` `n2`: the copy travels down and stacks on `n1`, 820 ms. Starts at 2680 ms, after beats 3 and 4.
6. `show` `n3`: a copy of `l3` appears, 560 ms. Starts at 2680 ms and overlaps beat 5.
7. `move` `n3`: the copy travels down and stacks on `n2`, 820 ms. Starts at 3620 ms, after beats 5 and 6.
8. `enter` `pod`: the Pod, with `ctr`, drops onto the stack, 940 ms. Starts at 4560 ms, after beat 7.
9. `ready` `pod`: the Pod's light goes green, 520 ms. Starts at 5620 ms, after beat 8. Ends at 6140 ms.

The registry tiles `l1` to `l3` stay where they are: the node gets copies.

### `pull` -> `shared`

1. `enter` `man-b`: the second manifest card lands, 940 ms. Starts at 0.
2. `show` `lk-b-l1`: its first link, to the existing `l1`, 560 ms. Starts at 1060 ms, after beat 1.
3. `show` `lk-b-l2`: its second link, to the existing `l2`, 560 ms. Starts at 1060 ms and overlaps beat 2.
4. `pulse` `lk-b-l1`: the layer is already there, 560 ms. Starts at 1740 ms, after beats 2 and 3.
5. `pulse` `lk-b-l2`: the same, 560 ms. Starts at 1740 ms and overlaps beat 4.
6. `enter` `l4`: the extra layer drops into the registry, 940 ms. Starts at 2420 ms, after beats 4 and 5.
7. `show` `lk-b-l4`: its link to the new layer, 560 ms. Starts at 3480 ms, after beat 6.
8. `show` `n4`: a copy of `l4` appears on its tile, 560 ms. Starts at 3480 ms and overlaps beat 7.
9. `move` `n4`: the copy travels down onto the node, beside the stack, 820 ms. Starts at 4160 ms, after beats 7 and 8. Ends at 4980 ms.

### `shared` -> `tag-moves`

1. `enter` `man-new`: the patched build's manifest card lands, with no links, 940 ms. Starts at 0.
2. `move` `tag-arrow`: the arrow's head swings from `man-a` to `man-new`, 820 ms. Starts at 1060 ms, after beat 1. Ends at 1880 ms. `man-a` and its digest label stay.

### `tag-moves` -> `pin`

1. `show` `pin-arrow`: the fixed arrow, labelled with the digest, appears pointing at `man-a`, 560 ms. Starts at 0. In the code panel line 8 switches to the digest form at the same time.
2. `pulse` `man-a`: the card it points at, 560 ms. Starts at 680 ms, after beat 1. Ends at 1240 ms.

### `pin` -> `recap`

1. `pulse` `tag-arrow`: the arrow that moves, 560 ms. Starts at 0.
2. `pulse` `pin-arrow`: the arrow that does not, 560 ms. Starts at 680 ms, after beat 1. Ends at 1240 ms.

## Counts and labels

Counts on the stage (three, no limit or floor):

- `layers`, "Layers stored on the node".
- `images`, "Images on the node".
- `downloads`, "Layers downloaded for the last pull".

Scene label keys (texts in `en.yaml`): `refRegistry`, `refRepo`, `refTag`, `registry`, `tag`, `manifest`, `cfg`, `layer`, `dManifest`, `dLayer`, `node`, `pod`, `ctr`.

The blueprint gives one text for all layer and config digests (`dLayer`, "sha256:9b1c…") and one for manifests (`dManifest`, "sha256:4f2a…"). Both are made up and shortened.

## Must not show

- A full 64-character digest. Digests are shortened and marked made up.
- The old manifest disappearing when the tag moves.
- Layers being copied twice to the node.
- Docker Hub's logo.
- A Deployment or a Service.

## Reduced motion and small screens

Each still picture must read by where the tag arrow points, how many layer tiles are on the node, and whether line 8 shows a tag or a digest. The counts line carries layers, images and downloads.

- `name`: one large reference, no registry, node or Pod. Line 8 shows `nginx:1.27`.
- `manifest`: the tag arrow points at the only manifest card, which links to one config and three layers. The node is absent.
- `digest`: the same picture with digest labels on the tiles and the card.
- `pull`: three layer tiles on the node and a Pod on top. The counts read 3, 1, 3.
- `shared`: four layer tiles on the node, and two manifest cards that share two layer tiles. The counts read 4, 2, 1.
- `tag-moves`: the tag arrow points at the new card; the old card is still there with its digest label.
- `pin`: line 8 shows the digest form, and a second arrow, labelled with the digest, points at the old card.
- `recap`: the same picture as `pin`.

Under numbered markers in place of stickers, the caption list gives the registry, the tag, each manifest, the node and the Pod their names, and the digest labels read in the list.
