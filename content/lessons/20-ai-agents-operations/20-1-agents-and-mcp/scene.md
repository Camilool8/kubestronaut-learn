# Scene brief: 20.1 Agents and MCP: how a model reaches a cluster

## Actors

| id | What it is | Box kind | Icon | Sticker |
|---|---|---|---|---|
| `model` | The language model: a plain box that turns text into text. Marked with two small tags, text in and text out. Drawn at every step, on the left | `model` (NEW) | none | `model`; tags `textIn`, `textOut` |
| `api` | The cluster's API server, on the right. Drawn at every step | `control-plane` (NEW, asked for earlier) | `api` (NEW, asked for earlier) | `apiServer` |
| `ring`, `ring-bead` | A ring round the model, and a small marker that travels round it. Steps `loop` onward | `loop-ring` (NEW, asked for earlier) | none | three labels on the ring: `askForTool`, `runIt`, `readResult` |
| `app-1`, `app-2`, `app-3` | Three applications. Step `standard` only | `config` | none | none |
| `tool-1`, `tool-2`, `tool-3` | Three tools. Step `standard` only | `config` | none | `tools` on `tool-1` |
| `tangle-1` to `tangle-9` | Nine lines, every application to every tool. Step `standard`, until they collapse | `selector` link, dashed | none | none |
| `socket` | One socket shape between applications and tools. Step `standard` | `socket` (NEW, asked for earlier) | none | none |
| `plug-1` to `plug-6` | A short line from each application and each tool to the socket. Step `standard` | `selector` link, dashed | none | none |
| `host` | An outline round the model, its ring and the client. Steps `parts` onward | `boundary` (NEW, asked for earlier) | none | `host` |
| `client` | The one client the host creates. Steps `parts` onward | `container` | none | `client` |
| `server` | The Kubernetes MCP server. Steps `parts` onward | `container` | none | `server` plus `kubernetes` (reads "MCP server kubernetes") |
| `link-cs` | The connection from `client` to `server`. At `transport` it carries the label `stdio` | `call` link (NEW) | none | `stdio` from `transport` |
| `kind-tools`, `kind-resources`, `kind-prompts` | Three chips under the server naming the three kinds of thing it offers. Steps `primitives` onward | `config` | none | `tools`, `resources`, `prompts` |
| `card-pods`, `card-logs`, `card-events`, `card-delete` | Four tool cards that fan out of the server. Steps `primitives` onward. `card-delete` is drawn in a warning colour and carries a "!" mark | `config`; `card-delete` the NEW `warning` variant | none | `listPods`, `podLogs`, `events`, `deletePod` |
| `laptop` | An outline round the host and the local server. Step `transport` | `boundary` (NEW, asked for earlier) | none | `local` |
| `cloud` | An outline round the second copy of the server. Step `transport` | `boundary` (NEW) | none | `remote` |
| `server-remote` | The second copy of the server, inside `cloud`. Step `transport` | `container` | none | `server`, `kubernetes` |
| `link-net` | The network line from `client` to `server-remote` | `call` link (NEW) | none | `http` |
| `key` | A key on the path from server to API server. Steps `credential` and `recap` | `token` (NEW, asked for earlier) | none | `credential`; tag `yours` |
| `link-sk`, `link-ka` | Arrows from `server` to `key` and from `key` to `api` | `call` link (NEW) | none | none |
| `person` | A person, above the host. Step `recap` | `person` (NEW, asked for in 13.5) | none | `person` |
| `link-ph` | A short arrow from `person` to `host` | `call` link (NEW) | none | none |

NEW kind `model`: a plain box marked as text in, text out. Nothing existing shows a language model as an actor: a
Pod runs a workload, a controller reconciles, and the model does neither.

NEW kind `control-plane`, `loop-ring`, `socket`, `boundary`, `token`, `person` and icon `api`: each was asked for in an
earlier lesson. Reuse the same look and names.

