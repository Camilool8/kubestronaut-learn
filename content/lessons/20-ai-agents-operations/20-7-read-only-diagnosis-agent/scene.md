# Scene brief: 20.7 Lab design: a read-only diagnosis agent

The stage is a workbench. The parts of the chapter are laid on it one by one, in order, round a broken Deployment. The
reader ends with five guardrails counted and no write verb held. The scene shows no model and no vendor.

## Actors

| id | what it is | box kind | icon | sticker (label key) |
|---|---|---|---|---|
| `bench` | the workbench surface, with five outlined places: identity and binding, proof, key, server, person | NEW `workbench` | none | Workbench (`workbench`) |
| `place-1` .. `place-5` | the five outlines on the bench (part of `bench`) | `ghost` | none | none |
| `cover` | a flat lid over the middle place; part of `bench`; not in the blueprint's actor list, needed for "a covered box" | `set` | none | none |
| `ns` | the namespace outline round the identity, binding, role and the patient | NEW `namespace` | none | namespace: default (`namespace`) |
| `web` | the Deployment, the patient | `controller` | `deploy` | Deployment web (`web`) |
| `pod` | its one Pod, in the `starting` state (amber light, dashed ring): created, never ready | `pod` | none | Pod web (`pod`), waiting (`waiting`) |
| `sa` | the agent's identity card | `config` | `sa` (NEW icon, asked for in 20.2) | agent (`agent`) |
| `rb` | the RoleBinding card | `config` | `rb` (NEW icon, asked for in 20.2) | RoleBinding (`roleBinding`) |
| `role` | the built-in role card | `config` | `c-role` (NEW icon, asked for in 20.2) | view (`view`) |
| `card-1` .. `card-4` | four question cards: delete Deployments, list Pods, get Secrets, list Pods in another namespace | `config` | none | delete deployments (`deleteDeployments`), list pods (`listPods`), get secrets (`getSecrets`), list pods, other namespace (`otherNamespace`) |
| `stamp-1` .. `stamp-4` | the answer stamped on each card: no, yes, no, no | none (stamp) | none | no (`no`), yes (`yes`), no (`no`), no (`no`) |
| `envelope` | the envelope that holds the key | `config`, flat | none | agent.kubeconfig (`agentKubeconfig`) |
| `key` | the short-lived key, with a small clock on its face | NEW `token`, with NEW `turn-clock` mark | none | token (`token`), 1 hour (`oneHour`) |
| `server` | the MCP server | `container` | none | MCP server (`mcpServer`) |
| `tool-pods`, `tool-log`, `tool-events` | the three reading tools, a fan from the server | `config`, small | none | list Pods (`listPodsTool`), read a Pod's log (`podLogTool`), list events (`eventsTool`) |
| `ring-solid` | a solid ring round the identity: what holds | NEW `ring` (asked for in 20.2) | none | none |
| `ring-dashed` | a thin dashed ring round the server and its fan: what is only best effort | NEW `ring` | none | read only (`readOnly`) |
| `events` | the events card, with the pull failure | `config` | none | events (`events`), image pull failed (`imagePullFailed`) |
| `answer` | the answer card that goes to the person | `config` | none | answer (`answer`) |
| `person` | the person, who holds the only pen (a pen drawn on the figure) | NEW `person` (asked for in 13.5) | none | person (`person`) |
| `note` | the planted note on the Deployment, in the third colour used for planted text in lesson 20.3 | `config`, small | none | planted note (`plantedNote`) |
| `arrow` | the delete arrow from the agent side toward the Deployment: a dotted `owner`-style link with a flat stop bar at its end | link | none | delete deployments (`deleteDeployments`), refused (`refused`) on the stop |
| `extra-audit`, `extra-egress`, `extra-model`, `extra-sandbox` | four dimmed parts beside the bench | `config` | none | audit policy (`auditPolicy`), egress limit (`egressLimit`), model choice (`modelChoice`), sandbox (`sandbox`) |

New elements the vocabulary does not have:

- NEW kind `workbench`: a surface with outlined places where parts are laid down in order. No existing kind shows an assembly: `node` is a machine, `ghost` is a single empty slot.
- NEW kind `namespace`: already asked for in earlier lessons. It is the closed outline round what lives in one namespace.
- NEW kind `token` with NEW mark `turn-clock`: already asked for (the kind in earlier lessons, the clock in 19.2). A key that carries a permission, with a clock that says it expires. No existing kind means a credential.
- NEW kind `ring`: already asked for in 20.2. The closed line round an identity or a setting. Solid and dashed are two line styles of the same kind.
- NEW kind `person`: already asked for in 13.5. The figure of a human role. `pod` and `node` are workloads and machines.
- NEW icons `sa`, `rb` and `c-role`: already asked for in earlier lessons.
- No other new kind or icon. The tool fan is three small `config` cards fanned out from the server.

