# Scene brief: 16.4 GitOps

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `git` | The Git repository, on the left, outside the cluster edge. Carries small commit dots on its top face: `commit-1` always, `commit-2` from step `sync`. The `lock` sticker sits on it at step `tradeoffs` | `storage` | none | `gitRepository` ("Git repository"); each dot `commit` ("commit") |
| `belt` | The last station of lesson 16.3's pipeline: a short conveyor ending in an arrow that crosses the cluster edge. Step `push` only | `conveyor` (NEW, asked for in 12.9) | none | none |
| `key` | The credential the belt's arrow carries. Step `push` only | `token` (NEW, already asked for) | none | `pipelineKey` ("pipeline key") |
| `edge` | The cluster edge: a flat plate under everything inside the cluster | `boundary` (NEW, already asked for) | none | `clusterEdge` ("cluster") |
| `agent` | Argo CD, inside the edge, with a loop-ring on its top and an arm (a link) reaching out across the edge to `git`. From step `application` | `controller` | none | `argoCd` ("Argo CD"); from step `heal` also `selfHeal` ("self-heal") on the ring |
| `app` | The Application card, between `git` and `deploy`, joined to `git` by the arm's source link and to `deploy` by an owner link. Its lamp is part of it. From step `application` | `config` | none | `application` ("Application guestbook"); the lamp reads `synced` ("Synced") or `outOfSync` ("OutOfSync"); from step `heal` also `prune` ("prune") |
| `deploy` | The guestbook Deployment | `controller` | `deploy` | `guestbookUi` ("guestbook-ui"); replicas tag `replicas1` ("replicas: 1") or `replicas3` ("replicas: 3") |
| `pods` | `pod-1` always; `pod-2` and `pod-3` only while the hand has set replicas to 3 (step `heal`) | `pod` | none | none |
| `hand` | A person's hand with its arrow reaching into the cluster. Steps `push` and `heal` | `person` (NEW, asked for in 13.5) | none | `byHand` ("kubectl") |
| `cards` | Four cards in a row above the stage: `card-declarative`, `card-versioned`, `card-pulled`, `card-reconciled`. From step `principles` | `config` | none | `declarative`, `versioned`, `pulled`, `reconciled` |
| `lock` | A padlock on `git`. Step `tradeoffs` on | a sticker on `git`, not a block | none | `branchProtection` ("branch protection") |
| `vault` | The secrets manager, below `git`. Step `tradeoffs` on | `cloud` (NEW, asked for in 11.5) | none | `secretsManager` ("secrets manager") |
| `secret-card` | A small secret card that appears at `git`'s door and is sent to `vault`. Step `tradeoffs` only | `config` | `secret` | none |

Parts the motion needs, which the blueprint's actor list does not name:

| id | Part of | What it is |
|---|---|---|
| `fetch` | `agent` | A copy of a commit dot that travels the arm from `git` to `agent`, then fades. Step `sync` only |
| `arm` | `agent` | The link from `agent` to `git`. Drawn with `selector` style (dashed). It arrives with `agent` |

NEW kind `conveyor`: a belt that moves things in one direction. Nothing existing draws a pipeline; `network` sends traffic to Pods and reads as a Service.

NEW kind `token`: a key that stands for a credential. Nothing existing draws a credential; `config` with the `secret` icon is data a Pod reads, not a key that opens a door.

NEW kind `boundary`: the cluster edge. Nothing existing draws a border that other blocks stand inside; `node` is a machine.

NEW kind `person`: a figure for a human role, asked for in 13.5. The hand is that figure, drawn with a hand-sized arrow.

NEW kind `cloud`: a service outside the cluster, asked for in 11.5. `storage` reads as a volume in the cluster.

NEW element `loop-ring` and `lamp`: both already asked for in earlier lessons. Reuse them.

NEW mark `commit dot`: a small dot on `git`'s top face. No existing marker fits: a `rev N` stamp is for a retired ReplicaSet, and a sticker names an object, not each of its versions.

Icons: no NEW icon. Git has no icon in `ICON_IDS` and none of `pvc`, `pv`, `sc` fits a repository, so `git` has none and the sticker names it.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 7.8 tiles, so it fits a phone.

- `cards`: in a row at y 0.0, each 1.4 by 0.8, at x 0.8, 3.7, 6.6 and 9.5. From step `principles`.
- `git`: at (0.4, 2.4), size 2.4 by 2.4. `commit-1` at (0.9, 2.9), `commit-2` at (1.7, 2.9), each 0.4 by 0.4.
- `edge`: at (4.6, 1.4), size 7.0 by 6.4. Git stands to its left, so the edge cuts between `git` and the cluster.
- `agent`: at (5.0, 2.2), size 2.0 by 1.6. `arm`: a straight link from the agent's left side, (5.0, 3.0), to the right side
  of `git`, (2.8, 3.0). It crosses the edge.
