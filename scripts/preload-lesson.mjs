/*
 * Astro integration: every lesson page asks for its own scripts at once. The page's module loads the lesson's module by
 * a dynamic import, so the browser would learn of it only after downloading and running the first: one more round trip
 * with an empty stage. The build knows the pair, so each lesson page gets a modulepreload for the lesson's chunk and
 * for everything it and the page's module import.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

/** Every chunk `names` need, themselves included, through static imports. `chunks`: file name -> { imports }. */
export function closure(chunks, names) {
  const seen = new Set();
  const visit = (n) => {
    if (seen.has(n) || !chunks.has(n)) return;
    seen.add(n);
    chunks.get(n).imports.forEach(visit);
  };
  names.forEach(visit);
  return [...seen];
}

export default function preloadLesson() {
  /** file name -> { imports, lesson: "04-workloads/4-1-pod" or null } */
  const chunks = new Map();
  let base = "/";
  return {
    name: "preload-lesson",
    hooks: {
      "astro:config:setup": ({ config, updateConfig }) => {
        base = config.base.replace(/\/*$/, "/");
        updateConfig({
          vite: {
            plugins: [
              {
                name: "preload-lesson:chunks",
                generateBundle(_options, bundle) {
                  for (const c of Object.values(bundle)) {
                    if (c.type !== "chunk") continue;
                    const lesson = /\/src\/lessons\/([^/]+\/[^/]+)\/lesson\.ts$/.exec(c.facadeModuleId ?? "")?.[1] ?? null;
                    chunks.set(c.fileName, { imports: c.imports, lesson });
                  }
                },
              },
            ],
          },
        });
      },
      "astro:build:done": async ({ dir }) => {
        for (const [file, { lesson }] of chunks) {
          // Lesson modules are built for the server too; only the browser's chunks are in the published folder.
          if (!lesson || !file.startsWith("_astro/")) continue;
          const page = fileURLToPath(new URL(`${lesson}/index.html`, dir));
          const html = await readFile(page, "utf8").catch(() => null);
          if (html === null) continue; // a lesson that is not published
          const entries = [...html.matchAll(/<script type="module" src="[^"]*?(_astro\/[^"]+)"/g)].map((m) => m[1]);
          const links = closure(chunks, [file, ...entries]).filter((f) => !entries.includes(f));
          const tags = links.map((f) => `<link rel="modulepreload" href="${base}${f}">`).join("");
          await writeFile(page, html.replace("</head>", `${tags}</head>`));
        }
      },
    },
  };
}
