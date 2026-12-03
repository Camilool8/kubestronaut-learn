# Scene brief: 12.7 Secrets done right

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `env-git` | The envelope for the copy of Secret `db` in Git, standing on `git`. Open or closed | `envelope` (NEW) | `secret` | `envelope` ("Secret db"), on this one only |
| `env-etcd` | The envelope for the copy in etcd, standing on `etcd`. Open or closed | `envelope` (NEW) | `secret` | none |
| `env-api` | The envelope for the copy the API answers with, standing on `api`. Open or closed | `envelope` (NEW) | `secret` | none |
| `env-pod` | The envelope for the file in the Pod, standing on `pod`. Open or closed | `envelope` (NEW) | `secret` | none |
| `git` | A Git repository | `storage` | none | `git` ("Git") |
| `etcd` | etcd on the control plane's disk | `storage` | none | `etcd` ("etcd") |
| `api` | The API server | `control-plane` (NEW, already asked for) | `api` (NEW, already asked for) | `apiServer` ("API server") |
| `pod` | The Pod that mounts the Secret | `pod` | `pod` | `pod` ("Pod") |
| `bytes` | The bytes stored in etcd, drawn as a strip of text beside `env-etcd`, legible. A mark, not a block | sticker | none | `password` ("password: s3cr3t"), tag `readable` ("readable") |
| `cipher` | The same strip after encryption: scrambled characters starting with a prefix. A mark, not a block | sticker | none | `encPrefix` ("k8s:enc:"), tag `encrypted` ("encrypted") |
| `lock` | A padlock on the path between `api` and `etcd`. A mark on the link, not a block | sticker | none | none |
| `stamp-kms`, `stamp-identity` (group `stamps`) | Two provider chips in a row | `config` | none | `kms` ("kms"), `identity` ("identity") |
| `kmsvc` | A key management service outside the cluster | `cloud` (NEW, asked for in 11.4) | none | `keyService` ("key service") |
| `plugin` | The KMS plugin next to the API server, small | `controller` | none | `kmsPlugin` ("KMS plugin") |
| `dek` | A small sealed key that travels between `api` and `kmsvc`. A mark, not a block | sticker | none | none |
| `vault` | A secrets manager outside the cluster | `cloud` (NEW) | none | `secretsManager` ("secrets manager") |
| `card` | A card for the permission to list Secrets | `access` (NEW, already asked for) | none | `listSecrets` ("list secrets") |
| `pointer` | A card standing where the Git envelope was, holding only a reference | `config` | none | `reference` ("reference") |
| `link-write` | The path from `api` to `etcd`, where `lock` sits | link `owner` (dotted) | none | none |
| `link-plugin` | The path from `api` to `plugin` and on to `kmsvc` | link `selector` (dashed) | none | none |
| `link-vault` | The path from `vault` to `api` | link `selector` (dashed) | none | none |

NEW kind `envelope`: a small sealed or open letter that marks one copy of a secret value. Its open or closed state is
what the lesson is about. If the engine prefers, reuse icon `secret` on kind `config` and draw the open or closed
state as a flap; no existing kind has an open and a closed state.

NEW kind `control-plane`: already asked for in 12.3. The API server needs a look no existing kind gives it.

NEW icon `api`: already asked for in 12.3. No existing icon stands for the API server.

NEW kind `cloud`: a service that runs outside the cluster (the key service and the secrets manager). Already asked for
in 11.4 for `kmsvc`; `vault` reuses it. No existing kind reads as "outside the cluster".

NEW kind `access`: already asked for in 12.3. `config` means settings a Pod reads, which a permission card is not.

## Layout

Grid tiles, x to the right, y towards the viewer. The scene spans 12 by 7.4 tiles, so it fits a phone. Positions are
absolute.

- `git`: at (0, 0), size 3 by 1.4. `env-git` stands on its top face. `pointer` takes the same spot at step `external`.
- `kmsvc`: at (9, 0), size 3 by 1.6, outside the cluster. Hidden until step `kms`.
- `plugin`: at (6.6, 1.4), size 1.6 by 0.9. Hidden until step `kms`.
- `card`: at (4.5, 1.4), size 1.8 by 0.9, above `api`. Shown only while step `access` plays.
- `api`: at (4.5, 2.8), size 3 by 1.4. `env-api` on its top face.
- `vault`: at (0, 2.6), size 3 by 1.6, left of `api`. Hidden until step `external`.
- `pod`: at (9, 3.4), size 1.8 by 1.4. `env-pod` on its top face.
- `etcd`: at (4.5, 5.6), size 3 by 1.4, below `api`. `env-etcd` on its top face. `bytes` and `cipher` lie in the same
  1.8 by 0.5 strip on the front-right of its top face, one shown at a time.
- `link-write`: from the front of `api` at (6, 4.2) to the back of `etcd` at (6, 5.6). `lock` sits on it at (5.6, 4.6),
  0.8 by 0.8.
- `stamps`: a row at y = 5.7: `stamp-kms` at (0.4, 5.7) and `stamp-identity` at (2.2, 5.7), each 1.6 by 0.8, left of
  `etcd`.
- `link-plugin`: from the right edge of `api` at (7.5, 3.5) to `plugin`, then on to `kmsvc`.
- `link-vault`: from the right edge of `vault` at (3, 3.4) to the left edge of `api` at (4.5, 3.4).
- `dek`: 0.5 by 0.5, rests on `api`'s top face at (6.6, 3) and travels along `link-plugin`.

## Steps

"hidden" means not drawn. "open" and "closed" are the envelope's state.

