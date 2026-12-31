/*
 * The code panel's tokenizers for the languages besides YAML (src/client/syntax.ts). Two things are held: a line's
 * tokens always join back to the line, for every language and every sample; and each language colours the few things a
 * reader needs told apart.
 */
import { expect, test } from "vitest";
import { CODE_LANGUAGES, commentMark, languageOf, tokensFor, type CodeLanguage } from "../../src/client/syntax";

const SAMPLES: Record<CodeLanguage, string[]> = {
  yaml: ["apiVersion: v1", "kind: Pod", "spec:", "  containers:", "  - name: web # the app", '    image: "nginx:1.27"'],
  helm: [
    "apiVersion: apps/v1",
    "kind: Deployment",
    "metadata:",
    "  name: {{ .Release.Name }}-web",
    "spec:",
    "  replicas: {{ .Values.replicas | default 2 }}",
    "  {{- if .Values.debug }}",
    '  image: "{{ .Values.image }}:{{ .Chart.AppVersion }}"',
    "  {{- end }}",
    "  broken: {{ .Values.unclosed",
  ],
  dockerfile: [
    "# build stage",
    "FROM golang:1.23 AS build",
    "COPY . /src",
    "RUN CGO_ENABLED=0 go build -o /app /src && \\",
    "    rm -rf /src",
    "FROM gcr.io/distroless/static-debian12",
    "COPY --from=build /app /app",
    "ENV PORT=8080 NAME=\"shop api\"",
    "USER 65532",
    'CMD ["/app", "--port", "8080"]',
    "",
  ],
  shell: [
    "#!/bin/sh",
    "set -eu",
    "sudo unshare --pid --fork --mount-proc sh",
    'echo "$HOME is ${HOME}" | grep -c home && ls -l /proc/self/ns # namespaces',
    "ETCDCTL_API=3 etcdctl snapshot save /tmp/snap.db \\",
    "  --endpoints=https://127.0.0.1:2379",
    "if [ -f /etc/kubernetes/admin.conf ]; then kubectl get nodes; fi",
    "kubectl get pod web -o jsonpath='{.status.podIP}'",
  ],
  json: ["{", '  "ociVersion": "1.2.0",', '  "process": { "terminal": false, "args": ["sleep", "3600"] },', '  "linux": { "namespaces": [{ "type": "pid" }], "weight": -1.5e3, "x": null }', "}"],
  toml: [
    "version = 3",
    "# containerd",
    '[plugins."io.containerd.cri.v1.runtime".containerd.runtimes.runc.options]',
    "  SystemdCgroup = true",
    '  BinaryName = "/usr/bin/runc" # the default',
    "[[registry.mirrors]]",
  ],
  ini: [
    "# /etc/systemd/system/kubelet.service.d/10-kubeadm.conf",
    "[Service]",
    'Environment="KUBELET_KUBECONFIG_ARGS=--kubeconfig=/etc/kubernetes/kubelet.conf"',
    "ExecStart=",
    "ExecStart=/usr/bin/kubelet $KUBELET_KUBECONFIG_ARGS \\",
    "  --v=2",
    "Restart=always",
    "RestartSec=10",
    "net.ipv4.ip_forward = 1",
    "; old style comment",
  ],
  go: [
    "package main",
    "",
    "// Reconcile moves the cluster toward the desired state.",
    "func (r *Reconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {",
    "\tvar pod corev1.Pod",
    '\tif err := r.Get(ctx, req.NamespacedName, &pod); err != nil { /* gone */ return ctrl.Result{}, nil }',
    "\treturn ctrl.Result{RequeueAfter: 30 * time.Second}, nil",
    "}",
    "const tick = `raw string` + 'x'",
  ],
  text: ["NAME   READY   STATUS    RESTARTS   AGE", "web    2/2     Running   0          5s", ""],
};

