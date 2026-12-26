# How lesson drafts are produced

This is the working method for filling `content/lessons/`. It is written so that another person, or another AI session, can pick up at any chapter and produce drafts of the same standard. `README.md` in this folder describes what a draft package contains; this file describes how one is made and checked.

Read these first: `content/README.md`, `docs/LESSONS.md`, `docs/visual-vocabulary.md`, `docs/lesson-notes.md`, and the published lesson `src/lessons/04-workloads/4-4-replicasets-deployments/`. Then read two finished drafts: `content/lessons/00-why-it-exists/0-9-oci-cri-cni-csi/` (no manifest, two commands) and `content/lessons/04-workloads/4-1-pod/` (manifest and commands).

## Where things stand

`content/STATUS.md` lists every lesson and whether it is drafted. It is generated; never edit it by hand. Chapters are done in course order. Since chapter 03 a run covers several chapters (03 to 08 was one branch and one pull request, 09 to 13 the next, 14 to 18 the third): one pipeline per chapter, launched as soon as its blueprints are written, with a local commit per chapter as each one passes its edit check.

## What may and may not be changed

- Write only under `content/`. Do not edit `src/curriculum/chapters.ts`, `src/curriculum/en.yaml` (generated), `src/curriculum/ready.ts`, `src/lessons/`, the engine or any page.
- The lesson list is fixed. If a lesson looks wrong, duplicated or missing, report it to Camilo; do not change the list.
- `pnpm check` must pass before every pull request.
- Lesson text is our own words, never copied from documentation. Content is CC BY-SA 4.0.

## Roles

| Role | Who | What it does |
|---|---|---|
| Orchestrator | the strongest model available, in the main session | Writes one blueprint per lesson, launches the pipeline, reads every package, edits the chapter's prose, resolves what the checkers could not, runs `pnpm check`, opens the pull request, reports |
| Lookup | small model (Haiku), one per source | Opens one page and answers the blueprint's questions with exact quotations |
| Lookup retry and gap search | mid model (Sonnet) | Retries an unreachable page; searches primary sources for questions the page did not answer |
| Writer | mid model (Sonnet) | Writes `en.yaml`, `lesson.yaml`, `scene.md`, `practice.yaml` from the blueprint and the fact sheet only |
| Docs verifier | mid model (Sonnet) | Checks every claim against the cited pages; never sees the writer's reasoning |
| Exam verifier | small model (Haiku) | Checks exam mappings against the CNCF curricula and simulator questions against the bank |
| Cluster verifier | mid model (Sonnet) | Runs every command and manifest on kind and k3s and records the output |
| Reviser | mid model (Sonnet) | Fixes or removes what failed; writes `verification.yaml` |
| Auditor | mid model (Sonnet) | Re-checks changed claims and the record's completeness |
| Edit verifier | mid model (Sonnet), one per lesson | Checks only the paragraphs the orchestrator rewrote |

Two rules hold throughout. The writer never verifies its own text. The small models get tasks so specific that they do not need to decide anything: what each step says, which source question backs each fact, which actors are on stage.

## The steps for one chapter

1. **Branch.** `git checkout -b content/<NN>-<chapter-slug>` from an up-to-date `main`. Take the chapter slug and every lesson slug from `src/curriculum/chapters.ts`, never from the titles: the folder is `content/lessons/<NN>-<chapter-slug>/<n>-<m>-<lesson-slug>/`, and a folder with any other name is not checked at all. This prints them:

   ```sh
   node -e 'const s=require("fs").readFileSync("src/curriculum/chapters.ts","utf8");for(const m of s.matchAll(/"id": "([\d.]+)",\s*"slug": "([^"]+)"/g))console.log(m[1],m[2])'
   ```