NEW link style `call`: a solid line with an arrowhead, for a request that goes from one actor to another. `owner`,
`selector` and `mount` show ownership, matching and mounting, not a request. A `flow` of beads along a `mount` link
may stand in.

NEW variant `warning` of `config`: a card in a warning colour, paired with a "!" mark and its own label so hue does not
carry the meaning alone. No existing kind says "this one changes things".

NEW icon: `api` only. No other icon is needed.

## Layout

Grid tiles, x to the right, y towards the viewer. The whole scene spans about 12 by 7 tiles, so it fits a phone.

- `model`: at (0.6, 2.4), 2.0 by 1.4. Tags `textIn` and `textOut` on its left and right faces.
- `ring`: at (0.3, 2.0), 2.4 by 2.2, round `model`. `ring-bead` runs round it.
- `api`: at (10.0, 2.3), 1.8 by 1.6, `control-plane`, icon `api`.
- Gap at step `text-only`: x from 2.7 to 10.0, empty, no line.
- `app-1`, `app-2`, `app-3`: at (3.6, 1.0), (3.6, 2.6), (3.6, 4.2), each 1.0 by 0.8.
- `tool-1`, `tool-2`, `tool-3`: at (7.6, 1.0), (7.6, 2.6), (7.6, 4.2), each 1.0 by 0.8.
- `socket`: at (5.6, 2.5), 1.0 by 1.0, between them. `tangle-n` run from each application to each tool; `plug-n` run from each to the socket.
- `host`: at (0.0, 1.2), 5.0 by 3.8, round `model`, `ring` and `client`.
- `client`: at (3.3, 2.5), 1.2 by 1.0, inside `host`.
- `server`: at (6.6, 2.5), 1.4 by 1.0. `link-cs` from `client` to `server`.
- `kind-tools`, `kind-resources`, `kind-prompts`: at (5.9, 3.8), (6.9, 3.8), (7.9, 3.8), each 0.9 by 0.5.
- `card-pods`, `card-logs`, `card-events`, `card-delete`: at (5.4, 0.2), (6.5, 0.2), (7.6, 0.2), (8.7, 0.2), each 1.0 by 0.7, above `server`.
- `laptop`: at (-0.2, 1.0), 8.6 by 3.4, round `host`, `server` and the chips. `cloud`: at (5.6, 4.9), 3.6 by 1.8.
- `server-remote`: at (6.6, 5.3), 1.4 by 1.0, inside `cloud`. `link-net` from `client` to `server-remote`, in a gentle arc.
- `key`: at (8.8, 2.7), 0.7 by 0.7, between `server` and `api`. `link-sk` from `server` to `key`, `link-ka` from `key` to `api`.
- `person`: at (1.0, 0.0), 0.8 by 1.0, above `host`. `link-ph` from `person` down to `host`.
- Links: the dashed lines `tangle-n` and `plug-n`, and the arrows `link-cs`, `link-net`, `link-sk`, `link-ka`, `link-ph`. No line ever runs from `model` to `api`.

## Steps

"hidden" means not drawn. `model` and `api` are drawn at every step. `ring` is drawn from `loop` onward, `host`, `client`,
`server` and `link-cs` from `parts` onward, and `kind-n` and `card-n` from `primitives` onward.

