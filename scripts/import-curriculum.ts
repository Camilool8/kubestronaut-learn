// @ts-nocheck -- runs under Node type-stripping; the project has no @types/node.
// Usage: node scripts/import-curriculum.ts "<path to the pensum report>"
// Reads chapter headings (### NN Title) and lesson rows from the report and writes
// src/curriculum/chapters.ts and src/curriculum/en.yaml.
import { readFileSync, writeFileSync } from "node:fs";
import { stringify } from "yaml";

const reportPath = process.argv[2];
if (!reportPath) throw new Error("usage: node scripts/import-curriculum.ts <report.md>");

const STOP = new Set(["and", "the", "of", "a"]);
/** kebab-case slug; the stop-words and/the/of/a are dropped. */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[`'’"]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !STOP.has(w))
    .join("-");
}

const READY = new Set(["4.4"]);
const CERT_ORDER = ["CKA", "CKAD", "KCNA"];

// Learner-facing one-line purpose per chapter (the report only has editorial notes).
const PURPOSES: Record<string, string> = {
  "00": "Follow the problems that led to containers and Kubernetes, one after another.",
  "01": "Build a container from kernel parts and learn what an image really is.",
  "02": "Meet the control plane and node components and the loop that ties them together.",
  "03": "Learn how the API works, how objects are versioned and how Kubernetes changes over time.",
  "04": "Run applications with Pods, Deployments, StatefulSets, Jobs and the controllers behind them.",
  "05": "Give workloads their configuration, secrets and identity.",
  "06": "See how Pods get IPs, how Services find them and how DNS names resolve.",
  "07": "Bring traffic into the cluster, send it out and control what talks to what.",
  "08": "Keep data beyond the life of a Pod with volumes, claims and storage classes.",
  "09": "Request, limit and share CPU, memory and devices.",
  "10": "Decide where Pods land with the scheduler, affinity, taints and priorities.",
  "11": "Scale Pods and nodes up and down with the autoscalers.",
  "12": "Secure the cluster, the workloads and the supply chain.",
  "13": "Extend the API with CRDs, controllers, operators and admission.",
  "14": "Install, upgrade, back up and troubleshoot a running cluster.",
  "15": "Read metrics, logs, events and traces to know what the cluster is doing.",
  "16": "Ship changes with Helm, Kustomize, GitOps and platform tooling.",
  "17": "Place Kubernetes among the CNCF projects it works with.",
  "18": "Apply common architecture patterns to real applications.",
  "19": "Run AI and GPU workloads on top of what you already know.",
  "20": "Use AI agents to operate a cluster, and know where to set limits.",
};

// Official domain names, from the report's coverage table.
const DOMAIN_NAMES: Record<string, Record<string, string>> = {
  KCNA: {
    KF: "Kubernetes Fundamentals",
    CO: "Container Orchestration",
    AD: "Cloud Native Application Delivery",
    CA: "Cloud Native Architecture",
  },
  CKA: {
    TS: "Troubleshooting",
    AR: "Cluster Architecture, Installation and Configuration",
    SN: "Services and Networking",
    WS: "Workloads and Scheduling",
    ST: "Storage",
  },
  CKAD: {
    ENV: "Application Environment, Configuration and Security",
    DB: "Application Design and Build",
    DEP: "Application Deployment",
    NET: "Services and Networking",
    OBS: "Application Observability and Maintenance",
  },
};

const clean = (s: string) =>
  s
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();

const lines = readFileSync(reportPath, "utf8").split("\n");
type Chapter = {
  id: string;
  title: string;
  slug: string;
  lessons: { id: string; slug: string; status: string; title: string; purpose: string }[];
  exams: Map<string, string[]>;
};
const chapters: Chapter[] = [];
let current: Chapter | undefined;

for (const line of lines) {
  const h = /^### (\d\d) (.+)$/.exec(line);
  if (h) {
    const title = h[2].replace(/\s*\([^)]*\)\s*$/, "").trim();
    current = { id: h[1], title, slug: slugify(title), lessons: [], exams: new Map() };
    chapters.push(current);
    continue;
  }
  if (!line.startsWith("| ")) continue;
  const cells = line.split("|").map((c) => c.trim());
  const row = /^(\d\d)\.(\d+)$/.exec(cells[1] ?? "");
  if (!row || !current || row[1] !== current.id) continue;
  const m = /^\*\*(.+?)\*\*\s*(.*)$/.exec(cells[2]);
  if (!m) throw new Error(`cannot parse lesson row: ${line.slice(0, 80)}`);
  const title = m[1].replace(/\.$/, "").trim();
  const id = `${Number(row[1])}.${row[2]}`;
  current.lessons.push({
    id,
    slug: slugify(title),
    status: READY.has(id) ? "ready" : "soon",
    title,
    purpose: clean(m[2]),
  });
  for (const e of cells[5].matchAll(/\*\*(KCNA|CKA|CKAD)\*\*-([A-Z]+)/g)) {
    const list = current.exams.get(e[1]) ?? [];
    if (!list.includes(e[2])) list.push(e[2]);
    current.exams.set(e[1], list);
  }
}

const lessonCount = chapters.reduce((n, c) => n + c.lessons.length, 0);
if (chapters.length !== 21 || lessonCount !== 148) {
  throw new Error(`expected 21 chapters / 148 lessons, got ${chapters.length} / ${lessonCount}`);
}
for (const c of chapters) {
  for (const [cert, domains] of c.exams) {
    for (const d of domains) if (!DOMAIN_NAMES[cert]?.[d]) throw new Error(`unknown domain ${cert}-${d}`);
  }
}

const ts = `// Generated by scripts/import-curriculum.ts from the curriculum report. Do not edit by hand.
export interface LessonRef {
  id: string;
  slug: string;
  status: "ready" | "soon";
}

export interface CheckpointEntry {
  cert: "KCNA" | "CKA" | "CKAD";
  domains: string[];
}

export interface ChapterDef {
  id: string;
  slug: string;
  lessons: LessonRef[];
  checkpoint: CheckpointEntry[];
}

export const chapters: ChapterDef[] = ${JSON.stringify(
  chapters.map((c) => ({
    id: c.id,
    slug: c.slug,
    lessons: c.lessons.map((l) => ({ id: l.id, slug: l.slug, status: l.status })),
    checkpoint: CERT_ORDER.filter((cert) => c.exams.has(cert)).map((cert) => ({ cert, domains: c.exams.get(cert) })),
  })),
  null,
  2,
)};
`;
writeFileSync(new URL("../src/curriculum/chapters.ts", import.meta.url), ts);

const doc = {
  chapters: Object.fromEntries(chapters.map((c) => [c.id, { title: c.title, purpose: PURPOSES[c.id] }])),
  lessons: Object.fromEntries(chapters.flatMap((c) => c.lessons.map((l) => [l.id, { title: l.title, purpose: l.purpose }]))),
  exams: Object.fromEntries(
    Object.entries(DOMAIN_NAMES).map(([cert, domains]) => [cert, { name: cert, domains }]),
  ),
};
writeFileSync(new URL("../src/curriculum/en.yaml", import.meta.url), stringify(doc, { lineWidth: 0 }));
console.log(`${chapters.length} chapters, ${lessonCount} lessons`);
