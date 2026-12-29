# Visual vocabulary

The shapes, colours and markers every lesson scene uses, so a learner reads each diagram the same way. Colours are
tokens in `src/styles/scene.css`; drawing helpers are in `src/engine/shapes.ts`.

Several conventions come from the diagrams in the official
[Kubernetes Basics tutorial](https://kubernetes.io/docs/tutorials/kubernetes-basics/), so a learner who arrives from
kubernetes.io recognises them. Only the conventions are borrowed: no artwork, text or layout is copied (see
"Provenance" at the end).

## One idea, one picture, one move

The rules every lesson scene is held to. They come from the first scenes built without them: lesson 2.1 kept everything it
had ever shown on stage (13 labels, 24 objects) and made the reader wait up to 5.4 seconds per click.

1. **One idea, one picture.** A step shows what it is about and nothing else: at most 6 labels and 14 objects. What the
   step is not about leaves. When a step needs more, it is two steps.
2. **One move per click.** The old picture leaves together, then the new one arrives together, in about 0.6 seconds and
   never over 1. Nothing drops, bounces or queues. Back is the same move the other way.
3. **The camera holds still.** Every picture is drawn about the same centre (`src/engine/layout.ts`), so only the subject
   changes.
4. **A move that means something is the only one allowed to travel.** A Pod settles onto its node once, because it is
   bound once. A container dims and comes back, because it restarted.
5. **A loop shows traffic, and stops.** Beads run for under 5 seconds, then the picture is still. None run under reduced
   motion.
6. **Quick clicks go straight to the end.** The pictures between are never shown.
7. **Labels keep out of the way.** They never cover each other, and together hide at most 15% of an icon or a stamp of
   their picture, at every screen size the browser test knows. A leader starts at a block's corner, never on its icon.
   In a still scene the engine pushes labels off objects, and looks for a free place when one still hides much of one
   (`separate` in `src/client/lesson/stage/slides.ts`). That is a help, not a promise: the browser test decides. When it fails, give
   the scene more room: a longer offset away from the object. It widens the frame for every step, so the objects get
   smaller on a phone; use the shortest offset that works.

The one exception is a lesson whose subject is a controller at work (4.4's rolling update): it plays the real order, and is
listed by name in `tests/unit/lesson-contract.test.ts`. The rules are held by that test and by
`tests/e2e/clean-motion.spec.ts`, on the page itself, for every published lesson.

## Every lesson builds on the ones before it

A foundation rule. The course is one world that the learner walks through in order, so a lesson starts from what they
have already seen, in course order, and never draws a known thing in a new way without saying so.

1. **Start from a picture they know.** The first step shows something an earlier lesson drew (its Pod, its node, its
   Deployment) before it adds anything new. The first lesson on a subject starts from the nearest lesson before it.
2. **One thing, one look.** An object keeps its kind, icon, form and colour in every lesson, and a name on a label
   means the same thing everywhere. The first lesson in course order that draws it sets the look.
3. **Keep the cast.** Go on with the same example while it can carry the idea: the Pod `web`, the container `nginx`,
   the Deployment `web`. The first version stays blue, and what is new or different takes the other colour.
4. **Say it and show it when a look must change.** A closer view, a different form or a simpler drawing is allowed. The
   step says what is the same and what changed, and the same object changes in front of the reader. 4.4 closes 4.1's
   open Pod and says "From here on, one block is one Pod".
5. **Build on it, do not explain it again.** A later lesson uses what an earlier one taught in a few words and spends
   its steps on what is new.

**Lessons are not built in course order, so the rule works both ways.** When an earlier lesson is built after a later
one, it takes the looks the later ones already use, and the later ones are then rebuilt on it in the same pull request:
their first step, their wording ("in earlier lessons") and what they no longer need to introduce. If the earlier lesson
needs a better look for something, the look changes in every lesson that draws it, never in one.

`tests/unit/lesson-continuity.test.ts` reads the published lessons in course order and holds what can be measured: an
icon and a name keep their block, and the Pod opens or closes only at a listed step whose text says so. The rest (the
first picture, the cast, what is explained twice) is judged by watching the end of the lesson before, this lesson, and
the start of the lesson after, in one go.

## Form

Every block is drawn by `drawBox` and follows the same rules, so the scene reads as one set of objects:

- **Rounded in plan, not on screen.** `prism` (`src/engine/iso.ts`) rounds the block's footprint in grid units and
  lifts it to the base and the top, so the vertical sides stay straight and only the top and base rings curve (12
  segments per 90°, plain polylines). The radius, in tiles, is `cornerRadius(w, d)`: 0.16 of the shorter side, at most
  0.32, so every block belongs to one family and none is sharp. A container is squarer (`CONTAINER_RADIUS`). Shadows and
  the traffic outline use the same plan rounding (`plate`), offset by their growth or padding. A sticker's dot stands on
  the rounded rim (`rimPoint`), not on the corner the block would have if it were sharp.
- **A corner turns, it does not break.** Across a block's front corner its left tone runs into its right tone in one
  gradient (`ks-turn-<kind>` in `sceneDefs`). A solid with curved sides (a cylinder, a cloud) turns in small steps.
- **Ink outside, light inside.** A block's edge (`--edge`, dark in both themes; see "Edges are dark, ink is light"
  below) is its silhouette only. The rim between its top and its sides is a thin light line (`.bevel`, `--bevel`), as on
  a real rounded edge. The edge is 1.5 scene units, full opacity, round joins and caps, `vector-effect: none`, so it
  keeps its proportion to the block as the camera zooms (about 1.3px at desktop scale, never under 1.6 device pixels
  on a phone, at most 2.5px at the zoom cap). Ghost slots are 1.25 units, dashed `3 3`, and cast no shadow. Faces are
  fills only, and neighbours overlap a little so no hairline of ground shows between them.
- **Curves are computed in scene units.** A path is projected first (`iso`) and rounded to two decimals after. Points
  rounded in tiles and then scaled by a matrix come out as visible steps.
- **Label ink stays constant and thinner.** Sticker face, leader and dot are 1.25px on screen at every zoom; the Pod's
  status ring 1.25px, its light 1px; the traffic outline 2px, dashed `6 4`. In the dark theme these marks keep light ink (`#d3dae6`); a
  sticker's frame and hard shadow are edge.
- **Stroke widths are tokens.** `scene.css` takes every `stroke-width` from `learn.css`: `--stroke-box` 1.5px (block
  ink and edges, the stamp's inner ring), `--stroke-label` 1.25px (sticker face, leader and dot, status ring, ghosts),
  `--stroke-hair` 1px (floor grid, status light), `--stroke-mark` 2px (traffic outline, owner links, caption
  markers), `--stroke-stamp` 2.5px, `--stroke-strike` 3px. Outside the scene, `--stroke-line` (1.5px) is the step
  tracker's connecting line. `css-tokens.test.ts` fails on a raw `stroke-width` anywhere else, as
  it does on a raw border, outline, radius or ink-shadow length; the page chrome uses `--border-w`, `--focus-w`,
  the `--r-*` radius roles and `--ink-shadow-*` from the same file.
- **Soft light from above.** A gradient darkens the side faces towards the ground (`ks-shade`) and a faint sheen
  crosses the top face (`ks-sheen`). No hatching: stripes alias at small sizes. Each gradient peaks on the face's
  edge, under the ink, so its peak is set per theme in `scene.css` (`--shade-peak`, `--sheen-peak`): the shade is
  lighter in the light theme (it darkens towards the dark ink) and the sheen fainter in the dark theme (it lightens
  towards the light ink).
- **Grounded.** Each block casts a soft contact shadow on the surface it stands on (`drawShadow`): five stacked
  footprints (`SHADOW_LAYERS`) that grow and thin out, so the edge feathers. A solid's shadow has the solid's own outline.
- **Everything inside its face.** Icons lie on the top face, level, facing the reader (`levelMatrix`), with margin to its rim
  (`drawTopIcon`); status lights, rings and the strike lie on the Pod's front face (`faceMatrix`), inside its edges.
  Check icons in screen space too: a point projects to x - y, so an icon near a slab's back can overlap the next
  object even when both fit their own faces.
- **Muted, not filtered.** A terminating or succeeded Pod's faces switch to precomputed colours at half their HSL
  saturation (`--face-pod{,-alt}-{top,left,right}-muted`, light and dark), not a `filter: saturate()`. The two dark tops are
  also a little darker (same hue and saturation, lower lightness) so ink keeps at least 3:1 on every face, flat and
  where the shade or sheen peaks under it; `tests/unit/scene-contrast.test.ts` checks every face token in both themes
  at both ends of its overlay, and that every kind's top is lighter than its left face (light from above). The ink
  outline is each block's boundary against the floor, so the ink also keeps 3:1 on the ground (15.8:1 light, 10.2:1
  dark).
- **Antialiased always.** `.scene` sets `shape-rendering` and `text-rendering` to `geometricPrecision`. Every stroke
  but block ink keeps its width when the scene scales (`vector-effect: non-scaling-stroke`).

## Kinds: a role, and the icon names the resource

A box kind (`BOX_KINDS` in `src/engine/shapes.ts`) is the object's role in the story, coloured by `--face-<kind>-*`
in `scene.css`. The Kubernetes community icon on its top face says which resource it is. So a DaemonSet and a
Deployment share the amber of a controller and differ by icon, and a lesson that needs a new resource adds an icon, not
a colour. Add a kind only for a new role.

| Kind | Role | Colour | Resources drawn with it |
|---|---|---|---|
| `controller` | keeps Pods running to a spec | amber | Deployment (4.4), DaemonSet, StatefulSet, Job, CronJob |
| `set` | a long low slab that holds its Pods | white / slate | ReplicaSet (4.4) |
| `pod` | a Pod | blue | Pod (4.4: the first version) |
| `pod-alt` | a Pod that differs from its neighbours | purple | Pod (4.4: the new version) |
| `network` | sends traffic to Pods | orange | Service (4.4), Ingress |
| `node` | a machine: a wide low plate Pods stand on | stone | Node |
| `storage` | holds data beyond a Pod's life | teal | PersistentVolume, PersistentVolumeClaim, StorageClass |
| `config` | settings and rules the cluster reads | mint | ConfigMap, Secret, ServiceAccount, Role, ClusterRole, RoleBinding, PodDisruptionBudget |
| `container` | a container inside its Pod | rose | a Pod's containers (app, sidecar, init) |
| `control-plane` | the control plane: its plate, and the components that stand on it | orchid | the control plane, the API server, the scheduler, etcd |
| `app` | a program that is not a Kubernetes object | sand | none: a process, a client, `kubectl`, a container runtime |
| `layer` | what other things stand on and share | graphite | none: an operating system, a kernel, a timeline's bar |
| `chip` | a small flat thing another actor carries (see "Chips"), a socket with its plug, and a card with a sign | white, in both themes | an identity card, a tag, the files a program sees |
| `credential` | a carried thing that proves who the carrier is | gold, in both themes | a token (a key) |
| `ghost` | an empty slot: outline only, dashed | none | a retired ReplicaSet's places (4.4) |

Every kind's top is lighter than its left face, and the ink keeps 3:1 on every face, flat and under its shade or
sheen, in both themes. The closest new faces are the dark tops of `storage` (`#277d86`: 3.42:1 flat, 3.06:1 under the
sheen) and `config` (`#308058`: 3.43:1, 3.07:1). `pod` and `pod-alt` differ by hue, so a lesson that uses both also
says which is which in a sticker or the step text (4.4: the ReplicaSet stickers name each template's image).

`chip` and `credential` are the two carried kinds. They are light in both themes, so a small carried thing stands out
against the dark ground and the coloured blocks; only edge marks are drawn on them, and each face keeps 3:1 against the
edge and against the ground.

## Forms

A new object must be told apart at a glance, and colour alone does not do that. In order, an object is known by:

1. **Its outline.** A thing that is not a block gets its own plan outline (`src/engine/outlines.ts`, drawn by `solid`):
   etcd is a cylinder with stacked discs, a token is a key, an identity is a card, a label is a luggage
   tag, an annotation is a paper note (`note`), and something a cloud provider runs is a cloud (`cloud`).
2. **A detail on its face.** The API server is the block with the door (`door`): every request goes through it. A
   container has ribbed sides, like a shipping container (`container`). A Pod seen from the inside is a tray with a rim
   (`rim`); seen from the outside it is a closed block. A lesson that goes from one to the other says so and shows the
   same Pod closing or opening (4.4 opens that way). A Pod that differs from its neighbours (`pod-alt`) has a band
   round its foot, so it is told apart without its hue.
   A program outside Kubernetes has a window on its top (`app`). An operating system is a slab with a groove and a gear
   (`layer`). A virtual machine is a machine, in the node's grey, with a dashed rim, because it is not hardware
   (`machine`); it is never a `container` block, which has ribs. A physical server is the node's grey with two lights and
   a row of vents on its front (`server`). What a program sees or is held to is a white card with a sign (`card`): its
   files, the process list, the network, the CPU and memory, a limit. The reader's own computer is the node's grey with a
   raised screen (`laptop`). A container image is a stack of three layers in `storage` teal, with the program's window on
   the top one (`image`, `imageLayer`), and a registry is a storage block with a row of drawers (`registry`). An image
   seen from the inside is a teal tray with a rim, as an open Pod is a tray, and its sticker says "inside the image" (1.3). A
   manifest is a sheet of paper (`note`), and so is a Lease, the note that says who is at work or when a node was last
   heard (2.5, 2.6), and an image's tag is a luggage tag (`chip`). What the cluster knows about a Pod (5.3) and a
   kubeconfig (5.5) are sheets too. A cluster seen from the reader's laptop is its API server block, the part `kubectl` talks
   to (5.5). A person is an identity card, and a program's identity is a ServiceAccount, a `config` block (5.4). An EndpointSlice
   (6.2) and the rules that kube-proxy writes on a node (6.3) are sheets, because they are lists that somebody writes. The network
   plugin is a program that plugs in (`app`, 6.1), CoreDNS a Pod with a band (`pod-alt`, 6.5), and a zone a plot on the floor
   with nodes on it (`region`, 6.4). A CustomResourceDefinition is a sheet with the community icon in place of the writing (13.2, 13.3, 18.4).
   A policy is a sheet too, and the line it draws around a Pod is a `region` on the floor (7.4);
   a whole cluster that is one of two is a `region` as well (7.6). A proxy, and a program in the kernel, are programs (`app`, 7.5, 7.7),
   but a proxy inside an open Pod is a container, because there it is one. The Kubernetes
   project, as something a company owns or joins, is a white badge with seven sides and a ship's wheel (`helm`); a cluster is never
   drawn with it, and a company is an identity card. An interface such as the CRI is an outlet with two slots
   on the side of a block (`socket`), and a part that fits it has two prongs (`app` with `plug`). A point in time is a
   ring on a bar, and a raised white disc once it is reached (`timeline`).
3. **Its icon, or its sign.** `etcd`, `api`, `kubelet` and `k-proxy` wear their Kubernetes community icon. Upstream draws
   the API server, the scheduler and both controller managers with one and the same glyph (only the name under it
   differs), so only the API server wears it. The scheduler carries a sign of its own, four places with one taken
   (`slotsGlyph`), and a controller and a controller manager a control loop (`loopGlyph`); the cloud one is dashed, because it is
   optional. A load balancer is no Kubernetes object: it is a `network` block with one point that fans out to three
   (`splitGlyph`, 2.7). A feature gate is a switch (`switchGlyph`, 3.6): hollow when off, filled when on. A check that a
   request passed has a tick (`tickGlyph`, 3.5). A PodDisruptionBudget is a `config` block with a shield (`shieldGlyph`, 4.9),
   because the community has no icon for it. The `control-plane` icon is the whole control plane's, never one component's.
4. **Its colour**, which says its role and never stands alone.

The control plane is an orchid plate with the `control-plane` icon in its back corner; its components stand on it in
orchid. A plain box with no icon, door or outline of its own is not allowed for a new object.

Every block and line below can be seen, in both themes, on the gallery page (`/gallery/`, `src/pages/gallery.astro`),
which draws them with the real builders. Judge a new block there, dark theme first, before a lesson uses it.

## Lit

A lit actor (`lit` in `src/engine/builders.ts`) is the one thing a step is about. Its outline, or a region's or link's
line, takes the highlight colour (`--lit`: gold on the dark ground, dark amber on the light one, 3:1 on both) at twice
its weight, so the cue is weight as well as hue. A step lights one thing, or one group that a rule picks (the Pods a
selector matches); what is not picked may also dim. Nothing stays lit once the step that was about it has passed.

## Regions

A region (`region` in `src/engine/builders.ts`) is a line drawn around other actors, or a flat plate that holds them.
It is a mark, not a solid thing, so it is ink: dark on light, light on dark. It casts no shadow and is drawn before
what stands in it.

- **Three lines, and no more** (`REGION_LINES`): solid, dashed (`8 5`) and dotted (`1 6`, round caps). The line says
  which region it is; a scene never tells two regions apart by colour. `thin` draws the line at the label weight for an
  inner or lesser region.
- **An API group** is a dotted region round the kinds in it (3.4). A Namespace keeps the solid line and the plate.
- **Rectangle or round.** A rectangle is rounded in plan like a block; a round region is the ellipse inscribed in its
  rectangle, so a square gives a circle on the floor. Round regions nest (lesson 12.1's rings). A circle with
  three identity cards in it is a group of people, such as a SIG (3.9).
- **A fill makes it a plate.** `fill` adds a faint tint of the ink (`--region-fill`) inside the line: a Namespace, with
  the `ns` icon lying on the plate in its back corner. The tint carries no meaning of its own.
- **A request is the ground, a limit is a dashed line around it** (9.1). A Pod stands on a filled plate as big as what it
  asks for, and may use the space up to the dashed line. No plate means no request. All of chapter 9 keeps this.
- **A taint is a line around a node** (10.3), with a gap, so that it reads as a fence. A Pod with a toleration may cross it.
- **Every region has a sticker.** A line with no name is only decoration.

## Chips

A chip (`chip` in `src/engine/builders.ts`) is a small flat thing that another actor carries, wears or hands over. The
three looks (`CHIP_LOOKS`) are told apart by outline:

| Look | Outline | Colour | Stands for |
|---|---|---|---|
| `token` | a key | gold (`credential`) | a credential: a ServiceAccount token, a kubeconfig's key, a certificate |
| `identity` | a card with a head and shoulders | white (`chip`) | who is calling: a person, a controller, a client |
| `tag` | a luggage tag with a hole | white (`chip`) | a label, a taint, a badge, a finalizer (3.8) |

A chip carries no text. Its word is its sticker, so it is translated, kept readable on narrow stages and listed in the
captions like every other label. The sticker's leader starts at the chip's back corner, so the dot does not cover the
chip's shape. A chip is about a Pod wide (`chipSize`): smaller, and the three outlines stop reading at phone width.

## State markers

- **Pod status** (`podStatus` in `src/engine/builders.ts`): a light plus a ring, and for the ends of a Pod's life its
  faces and strikes, never hue alone.

  | State | Light | Ring | Faces | Marks |
  |---|---|---|---|---|
  | `pending` | hollow (the ground) | dashed `3 3` | as drawn | none |
  | `starting` | amber (`--status-starting`) | dashed `3 3` | as drawn | none |
  | `ready` | green (`--status-ready`) | solid | as drawn | none |
  | `terminating` | hollow | dotted `1 3` | muted | struck through; faded (`TERMINATING_OPACITY`) |
  | `succeeded` | a solid ink dot | solid | muted | none |
  | `failed` | red (`--status-failed`) | solid | as drawn | crossed out (`.strike` and `.strike-back`) |

  Each strike lies on a casing in the ground colour, a hair wider on each side (`--stroke-strike-casing`), so it reads
  at 3:1 whatever face it crosses, even faded with a terminating Pod (3.73:1 at worst, where the ink against the
  muted face alone would be about 2.3:1).

  `absent` hides the Pod. The light's edge reads at 3:1: in the light theme its fill against the ink around it (red
  `#c42b1c` 3.16:1), in the dark theme against the Pod's front face (green `#5cd387` 3.04:1 and red `#ffa599` 3.03:1
  on the blue Pod, 3.31:1 and 3.30:1 on the purple one).
- **Retired ReplicaSet**: dashed outlines where its Pods were, and a rotated `rev N` stamp.
- **Links** (`link` in `src/engine/builders.ts`, `LINK_STYLES`), told apart by line, not colour, all in ink:
  - **owner**: dotted (`1 7`, 2px), from owner to owned object; it pulses while the controller acts (4.4).
  - **call**: a solid line (2px) with an arrowhead at the receiver, for who sends a request to whom (2.1: everything
    calls the API server). An owner line never stands for a request.
  - **open watch**: the dashed `selector` line, between the API server and a part that watches it (2.4). It has no
    arrowhead, because it is a request that stays open; each change that is written is a `call` of its own. A watch
    that breaks is gone, with the stamp "broken" in its place.
  - **selector**: dashed (`6 3`, 1.25px, flat ends), from a selector (a Service's, a controller's) to what it
    matches.
  - **mount**: solid (2px, round ends), from a volume, claim, ConfigMap or Secret to the Pod that mounts it.
- **Service traffic** (from the Basics tutorial's orange ring): a dashed orange outline (`.svc-mark`) under the
  Service and under every Pod it sends traffic to, that is every ready Pod its selector matches. The outline is
  rounded and padded just enough that neighbouring Pods' outlines never touch. A starting or
  terminating Pod has no outline. The Service's sticker lists the addresses it sends traffic to. Colour `--svc`:
  4.57:1 on the light ground, 6.31:1 on the dark ground, at least 4.08:1 on slab tops. The camera work below leaves
  it unchanged: the outline belongs to its Pod or Service, not to the floor, so the edge fade never touches it.

## On the stage

The page's camera (`src/engine/camera.ts`, driven from `src/client/lesson/stage/director.ts`) frames each step, from
where each actor rests at that step (its declared geometry and the scene's `view`), inside the whole scene (every
step's content, padded 24: `sceneBounds`). Three things follow
from it that every scene inherits:

- **The counts sit on the stage.** One line under the scene carries the few counts that prove the step (in 4.4:
  running against its limit, available against its floor, terminating). A fact appears there when its text gives it a
  `short` name; the facts card adds the formulas, in the lessons that have them. A count the scene just changed is tinted in place.
- **Labels grow on small stages.** Stickers scale by 780px (`CAMERA.labelRef`) divided by the stage width, or by one and
  a half times its height when that is less, at least 1x and at most 2.9x (`CAMERA.maxLabelScale`), through `--label-scale` in `src/styles/scene.css`. The geometry
  shrinks with the stage; the sticker text does not. A sticker that would leave the frame slides back inside it.
- **Markers only below the readable size.** Sticker text must be at least 12px on screen. Numbered markers and the
  caption list replace the stickers only when some step's sticker text would fall under that even at the widest
  readable frame. The choice is made once per stage size, for every step at once, so it never switches mid-lesson; a
  resize decides again. Every published lesson shows real stickers on a phone from 320px
  wide, with the browser's own bars showing; markers are left for a very short landscape window (480x320). Judge a phone at 390x664, not only at 390x844: that is what those bars leave.
- **One palette for Kubernetes objects (foundation rule).** A Deployment (a controller) is the controller gold, a
  Service the network orange, a Pod the pod blue, a node the node grey, and a Pod's light is the status colour for
  its state, wherever they are drawn. The tokens live in `scene.css` and reach anything that takes the class
  `.k8s-palette`: a lesson's scene has them already, and the home page's hero reads the same ones. Nothing that draws
  a Kubernetes object defines a colour of its own; a new kind of object gets a new face set in `scene.css`.
- **Edges are dark, ink is light (foundation rule).** Every diagram on the site draws with two line colours, and
  they do different jobs.
  - **Edge** (`--edge`, from `--edge-l` / `--edge-d` in `learn.css`) is the outline of every solid thing: a block and
    its inner edges, a sticker's frame and its hard shadow, a stamp, a marker's disc. It is the darkest thing in the
    drawing in both themes, so it recedes and the faces, names and lights carry the picture. A pale edge in dark
    mode turns solid blocks into wireframes and outshines everything that matters.
  - **Ink** (`--ink`) is for marks that carry meaning and must be read against the ground: links, the dashed ghost
    slots, strikes, status rings, a sticker's leader line and dot, the traffic outline's neighbours. It is dark on
    light and light on dark.
  - The home page's hero follows the same rule from the same tokens (`--h-ink` in `index.astro`).
  - New shapes pick by asking "is this a solid thing's outline, or a mark?" Never give a solid thing a light outline
    in dark mode. `tests/unit/scene-contrast.test.ts` holds the edge darker than every face and the ground in both
    themes, and pins which rules use which.
- **The floor fades at the edges.** The floor grid (`g.ground`) is stroked with an oval radial gradient that follows
  the frame (`edgeFade`): solid across the middle, clear at the edges. Only the floor fades, so a sticker or a marker
  near the edge keeps its full contrast. Draw the floor as the scene's `ground` group so it gets the fade. `floor`
  draws the whole grid as one path: WebKit pays for a gradient stroke once per element on every repaint, and one
  element per line cost iOS Safari about one frame in seven while a step played.
- **Nothing in the scene is redrawn offscreen.** No SVG filters (blur, drop shadow) and no masks. The camera changes
  the viewBox every frame, which repaints the whole scene, and WebKit renders each filter or mask into an offscreen
  buffer on every repaint: one blur per shadow plus the old floor mask held an iPhone's camera at about 20 frames a
  second. Soften with gradients or stacked translucent shapes instead.

## Motion

A scene told as pictures (`pictures` in `src/engine/storyboard.ts`, every lesson but 4.4) makes one move per click: what
leaves fades in 220ms, what arrives fades in from 200ms over 380ms, and what moves takes 520ms (`SWAP`). The camera rules
below ("The camera settles first", "tightens last") are for scenes that are not told that way.


Steps play at a calm, readable pace in a fixed order. The values live in `src/engine/motion.ts` (`ACTION_MS` and
`PRESETS`, the segments of each action), `src/engine/tween.ts` (`EASE`, the curves) and `src/engine/camera.ts`
(`CAMERA`, `CAMERA_SETTLE_MS`); lesson plans place beats with `ACTION_MS` and `BEAT_GAP_MS`.

The engine is one `requestAnimationFrame` tween loop (`src/engine/tween.ts`). Each actor carries offsets in tiles
(x, y, z), an opacity and a scale; on every frame the loop writes one `transform` attribute (a translate, then a scale
about the actor's base centre, or the centre of a stamp or status light) and one `opacity` attribute for each actor
that is moving, and it stops when nothing moves. It runs on the main thread, like any SVG animation in WebKit. A
scene's `render` never writes these attributes: it records where each actor rests (`setOpacity`, `place`), and the
engine moves the actor there. Distances below are in tiles of 40px at scale 1.

| Action | ms | Motion |
|---|---|---|
| `enter` | 560 | Settles from 0.4 tile (16px) above its place while it fades in, `cubic-bezier(.2,.8,.2,1)`; fully visible by 40%. It does not bounce. |
| `stamp` | 400 | From `scale(.3)` and transparent to rest on `cubic-bezier(.22,1.18,.36,1)` (a slight overshoot); fully visible by 40%. |
| `show` | 560 | Fades in and rises 0.15 tile (6px) on `cubic-bezier(.65,0,.35,1)`; fully visible by 40%. An actor already in view only fades up from its current opacity, without the rise, also full by 40%. |
| `hide` | 420 | Fades out, `cubic-bezier(.65,0,.35,1)`. |
| `dim`, `undim` | 420 | Opacity to 0.4 or back to 1, `cubic-bezier(.65,0,.35,1)`. |
| `pulse` | 560 | `scale(1.06)` at 45%, back to rest, cubic in-out. |
| `ready` | 520 | The status light pops to `scale(1.45)` at 40%, back to rest, ease-out. |
| `terminate` | 560 | Fades to 0.55 (`TERMINATING_OPACITY`), cubic in-out. |
| `remove` | 560 | Lifts 0.45 tile (18px) and fades out, cubic in-out. |
| `move` | 820 | Travels to the phase's `to` (tiles from where the actor was drawn), cubic in-out; through the phase's `path` points at an even speed along the line, or lifted `arc` tiles at the middle (`arc × sin(πt)`). The script's render then `place`s the actor there, and its sticker slides against the frame where it lands. With `to.s` it also scales about the point `scaleAbout` names, for an actor that becomes a smaller drawing of the same thing (4.4's large Pod): render hides it when it lands. The camera frames resting places only: a `path`, an `arc` (and a `hop` or `shake`) may cross the frame's edge while it plays. |
| `shake` | 480 | Six swings on x, the first 0.08 tile, each smaller, the last back to rest; each swing cubic in-out. |
| `hop` | 420 | Rises 0.4 tile and lands where it started (`0.4 × sin(πt)`). |

Rising opacity reaches its target at 40% of a segment that sets `opaqueBy` (enter, stamp, show), linearly in time;
every other opacity change follows the segment's curve. A phase that starts on an actor already on screen carries on
from where the actor is: an entrance only places an actor at its start (0.4 tile up for `enter`) while it is hidden.

**Nothing jumps, whichever step follows.** A reader can go from any step to any other: the tracker, a link to a step,
quick clicks. In every one of those moves, nothing the reader can see changes place or brightness in one frame:

- An object that appears does so where it belongs in the new picture, as bright as it stays there. It never fades in
  where it last stood and then snaps into place.
- An object in both pictures travels and fades to its new look in one move.
- An object that leaves fades where it is.

The runner does this for every scene (`landings` in `src/engine/scene.ts`), so a lesson has nothing to add. The
`tests/unit/step-jumps-*.test.ts` files play every pair of steps of every lesson, and quick second clicks, and fail
when anything jumps or blinks. A drawing that takes another's place on purpose (the closed Pod that comes down over its
container in 4.4) is listed there by name, with the reason nobody sees the change.

**Interrupts continue from what is on screen.** When Next (or Back) arrives while a step plays, every actor stops
where it is, then eases over 180ms (`REST_MS`, linear) to where the new step starts while that step's phases begin.
The same ease covers Next pressed twice before the first step's play began, when the page plays from a step the scene
never showed. A phase takes its actor over from its current values and carries every value it does not animate (a
pulse's opacity, a dim's place) to rest over its own length, so nothing is held and snapped at its end. In the
interrupt tests (`tests/e2e/interrupt.spec.ts`) no frame changes an actor's opacity by more than 0.15 or moves it more
than 12px beyond the camera's own move. Runtime effects (a `flow` of beads, a `spot` highlight, started from the scene's `effects` hook) keep
running through a played step and stop when a state is shown without a move (the page opening on a step).

Order within a step:

1. **The camera settles first.** Before a step plays, the camera frames what stays and what comes, then holds still
   for 120ms (`CAMERA_SETTLE_MS`). Only then does anything in the scene move. When the frame already holds both, the
   step starts at once.
2. **Beats follow each other.** A plan starts each sequential beat 120ms (`BEAT_GAP_MS`) after the previous one ends.
   Beats may overlap only where the story does: in lesson 4.4 the next new Pod starts halfway through the old Pod's
   terminate, because a terminating Pod no longer counts toward the limit.
3. **The camera tightens last.** Once the scene settles, the camera frames the step alone. That moves only when
   something left; a step that only adds things ends where its newcomers land.

Going several steps at once (a tracker click, an edited hash) is a move like any other: it plays straight from what is
shown to the target. A step's plan runs at most 8000ms (`MAX_STEP_MS`); the camera's moves come on top. Under reduced
motion every action is a 150ms opacity change (`REDUCED_MS`; a `move` fades out, jumps while transparent and fades
back), the camera cuts, and nothing waits for it. After an interrupt the 180ms ease is the opacity's only: places and
sizes snap. The runner also scales every phase's start by one factor,
`min(1, (1200 - 150) / last start)`, so a step keeps its order and spacing and ends within 1200ms
(`REDUCED_STEP_MS`): Roll back ends by 1.2s instead of about 7.6s.

## Brand mark

The project bar carries the kubestronaut-sim mark, not a mark of its own: a dark rounded tile with a ring and two
dots, inline SVG in `src/components/ProjectBar.astro` (24px, `aria-hidden`; the link is named by its `aria-label`).
`public/favicon.svg` is a byte copy of the sim's favicon, and the inline mark draws the same shapes. Beside it, the word
mark "kubestronaut-learn" is set in the `brand` type role (Plex Sans 600, 15px, 16px on phones), the "-learn" tail in
`--accent`; below 380px only the mark shows. The mark's colours are brand artwork, not scene or page tokens (its
`stroke-width="1.6"` is an SVG attribute the CSS guard does not see, on purpose). Change the mark in kubestronaut-sim
first, then copy it here.