- `app`: at (5.0, 4.4), size 2.0 by 1.0. A selector link runs from `app` up to `git` along y 4.6, from (5.0, 4.6) to
  (2.8, 4.6) and then to the arm's end; an owner link runs from `app` to `deploy`.
- `deploy`: at (8.4, 4.2), size 2.2 by 1.4.
- `pod-1`, `pod-2`, `pod-3`: each 0.8 by 0.8, at (8.4, 6.2), (9.4, 6.2) and (10.4, 6.2). `pod-2` and `pod-3` are drawn only while
  replicas is 3.
- `belt`: at (0.4, 5.4), size 4.2 by 0.5, ending in an arrow through the edge to (6.0, 5.65). `key`: 0.5 by 0.5 at
  (4.0, 5.4), on the belt's arrow.
- `hand`: at (3.2, 6.5), size 0.8 by 0.8, with an arrow along y 6.9 from (4.0, 6.9) to `pod-1`'s left side at (8.4, 6.9). It runs
  under `belt` (y 5.4 to 5.9) at step `push`.
- `lock`: on `git`'s top right, 0.6 by 0.6. `vault`: at (0.4, 6.4), size 2.2 by 1.4, where `belt` stood.
- `secret-card`: 0.9 by 0.6. It appears at (3.0, 3.3), at `git`'s right side, the repository's door. It moves to
  `vault` at (1.2, 6.6).

Links: `arm` (selector style, `agent` to `git`), a selector link `app` to `git`, an owner link `app` to `deploy`, and an owner
link `deploy` to each Pod.

## Steps

"hidden" means not drawn. `git`, `edge` and `deploy` with `pod-1` are drawn at every step.

| step | `git` | `belt`, `key`, `hand` | `cards` | `agent`, `arm` | `app` and lamp | `deploy`, `pods` | `lock`, `vault`, `secret-card` | counts |
|---|---|---|---|---|---|---|---|---|
| `push` | `commit-1` | belt, key and hand's arrow all cross the edge | hidden | hidden | hidden | `replicas1`, `pod-1` ready | hidden | drift 0 |
| `principles` | `commit-1` | hidden | four cards drawn | hidden | hidden | as `push` | hidden | drift 0 |
| `application` | `commit-1` | hidden | drawn | drawn, arm reaches `git` | drawn, lamp `synced` | as `push` | hidden | drift 0 |
| `sync` | `commit-1`, `commit-2` | hidden | drawn | drawn; `selfHeal` not yet shown | lamp `synced` | `replicas1`, `pod-1` ready, updated by the commit | hidden | drift 0 |
| `heal` | `commit-1`, `commit-2` | `hand` hidden at rest | drawn | drawn, `selfHeal` on the ring | lamp `synced`, `prune` shown | `replicas1`, `pod-1` ready; `pod-2` and `pod-3` gone | hidden | drift 0 |
| `tradeoffs` | as `heal`, with `lock` | hidden | drawn | as `heal` | as `heal` | as `heal` | `lock` on `git`; `vault` drawn; `secret-card` at the vault | drift 0 |
| `recap` | as `tradeoffs` | hidden | drawn | as `heal` | as `heal` | as `heal` | as `tradeoffs` | drift 0 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats listed as
"together" start at the same moment. No step comes near 8000 ms.

### `push` -> `principles`

1. `show` `card-declarative`, `card-versioned`, `card-pulled`, `card-reconciled`: the four cards appear above the
   stage one after the other, each starting 200 ms after the previous one starts (560 ms each).
2. `hide` `key`, `belt` and `hand`: the key fades, and with it the two arrows that reached in (420 ms), together with
   beat 1. The blueprint names only the key; the belt and the hand leave with it so the next step has no arrow pointing
   into the cluster. Total about 1160 ms.

### `principles` -> `application`

1. `enter` `agent`: Argo CD drops in inside the edge, with its loop-ring and its `arm` already reaching out to `git`
   (940 ms).
2. `enter` `app`: the Application card drops in between `git` and `deploy`, lamp `Synced` (940 ms), after beat 1 and a
   120 ms gap. Total about 2000 ms.

### `application` -> `sync`