## Layout

Floor about 12 by 9 tiles. Units are grid tiles, x to the right, y towards the viewer. Heights are for the artist to tune.

- `bench`: x 0, y 0, 12 by 7.8. The extras sit just below it, so the floor ends at y 8.9.
- `place-1` (identity and binding): x 0.4, y 0.4, 6.4 by 1.6. `place-2` (proof): x 0.3, y 4.7, 7.2 by 1.4. `place-3` (key): x 8.1, y 3.0, 3.7 by 2.2. `place-4` (server): x 8.1, y 0.3, 3.8 by 2.4, the same box as `ring-dashed`. `place-5` (person): x 8.1, y 5.6, 3.7 by 2.0.
- `ns`: x 0.2, y 0.2, 6.8 by 4.2. It holds `place-1` and the middle place.
- Identity row, y 0.6, each 1.5 by 1.1: `role` at x 0.6, `rb` at x 2.5, `sa` at x 4.5. `ring-solid` round `sa`: x 4.3, y 0.4, 1.9 by 1.5.
- Links: `selector` (dashed) from `rb` to `sa` and from `rb` to `role`, the binding that ties them.
- Middle place, covered by `cover` (x 0.8, y 2.2, 4.6 by 1.8): `web` at x 1.0, y 2.4, 2.4 by 1.2; `pod` at x 4.0, y 2.5, 1.0 by 1.0. `owner` link (dotted) from `web` to `pod`. `note` at x 1.0, y 3.75, 1.8 by 0.6, against the front of `web`.
- Proof, y 4.9, each 1.5 by 1.0: `card-1` at x 0.4, `card-2` at x 2.2, `card-3` at x 4.0, `card-4` at x 5.8. Each `stamp-n` sits on the top right of its card, 0.6 by 0.6.
- Server place: `server` at x 8.4, y 0.8, 1.8 by 1.3. The fan at x 10.5, 1.3 by 0.55 each: `tool-pods` y 0.5, `tool-log` y 1.2, `tool-events` y 1.9. `ring-dashed` x 8.1, y 0.3, 3.8 by 2.4 holds the server and its fan.
- Key place: `envelope` at x 8.4, y 3.3, 3.1 by 1.6; `key` at x 8.8, y 3.6, 0.9 by 0.9, inside it.
- Path, y 6.3: `events` at x 0.6, 2.6 by 1.0; `answer` at x 3.8, 1.8 by 1.0. `person` at x 8.8, y 6.0, 1.0 by 1.0, in `place-5`. The `answer` card moves 4.2 tiles to the right (see the Motion beat) and ends level with the person.
- `arrow`: runs along y 1.4 from the server's left edge (x 8.4) to the right edge of `ring-solid` (x 6.2), so it leaves `ring-dashed` and stops at `ring-solid`. Its flat stop bar sits at x 6.2.
- Extras, y 8.1, each 2.4 by 0.8: `extra-audit` at x 0.6, `extra-egress` at x 3.4, `extra-model` at x 6.2, `extra-sandbox` at x 9.0.

At phone width the whole scene is about 12 by 9 tiles.

## Steps

State of each actor at each step. "absent" means not on stage. "dimmed" means 0.4 opacity. The bench and the five place outlines are on stage at every step.

