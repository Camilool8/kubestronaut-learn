# Scene brief: 20.4 Cloud vendor agents

The chain from lesson 20.1 (host, MCP server, identity, API) stays on screen as an empty frame at the top. Under it,
three copies of the frame fill in turn, one per vendor, so the same four slots fill each time. The second half splits
the identity slot into two permission systems and ends with the questions to put to any such product. No vendor
logo, brand colour or ranking appears.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `frame-host`, `frame-server`, `frame-identity`, `frame-api` | the empty frame: four slot outlines in a row, always on stage | `ghost` | none | host (`host`), server (`server`), identity (`identity`), API (`api`) |
| `azure-row` | the Azure row: its four filled slots (host, server, identity, API) as one group, in the first neutral colour | `set` | none | Azure (`azure`) |
| `aws-row` | the AWS row: the same four slots, in the second neutral colour | `node` | none | AWS (`aws`) |
| `google-row` | the Google row: the same four slots, in the third neutral colour; its server slot holds two servers, `google-remote` and `google-second` | `config` | none | Google (`google`) |
| `laptop` (one per local server: Azure's, Google's second) | an outline round a server that runs on your machine | NEW `boundary` | none | on your machine (`local`) |
| `cloud` (one per hosted server: AWS's, Google's remote) | an outline round a server that runs on the provider's infrastructure | NEW `boundary` | none | in the provider's cloud (`hosted`) |
| `read-tag` | a tag on `google-remote` | `config`, small | none | read (`read`) |
| `divider` | a thin vertical wall through the three server slots, between the laptop side and the cloud side | NEW `boundary`, drawn as a thin wall | none | none |
| `key-cloud`, `key-k8s` | a permission key, one for each permission system | NEW `token` | none | cloud IAM (`cloudIam`), Kubernetes RBAC (`kubernetesRbac`) |
| `ring-cloud`, `ring-k8s` | the limit round a key: what that key may reach | NEW `ring` (asked for in 20.2) | none | none |
| `cloud-api` | the cloud provider's API | `network` | `api` (NEW icon, as in the earlier lessons) | cloud API (`cloudApi`) |
| `api` | the Kubernetes API server | NEW `control-plane` | `api` | API (`api`) |
| `card-1` .. `card-5` | the five question cards | `config` | none | Preview or generally available? (`preview`), Where does it run? (`whereItRuns`) and As which identity? (`whichIdentity`) together on card 2, Read-only by default? (`readOnlyByDefault`), Where is the audit trail? (`auditTrail`), Which model gets the data? (`whichModel`) |
| `cards-title` | a heading over the card column | none (text) | none | Questions to ask (`questions`) |

NEW kind `boundary`: nothing existing means "the place a thing runs". `node` would read as a Kubernetes Node, which a
laptop and a provider's cloud are not. Already asked for in earlier lessons; reuse it. Used for `laptop`, `cloud` and
the `divider`.

NEW kind `token`: a key that carries a permission. No existing kind means a credential. Already asked for; used here
twice.

NEW kind `ring`: the closed line round a key that shows what it may reach. Already asked for in 20.2.

NEW kind `control-plane`: the Kubernetes API server, as in the vocabulary's reserved "Control plane components". Already
asked for.

NEW icon `api`: the API-server icon for `api` and `cloud-api`. Already asked for.

Gap for the artist and the author of `lesson.yaml`: the blueprint names slot contents that are not in
`scene.labelKeys`: `az aks agent`, `AKS-MCP`, `EKS MCP server` and `IAM`. Those four texts have no label key, so the
scene cannot print them as stickers. They appear in the step text and in `sceneAlt`. If the team wants them on the
stage, `labelKeys` needs four more keys. Until then the slot stickers are only host, server, identity and API.

## Layout

Floor about 12 by 8 tiles. Units are grid tiles, x to the right, y towards the viewer. Heights are for the artist to
tune. Every row has the same four slots in the same places, so the eye compares them down the columns.

Slot columns, the same for the frame and for each row:

- host: x 0 to 1.6.
- server: x 1.8 to 5.2, wide enough for two servers (a left half x 1.9 to 3.4, a right half x 3.6 to 5.1).
- identity: x 5.4 to 7.0.
- API: x 7.2 to 8.8.

Rows, each 1.4 tiles deep:

- `frame-*` (the empty frame): y 0.2. On stage at every step.
- `azure-row`: y 2.1. `aws-row`: y 3.8. `google-row`: y 5.5. The scene ends at y 6.9.

Server placement inside the server slot:

- A server on your machine stands in the left half (x 1.9 to 3.4), inside its `laptop` outline. Azure's AKS-MCP server
  and Google's second server are placed here.
- A hosted server stands in the right half (x 3.6 to 5.1), inside its `cloud` outline. AWS's server and Google's
  remote server are placed here.