| step | `env-git` / `pointer` | `env-etcd` | `env-api` | `env-pod` | `bytes` / `cipher` | `lock` | `stamps` | `kmsvc`, `plugin`, `dek` | `vault` | `card` | counts |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `base64` | `env-git` open | open | open | open | hidden | hidden | hidden | hidden | hidden | hidden | readable in 4, copies 4 |
| `etcd` | open | open, magnified | open | open | `bytes` shown, readable | hidden | hidden | hidden | hidden | hidden | readable in 4, copies 4 |
| `at-rest` | open | closed | open | open | `cipher` shown, scrambled with `k8s:enc:` | shown | hidden | hidden | hidden | hidden | readable in 3, copies 4 |
| `order` | open | closed | open | open | `cipher` | shown | shown, `stamp-kms` first | hidden | hidden | hidden | readable in 3, copies 4 |
| `kms` | open | closed | open | open | `cipher` | shown | shown | drawn, `dek` rests on `api` | hidden | hidden | readable in 3, copies 4 |
| `access` | open | closed | closed | open | `cipher` | shown | shown | drawn | hidden | torn up (gone) | readable in 2, copies 4 |
| `external` | `pointer` in place of `env-git` | closed | closed | open | `cipher` | shown | shown | drawn | drawn, `link-vault` | hidden | readable in 1, copies 4 |
| `recap` | `pointer` | closed | closed | open | `cipher` | shown | shown | drawn | drawn | hidden | readable in 1, copies 4 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. The longest step is
about 3500 ms, well under 8000. The engine has no magnify action: the camera frames `env-etcd` for the first move, and
`pulse` marks it.

### `base64` -> `etcd`

1. `pulse` `env-etcd`: the etcd envelope pulses once while the camera frames it closely (560 ms).
2. `show` `bytes`: the stored bytes appear beside it, with the password legible (560 ms), after beat 1 and a 120 ms gap.
   Total about 1240 ms.

### `etcd` -> `at-rest`

1. `show` `lock`: the padlock appears on the path from `api` to `etcd` (560 ms).
2. `pulse` `env-etcd`: the envelope closes (560 ms), after beat 1 and a 120 ms gap.
3. `hide` `bytes`: the legible text fades out (420 ms), after beat 2 and a 120 ms gap.
4. `show` `cipher`: the scrambled text with the `k8s:enc:` prefix fades in (560 ms). Beats 3 and 4 overlap and start
   together. Total about 2280 ms.

### `at-rest` -> `order`

1. `stamp` `stamp-kms`: the first provider chip lands (400 ms).
2. `stamp` `stamp-identity`: the second chip lands beside it (400 ms), after beat 1 and a 120 ms gap.
3. `pulse` `stamp-kms`: it pulses for the write going out to `etcd` (560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `stamp-identity`: it pulses after `stamp-kms`, for the read coming back, where the matching providers are tried in order (560 ms), after
   beat 3 and a 120 ms gap. Total about 2280 ms.

### `order` -> `kms`

1. `enter` `kmsvc`: the key service drops in outside the cluster (940 ms).
2. `enter` `plugin`: the plugin drops in next to `api` (940 ms). Beats 1 and 2 overlap and start together.
3. `show` `dek`: the small sealed key appears on `api` (560 ms), after beat 1 and a 120 ms gap.
4. `move` `dek`: it travels along `link-plugin` to `kmsvc` (820 ms), after beat 3 and a 120 ms gap.
5. `move` `dek`: it travels back to `api` (820 ms), after beat 4 and a 120 ms gap. Total about 3500 ms.

### `kms` -> `access`

1. `show` `card`: the card `list secrets` appears above `api` (560 ms).
2. `remove` `card`: it is torn up, lifts and fades (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `env-api`: the API envelope closes (560 ms), after beat 2 and a 120 ms gap. Total about 2000 ms.

### `access` -> `external`

1. `hide` `env-git`: the Git envelope fades out (420 ms).
2. `show` `pointer`: the reference card takes its place (560 ms), after beat 1 and a 120 ms gap.
3. `enter` `vault`: the secrets manager drops in left of `api` (940 ms), after beat 2 and a 120 ms gap.
4. `show` `link-vault`: the line from `vault` to `api` appears (560 ms), after beat 3 and a 120 ms gap. Total about
   2840 ms.

### `external` -> `recap`

1. `pulse` `env-pod`: the one envelope still open pulses once, since the application must read it (560 ms).

## Counts and labels

Counts on the stage, two:

- `exposed`, "readable in", limit 4: the number of places where the password is readable, 4 to 1.
- `copies`, "copies", limit 4: the places the Secret exists, always 4.

Scene labels: `git` "Git", `etcd` "etcd", `apiServer` "API server", `pod` "Pod", `password` "password: s3cr3t",
`readable` "readable", `encrypted` "encrypted", `encPrefix` "k8s:enc:", `kms` "kms", `identity` "identity",
`keyService` "key service", `kmsPlugin` "KMS plugin", `secretsManager` "secrets manager", `listSecrets` "list
secrets", `reference` "reference", `envelope` "Secret db". The password value is made up.

## Must not show

- The Pod's copy encrypted. The Pod envelope is open in every step: the application must read it.
- etcd decrypting anything. Decryption happens at the API server only.
- The master key on the control plane's disk in step `kms`. The sealed `dek` travels, and no key rests on `etcd` or on
  the disk.

## Reduced motion and small screens

Each step still shows the four spots and which envelopes are open. With numbered markers in place of stickers, the
four spots keep the numbers 1 to 4 (Git, etcd, API, Pod), and the caption list says "open" or "closed" for each.
Under reduced motion each beat is a 150 ms fade, so the end state of every step reads the same: `base64` and `etcd`
four open, `at-rest` and `order` and `kms` etcd closed, `access` etcd and API closed, `external` and `recap` only the
Pod open, with the reference card where the Git envelope was.