2. **Blueprints.** For each lesson, write the entry described under "The blueprint" below. This is where the teaching is designed; everything after it is execution.
3. **Run the pipeline.** `content/pipeline/lesson-pipeline.js.txt` is a Claude Code Workflow script. Pass it `{ date, kube, lessons }` as arguments (see `content/pipeline/example-args-4-1.json`). It writes one folder per lesson. The arguments for a whole chapter are too large to pass inline: write them to a JSON file and build a runnable script with `content/pipeline/embed-args.mjs.txt` (it replaces the `args` line of the pipeline with the JSON; adjust the paths at its top). `blueprint-helpers.mjs.txt` holds the helpers the chapter 03 to 08 blueprints were written with. A run cut off by a usage limit is resumed with the same script and its run id: finished agents come back from cache.
4. **Rerun what was refused.** A lesson is not written when a `required` source cannot be read. Fix the source URL (see "Known problems") and rerun only those lessons.
5. **Read every package.** Read each `en.yaml` in full, in lesson order.
6. **Edit the prose.** The checkers remove sentences that no page states, and those are often the sentences that carry the point of the lesson. Put the reasoning back, fix broken recaps, and make each lesson hand off to the next. Keep the limits in `README.md`.
7. **Check the edits.** Run `content/pipeline/edit-check.js.txt` with `{ root, chapterDir, date, scratch, lessons: [{ id, dir, steps, extra }] }`: the step ids that were edited, and in `extra` any lesson-specific instruction (which pages to try, which stale claims to delete). Each rewritten sentence is classed as diagram, course pointer, command output, fact or reasoning. Facts need a quoted passage, command output needs a passed run already on record, reasoning needs confirmed premises. `embed-edit-args.mjs.txt` builds that script for a chapter and appends `record-housekeeping.txt` to every lesson's `extra`: the standing rules for course pointers, diagram counts, manifest-field claims, renamed-namespace command records and foreign-cluster text. Run the edit check on every lesson that has an open item or an unverified command, even when no text was edited.
8. **Resolve what is left.** A sentence that still has no source is rewritten to say only what a source says, or removed and listed under `removed`. `open` is for a real choice between two things the learner would read differently; it should normally be empty.
9. **Status and checks.** `UPDATE_STATUS=1 pnpm vitest run tests/unit/content-drafts.test.ts`, then `pnpm check`.
10. **Pull request and report.** Conventional commit, pull request with a short plain overview and a `### Changes` list, no AI attribution in commits or pull requests. Report to Camilo: what is verified, what is not, what needs a decision. Then start the next chapter.

## The blueprint

One entry per lesson in the `lessons` argument:

```
id, chapter, slug, dir, title, purpose      from src/curriculum
checkpoint                                  the chapter's exam domains, in words
skipVerify                                  optional: ["exam"], ["cluster"] or both, when there is nothing for that checker to do
clusterNote                                 optional: what the cluster check may do for this lesson beyond the wrappers (node shell commands, docker build), and what to expect (a Pod that is meant to fail)
research[]                                  { id, url, title, publisher, required?, questions[] }
blueprint                                   one text block, sections below
```

Sections of the `blueprint` text, in this order: `FRESHNESS`, `MATURITY`, `EXAM`, `CODE` (the full file with line numbers and its language, one of those in `src/lessons/languages.ts`, or `null`), which steps have a `cmd`, `TEACHING MOVE`, `FACTS`, `STEPS`, `SCENE`, `PRACTICE`.

What makes a blueprint work:

- **One teaching move.** State in two or three sentences what stays on screen, what changes, and what the reader counts. The lesson ends where the next one begins.
- **Every fact has a question.** For each statement a step makes about the world, there is a numbered question on a named source, and the step text refers to it (`pods q3`). The writer may state only what the fact sheet returned. A fact with no question will be dropped.
- **Questions ask for quotations.** "Does the page say X? Quote it." End a question with `(search allowed)` when a primary source elsewhere may be needed.
- **Mark the core sources `required`.** The lesson is then not written without them, which is better than a hollow lesson.
- **Say what needs no source.** Sentences that describe the diagram or the made-up example, and pointers to other lessons, are written freely. Say so in the step.
- **Steps are one idea each**, with id, kind, short (24 characters at most), label, fact values, what it says and what it shows.
- **The scene uses the visual vocabulary.** Name a box kind and icon for every actor. When nothing fits, write `NEW` and why. New elements asked for so far: `app`, `os`, `boundary`, `socket`, `core-ring`, `control-plane`, `namespace`, `identity`, `access`, and icons `vol`, `api`, `sa`, `role`, `rb`, `c-role`. Reuse these names.
- **Exam mapping** only when the chapter's checkpoint and the current curriculum both support it. KCNA maps at domain level, because its curriculum lists no objectives. Lessons with no API get `MATURITY: []`; an API whose "since" version no primary page states gets no maturity entry.
- **Freshness.** `verifiedAgainst: "1.37"` for lessons that follow Kubernetes; `checkedOn` with `maxAgeDays: 90` for history, governance, exam logistics and product news.

## Sources

Primary sources only: kubernetes.io for the course minor (1.37), the project's own site, the original paper or announcement, man7.org and kernel.org for Linux, lwn.net for kernel history, cncf.io and `github.com/cncf` for ecosystem status and curricula. An Internet Archive copy of a publisher's own removed page counts as that page; cite the archive URL. Wikipedia and vendor blogs about someone else's product do not count.

