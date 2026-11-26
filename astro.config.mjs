import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://camilool8.github.io",
  base: "/kubestronaut-learn/",
  output: "static",
  // Nothing is prefetched until a link says so (the end link asks for "viewport"); hover is the quiet default for opt-ins.
  prefetch: { prefetchAll: false, defaultStrategy: "hover" },
});