test.each(CODE_LANGUAGES)("%s: a line's tokens join back to the line", (language) => {
  const lines = SAMPLES[language];
  const tokens = tokensFor(language, lines);
  expect(tokens).toHaveLength(lines.length);
  expect(tokens.map((line) => line.map((t) => t.text).join(""))).toEqual(lines);
  // Every line has at least one token, so the panel always has a node to write (an empty line is one empty token).
  for (const line of tokens) expect(line.length).toBeGreaterThan(0);
});

test.each(CODE_LANGUAGES.filter((l) => l !== "text"))("%s: the sample has colour", (language) => {
  expect(tokensFor(language, SAMPLES[language]).flat().some((t) => t.tok)).toBe(true);
});

/** The coloured tokens of one line, as [role, text]. */
const at = (language: CodeLanguage, line: string, before: string[] = []) =>
  tokensFor(language, [...before, line])
    [before.length]!.filter((t) => t.tok)
    .map((t) => [t.tok, t.text]);

test("dockerfile: instructions, stage names, flags and variables", () => {
  expect(at("dockerfile", "FROM golang:1.23 AS build")).toEqual([
    ["key", "FROM"],
    ["key", "AS"],
  ]);
  expect(at("dockerfile", "COPY --from=build /app /app")).toEqual([
    ["key", "COPY"],
    ["dash", "--from"],
  ]);
  expect(at("dockerfile", "USER 65532")).toEqual([
    ["key", "USER"],
    ["literal", "65532"],
  ]);
  expect(at("dockerfile", "# a comment")).toEqual([["comment", "# a comment"]]);
  expect(at("dockerfile", "WORKDIR $HOME/app")).toEqual([
    ["key", "WORKDIR"],
    ["anchor", "$HOME"],
  ]);
});

test("dockerfile: RUN is a shell line, its continuation too, and the exec form is not", () => {
  expect(at("dockerfile", "RUN apt-get install -y curl && rm -rf /var/lib/apt")).toEqual([
    ["key", "RUN"],
    ["key", "apt-get"],
    ["dash", "-y"],
    ["key", "rm"],
    ["dash", "-rf"],
  ]);
  // After "&& \" the next line starts a command; after a plain "\" it continues the arguments.
  expect(at("dockerfile", "    rm -rf /src", ["RUN go build && \\"])).toEqual([
    ["key", "rm"],
    ["dash", "-rf"],
  ]);
  expect(at("dockerfile", "    -o /app /src", ["RUN go build \\"])).toEqual([["dash", "-o"]]);
  expect(at("dockerfile", 'CMD ["/app", "--port"]')).toEqual([
    ["key", "CMD"],
    ["string", '"/app"'],
    ["string", '"--port"'],
  ]);
  // The instruction after a continued one starts fresh.
  expect(at("dockerfile", "USER app", ["RUN a \\", "  b"])).toEqual([["key", "USER"]]);
});

test("shell: commands, flags, strings, variables and comments", () => {
  expect(at("shell", "sudo unshare --pid --fork sh")).toEqual([
    ["key", "sudo"],
    ["key", "unshare"],
    ["dash", "--pid"],
    ["dash", "--fork"],
  ]);
  expect(at("shell", 'echo "$HOME" | grep -c home # count')).toEqual([
    ["key", "echo"],
    ["string", '"$HOME"'],
    ["key", "grep"],
    ["dash", "-c"],
    ["comment", "# count"],
  ]);
  expect(at("shell", "ETCDCTL_API=3 etcdctl snapshot save $FILE")).toEqual([
    ["key", "etcdctl"],
    ["anchor", "$FILE"],
  ]);
  // A URL's # is not a comment, and a continuation line has no command.
  expect(at("shell", "curl http://x/#frag")).toEqual([["key", "curl"]]);
  expect(at("shell", "  --endpoints=https://127.0.0.1:2379", ["etcdctl snapshot save f \\"])).toEqual([["dash", "--endpoints"]]);
});

