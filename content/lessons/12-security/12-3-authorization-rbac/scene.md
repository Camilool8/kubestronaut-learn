# Scene brief: 12.3 Authorization and RBAC

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `api` | The API server, at the back centre | `control-plane` (NEW) | `api` (NEW) | `api` ("API server") |
| `ns-dev` | The namespace plate `dev`, holding `sa`, `role`, `rb-dev` and `pods-dev` | `namespace` (NEW) | `ns` | `nsDev` ("namespace dev") |
| `ns-prod` | The namespace plate `prod`, holding `pods-prod` and later `rb-prod` | `namespace` (NEW) | `ns` | `nsProd` ("namespace prod") |
| `sa` | The ServiceAccount `ci`, on the `dev` plate | `identity` (NEW) | `sa` (NEW) | `sa` ("ServiceAccount ci") |
| `role` | The Role `pod-reader`, on the `dev` plate | `access` (NEW) | `role` (NEW) | title `role` ("Role pod-reader"), sub `roleSub` ("pods: get, list, watch") |
| `rb-dev` | The RoleBinding `ci-reads-pods`, on the `dev` plate | `access` (NEW) | `rb` (NEW) | `rbDev` ("RoleBinding ci-reads-pods") |
| `crole` | The ClusterRole `view`, on the floor outside both plates | `access` (NEW) | `c-role` (NEW) | `crole` ("ClusterRole view") |
| `rb-prod` | The RoleBinding `ci-view`, on the `prod` plate | `access` (NEW) | `rb` (NEW) | `rbProd` ("RoleBinding ci-view") |
| `pods-dev` | Two Pods in `dev`, both ready | `pod` | `pod` | none |
| `pods-prod` | Two Pods in `prod`, both ready | `pod` | `pod` | none |
| `link-dev-sa`, `link-dev-role` | Dashed links from `rb-dev` to `sa` and to `role` | `selector` link (dashed) | none | none |
| `link-prod-sa`, `link-prod-crole` | Dashed links from `rb-prod` to `sa` and to `crole` | `selector` link (dashed) | none | none |
| `req-dev` | The request as a bead route (`flow` effect) from `sa` to `api`, and on to `pods-dev` when allowed | effect, not a block | none | none |
| `req-prod` | The same, from `sa` to `api`, and on to `pods-prod` when allowed | effect, not a block | none | none |
| `stamp-dev`, `stamp-prod` | One stamp at the API server per route; text is `allowed` or `denied` | stamp | none | label key `allowed` or `denied` |

NEW kind `control-plane`: the vocabulary reserves a look for control plane components but defines no kind. The API
server needs one, and no existing kind reads as "the component every request goes through".

NEW kind `namespace`: a flat plate that groups objects. `node` would wrongly read as a machine that runs Pods.

NEW kind `identity`: the caller, a ServiceAccount. No existing kind is about who is asking.

NEW kind `access`: who may do what (Role, RoleBinding, ClusterRole). `config` means settings a Pod reads, which a Role
is not.

NEW icon `api`: the upstream community icon for the API server. No existing icon stands for it.

NEW icon `sa`: the upstream community icon for a ServiceAccount. `pod` and `secret` name other resources.

NEW icon `role`: the upstream community icon for a Role. No existing icon names an RBAC object.

NEW icon `rb`: the upstream community icon for a RoleBinding. No existing icon names an RBAC object.

NEW icon `c-role`: the upstream community icon for a ClusterRole. `role` is the namespaced one and must not be reused
for it.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans 12 by 8 tiles, so it fits a phone. Positions
are absolute.

- `api`: at (4, 0), size 4 by 1.2, at the back centre.
- `crole`: at (5.2, 1.6), size 1.6 by 1, between the plates toward the back, outside both. Hidden until step
  `clusterrole`.
- `ns-dev`: at (0, 3), size 5.8 by 5, a flat plate, front left.
  - `role`: at (0.4, 3.6), size 1.6 by 1.
  - `rb-dev`: at (2.4, 3.6), size 1.2 by 1. Hidden until step `binding`.
  - `sa`: at (4.2, 4), size 1.2 by 1.2.
  - `pods-dev`: two Pods at (1.2, 6.2) and (2.8, 6.2), each the size of a Pod block.