| step | `ring`, `ring-bead` | `app-n`, `tool-n`, `tangle-n`, `socket`, `plug-n` | `host`, `client`, `server`, `link-cs` | `kind-n`, `card-n` | `laptop`, `cloud`, `server-remote`, `link-net` | `key`, `link-sk`, `link-ka` | `person`, `link-ph` | counts |
|---|---|---|---|---|---|---|---|---|
| `text-only` | hidden | hidden | hidden | hidden | hidden | hidden | hidden | hops 0, tools 0 |
| `loop` | drawn, three labels, marker turning | hidden | hidden | hidden | hidden | hidden | hidden | 1, 1 |
| `standard` | stay | three applications, three tools; the nine lines collapsed into the socket; six short `plug-n` lines remain | hidden | hidden | hidden | hidden | hidden | 1, 1 |
| `parts` | stay | hidden | all drawn; `link-cs` plain | hidden | hidden | hidden | hidden | 2, 1 |
| `primitives` | stay | hidden | stay | three chips; four cards; `card-delete` in warning colour | hidden | hidden | hidden | 2, 4 |
| `transport` | stay | hidden | stay; `link-cs` labelled `stdio` | stay | `laptop` round host and server; `cloud` with `server-remote`; `link-net` labelled `http` | hidden | hidden | 2, 4 |
| `credential` | stay | hidden | stay | stay | hidden | `key` tagged `yours`; both arrows | hidden | 3, 4 |
| `recap` | stay | hidden | stay | stay | hidden | stay, lit | `person` and `link-ph` | 3, 4 |

## Motion

Beat times use the engine's values: enter 940, show 560, hide 420, move 820, pulse 560, ready 520, terminate 560,
remove 560, stamp 400, shake 480, hop 420, dim 420, plus 120 between beats that run in order. Beats marked "together"
start at the same moment. Where a beat names several actors, they start 200 ms apart (80 ms apart for the lines). No
step comes near 8000 ms. Step `text-only` is a resting state: nothing plays into it.

### `text-only` -> `loop`

1. `show` `ring`: the ring appears round the model, with its three labels (560 ms).
2. `move` `ring-bead`: the marker travels once round the ring, past `askForTool`, `runIt` and `readResult` (820 ms), after beat 1 and a 120 ms gap. Total about 1500 ms.

### `loop` -> `standard`

1. `enter` `app-1`, `tool-1`, `app-2`, `tool-2`, `app-3`, `tool-3`: applications and tools drop into the gap, alternating, 200 ms apart (940 ms each, last ends at 1940 ms).
2. `show` `tangle-1` to `tangle-9`: the nine lines appear, 80 ms apart (560 ms each), after beat 1 and a 120 ms gap.
3. `enter` `socket`: the socket drops in between them (940 ms), after beat 2 and a 120 ms gap.
4. `move` `tangle-1` to `tangle-9`: every line slides in to the socket (820 ms, together), together with beat 3.
5. `hide` `tangle-1` to `tangle-9`: the lines vanish into the socket (420 ms, together), after beat 4 and a 120 ms gap.
6. `show` `plug-1` to `plug-6`: six short lines join each application and tool to the socket, 80 ms apart (560 ms each), after beat 5 and a 120 ms gap. Total about 5900 ms.

### `standard` -> `parts`

1. `hide` `app-1` to `app-3`, `tool-1` to `tool-3`, `socket`, `plug-1` to `plug-6`: the standard-connector picture leaves (420 ms, together).
2. `show` `host`: the outline appears round the model and its ring, with `host` (560 ms), after beat 1 and a 120 ms gap.
3. `enter` `client`: the client drops in inside the host (940 ms), after beat 2 and a 120 ms gap.
4. `enter` `server`: the server drops in on the right of the host (940 ms), after beat 3 and a 120 ms gap.
5. `show` `link-cs`: the client plugs into the server (560 ms), after beat 4 and a 120 ms gap. Total about 3900 ms.

### `parts` -> `primitives`

1. `show` `kind-tools`, `kind-resources`, `kind-prompts`: the three chips appear, 200 ms apart (560 ms each, last ends at 960 ms).
2. `pulse` `kind-tools`: the chip `tools` pulses once, since the cards below belong to it (560 ms), after beat 1 and a 120 ms gap.
3. `enter` `card-pods`, `card-logs`, `card-events`, `card-delete`: four cards fan out of the server, 200 ms apart (940 ms each), after beat 2 and a 120 ms gap.
4. `pulse` `card-delete`: the warning card pulses once (560 ms), after beat 3 and a 120 ms gap. Total about 4000 ms.

