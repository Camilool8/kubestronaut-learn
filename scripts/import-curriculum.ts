// @ts-nocheck -- runs under Node type-stripping; the project has no @types/node.
// Usage: node scripts/import-curriculum.ts [report.md]   (default: content/curriculum.md)
// Reads chapter headings (### NN Title), "Checkpoint:" lines and lesson rows from the report and writes
// src/curriculum/chapters.ts and src/curriculum/en.yaml.
//
// Fields the script OWNS (regenerated on every run): chapter ids/slugs/titles, lesson
// ids/slugs/titles/purposes, checkpoints, exam domain names.
// Fields it does NOT own:
// - chapters.<id>.purpose in en.yaml is hand-written copy. The script reads it from the existing
//   en.yaml and fails if one is missing.
// - which lessons are ready: the hand-edited list in src/curriculum/ready.ts. The generated
//   chapters.ts imports it and derives each lesson's status, so a re-import never resets it.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { parse, stringify } from "yaml";

const reportPath = process.argv[2] ?? new URL("../content/curriculum.md", import.meta.url);

const STOP = new Set(["and", "the", "of", "a"]);
const MAX_WORDS = 5;
/** kebab-case slug; the stop-words and/the/of/a are dropped and at most 5 words are kept. */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[`'’"]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !STOP.has(w))
    .slice(0, MAX_WORDS)
    .join("-");
}

// Slugs are permanent URLs. Where the 5-word cut reads badly, set the slug here.
// Keys: chapter ids ("00") and lesson ids ("0.1").
const SLUG_OVERRIDES: Record<string, string> = {
  "00": "why-it-exists",
  "03": "api-evolution",
  "06": "networking-i",
  "07": "networking-ii",
  "19": "ai-workloads",
  "20": "ai-agents-operations",
  "0.1": "servers-then-vms",
  "0.3": "cgroups-namespaces-lxc",
  "0.8": "orchestration-wars",
  "0.9": "oci-cri-cni-csi",
  "0.10": "containerd-cri-o-dockershim",
  "0.11": "core-shrinks-edges-grow",
  "2.5": "scheduler-and-controllers",
  "3.2": "names-namespaces-labels",
  "3.3": "imperative-declarative-apply",
  "3.8": "finalizers-owner-references",
  "7.3": "tls-cert-manager",
  "7.5": "service-mesh-encryption",
  "12.6": "pod-hardening",
  "17.3": "project-maturity",
  "19.2": "gpus-device-plugins",
  "19.8": "ai-conformance",
  "20.1": "agents-and-mcp",
  "20.6": "cncf-agent-projects",
  "20.7": "read-only-diagnosis-agent",
};

const CERT_ORDER = ["CKA", "CKAD", "KCNA"];

// Chapter purposes are hand-written in src/curriculum/en.yaml and read back here.
const enPath = new URL("../src/curriculum/en.yaml", import.meta.url);
const existing = existsSync(enPath) ? (parse(readFileSync(enPath, "utf8")) as any) : {};
const purposeOf = (id: string): string => {
  const p = existing?.chapters?.[id]?.purpose;
  if (!p) throw new Error(`chapters.${id}.purpose is missing in src/curriculum/en.yaml; write it by hand`);
  return p;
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
  lessons: { id: string; slug: string; title: string; purpose: string }[];
  exams: Map<string, string[]>;
};
const chapters: Chapter[] = [];
let current: Chapter | undefined;

for (const line of lines) {
  const h = /^### (\d\d) (.+)$/.exec(line);
  if (h) {
    const title = h[2].replace(/\s*\([^)]*\)\s*$/, "").trim();
    current = { id: h[1], title, slug: SLUG_OVERRIDES[h[1]] ?? slugify(title), lessons: [], exams: new Map() };
    chapters.push(current);
    continue;
  }
  // Exam domains: a "Checkpoint:" line under the chapter heading, or the fifth column of a lesson row.
  const addExams = (text: string) => {
    for (const e of text.matchAll(/\*\*(KCNA|CKA|CKAD)\*\*-([A-Z]+)/g)) {
      const list = current!.exams.get(e[1]) ?? [];
      if (!list.includes(e[2])) list.push(e[2]);
      current!.exams.set(e[1], list);
    }
  };
  if (current && line.startsWith("Checkpoint:")) {
    addExams(line);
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
    slug: SLUG_OVERRIDES[id] ?? slugify(title),
    title,
    purpose: clean(m[2]),
  });
  addExams(cells[5] ?? "");
}

const lessonCount = chapters.reduce((n, c) => n + c.lessons.length, 0);
if (chapters.length !== 21 || lessonCount !== 148) {
  throw new Error(`expected 21 chapters / 148 lessons, got ${chapters.length} / ${lessonCount}`);
}
for (const c of chapters) {
  const slugs = c.lessons.map((l) => l.slug);
  if (new Set(slugs).size !== slugs.length) throw new Error(`duplicate lesson slugs in chapter ${c.id}`);
}
if (new Set(chapters.map((c) => c.slug)).size !== chapters.length) throw new Error("duplicate chapter slugs");
for (const c of chapters) {
  for (const [cert, domains] of c.exams) {
    for (const d of domains) if (!DOMAIN_NAMES[cert]?.[d]) throw new Error(`unknown domain ${cert}-${d}`);
  }
}

const ts = `// Generated by scripts/import-curriculum.ts from the curriculum report. Do not edit by hand.
// Which lessons are ready is not generated: it is the hand-edited list in ./ready.ts.
import { READY } from "./ready";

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

type ChapterData = Omit<ChapterDef, "lessons"> & { lessons: Omit<LessonRef, "status">[] };

const data: ChapterData[] = ${JSON.stringify(
  chapters.map((c) => ({
    id: c.id,
    slug: c.slug,
    lessons: c.lessons.map((l) => ({ id: l.id, slug: l.slug })),
    checkpoint: CERT_ORDER.filter((cert) => c.exams.has(cert)).map((cert) => ({ cert, domains: c.exams.get(cert) })),
  })),
  null,
  2,
)};

const ready = new Set(READY);

export const chapters: ChapterDef[] = data.map((c) => ({
  ...c,
  lessons: c.lessons.map((l) => ({ ...l, status: ready.has(l.id) ? "ready" : "soon" })),
}));
`;
writeFileSync(new URL("../src/curriculum/chapters.ts", import.meta.url), ts);

const doc = {
  chapters: Object.fromEntries(chapters.map((c) => [c.id, { title: c.title, purpose: purposeOf(c.id) }])),
  lessons: Object.fromEntries(chapters.flatMap((c) => c.lessons.map((l) => [l.id, { title: l.title, purpose: l.purpose }]))),
  exams: Object.fromEntries(
    Object.entries(DOMAIN_NAMES).map(([cert, domains]) => [cert, { name: cert, domains }]),
  ),
};
writeFileSync(new URL("../src/curriculum/en.yaml", import.meta.url), stringify(doc, { lineWidth: 0 }));
console.log(`${chapters.length} chapters, ${lessonCount} lessons`);