test("json: keys, strings and literals", () => {
  expect(at("json", '  "args": ["sleep", 3600, true, null],')).toEqual([
    ["key", '"args"'],
    ["string", '"sleep"'],
    ["literal", "3600"],
    ["literal", "true"],
    ["literal", "null"],
  ]);
});

test("toml: tables, keys, values and comments", () => {
  expect(at("toml", '[plugins."io.containerd.cri.v1.runtime"]')).toEqual([["doc", '[plugins."io.containerd.cri.v1.runtime"]']]);
  expect(at("toml", '  SystemdCgroup = true # v2')).toEqual([
    ["key", "SystemdCgroup"],
    ["literal", "true"],
    ["comment", "# v2"],
  ]);
  expect(at("toml", 'BinaryName = "/usr/bin/runc"')).toEqual([
    ["key", "BinaryName"],
    ["string", '"/usr/bin/runc"'],
  ]);
});

test("ini: sections, keys, values, comments and continued values", () => {
  expect(at("ini", "[Service]")).toEqual([["doc", "[Service]"]]);
  expect(at("ini", "ExecStart=/usr/bin/kubelet --v=2")).toEqual([
    ["key", "ExecStart"],
    ["string", "/usr/bin/kubelet --v=2"],
  ]);
  expect(at("ini", "net.ipv4.ip_forward = 1")).toEqual([
    ["key", "net.ipv4.ip_forward"],
    ["literal", "1"],
  ]);
  expect(at("ini", "# note")).toEqual([["comment", "# note"]]);
  expect(at("ini", "  --v=2", ["ExecStart=/usr/bin/kubelet \\"])).toEqual([["string", "--v=2"]]);
});

test("go: keywords, strings, literals and comments; a keyword inside a word is not one", () => {
  expect(at("go", 'func main() { return nil } // done')).toEqual([
    ["key", "func"],
    ["key", "return"],
    ["literal", "nil"],
    ["comment", "// done"],
  ]);
  expect(at("go", 'format := "go %d" + `raw`')).toEqual([
    ["string", '"go %d"'],
    ["string", "`raw`"],
  ]);
  expect(at("go", "gopher := forever + 30")).toEqual([["literal", "30"]]);
});

test("helm: actions are one token each and the YAML around them keeps its colours", () => {
  expect(at("helm", "  name: {{ .Release.Name }}-web")).toEqual([
    ["key", "name"],
    ["anchor", "{{ .Release.Name }}"],
    ["string", "-web"],
  ]);
  expect(at("helm", "  {{- if .Values.debug }}")).toEqual([["anchor", "{{- if .Values.debug }}"]]);
  expect(at("helm", '  image: "{{ .Values.image }}:{{ .Chart.AppVersion }}"')).toEqual([
    ["key", "image"],
    ["string", '"'],
    ["anchor", "{{ .Values.image }}"],
    ["string", ":"],
    ["anchor", "{{ .Chart.AppVersion }}"],
    ["string", '"'],
  ]);
  // An action with a colon and a space inside is still one token, not a YAML key.
  expect(at("helm", "  replicas: {{ default 2 .Values.n }} # count").map((t) => t[0])).toEqual(["key", "anchor", "comment"]);
});

test("an unknown language is shown as plain text, and the comment mark follows the language", () => {
  expect(tokensFor("cobol", ["a: 1", ""])).toEqual([[{ text: "a: 1", tok: null }], [{ text: "", tok: null }]]);
  expect(commentMark("go")).toBe("//");
  expect(commentMark("yaml")).toBe("#");
  expect(commentMark("dockerfile")).toBe("#");
});