## Reserved for later scenes

Agreed now so the first lesson that needs each one uses the same look.

- **Container**: a cube of the `container` kind (rose) inside its Pod. The Basics tutorial draws it teal; teal here
  means `storage`, and rose is the one hue family no other kind uses.
- **Volume**: drawn with the `storage` kind (teal) and its resource's icon. It is not purple, as in the Basics
  tutorial, because purple already means `pod-alt` in our Pod boxes.
- **Pod IP**: shown where traffic is the point (a Service sticker, a caption), not as tiny labels on every Pod.
- **Labels and selectors** (from Basics module 4): a label chip such as `app: web` on each Pod, the selector
  chip on the Service, matching Pods lit, and one Pod with another label left out on purpose.
- **Node**: a large plate of the `node` kind that holds Pods, with a band along its front edge naming what runs on
  every node: the kubelet and the container runtime (containerd or CRI-O). Never "Docker": dockershim was removed in
  Kubernetes 1.24.
- **Control plane components**: the API server in the middle and every arrow going through it (from the
  [components diagram](https://kubernetes.io/docs/concepts/overview/components/)). Nodes and controllers never
  talk to etcd directly.

## Decided against

- **Hexagon nodes and a heptagon control plane** (the Basics tutorial's shapes). Our scenes are isometric blocks;
  hexagonal prisms are harder to lay out and to read at an angle. The colours and markers above give the
  recognition without the shapes.
- **Text drawn into the artwork.** Every label comes from the lesson's `en.yaml` (`sceneLabels`), so it can be
  translated and checked.
- **A scene without a text equivalent.** Every step has a `sceneAlt`, and the captions list repeats the stickers.
- **A sequence of still frames** for something that moves. A step animates from one state to the next.

## Rules every scene keeps

- Hue never carries meaning alone: pair it with a shape, a line style or a label.
- Marks that carry meaning reach 3:1 against what they sit on; text reaches 4.5:1.
- Sticker text is at least 12px on screen; where a stage size cannot give that on some step, the page shows numbered
  markers and a caption list on every step at that size ("On the stage").
- Only `transform` and `opacity` animate (see the README's scene contract).
- No SVG filter, mask or blend mode anywhere in a scene, in markup or CSS ("Nothing in the scene is redrawn
  offscreen" above). `tests/e2e/scene-ink.spec.ts` checks every element of every lesson 4.4 step at 1440x900 and
  390x844, together with the block and label ink weights.

## Provenance

The ideas above were taken from reading the Kubernetes Basics tutorial diagrams and the components diagram on
kubernetes.io (documentation licensed CC BY 4.0, The Kubernetes Authors) on 2026-11-25. No file, path or text from
them is used. The Kubernetes community icons we do use (`ICON_IDS` in `src/engine/shapes.ts`, vendored byte
for byte from one upstream commit) are listed in `THIRD_PARTY_NOTICES.md`; each lesson page inlines only the icons
its scene draws.