Exam weights and objectives come from the current files in `github.com/cncf/curriculum` (`CKA_Curriculum.pdf`, `CKAD_Curriculum.pdf`, `KCNA_Curriculum.pdf`), never from memory.

Simulator questions come from `~/Labs/kubestronaut-sim/banks/` (`cka-mock-01`, `ckad-mock-01`, `kcna-mock`). A practice note names a bank question only when it exercises what the lesson teaches.

## Clusters for the cluster check

Commands are run on two throwaway clusters at the course minor. A command that was not run is `unverified`, never `passed`.

```sh
# kubeadm-based: kind, 1 control plane + 2 workers
kind create cluster --name ksl-verify --image kindest/node:v1.37.0 \
  --config content/pipeline/kind.yaml --kubeconfig <SCRATCH>/kube/ksl-verify.kubeconfig

# k3s: one privileged container
docker run -d --name ksl-k3s --privileged -p 127.0.0.1:16443:6443 \
  rancher/k3s:v1.37.0-k3s1 server --tls-san 127.0.0.1
docker cp ksl-k3s:/etc/rancher/k3s/k3s.yaml <SCRATCH>/kube/ksl-k3s.kubeconfig
# then change the server line in that file to https://127.0.0.1:16443
```

Put two wrappers in `<SCRATCH>/kube/`, and pass that folder as the `kube` argument:

```sh
# kc-kind
exec kubectl --kubeconfig <SCRATCH>/kube/ksl-verify.kubeconfig "$@"
# kc-k3s
exec kubectl --kubeconfig <SCRATCH>/kube/ksl-k3s.kubeconfig "$@"
```

