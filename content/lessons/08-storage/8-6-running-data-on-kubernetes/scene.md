# Scene brief: 8.6 Running data on Kubernetes

A database of three instances stays at the centre of the stage for the whole lesson: one primary, two replicas, each on
its own volume. A person with a list of chores stands beside it. An operator takes the chores over one by one, and at
`storage-too` the camera pulls back to show the same idea one level down.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `db-0`, `db-1`, `db-2` | the three database Pods; `db-0` starts as the primary | `pod` | `pod` | `db-0` starts with a crown-like line (`primary`); the others `replica` |
| `vol-0`, `vol-1`, `vol-2` | the volume of each Pod, joined to its Pod by a `mount` link | `storage` | `pvc` | none |
| `person` | a human with a chore list | NEW `identity` (a chip) | none | `person`, with one line per chore: `choreReplicas`, `choreFailover`, `choreBackup`, `choreUpgrade`; struck through one by one |
| `op` | the operator: the controller of the database | `controller` | none (no existing icon names a custom controller) | `operator` |
| `cr` | the custom resource sheet | `config` | none | `cluster` |
| `svc-rw`, `svc-ro` | the two Services | `network` | `svc` | `svcRw`, `svcRo` |
| `node-1`, `node-2`, `node-3` | the machines under the Pods | `node` | `node` | none |
| `backup` | a small chip: the copy that travels to object storage | `storage`, small | none | none |
| `objstore` | object storage, outside the cluster edge | `storage`, standing outside a NEW `boundary` | none (`pvc` would say it is a claim in the cluster) | `objectStorage` |
| `ghost-cluster` | three ghost Pods grown from the backup | `ghost` | none | `restored` |
| `pool` | the storage Pods under the nodes, one per node, on a low shared plate | `pod-alt` | `pod` | `pool` |
| `sop` | the second controller that manages the pool | `controller` | none | `storageOperator` |
| `ext-db` | a database outside the cluster edge, drawn as an alternative | `ghost` storage block (dashed) | none | `managedDb` |
| `app` | an application that points at `ext-db` at `should-you` | `pod` | none | none (no label key exists for it; the scene alt text names it) |

NEW kind `identity`: a person is not a Kubernetes object, and no existing kind means "a human". The chip carries the
chore list as sticker lines.

NEW kind `boundary`: no existing kind draws the cluster edge. `objstore` and `ext-db` must stand visibly outside it, and
a `ghost` outline would read as an empty slot.

No new icon is needed.

## Layout

Floor about 12 by 9.5 tiles. Units are grid tiles, x to the right, y towards the viewer. The 4.4 scene spans about 12 by
8; this one is taller because two blocks stand outside the edge.

- Cluster edge (`boundary`): a dashed rectangle from x -0.3, y -0.3, 12.6 wide, 8.1 deep (to y 7.8). Everything above
  stands inside it, except `objstore`, `ghost-cluster` and `ext-db`.
- Top row, y 0 to 1.6: `person` x 0, y 0, 1.8 by 1.4 (the chip and its list); `op` x 2.4, y 0.1, 1.2 by 1.2; `cr` x 4.2,
  y 0.2, 1.6 by 1.2; `svc-rw` x 6.8, y 0.3, 1.6 by 1; `svc-ro` x 9.2, y 0.3, 1.6 by 1; `app` (only at `should-you`)
  x 10.4, y 1.5, 1 by 1.
- Nodes, y 3 to 6, each 3.8 wide: `node-1` x 0, `node-2` x 4.1, `node-3` x 8.2, low plates.
- Pods, 1 by 1, on the nodes at y 3.5: `db-0` x 1, `db-1` x 5.1, `db-2` x 8.8.
- Volumes, 1 by 1, in front of each Pod at y 4.9: `vol-0` x 1, `vol-1` x 5.1, `vol-2` x 8.8. Each is
  joined to its Pod by a `mount` link.
- Pool, y 6.4 to 7.4: three storage Pods `pod-alt`, 0.9 by 0.9, at x 1, 5.1 and 8.8 on one low plate from x 0 to 9.8;
  `sop` x 10.4, y 6.4, 1.2 by 1.2.