- `google-row` has both: remote on the right, second on the left. `read-tag` sits on the front edge of `google-remote`.
- The `laptop` outline is 1.7 by 1.2, the `cloud` outline 1.7 by 1.2, both drawn a hair larger than the server.

`divider` (step `where` on): a thin wall at x 3.5, from y 2.0 to y 6.9, so it passes between the left and right halves of
the three server slots. It does not touch the host, identity or API slots.

Step `two-planes` on, in the frame at the top:

- `key-cloud` at x 5.5, `key-k8s` at x 6.3 (each 0.7 by 0.7) in the identity slot. `ring-cloud` and `ring-k8s` each
  surround one key, 0.9 by 0.9.
- `cloud-api` at x 7.3, y 0.2, 1.4 by 0.65, and `api` at x 7.3, y 0.95, 1.4 by 0.65, both in the API slot.
- Links: `selector` (dashed) from `ring-cloud` to `cloud-api`, and from `ring-k8s` to `api`. Dashed is the closest
  style: the ring selects what the key may reach. The two links do not cross.

Step `questions` on:

- `cards-title` at x 9.2, y 0.0.
- `card-1` .. `card-5`: each 2.8 by 1.0, at x 9.2, y 0.5, 1.75, 3.0, 4.25, 5.5 (so the column ends at y 6.5, level with the rows). Card 2 carries two lines.

At phone width the whole scene is about 12 by 7.5 tiles, the same as 4.4 allows. The card column is the widest thing
at the right edge and is on stage only from `questions`.

## Steps

State of each actor at each step. "absent" means not on stage. "dimmed" means 0.4 opacity.

| step | frame | azure-row | aws-row | google-row | boundaries and tag | divider | keys, rings, APIs | cards |
|---|---|---|---|---|---|---|---|---|
| `frame` | four empty slots, full colour | absent | absent | absent | absent | absent | absent | absent |
| `azure` | as before, still empty | on stage, four slots filled, in colour 1; server in the left half | absent | absent | one `laptop` round Azure's server | absent | absent | absent |
| `aws` | as before | on stage | on stage, four slots filled, in colour 2; server in the right half | absent | `laptop` on Azure's server, `cloud` on AWS's | absent | absent | absent |
| `google` | as before | on stage | on stage | on stage, four slots filled, in colour 3; two servers | as above, plus `cloud` on `google-remote`, `laptop` on `google-second`, and `read-tag` | absent | absent | absent |
| `where` | as before | on stage | on stage | on stage | all four outlines show their stickers, `local` and `hosted` | on stage between the left and right halves | absent | absent |
| `two-planes` | identity slot holds two keys in rings; API slot holds `cloud-api` and `api`; slots otherwise empty | dimmed | dimmed | dimmed | dimmed | dimmed | on stage, two links | absent |
| `questions` | as above | dimmed | dimmed | dimmed | dimmed | dimmed | as above | five cards in a column at the right, with the heading |
| `recap` | as `two-planes` | full colour | full colour | full colour | full colour | full colour | on stage | absent |

At `azure` the `laptop` outline already carries its sticker (`local`), and at `aws` the `cloud` outline carries `hosted`,
so the outlines are readable from the first time they appear. `divider` and the zone reading at `where` are the new
thing at that step.

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, remove 560, dim
420, undim 420, plus 120 between sequential beats. Every step stays under 8000 ms.

### `frame` -> `azure`

1. `show` `azure-row`: the first copy of the frame appears under the empty one, 560 ms. Starts at 0.
2. `enter` the Azure server, in the left half: the second slot fills, 940 ms. Starts at 680 ms, after beat 1.
3. `show` the `laptop` outline round it, with its sticker: this server runs on your machine, 560 ms. Starts at 1740 ms, after beat 2. Ends at 2300 ms.

### `azure` -> `aws`

1. `show` `aws-row`: the second copy of the frame, 560 ms. Starts at 0.
2. `enter` the AWS server, in the right half, 940 ms. Starts at 680 ms, after beat 1.
3. `show` the `cloud` outline round it, with its sticker, 560 ms. Starts at 1740 ms, after beat 2.
4. `pulse` the AWS identity slot: IAM is what controls the access, 560 ms. Starts at 2420 ms, after beat 3. Ends at 2980 ms.

### `aws` -> `google`

1. `show` `google-row`: the third copy of the frame, 560 ms. Starts at 0.
2. `enter` `google-remote`, in the right half, 940 ms. Starts at 680 ms, after beat 1.
3. `show` its `cloud` outline and `read-tag`, 560 ms. Both start together at 1740 ms, after beat 2.
4. `enter` `google-second`, in the left half, 940 ms. Starts at 2420 ms, after beat 3.
5. `show` its `laptop` outline, 560 ms. Starts at 3480 ms, after beat 4. Ends at 4040 ms.