- `ns-prod`: at (6.2, 3), size 5.8 by 5, a flat plate, front right. Hidden until step `other-namespace`.
  - `pods-prod`: two Pods at (8, 6.2) and (9.6, 6.2).
  - `rb-prod`: at (6.8, 3.6), size 1.2 by 1. Hidden until step `reuse`.
- Links, all `selector` (dashed): `rb-dev` to `sa` and to `role` (short, inside `ns-dev`); `rb-prod` to `sa` (across the
  gap between the plates) and to `crole` (up, toward the back).
- Request beads run from `sa` up to `api`, then down to the Pods of the target namespace. A bead bound for `prod`
  leaves `api` to the right.
- Stamps sit on the front face of `api`: `stamp-dev` on its left half, `stamp-prod` on its right half.
- Stickers: `api` above its block; `ns-dev` and `ns-prod` at the front edge of each plate; the others with short
  leaders. The `role` sticker has two lines.

## Steps

"hidden" means not drawn. The request beads and stamps are the state of `req-dev`, `req-prod`, `stamp-dev` and
`stamp-prod`.

| step | `api` | `ns-dev`, `sa`, `pods-dev` | `role` | `rb-dev` and its links | `ns-prod`, `pods-prod` | `crole` | `rb-prod` and its links | dev route | prod route | counts |
|---|---|---|---|---|---|---|---|---|---|---|
| `denied` | drawn | drawn; Pods ready | hidden | hidden | hidden | hidden | hidden | bead stops at `api`; stamp `denied` | none | allowed 0, bindings 0 |
| `role` | drawn | drawn | drawn, with `roleSub` | hidden | hidden | hidden | hidden | stamp `denied` stays | none | allowed 0, bindings 0 |
| `binding` | drawn | drawn | drawn | drawn, both links | hidden | hidden | hidden | bead passes `api` and reaches `pods-dev`; stamp `allowed` | none | allowed 1, bindings 1 |
| `other-namespace` | drawn | drawn | drawn | drawn | drawn, Pods ready | hidden | hidden | stamp `allowed` stays | bead stops at `api`; stamp `denied` | allowed 1, bindings 1 |
| `clusterrole` | drawn | drawn | drawn | drawn | drawn | drawn, linked to nothing | hidden | stamp `allowed` stays | stamp `denied` stays | allowed 1, bindings 1 |
| `reuse` | drawn | drawn | drawn | drawn | drawn | drawn | drawn, both links | stamp `allowed` stays | bead passes `api` and reaches `pods-prod`; stamp `allowed` | allowed 2, bindings 2 |
| `recap` | drawn | drawn | drawn | drawn | drawn | drawn | drawn | stamp `allowed` | stamp `allowed` | allowed 2, bindings 2 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. A bead's flow is a runtime
effect, not an engine action; allow it about 1200 ms from `sa` to the far end of its route. No step comes near 8000 ms.

### Opening of `denied`

This is how step `denied` plays when it is first reached, since no step comes before it.

1. `pulse` `sa`: the ServiceAccount pulses (560 ms) and the bead of `req-dev` leaves it for `api`. The bead's flow runs
   with this beat and arrives at `api` about when it ends.
2. `shake` `api`: the API server shakes (480 ms), after beat 1 and a 120 ms gap. The bead stops there.
3. `stamp` `stamp-dev`: the stamp `denied` lands on the request (400 ms), after beat 2 and a 120 ms gap. Total about
   1680 ms.

### `denied` -> `role`

1. `enter` `role`: the Role `pod-reader` drops onto the `dev` plate, with its sticker and the `roleSub` line (940 ms).
   The `denied` stamp does not change. Total about 940 ms.

### `role` -> `binding`

1. `enter` `rb-dev`: the RoleBinding drops onto the `dev` plate, between `sa` and `role` (940 ms).
2. `show` `link-dev-sa` and `link-dev-role`: both dashed links fade in together (560 ms), after beat 1 and a 120 ms gap.
3. `hide` `stamp-dev`: the `denied` stamp fades out (420 ms). Beats 2 and 3 overlap and start together.
4. `pulse` `sa`: the ServiceAccount pulses (560 ms), after beat 2 and a 120 ms gap. The bead of `req-dev` leaves `sa`,
   passes `api` without stopping and reaches `pods-dev`.