- Outside the edge, y 8.2 to 9.2: `objstore` x 2.6, 2.8 wide; `ghost-cluster` three 0.8 ghost Pods x 5.8, 6.7, 7.6;
  `ext-db` x 9, 2.8 wide.
- `backup` starts at `vol-1`, y 4.9, and ends inside `objstore`.
- Links:
  - `op` to `cr`: `selector` (the watch line).
  - `op` to `db-0`, `db-1`, `db-2`: `owner`, shown from `declare`.
  - `svc-rw` to the primary Pod (`db-0`, then `db-1`) and `svc-ro` to the two replicas: `selector`.
  - Volume to Pod: `mount`.
  - `sop` to `pool`: `owner`.
  - `app` to `ext-db`: a dotted line outside the edge, drawn at `should-you` only. It runs down the right-hand side.

## Steps

"absent" means not on stage. Strikes are on the `person` chore list: 1 is `choreReplicas`, 2 `choreFailover`, 3
`choreBackup`; `choreUpgrade` is never struck.

| step | person | op, cr | db-0 | db-1 | db-2 | svc-rw, svc-ro | objstore, backup, ghost-cluster | pool, sop | ext-db, app |
|---|---|---|---|---|---|---|---|---|---|
| `not-enough` | list of 4 chores, none struck | absent | primary, ready, on `vol-0` | replica, ready | `db-2` replica, ready | absent | absent | absent | absent |
| `operator` | as above | `op` on stage; `cr` an empty sheet with a watch link | as above | as above | as above | absent | absent | absent | absent |
| `declare` | chore 1 struck | `cr` filled in, titled `cluster`; owner links to the Pods | primary, ready | replica | `db-2` replica | both on stage; `svc-rw` points at `db-0`, `svc-ro` at `db-1` and `db-2` | absent | absent | absent |
| `failover` | chores 1, 2 struck | as above | dimmed (dark), no primary mark, `vol-0` stays | primary, ready | `db-2` replica | `svc-rw` points at `db-1`; `svc-ro` at `db-2` | absent | absent | absent |
| `backup` | chores 1, 2, 3 struck | as above | dimmed | primary | as above | as above | `objstore` outside the edge with `backup` in it; `ghost-cluster` of three ghost Pods | absent | absent |
| `storage-too` | as above | as above | dimmed | primary | as above | as above | as above | `pool` of three storage Pods under the nodes, `sop` with its owner link | absent |
| `should-you` | chores 1, 2, 3 struck; `choreUpgrade` left | as above | dimmed | primary | as above | as above | as above | absent | `ext-db` dashed; `app` with a dotted link to it |
| `recap` | as `should-you` | as above | dimmed | primary | as above | as above | as above | absent | as `should-you` |

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, stamp 400, dim 420, plus 120
between sequential beats. Every step stays under 8000 ms. A chore is struck with a `stamp` of the strike mark on its
line. The blueprint's `enter` of the three database Pods at `declare` is not used: the Pods stand on stage from the
first step.

### `not-enough` -> `operator`

1. `enter` `op`: the controller drops in, 940 ms. Starts at 0.
2. `enter` `cr`: the empty sheet, 940 ms. Starts at 1060 ms, after beat 1.
3. `show` the watch link from `op` to `cr`: the controller watches the sheet, 560 ms. Starts at 2120 ms. Ends at 2680 ms.

### `operator` -> `declare`

1. `stamp` `cr`: the sheet fills in, 400 ms. Starts at 0.
2. `show` the owner links from `op` to `db-0`, `db-1`, `db-2`: the operator manages the three Pods, 560 ms. Starts at
   520 ms.
3. `enter` `svc-rw`, 940 ms. Starts at 1200 ms.
4. `enter` `svc-ro`, 940 ms. Starts at 2260 ms.
5. `show` the selector links from both Services to their Pods, 560 ms. Starts at 3320 ms.
6. `stamp` the strike on `person` chore 1, `choreReplicas`: set up replicas, done by the operator, 400 ms. Starts at
   4000 ms. Ends at 4400 ms.

### `declare` -> `failover`