### `google` -> `where`

1. `show` `divider`: a line between the two halves of every server slot, 560 ms. Starts at 0.
2. `pulse` every server in the left half (Azure's, Google's second), 560 ms. The pulses start together at 680 ms, after beat 1.
3. `pulse` every server in the right half (AWS's, Google's remote), 560 ms. Starts at 1360 ms, after beat 2. Ends at 1920 ms.

### `where` -> `two-planes`

1. `dim` the three vendor rows, the outlines and the divider, 420 ms. Starts at 0.
2. `show` `key-cloud` in the identity slot of the frame, 560 ms. Starts at 540 ms, after beat 1.
3. `show` `key-k8s` beside it, 560 ms. Starts at 1220 ms, after beat 2.
4. `show` `ring-cloud` and `ring-k8s`, each with its own ring: two separate limits, 560 ms. Both start together at 1900 ms, after beat 3.
5. `show` `cloud-api` and `api` in the API slot of the frame, 560 ms. Both start together at 2580 ms, after beat 4.
6. `pulse` `key-cloud`, 560 ms. Starts at 3260 ms, after beat 5.
7. `pulse` `key-k8s`, 560 ms. Starts at 3940 ms, after beat 6. Ends at 4500 ms.

### `two-planes` -> `questions`

1. `show` `cards-title`, 560 ms. Starts at 0.
2. `show` `card-1`, 560 ms. Starts at 680 ms, after beat 1.
3. `show` `card-2`, 560 ms. Starts at 1360 ms, after beat 2.
4. `show` `card-3`, 560 ms. Starts at 2040 ms, after beat 3.
5. `show` `card-4`, 560 ms. Starts at 2720 ms, after beat 4.
6. `show` `card-5`, 560 ms. Starts at 3400 ms, after beat 5. Ends at 3960 ms.

### `questions` -> `recap`

The blueprint gives no motion for this step. This is the least it needs: the recap sees the rows back.

1. `hide` the five cards and `cards-title`, 420 ms. All start together at 0.
2. `undim` the three vendor rows, the outlines and the divider, 420 ms. Overlaps beat 1, starting at 0.
3. `pulse` `key-cloud` and `key-k8s`, 560 ms. Both start together at 540 ms, after beats 1 and 2. Ends at 1100 ms.

## Counts and labels

Two counts on the stage, in this order:

- Vendor offerings placed in the frame (`vendors`, short "vendors"), limit 3: 0, 1, 2, 3, 3, 3, 3, 3.
- Permission systems the agent passes (`planes`, short "permission systems"), limit 2: 1, 1, 1, 1, 1, 2, 2, 2.

Scene labels: `host` = host, `server` = server, `identity` = identity, `api` = API, `azure` = Azure, `aws` = AWS, `google` = Google, `local` = on your machine, `hosted` = in the provider's cloud, `read` = read, `preview` = Preview or generally available?, `cloudIam` = cloud IAM, `kubernetesRbac` = Kubernetes RBAC, `cloudApi` = cloud API, `questions` = Questions to ask, `whereItRuns` = Where does it run?, `whichIdentity` = As which identity?, `readOnlyByDefault` = Read-only by default?, `auditTrail` = Where is the audit trail?, `whichModel` = Which model gets the data?.

## Must not show

- Any vendor logo or brand colour. The three rows take three neutral colours that belong to no vendor.
- One row drawn larger than another, or placed first-class. The rows are the same size, with the same slot columns.
- A tick or a cross, a score or a bar that ranks the vendors. No row is marked safer than another.
- A preview label on a row: the scene does not tag any row with preview status (the page does not state it for every product).
- Any address, token value or real account name. The keys carry only their sticker text.
- The divider claiming a zone for the host, identity or API slots. It runs through the server slots only.

## Reduced motion and small screens

Each step still shows the rows filled so far, slot by slot, whether or not it animates.

- `frame`: the four empty slots only.
- `azure`: the first row with its four slots filled and its server in a laptop outline.
- `aws`: the Azure row and the AWS row, the second with its server in a cloud outline.
- `google`: all three rows, the Google row with a cloud server tagged read and a laptop server.
- `where`: the three rows plus the vertical line between the laptop side and the cloud side.
- `two-planes`: the frame's identity slot shows two keys in their rings, each pointing to its own API; the rows are faded.
- `questions`: the same, with the five cards in a column.
- `recap`: the frame with its two keys, and the three rows back at full colour.

On a phone, where numbered markers replace the stickers, the caption list gives each marker's text: the slot names,
the vendor names, the two zone captions and the five questions. The tag `read` and the zone captions must be in that
list, since they are the only stickers that separate Google's two servers.