5. `stamp` `stamp-dev`: the stamp `allowed` lands at the API server (400 ms), when the bead passes `api`, which is
   about 600 ms into the bead's flow. Total about 3.6 s.

### `binding` -> `other-namespace`

1. `show` `ns-prod`: the `prod` plate, with its sticker, fades in at the front right (560 ms).
2. `show` `pods-prod`: the two Pods fade in on it (560 ms). Beats 1 and 2 overlap and start together.
3. `pulse` `sa`: the ServiceAccount pulses (560 ms), after beat 1 and a 120 ms gap. The bead of `req-prod` leaves `sa`
   for `api`.
4. `shake` `api`: the API server shakes (480 ms) as the bead arrives and stops. The `dev` path and its `allowed` stamp
   do not change.
5. `stamp` `stamp-prod`: the stamp `denied` lands near the `prod` route (400 ms), after beat 4 and a 120 ms gap. Total
   about 2.7 s.

### `other-namespace` -> `clusterrole`

1. `enter` `crole`: the ClusterRole `view` drops onto the floor between the plates, toward the back (940 ms). It has no
   links. Total about 940 ms.

### `clusterrole` -> `reuse`

1. `enter` `rb-prod`: the RoleBinding `ci-view` drops onto the `prod` plate (940 ms).
2. `show` `link-prod-sa` and `link-prod-crole`: both dashed links fade in together (560 ms), after beat 1 and a 120 ms
   gap.
3. `hide` `stamp-prod`: the `denied` stamp fades out (420 ms). Beats 2 and 3 overlap and start together.
4. `pulse` `sa`: the ServiceAccount pulses (560 ms), after beat 2 and a 120 ms gap. The bead of `req-prod` leaves
   `sa`, passes `api` and reaches `pods-prod`.
5. `stamp` `stamp-prod`: the stamp `allowed` lands (400 ms), when the bead passes `api`. Total about 3.6 s.

### `reuse` -> `recap`

1. `pulse` `rb-dev`: the first RoleBinding pulses once (560 ms).
2. `pulse` `rb-prod`: the second RoleBinding pulses once (560 ms). Beats 1 and 2 overlap and start together. Total
   about 560 ms.

## Counts and labels

Counts on the stage (two):

- `allowed`, "Namespaces where ci may list Pods", short "namespaces allowed", limit 2 ("of the 2 namespaces in the
  diagram").
- `bindings`, "RoleBindings that name ci", short "bindings", no limit.

Scene label keys (texts in `en.yaml`): `api`, `nsDev`, `nsProd`, `sa`, `role`, `roleSub`, `rbDev`, `crole`, `rbProd`,
`allowed`, `denied`.

## Must not show

- A user or a certificate: how `ci` was identified is lesson 12.2.
- Admission: it is lesson 12.4.
- A ClusterRoleBinding object: it is only named in the text.
- A deny rule or a crossed-out Role: RBAC has no deny.
- The ServiceAccount's token.

## Reduced motion and small screens

Each still state has to read from which bindings exist and from the `allowed` or `denied` stamp at the API server. The
counts line carries "namespaces allowed" and "bindings".

- `denied`: no Role and no binding; stamp `denied` on the `dev` route; allowed 0, bindings 0.
- `role`: `pod-reader` on `dev`, no binding; stamp `denied`; allowed 0, bindings 0.
- `binding`: `ci-reads-pods` linked to `ci` and the Role; stamp `allowed` on the `dev` route; allowed 1, bindings 1.
- `other-namespace`: the `prod` plate is there; stamp `allowed` on `dev`, `denied` on `prod`; allowed 1, bindings 1.
- `clusterrole`: as `other-namespace`, with `view` on the floor and linked to nothing.
- `reuse`: `ci-view` on `prod` linked to `ci` and `view`; both stamps `allowed`; allowed 2, bindings 2.
- `recap`: the same picture as `reuse`.

Where numbered markers replace stickers, the caption list repeats each sticker: the API server, both namespaces, the
ServiceAccount, the Role with its rule line, both RoleBindings and the ClusterRole.