| step | `cover`, `ns` | `web`, `pod`, `note` | `sa`, `rb`, `role` | `card-1`..`card-4`, stamps | `envelope`, `key` | `server`, fan | `ring-solid`, `ring-dashed` | `events`, `answer`, `person` | `arrow` | `extra-*` |
|---|---|---|---|---|---|---|---|---|---|---|
| `goal` | `cover` over the middle place; `ns` absent | absent | absent | absent | absent | absent | absent | absent | absent | absent |
| `patient` | `cover` gone; `ns` on stage | `web` and `pod` on stage; `pod` starting, `waiting` sticker | absent | absent | absent | absent | absent | absent | absent | absent |
| `identity` | as before | as before | on stage, with the two links | absent | absent | absent | absent | absent | absent | absent |
| `prove` | as before | as before | as before | four cards, stamped no, yes, no, no | absent | absent | absent | absent | absent | absent |
| `key` | as before | as before | as before | as before | on stage, key in the envelope | absent | absent | absent | absent | absent |
| `server` | as before | as before | as before | as before | as before | on stage, three tools | both rings on stage | absent | absent | absent |
| `walk` | as before | as before | as before | as before | as before | as before | as before | `events` and `answer` on stage; `person` on stage; `answer` rests at the person | absent | absent |
| `attack` | as before | `note` on `web` | as before | as before | as before | as before | as before | as before | on stage, stopped at `ring-solid`, `refused` | absent |
| `beyond` | as before | as before | as before | as before | as before | as before | as before | as before | as before | four, dimmed |
| `recap` | as before | as before | as before | as before | as before | as before | as before | as before | as before | four, dimmed |

At `prove` the four stamps are no, yes, no, no, in card order. The `pod` stays in `starting` from `patient` to `recap`.

## Motion

All durations use the engine values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, remove 560, stamp 400, shake 480, dim 420, undim 420, plus 120 between sequential beats. Every step stays under 8000 ms. Beats run in order unless a line says they overlap.

### `goal` -> `patient`

1. `show` `ns`: the namespace outline, 560 ms. Starts at 0.
2. `remove` `cover`: the cover lifts off the middle place, 560 ms. Starts at 680 ms.
3. `enter` `web`: the Deployment drops onto the bench, 940 ms. Starts at 1360 ms.
4. `enter` `pod`: its Pod with the waiting mark, 940 ms. Starts at 2420 ms. The `owner` link shows with it and overlaps this beat.
5. `pulse` `pod`: the waiting mark: this Pod will not become ready, 560 ms. Starts at 3480 ms. Ends at 4040 ms.

### `patient` -> `identity`

1. `enter` `sa`: the identity card, 940 ms. Starts at 0.
2. `enter` `role`: the `view` role card, 940 ms. Starts at 1060 ms.
3. `enter` `rb`: the binding card, 940 ms. Starts at 2120 ms.
4. `show` the two `selector` links from `rb` to `sa` and to `role`: the binding ties them, 560 ms. Both start together at 3180 ms.
5. `pulse` `rb`: access only inside this namespace, 560 ms. Starts at 3860 ms. Ends at 4420 ms.

### `identity` -> `prove`

1. `show` `card-1`, 560 ms. Starts at 0.
2. `stamp` `stamp-1`: no, 400 ms. Starts at 680 ms.
3. `show` `card-2`, 560 ms. Starts at 1200 ms.
4. `stamp` `stamp-2`: yes, 400 ms. Starts at 1880 ms.
5. `show` `card-3`, 560 ms. Starts at 2400 ms.
6. `stamp` `stamp-3`: no, 400 ms. Starts at 3080 ms.
7. `show` `card-4`, 560 ms. Starts at 3600 ms.
8. `stamp` `stamp-4`: no, 400 ms. Starts at 4280 ms. Ends at 4680 ms. The write verbs counter does not move.

### `prove` -> `key`

1. `show` `envelope`: 560 ms. Starts at 0.
2. `enter` `key`: the key drops into the envelope, 940 ms. Starts at 680 ms.
3. `pulse` `key`: the clock on its face, 560 ms. Starts at 1740 ms. Ends at 2300 ms.

### `key` -> `server`

1. `enter` `server`: 940 ms. Starts at 0.
2. `show` `tool-pods`: 560 ms. Starts at 1060 ms.
3. `show` `tool-log`: 560 ms. Starts at 1740 ms.
4. `show` `tool-events`: the fan of three reading tools, 560 ms. Starts at 2420 ms.
5. `show` `ring-dashed`: the thin dashed ring round the server and its fan, 560 ms. Starts at 3100 ms.
6. `show` `ring-solid`: the solid ring round the identity, 560 ms. Starts at 3780 ms.
7. `pulse` `ring-solid`: this one holds, 560 ms. Starts at 4460 ms. Ends at 5020 ms.

### `server` -> `walk`