1. `show` `commit-2`: a new commit dot appears on `git` (560 ms).
2. `pulse` `app`: the lamp turns to `OutOfSync` (560 ms), after beat 1 and a 120 ms gap.
3. `move` `fetch`: a copy of the commit travels the arm from `git` to `agent` (820 ms), after beat 2 and a 120 ms gap.
4. `hide` `fetch`: the copy fades as it arrives (420 ms), starting 400 ms into beat 3.
5. `pulse` `agent`: the agent pulses, applying the difference (560 ms), after beat 3 and a 120 ms gap.
6. `pulse` `deploy`: `guestbook-ui` takes the change (560 ms), after beat 5 and a 120 ms gap.
7. `pulse` `app`: the lamp turns to `Synced` (560 ms), after beat 6 and a 120 ms gap. Total about 4220 ms.

### `sync` -> `heal`

1. `enter` `hand`: the hand drops in with its arrow reaching `pod-1`'s Deployment, sticker `kubectl` (940 ms).
2. `show` `pod-2` and `pod-3`: two more Pods appear, and the replicas tag reads `replicas: 3` (560 ms), together, after
   beat 1 and a 120 ms gap.
3. `pulse` `app`: the lamp turns to `OutOfSync` (560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `agent`: the agent pulses and its `selfHeal` sticker appears (560 ms), after beat 3 and a 120 ms gap.
5. `remove` `pod-2` and `pod-3`: the two extra Pods lift away, and the tag returns to `replicas: 1` (560 ms),
   together, after beat 4 and a 120 ms gap.
6. `pulse` `app`: the lamp turns to `Synced` (560 ms), after beat 5 and a 120 ms gap.
7. `hide` `hand`: the hand and its arrow fade (420 ms), together with beat 6. Total about 4340 ms.

### `heal` -> `tradeoffs`

1. `stamp` `lock`: the padlock lands on `git`, with its `branchProtection` sticker (400 ms).
2. `enter` `vault`: the secrets manager drops in below `git` (940 ms), after beat 1 and a 120 ms gap.
3. `show` `secret-card`: a secret card appears at `git`'s door (560 ms), after beat 2 and a 120 ms gap.
4. `shake` `secret-card`: it is stopped at the door (480 ms), after beat 3 and a 120 ms gap.
5. `move` `secret-card`: it travels to `vault` (820 ms), after beat 4 and a 120 ms gap. Total about 3680 ms.

### `tradeoffs` -> `recap`

1. `pulse` `agent`: the loop-ring pulses once, the loop drawn one last time (560 ms).
2. `pulse` `git`: the repository pulses (560 ms), together with beat 1. Nothing else moves.

## Counts and labels

One count, on the stage line:

- Drift (`drift`): "Differences between Git and the cluster", limit 1. It reads 0 at every step. The two readings of 1
  and 0 inside step `heal` cannot show on a count that holds one value per step, so the lamp (`OutOfSync` to
  `Synced`) and the replicas tag carry that moment.

Scene labels, all 20 keys in `lesson.yaml`: `gitRepository` on `git`; `commit` on each commit dot; `clusterEdge` on `edge`;
`argoCd` on `agent`; `application` on `app`; `synced` and `outOfSync` on its lamp; `guestbookUi` on `deploy`;
`declarative`, `versioned`, `pulled` and `reconciled` on the four cards; `pipelineKey` on `key`; `byHand` on `hand`;
`replicas1` and `replicas3` on `deploy`; `selfHeal` on `agent`; `prune` on `app` (a label only, with no beat of its own);
`branchProtection` on `lock`; `secretsManager` on `vault`.

## Must not show

- Git pushing into the cluster: no arrow runs from `git` to anything inside the edge. The only link between them is
  the arm, which belongs to `agent` and reaches out from it.
- The manual change surviving: at every resting state of the scene from step `heal` on, `replicas1` and one Pod.
- The agent running outside the cluster edge: `agent` is always inside `edge`.

## Reduced motion and small screens

Each step still shows Git, the cluster, the agent's arm and the Application's lamp, except `push` and `principles`,
where no agent exists yet. With no animation and with numbered markers in place of stickers:

- `push`: Git on the left, the cluster edge crossed by an arrow with a key and a second arrow from a hand. No agent and
  no lamp yet.
- `principles`: Git, the cluster edge with no arrow crossing it, and the four cards above.
- `application`: Argo CD inside the edge with its arm reaching Git, the Application card joining the two sides with its
  lamp reading Synced.
- `sync`: as `application`, with a second commit dot on Git and the lamp reading Synced.
- `heal`: the same, with `selfHeal` on the agent and one Pod. The hand is gone and the lamp reads Synced.
- `tradeoffs`: the same, with a lock on Git and the secret card standing at the secrets manager.
- `recap`: as `tradeoffs`.