1. `dim` `db-0`: the primary goes dark, 420 ms. Starts at 0.
2. `hide` the `primary` sticker line of `db-0`, 420 ms. Overlaps beat 1, starting at 0.
3. `stamp` the `primary` sticker line on `db-1`: a replica is crowned, 400 ms. Starts at 540 ms.
4. `move` `svc-rw`: the end of its link slides from `db-0` to `db-1`, 820 ms. Starts at 1060 ms. Ends at 1880 ms.
5. `stamp` the strike on `person` chore 2, `choreFailover`, 400 ms. Starts at 2000 ms. Ends at 2400 ms.

### `failover` -> `backup`

1. `enter` `objstore`: object storage outside the cluster edge, 940 ms. Starts at 0.
2. `show` `backup` on `vol-1`, 560 ms. Starts at 1060 ms.
3. `move` `backup` from `vol-1` into `objstore`, lifted by an arc, 820 ms. This is the blueprint's `hop` that travels;
   the engine's `hop` returns to its start. Starts at 1740 ms. Ends at 2560 ms.
4. `show` `ghost-cluster`: a small cluster grows from the backup, 560 ms. Starts at 2680 ms.
5. `stamp` the strike on `person` chore 3, `choreBackup`, 400 ms. Starts at 3360 ms. Ends at 3760 ms.

### `backup` -> `storage-too`

1. `show` `pool`: the storage Pods under the nodes, 560 ms. Starts at 0. The camera pulls back around it.
2. `show` `sop`: the second controller, 560 ms. Starts at 680 ms.
3. `show` the owner link from `sop` to `pool`, 560 ms. Starts at 1360 ms. Ends at 1920 ms.

### `storage-too` -> `should-you`

1. `hide` `pool`, 420 ms. Starts at 0.
2. `hide` `sop`, 420 ms. Overlaps beat 1, starting at 0.
3. `show` `ext-db` as a dashed alternative outside the edge, 560 ms. Starts at 540 ms.
4. `show` `app` with its dotted link to `ext-db`, 560 ms. Starts at 1220 ms.
5. `pulse` `person`: the one chore left, `choreUpgrade`, 560 ms. Starts at 1900 ms. Ends at 2460 ms.

### `should-you` -> `recap`

1. `pulse` `db-1`: the database, 560 ms. Starts at 0.
2. `pulse` `op`: the operator, 560 ms. Starts at 680 ms.
3. `pulse` `person`: the work that stays with a person, 560 ms. Starts at 1360 ms. Ends at 1920 ms.

## Counts and labels

One count on the stage:

- chores done by a person (`byHand`), limit 4: 4, 4, 3, 2, 1, 1, 1, 1.

Scene labels: `primary` = primary, `replica` = replica, `person` = person, `choreReplicas` = set up replicas,
`choreFailover` = fail over, `choreBackup` = back up, `choreUpgrade` = upgrade and understand, `operator` = operator,
`cluster` = Cluster shop-db, `svcRw` = read-write, `svcRo` = read-only, `objectStorage` = object storage, `restored`
= restored, `storageOperator` = storage operator, `pool` = storage pool, `managedDb` = managed database.

## Must not show

- Product logos.
- The operator drawn as infallible: one chore stays on the list at every step from `declare` to `recap`.
- Backups stored on the same volumes as the database: `objstore` stands outside the cluster edge.
- Real connection strings, host names or passwords.
- The Services drawn as one Service: there are two, and they lead to different Pods.

## Reduced motion and small screens

Each step's state alone must show which Pod is primary, where the read-write Service points and how many chores are
struck off. With no animation, or with numbered markers in place of stickers:

- `not-enough`: three Pods on volumes, `db-0` marked primary, four chores on the list, none struck.
- `operator`: as above, with the operator and an empty sheet joined by a watch link.
- `declare`: the sheet filled in; `svc-rw` joined to `db-0`, the primary, and `svc-ro` to the two replicas; one chore struck.
- `failover`: `db-0` dimmed; the primary mark and the `svc-rw` link on `db-1`; `svc-ro` on `db-2` only; two chores struck.
- `backup`: as `failover`, plus object storage outside the edge with a backup in it and a ghost cluster; three chores struck.
- `storage-too`: as `backup`, plus the pool of storage Pods and the storage operator; three struck.
- `should-you`: no pool; three chores struck and one left; a dotted managed database outside the edge.
- `recap`: as `should-you`.

The counts line carries the number of chores done by a person at every step, so that number does not depend on the
list's stickers.