test("shell: a file written in place has the colours of that file, up to its end mark", () => {
  const lines = ["cat > three.yaml <<'EOF'", "kind: Cluster", "- role: worker", "EOF", "kubectl get nodes"];
  const tokens = tokensFor("shell", lines);
  expect(tokens.map((l) => l.map((t) => t.text).join(""))).toEqual(lines);
  const coloured = tokens.map((l) => l.filter((t) => t.tok).map((t) => [t.tok, t.text]));
  expect(coloured[1]).toEqual([["key", "kind"], ["string", "Cluster"]]);
  expect(coloured[2]).toEqual([["dash", "-"], ["key", "role"], ["string", "worker"]]);
  expect(coloured[3]).toEqual([["doc", "EOF"]]);
  expect(coloured[4]).toEqual([["key", "kubectl"]]);
  const applied = tokensFor("shell", ["kubectl apply -f - <<EOF", "kind: Pod", "EOF"])[1]!;
  expect(applied.filter((t) => t.tok).map((t) => [t.tok, t.text])).toEqual([["key", "kind"], ["string", "Pod"]]);
});

test("shell: PowerShell's own variables are one word", () => {
  expect(at("shell", "Remove-Item -Force $env:APPDATA")).toEqual([["key", "Remove-Item"], ["dash", "-Force"], ["anchor", "$env:APPDATA"]]);
});

test("a file's name says its language", () => {
  const names = { "db.yaml": "yaml", "kind.yml": "yaml", Dockerfile: "dockerfile", "a.json": "json", "config.toml": "toml", ".wslconfig": "ini", "kubelet.service": "ini", "run.sh": "shell", "main.go": "go", "notes.txt": "text", LICENSE: "text" };
  for (const [name, language] of Object.entries(names)) expect(languageOf(name), name).toBe(language);
});

test("shell: the braces around a function's lines are not commands", () => {
  expect(at("shell", "check() { kubectl get pods; }")).toEqual([["key", "check"], ["key", "kubectl"]]);
  expect(at("shell", "}")).toEqual([]);
});

test("shell: a quoted text over several lines is one string, and the command goes on after it", () => {
  const lines = ["kubectl patch deploy web -p '{", '  "spec": {"replicas": 2}', "}' --type merge", "kubectl get deploy"];
  const tokens = tokensFor("shell", lines).map((l) => l.filter((t) => t.tok).map((t) => [t.tok, t.text]));
  expect(tokens[0]).toEqual([["key", "kubectl"], ["dash", "-p"], ["string", "'{"]]);
  expect(tokens[1]).toEqual([["string", lines[1]]]);
  expect(tokens[2]).toEqual([["string", "}'"], ["dash", "--type"]]);
  expect(tokens[3]).toEqual([["key", "kubectl"]]);
});

test("shell: a quote that never closes ends with its line", () => {
  expect(at("shell", "kubectl get po", ['Remove-Item "C:\\Docker\\"'])).toEqual([["key", "kubectl"]]);
  expect(at("shell", "kubectl get po", ["echo it\\'s"])).toEqual([["key", "kubectl"]]);
});

test("shell: only a real << with its end mark starts a file", () => {
  for (const before of ["cat <<<word", 'grep -q x <<<"yes"', "echo $((1<<2))", "# the <<EOF form", 'echo "use <<EOF"', "cat <<EOF"]) {
    expect(at("shell", "kubectl get po", [before]), before).toEqual([["key", "kubectl"]]);
  }
  expect(tokensFor("shell", ['echo "use <<EOF"', "kubectl get po", "EOF"])[1]!.some((t) => t.tok === "key")).toBe(true);
});

test("shell: a command after &, xargs or env is a command, and a query's function is not", () => {
  expect(at("shell", "sleep 1 & kubectl get po 2>&1")).toEqual([["key", "sleep"], ["key", "kubectl"]]);
  expect(at("shell", "kubectl get po | xargs -n1 echo")).toEqual([["key", "kubectl"], ["key", "xargs"], ["dash", "-n1"], ["key", "echo"]]);
  expect(at("shell", "rate(http_requests_total[5m])")).toEqual([]);
});

test("ini: a long line of spaces is read at once", () => {
  const start = performance.now();
  tokensFor("ini", ["a" + " ".repeat(50_000) + "b"]);
  expect(performance.now() - start).toBeLessThan(200);
});