### `primitives` -> `transport`

1. `show` `laptop`: the outline appears round the host and server, with `local` (560 ms).
2. `show` the `stdio` sticker on `link-cs` (560 ms), together with beat 1.
3. `show` `cloud`: the second outline appears below, with `remote` (560 ms), after beat 1 and a 120 ms gap.
4. `enter` `server-remote`: the second copy of the server drops in inside the cloud (940 ms), after beat 3 and a 120 ms gap.
5. `show` `link-net`: the network line runs from the client to it, with `http` (560 ms), after beat 4 and a 120 ms gap. Total about 2800 ms.

### `transport` -> `credential`

1. `hide` `cloud`, `server-remote`, `link-net`, `laptop`: the remote picture and the outlines leave (420 ms, together).
2. `show` `key`: the key appears between the server and the API server, with `credential` (560 ms), after beat 1 and a 120 ms gap.
3. `show` `link-sk`, `link-ka`: the arrow runs from the server through the key to the API server, one segment after the other, 200 ms apart (560 ms each), after beat 2 and a 120 ms gap.
4. `show` the `yours` tag on `key` (560 ms), after beat 3 and a 120 ms gap.
5. `pulse` `key`: the key pulses once (560 ms), after beat 4 and a 120 ms gap. Total about 3200 ms.

### `credential` -> `recap`

1. `show` `person`: the person appears above the host (560 ms).
2. `show` `link-ph`: an arrow runs from the person to the host (560 ms), after beat 1 and a 120 ms gap.
3. `pulse` `person`, `host`, `client`, `server`, `key`, `api`: the question travels along the chain, one actor after the other, 200 ms apart (560 ms each, last ends at 1560 ms), after beat 2 and a 120 ms gap.
4. `pulse` `key`: the key pulses once more and stays lit (560 ms), after beat 3 and a 120 ms gap. Total about 3600 ms.

## Counts and labels

Two counts on the stage:

- `hops` ("hops"): hops from the model to the API server, limit 3. 0 at `text-only`, 1 from `loop` (model to host), 2 from `parts` (client to server), 3 from `credential` (server to API server). The person's step to the host is drawn at `recap` but not counted.
- `tools` ("tools"): tools the model can see, limit 4. 0 at `text-only`, 1 from `loop`, 4 from `primitives`.

Scene labels: `model`, `textIn`, `textOut`, `apiServer`, `askForTool`, `runIt`, `readResult`, `host`, `client`, `server`,
`kubernetes`, `tools`, `resources`, `prompts`, `listPods`, `podLogs`, `events`, `deletePod`, `stdio`, `http`, `local`,
`remote`, `credential`, `yours`, `person`. The applications `app-n` have no label.

## Must not show

- The model drawn with a line of its own to the API server. Every path from the model runs through the host, the client, the server and the key.
- The model inside the cluster. The model and the host stay on the left, the API server on the right.
- A vendor logo on any box.

## Reduced motion and small screens

Each step still shows the chain of boxes built so far and the two counters.

- `text-only`: the model on the left, the API server on the right, no line between them. Hops 0, tools 0.
- `loop`: the model with its ring and three labels. Hops 1, tools 1.
- `standard`: the model with its ring, and three applications and three tools joined to one socket. Hops 1, tools 1.
- `parts`: the host round the model and client, the client joined to the server `kubernetes`. Hops 2, tools 1.
- `primitives`: the same chain, with three chips and four tool cards, the last in a warning colour with its "!" mark. Hops 2, tools 4.
- `transport`: the chain, and the server drawn twice, local with `stdio` and remote with `http`. Hops 2, tools 4. With numbered markers in place of stickers, marker 1 is the local copy and marker 2 the remote one.
- `credential`: the chain, with the arrow from the server through the key to the API server. The tag `yours?` is the key's marker. Hops 3, tools 4.
- `recap`: the whole chain from the person to the API server, the key lit. Hops 3, tools 4.
