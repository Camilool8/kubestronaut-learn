import { defineConfig } from "astro/config";
import preloadLesson from "./scripts/preload-lesson.mjs";

export default defineConfig({
  site: "https://camilool8.github.io",
  base: "/kubestronaut-learn/",
  output: "static",
  /*
   * Every page's CSS is inlined in its HTML (9 to 18 KB gzipped). Measured on a throttled phone (4x CPU, 1.6 Mbps,
   * 150 ms): first paint on home, chapter and practice went from about 700 ms to about 410 ms, with no stylesheet
   * left to wait for; the lesson page, whose HTML is the largest, stayed within noise. GitHub Pages caches for ten
   * minutes only, so a shared stylesheet bought little across pages.
   */
  build: { inlineStylesheets: "always" },
  // Nothing is prefetched until a link says so: the home page's "Start lesson" and a lesson's end link ask for
  // "viewport" (fetched once on screen); a ready lesson's row in a list takes the quiet default, hover or touch.
  prefetch: { prefetchAll: false, defaultStrategy: "hover" },
  integrations: [preloadLesson()],
});