Add-ons installed on the kind cluster only, for chapters 07 and 08 (record the versions in the lesson): Envoy Gateway v1.10.0 (`helm install eg oci://docker.io/envoyproxy/gateway-helm --version v1.10.0 -n envoy-gateway-system --create-namespace`, then a GatewayClass named `eg` with controller `gateway.envoyproxy.io/gatewayclass-controller`) and cert-manager v1.21.3 (the release's `cert-manager.yaml`). Always pass the kind kubeconfig explicitly to `helm`. For lesson 8.5: the external-snapshotter v8.7.1 CRDs and snapshot controller (`kubectl apply -k` of its `client/config/crd` and `deploy/kubernetes/snapshot-controller`), then the CSI hostpath driver v1.19.0 (`deploy/kubernetes-latest/deploy.sh` from its repository, run with `KUBECONFIG` set to the kind kubeconfig) and its example StorageClass `csi-hostpath-sc`. That driver gives a volume no file system of its own, so `df` does not show an expansion: use the claim's CAPACITY and its events.

For chapter 11, also on kind only: metrics-server v0.9.1 (the release's `components.yaml`, with `--kubelet-insecure-tls` added to the container's args), KEDA v2.21.1 (`kubectl apply --server-side` of the release's `keda-2.21.1.yaml`), the Vertical Pod Autoscaler (Helm chart `vertical-pod-autoscaler` 0.17.0 from `https://kubernetes.github.io/autoscaler`, namespace `vpa-system`) and Knative Serving v1.24.1 with Kourier v1.24.2 (`serving-crds.yaml`, `serving-core.yaml`, `kourier.yaml`, then set `ingress-class` to `kourier.ingress.networking.knative.dev` in the `config-network` ConfigMap). Lessons that use an add-on record their k3s commands as unverified with the reason, and carry the install commands as comments in the practice note.

For chapter 16, on kind only: Argo CD v3.6.4 (`kubectl apply -n argocd --server-side` of the release's `manifests/install.yaml`) and Argo Rollouts v1.10.2 (the release's `install.yaml` in namespace `argo-rollouts`). Helm is reached through two more wrappers beside `kc-kind` and `kc-k3s`: `helm-kind` and `helm-k3s`, each `exec helm --kubeconfig <that cluster's kubeconfig> "$@"`.

For chapters 19 and 20, on kind only (server-side applies of each release's manifest, in this order, waiting for Kueue to be ready before the next): JobSet v0.13.1 (`jobset/releases/download/v0.13.1/manifests.yaml`), Kueue v0.21.0 (`kueue/releases/download/v0.21.0/manifests.yaml`), LeaderWorkerSet v1.1.0 (`lws/releases/download/v1.1.0/manifests.yaml`), the Gateway API Inference Extension v1.6.2 CRDs (`gateway-api-inference-extension/releases/download/v1.6.2/manifests.yaml`), Agent Sandbox v1.0.13 (`agent-sandbox/releases/download/v1.0.13/sandbox-with-extensions.yaml`), all under `https://github.com/kubernetes-sigs/`, and the DRA example driver v0.5.0 (`helm upgrade -i --create-namespace --namespace dra-example-driver dra-example-driver oci://registry.k8s.io/dra-example-driver/charts/dra-example-driver --version 0.5.0`), which creates the DeviceClass `gpu.example.com` and one ResourceSlice of eight simulated 80Gi GPUs per worker. Kueue registers mutating webhooks with `failurePolicy: Fail` for Pods, Jobs, Deployments and StatefulSets in every namespace except `kube-system` and its own: while its controller is not ready, creating those objects fails cluster-wide, so do not start a pipeline until it is, and remove Kueue when the chapter is done if the cluster is kept.

The wrappers and kubeconfigs live in a scratch folder that the system may clean. If they are gone, recreate them: `kind export kubeconfig --name ksl-verify --kubeconfig <SCRATCH>/kube/ksl-verify.kubeconfig` (with an explicit `--kubeconfig` this does not touch the default context) and the `docker cp` of the k3s file as above.

Safety rules, which the pipeline script repeats to every agent:

- The machine's default kubectl context is a production cluster. Agents reach a cluster only through `kc-kind` and `kc-k3s`. No plain `kubectl`, `helm`, `--context`, `--kubeconfig` or `kubectl config`.
- Each lesson works in its own namespace, `ksl-<chapter>-<lesson>`, and deletes it when done. A manifest that names namespaces is applied with them renamed to `ksl-<id>-<name>`, and the as-written apply is recorded as unverified.
- Never touch the `lab-import` or `kubestronaut-sim-*` containers.
- Agents never run git. Only the orchestrator commits.
- Only the cluster verifier and the auditor may touch a cluster. Every other agent's prompt carries a "no cluster access" rule (`NOCLUSTER` in the pipeline script). This was added after writers and docs verifiers, which had no cluster rule at all, found the machine's default context and used it: reads, server dry runs, and once a throwaway namespace with a Deployment on a cluster that was not a test cluster and ran another Kubernetes version. After every run, list what reached a cluster outside the wrappers with `content/pipeline/audit-clusters.py.txt`, and search the drafts for foreign output (`grep -rn -i -E 'oidc|@|v1\.3[0-6]\.' content/lessons/*/*/verification.yaml`) before committing. A record must never contain a person's name, an e-mail address or the name of a cluster other than the two test clusters.
- Lessons that edit a kubeconfig (5.5) use a third wrapper, `kc-cfg`, which sets `KUBECONFIG` to scratch copies of the two test kubeconfigs and `KUBERC` to a scratch file. Never let an agent run `kubectl config` without it.
- Node-level tests on the shared test clusters must not disturb other lessons running at the same time: drain with `--pod-selector` on a label unique to the lesson and uncordon at once (4.9); add and remove a zone label (6.4); write one named file to the static Pod directory and remove it (4.7). Say exactly this in the lesson's `clusterNote`.
- Scheduling tests (chapter 10): node labels are added and removed by the lesson that needs them; a taint is only ever `NoSchedule`, on one kind worker, for under two minutes, and never on the single k3s node; `NoExecute` is never used. To make a node "full" or to stage a preemption without touching other lessons' Pods, advertise a made-up extended resource on the node (`kubectl patch node <node> --subresource=status --type=json -p '[{"op":"add","path":"/status/capacity/ksl.example~1slot","value":"2"}]'`), have only the lesson's Pods request it, and remove it afterwards.
- Cluster-scoped objects (PriorityClass, RuntimeClass, admission policies and bindings, CRDs) are created under a name unique to the lesson, `ksl-<id>-<name>`, and an admission policy binding is narrowed to the lesson's namespace with `kubernetes.io/metadata.name`. Reads of etcd (12.7) are limited to the lesson's own key. API server and kubelet settings are never changed: lessons about them (9.5, 9.6, 12.7, 12.10) read the live configuration through `/api/v1/nodes/<node>/proxy/configz` and the API server Pod's flags.
- AI lessons (chapters 19 and 20) run no model, no agent and no MCP server on the test clusters, and download no agent tooling. GPUs are imitated: a count by patching `nvidia.com/gpu` into one node's status capacity and removing it afterwards (19.2), devices by the DRA example driver (19.3). A token printed by `kubectl create token` is never written into a record. Text planted in a manifest to show prompt injection (20.3, 20.7) is an inert string: say so in the `clusterNote`, so the verifier treats it as data.
- Operations lessons (chapter 14) never build, upgrade or restore a shared test cluster. `kubeadm init`, `join`, `upgrade apply`, `certs renew` and `token create` are not run and are recorded as unverified with that reason; the kubeadm-built kind cluster is read back instead (`kubeadm-config`, the static Pod manifests, `kubeadm certs check-expiration`, `kubeadm upgrade plan`). Node commands run as `docker exec <node container> <command>`, read-only, and the record says docker exec stood in for ssh. An etcd snapshot is saved, checked and restored into a scratch directory under `/var/lib/etcd` through the etcd Pod, never into the running data directory, and the files are removed afterwards.

## Auditing the whole course

After chapter 20 the whole course was read again in one pass, for facts, readability and connection. The same pass can be repeated after any large change. Its scripts are in `pipeline/` (`audit-*.txt`, `course-audit.js.txt`); they expect to sit together in one scratch folder.

1. **Survey and quotation check** (no agents). `audit-survey.cjs.txt` lists every cited URL. Download each page once (`curl -L` with a browser user agent; the curriculum PDFs from `raw.githubusercontent.com`), then `audit-quotes.cjs.txt` searches every quotation recorded in a claim's `passage` in the text of its page. What it finds needs no reader. What it does not find (paraphrased passages, partial matches) goes to step 2.
2. **Readers** (`course-audit.js.txt`, arguments from `audit-args.cjs.txt`). One mid-model reader per lesson checks the claims the script could not match and reads `en.yaml` sentence by sentence against the record: a fact with no claim, a sentence that says more than its passage, a contradiction inside the lesson. One reader per chapter reads the chapter in order, with the last lesson of the previous chapter and the first of the next: the chapter's line, hand-offs, terms used before they are taught, wrong pointers, version statements. Both are read-only.
3. **Compare across chapters** (orchestrator). Sort the version statements by subject and look for two lessons that disagree. Read every chapter's arc, order verdict and seams.
4. **Fix and check** (`audit-findings.cjs.txt`, then `audit-fixes.mjs.txt`). One editor per lesson gets that lesson's findings; an independent edit verifier (the prompt of `edit-check.js.txt`) then checks every rewritten part. Run a pilot on one chapter and read its diff first.
5. **Close.** Read everything the editors list under `deleted` and `needsDecision`, rerun the quotation check, regenerate the status file, run `pnpm check`.

What the first audit taught:

- An editor told only to "remove what has no source" deletes the point of a step and drops confirmed facts whose term it believes is not taught yet. The rules that fixed this: a supported fact is never removed; the sentence that carries a step's idea must survive, sourced or worded as a conclusion; every deletion is listed.
- An agent cut off by a usage limit while writing can leave a damaged file (one `verification.yaml` grew to a million lines). After a limit, look for oversized files and restore them from git before resuming.
- Dates in prose are day, month, year ("7 December 2026"). Spelling is British; API field names and quoted level names keep their own spelling.
- A proposal to move a lesson is reported to Camilo, never acted on without his word: see "Moving a lesson".

## Defining terms no lesson teaches

The audit lists terms a lesson uses as known that no lesson explains. `define-terms.mjs.txt` gives each lesson's list to one editor, which adds a few defining words at the first use (or a note when the body is full) and names the primary page they rest on; the edit verifier opens that page and writes the claim. Of 137 listed uses, 64 were defined, 54 were already explained by the audit's own edits or an earlier lesson, 5 were gone, and 3 found no primary page (kernel in 0.3, kernel space and hash table in 6.3, token cache in 19.1) and stay as they are. 81 editors and 54 verifiers, about 9M tokens on the mid model.

The pilot showed one trap: an editor at the word limit cuts the end off another sentence to make room. The rule that fixed it: shorten the definition first, then use the note, and a shortened sentence must stay a complete sentence. Read the whole `en.yaml` diff afterwards all the same.

## Moving a lesson

Only on Camilo's word. A lesson's number is its place, so a move renumbers: the folder, `id` in `lesson.yaml`, `src/curriculum/chapters.ts`, the keys of `src/curriculum/en.yaml`, the slug overrides in `scripts/import-curriculum.ts`, and every "lesson X.Y" in every other lesson. Slugs never change.

1. **Renumber** (`reorder-renumber.cjs.txt`, no agents). Fill in the old-to-new map and run it dry first; read the log. The same digits appear as scene coordinates and as version numbers (etcd 3.6, Argo CD 3.6.4), so the script only changes a number after "lesson", in a list that starts that way, in `id` fields and in the scene briefs' "asked for in"; anything else goes in its `manual` list by hand. Then regenerate the status file.
2. **Reword** (`reorder-seams.mjs.txt`). One editor per lesson that moved or now has a different neighbour, the first lesson of the next chapter included. It checks the opening, the hand-off, the tense and ranges of every pointer, terms that now come too early, and sentences that assume a place in the chapter. The edit verifier checks each changed part. Pilot on two lessons first.
3. **Read the whole diff of `en.yaml`.** It is short. The first run left one range wrong ("the API extensions of lesson 13.4" for 13.2 to 13.4).

Namespace and file names in commands and recorded output (`ksl-14-4`) keep the number the lesson had when the command was run. The curriculum report that `import-curriculum.ts` reads is `content/curriculum.md`: move the lesson's row there and renumber the rows too, then run the import and check that it leaves `chapters.ts` and `en.yaml` as the renumbering script wrote them.

First use, 8 December 2026: 3.8 to 3.5, 6.5 to 6.4, 11.5 to 11.3, 13.4 to 13.1, 14.4 to 14.3 and 14.8 to 14.6, with the lessons between shifting by one. 29 editors and 26 verifiers, about 3.6M tokens on the mid model.

## Checks

- `tests/unit/content-drafts.test.ts` runs with `pnpm test`. For every package it runs the published lesson rules and the draft rules, and fails when `STATUS.md` is stale.
- The deploy on `main` runs the type check and the unit tests, so a draft that fails the check breaks the site's deploy.
- Baseline after chapter 20: 147 of 148 lessons drafted; the other one, 4.4, is already published, so no lesson is left unwritten. Run `pnpm check` on `main` for the current test counts.

## Known problems and what to do

| Problem | What to do |
|---|---|
| A page moved or returns 404 (Docker rewrote its docs; old `/get-started/` paths are gone) | Probe with `curl -s -o /dev/null -L -w '%{http_code} %{url_effective}' <url>` before launching; point the source at the current page |
| A site refuses automated fetches (ACM Queue returns 403) | Use the author's or publisher's own copy (for Google papers, `research.google` and its PDF link) |
| WebFetch truncates or summarises a long page | The agent downloads it with `curl -L -A 'Mozilla/5.0'` into the scratch folder and searches the text; `pdftotext` for PDFs |
| A publisher removed its own post | Cite the Internet Archive copy |
| The writer drops a statement | The blueprint had no question for that fact; add one |
| Checkers delete reasoning and hand-off sentences | Expected. Restore them in the prose edit and run the edit check |
| A lookup answered on a different URL than the one given | The pipeline accepts it when at least one answer was found; check the recorded `url` is primary |
| `open` fills with housekeeping | The reviser is told to list only unconfirmed claims; the orchestrator empties the rest by deciding |
| `defineLesson` needs a source on every step, but a step only describes the diagram | Cite the source of the fact the diagram illustrates; add no claim for it |
| k3s documentation lags the course minor | Record what the k3s cluster printed; do not cite k3s docs for a version they do not cover |
| The shell's working directory drifts | Use absolute paths |
| Every agent reports that the draft check "runs no tests" for its lesson | The folder name does not match the curriculum (chapter 02 was first written to `02-the-cluster`; the slug is `cluster`). Rename the folders and run the check: the agents' drafts were never tested, so expect YAML errors and length failures to fix |
| A YAML value with a colon or a comma is written unquoted (`claim: A loop: observe`, `domain: Cluster Architecture, Installation…` inside `{ }`) | Quote it; the draft check reports the parse error or a wrong field value |
| A command needs something the reader must prepare (a root file system directory, a Go module) | The cluster check reports it as failed as written; give the step a form that runs, or drop the `cmd` and describe it |
| The example cannot succeed on the test clusters (a private registry that does not exist, a gVisor handler, a cgroup v1 node) | Say so in `clusterNote`; record the failure the reader should see, and treat the success path as a diagram statement |
| The docs verifier lists commands as "not run" | Ignore it for commands the cluster verifier ran; only the cluster verifier's records count |
| Documentation moved (kubernetes.io task pages became tutorials; the Gateway API site moved its concept and reference pages; volume types moved to `/docs/reference/storage/volume-types/`) | Probe every URL before launching; when a lookup returns `found=false` for a core question, find the page that now holds the text and give it to the edit check |
| The cluster verifier marks a command `unverified` because it added `-n` or renamed a cluster-scoped object | Housekeeping rule (e): it counts as passed with a note. The same for `wget` in place of `curl`, and a bounded form of `--watch` or `-it` |
| `open` fills with course pointers, diagram counts and "docs say it but no cluster showed it" | Housekeeping rules (b), (c), (d); documentation alone is enough for a statement the docs verifier quoted |
| The CKA curriculum prints "Servicing and Networking"; the course config says "Services and Networking" | Keep the course's name in `lesson.yaml`; quote the PDF line in the exam claim and note the spelling |
| The editor's own advice ("a managed database is a sound choice when...") cannot be sourced | Keep reasoning that follows from facts in the lesson; replace free-standing advice with a sentence about the example |
| The cluster verifier cannot reproduce a claim because the blueprint's test was wrong (10.4: a node selector does not make a zone "full") | Design a test that isolates the effect, hand it to one small agent with the cluster rules, and let it replace the unverified record |
| A command the blueprint invented does not work (12.11: `kubectl auth can-i ... --as=system:anonymous` fails, because an anonymous user may not create the review object) | Drop the `cmd` and point to a lesson where a working command was run; never keep a command without a passed record |
| The feature-state line of a concept page gives the release in which a feature gate was locked, not when the feature became stable (DRA: page says 1.35, it went GA in 1.34) | Take `since` from the release announcement on the Kubernetes blog or the feature gates table, and cite that |
| A current page no longer carries a model the course teaches (the 4Cs) | Cite the project's own older source, the file in the `release-1.28` branch of `kubernetes/website`, and say in the lesson which version it is |
| An agent rewrites the record of a lesson outside its folder | `git status` before every commit; restore tracked files that were not meant to change |
| A record contains a local path (`/Users/...`) | Search the new folders for `/Users/` and the scratch path before committing |
| A source page is too long for the fetch tool (the Kubestronaut page lists every title holder) and the lesson is refused | Tell the lookup in the question to download the page with `curl` and read only the part before a named heading; rerun that lesson alone |
| The writer swaps `short` and `label`, or repeats the short text as the label, when the blueprint's label is long | Restore the labels in the prose edit; a label is a heading and needs no claim |
| A lesson's own model (five stations, a divider, a bar) ends up as an unconfirmed claim | Housekeeping rule (c): it describes the diagram; close it in the edit check |
| A command cannot show on the test clusters what the step says (no Windows node, no DRA driver, no Prometheus) | Make the step say what the command prints on a cluster without that part, and keep the rest as a documentation statement |
| The cluster verifier reports every command as "cluster unreachable (TLS handshake timeout)" | The machine slept or Docker stalled during the run. Check both wrappers answer, then run only the cluster check and a merge step for those lessons with `content/pipeline/cluster-recheck.mjs.txt` (`node mkcl.mjs <run name> [lesson ids]` beside the run script) |
| A command with a backslash-escaped dot in a field path (`...allocatable.nvidia\.com/gpu`) prints `<none>` although the value is set | The shell removes the backslash. Put the whole `custom-columns` or `jsonpath` argument in single quotes; the cluster check catches this only if the value is set when it runs |
| The writer leaves a step with `sources: []` because the blueprint called it free text | Tell the writer in the blueprint that every step cites the source of the fact its diagram illustrates |
| Cross-references to other lessons are wrong in the blueprint | Print the lesson list from `STATUS.md` before writing blueprints; the edit check corrects a wrong number only where it looks |
| A project page is rendered by script or redirects (modelcontextprotocol.io, holmesgpt.dev, the Flux MCP page), or is not valid UTF-8 (genai.owasp.org) | Probe with `curl`, give the lookup the raw README or the final URL, and say in the question to download and decode with errors ignored |
| Several pipelines at once exhaust the usage limit | Agents fail with a limit message and the run ends; resume each run with its id when the limit resets, after deleting leftover `ksl-*` namespaces on both test clusters |

## Cost, for planning

Chapter 00 (eleven lessons) took about 150 agent runs and 10.5 million tokens on the small and mid models, plus the orchestrator's blueprints and edit. Chapter 01 (six lessons with manifests and commands) took about 110 agent runs and 8 million tokens. A lesson with a manifest and commands costs more than a history lesson because the cluster check does real work.

Chapters 03 to 08 (40 lessons, six pipelines run side by side) took about 560 agent runs for the pipelines and 40 for the edit checks, roughly 45 million tokens on the small and mid models, including what was repeated after an interrupted run.

Chapters 09 to 13 (33 lessons, five pipelines side by side) took about 400 agent runs for the pipelines, 31 for the edit checks and two single cluster checks, roughly 32 million tokens on the small and mid models.

Chapters 14 to 18 (33 lessons) took about 445 agent runs for the pipelines and 37 for the edit checks, roughly 34 million tokens on the small and mid models.

Chapters 19 and 20 (15 lessons, four pipelines) took about 205 agent runs for the pipelines, 6 for one cluster recheck and 15 for the edit checks, roughly 17 million tokens on the small and mid models.

The course audit (147 drafts and one published lesson) took 168 readers, about 14 million tokens, and 147 editors with 147 edit verifiers, about 25 million tokens, all on the mid model.

## Building scenes

A draft becomes a published lesson when its scene is built. The pilot (lessons 4.1, 2.1 and 3.2, December 2026) fixed this method.

1. **One lesson, one agent, one working copy.** The orchestrator makes a working copy per lesson with `git worktree add --detach <path> HEAD` from the branch that has the current engine, and gives a mid-model agent the task in `pipeline/build-scene.md.txt`. An isolated copy cut from `main` lacks whatever engine work is not merged yet, and the agent then rightly stops.
2. **The agent** moves the text and the two records, writes `scene.ts` as a storyboard, runs `scripts/draft-to-lesson.mjs`, publishes the lesson, runs the type check and the unit tests, and looks at every step with `scripts/shoot-lesson.mjs` until the picture holds. It never edits the engine and never runs git.
3. **The words follow [Writing a lesson](../docs/WRITING.md).** The drafts were written before it, so publishing a lesson means rewriting its text to it, and checking the claims again afterwards. Its limits are tests.
4. **The brief is a request, not a design.** The scene briefs were written before the vocabulary was decided. The agent follows `docs/visual-vocabulary.md` where the two disagree, simplifies what is too crowded, and rewrites only the words of `en.yaml` that describe the picture.
5. **Every lesson builds on the ones before it** (`docs/visual-vocabulary.md`). The orchestrator fills `<BEFORE>` and `<AFTER>` in the task with the nearest published lessons on each side. The agent starts from the pictures before and reports what the lessons after must now change; it does not edit them. The orchestrator makes those changes in the same pull request, and watches the end of the lesson before, the new lesson and the start of the next one in one go.
6. **The orchestrator reviews, never the builder.** It reads the agent's report (departures, text edits, engine gaps), opens the screenshots itself, checks that no edit to `en.yaml` changed a claim, copies the lesson folder and its test into the branch, and runs `pnpm check`.
7. **Engine gaps are collected, not patched in place.** What several lessons miss becomes a block of the vocabulary; a lesson that cannot be drawn without it waits.

Each of the two agent-built pilot lessons took one agent about 16 minutes and 220,000 tokens on the mid model. Gaps the pilot found, all fixed in the engine afterwards: a block could not stay lit (now `lit`); a sticker's title and a chip's word could not change between steps (now `alts` and `stickerText`); a link had one bend and could not go round a block (`via` now takes a list); at phone width the numbered markers of close stickers sat on top of each other (they now move apart). A scene with more than about twelve stickers is still crowded on a phone: keep to fewer.

**What the pilot got wrong, and the rule since.** The three pilot scenes passed every test and were rejected on sight: too crowded, with motion nobody had watched. They had been judged on still pictures of finished steps. They were rebuilt on "One idea, one picture, one move" (`docs/visual-vocabulary.md`), and the method changed with them:

- A scene is told as pictures (`docs/LESSONS.md`, "A scene as pictures"), and a crowded step becomes two steps. The text is split with it, and each claim record in `verification.yaml` follows its paragraph.
- The reviewer watches the lesson move before it is published: `scripts/film-lesson.mjs` for every click, Back and quick clicks; `scripts/shoot-lesson.mjs` and `scripts/sheet-lesson.mjs` for every step side by side, in both themes, at desktop and phone width.
- Every lesson is stepped through in Safari on the iOS simulator (iPhone 18 Pro) before it is published (`docs/DEVELOPER-GUIDE.md`, "On an iPhone"). The browser tests run in Chromium only.
- Any step can follow any other, and nothing may jump or blink when it does. The reviewer also clicks the tracker out of order: from the last step to the first, and over two or three steps both ways.
- The rules are tests, so a crowded, restless or jumping scene does not pass (`tests/unit/lesson-contract.test.ts`, `tests/unit/step-jumps-*.test.ts`, `tests/e2e/clean-motion.spec.ts`).
