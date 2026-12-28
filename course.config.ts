// Single source for course-wide pins and links to the kubestronaut-sim project.
export const course = {
  kubernetes: "1.38",
  site: "https://camilool8.github.io",
  base: "/kubestronaut-learn/",
  /** The course's own repository: its code, and where a reader reports a mistake. */
  source: "https://github.com/Camilool8/kubestronaut-learn",
  landing: "https://camilool8.github.io/kubestronaut-sim/",
  repo: "https://github.com/Camilool8/kubestronaut-sim",
  docs: "https://github.com/Camilool8/kubestronaut-sim/blob/main/docs/README.md",
  install: "https://github.com/Camilool8/kubestronaut-sim/blob/main/docs/install.md",
  /** The simulator's exam bank per cert: `Checkpoint.astro` builds its drill links from it, and `defineLesson` (known certs) and `checkPractice` (the lesson `exam.bank`) check against it. */
  banks: { CKA: "cka-mock-01", CKAD: "ckad-mock-01", KCNA: "kcna-mock" },
  drill: (bank: string, domain: string): string =>
    `http://localhost:8080/#/exams/${encodeURIComponent(bank)}/mode?domain=${encodeURIComponent(domain)}`,
  landingAnchors: { grading: "#grading", examCkad: "#exam-ckad", examCka: "#exam-cka", examKcna: "#exam-kcna" },
} as const;