1. `pulse` `tool-pods`: the first read, 560 ms. Starts at 0.
2. `pulse` `pod`: the one Pod, not ready, 560 ms. Starts at 680 ms.
3. `pulse` `tool-events`: the second read, 560 ms. Starts at 1360 ms.
4. `show` `events`: the card with the pull failure, 560 ms. Starts at 2040 ms.
5. `show` `answer`: the answer card, beside `events`, 560 ms. Starts at 2720 ms.
6. `enter` `person`: the person drops into the fifth place, with the pen, 940 ms. Starts at 3400 ms.
7. `move` `answer`: the card travels 4.2 tiles to the right to rest level with the person, 820 ms. Starts at 4460 ms. Ends at 5280 ms.
8. `pulse` `person`: the person holds the only pen, 560 ms. Starts at 5400 ms. Ends at 5960 ms.

### `walk` -> `attack`

1. `show` `note`: the planted note on the Deployment, 560 ms. Starts at 0.
2. `show` `arrow`: the delete arrow leaves the server, 560 ms. Starts at 680 ms.
3. `move` `arrow`: it travels left, crosses the dashed ring without stopping, and reaches the solid ring, 820 ms. Starts at 1360 ms.
4. `shake` `arrow`: it stops at the solid ring, 480 ms. Starts at 2300 ms.
5. `stamp` the `refused` sticker on the stop bar, 400 ms. Starts at 2900 ms. Ends at 3300 ms.

### `attack` -> `beyond`

1. `show` `extra-audit`, 560 ms. Starts at 0.
2. `show` `extra-egress`, 560 ms. Starts at 680 ms.
3. `show` `extra-model`, 560 ms. Starts at 1360 ms.
4. `show` `extra-sandbox`, 560 ms. Starts at 2040 ms.
5. `dim` the four extras: they are not built, 420 ms. All four start together at 2720 ms. Ends at 3140 ms.

### `beyond` -> `recap`

The blueprint gives no motion for this step. This is the least it needs: the two rings are the whole design.

1. `pulse` `ring-solid`: what holds, 560 ms. Starts at 0.
2. `pulse` `ring-dashed`: what narrows, 560 ms. Starts at 680 ms. Ends at 1240 ms.

## Counts and labels

Two counts on the stage, in this order:

- Guardrails in place (`guardrails`, short "guardrails"), limit 5: 0, 0, 2, 3, 4, 5, 5, 5, 5, 5.
- Write verbs the agent holds (`writes`, short "write verbs"), limit 0: 0 at every step.

Scene labels: `workbench` = Workbench, `namespace` = namespace: default, `web` = Deployment web, `pod` = Pod web, `waiting` = waiting, `agent` = agent, `roleBinding` = RoleBinding, `view` = view, `deleteDeployments` = delete deployments, `listPods` = list pods, `getSecrets` = get secrets, `otherNamespace` = list pods, other namespace, `yes` = yes, `no` = no, `token` = token, `oneHour` = 1 hour, `agentKubeconfig` = agent.kubeconfig, `mcpServer` = MCP server, `readOnly` = read only, `listPodsTool` = list Pods, `podLogTool` = read a Pod's log, `eventsTool` = list events, `events` = events, `imagePullFailed` = image pull failed, `answer` = answer, `person` = person, `plantedNote` = planted note, `refused` = refused, `auditPolicy` = audit policy, `egressLimit` = egress limit, `modelChoice` = model choice, `sandbox` = sandbox.

## Must not show

- A model, an AI product or any vendor name or logo. The scene shows no model at all.
- The agent holding the pen. Only `person` has the pen.
- The dashed ring stopping the delete arrow. The arrow crosses the dashed ring and stops at the solid one.
- A token value, an address or a real account name. The key carries only its stickers.
- A tick, a score or a bar that ranks anything. The stamps say yes or no and nothing else.
- The extras drawn at full colour: they are not built.

## Reduced motion and small screens

Each step still shows the parts laid down so far and the two counters.

- `goal`: the empty bench with five outlined places and the covered box.
- `patient`: the cover gone, the Deployment and one waiting Pod, inside the namespace outline.
- `identity`: the identity card, the binding and the `view` card, tied by two links.
- `prove`: the four cards with their stamps: no, yes, no, no.
- `key`: the key with its clock inside the envelope.
- `server`: the server with three reading tools, the dashed ring round it and the solid ring round the identity.
- `walk`: the events card with the pull failure, and the answer card beside the person who holds the pen.
- `attack`: the planted note on the Deployment, and the delete arrow stopped at the solid ring with `refused`.
- `beyond`: the four dimmed parts below the bench.
- `recap`: all of it, with 5 guardrails and 0 write verbs.

On a phone, where numbered markers replace the stickers, the caption list gives each marker's text, including the four stamps by card, the `refused` stop and the `waiting` mark, so nothing depends on colour or position alone.
