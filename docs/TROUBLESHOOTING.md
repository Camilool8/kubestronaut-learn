# Troubleshooting

Start from the failing command's own output. For a test failure, run the one file:

```sh
pnpm vitest run tests/unit/<file>.test.ts
pnpm e2e tests/e2e/<file>.spec.ts
```

## Running the site

| Symptom | Cause | Fix |
|---------|-------|-----|
| `Dev server already running at http://localhost:<port>` | Another `pnpm dev` for this checkout is still running | Use that server, or stop it with `pnpm astro dev stop` |
| The page loads without styles or returns 404 at `http://localhost:4321/` | The site is served under its base path | Open `http://localhost:4321/kubestronaut-learn/` |
| An Astro error page reading `i18n: "<key>" needs variable "<name>"` | A string with a `{placeholder}` was looked up with `t()` without that variable | Pass the variable, or use `template()` from `src/i18n/t.ts` when the browser fills it in |
| An Astro error page reading `i18n: missing string "<key>"` | The key is not in `src/i18n/en.yaml` | Add the key |
| A checkpoint's drill link does not open | The link points at a simulator on `localhost:8080`, which is not running | Start the simulator; see the site's `/practice/` page |

## Unit tests

| Symptom | Cause | Fix |
|---------|-------|-----|
| `css source guard > ... use tokens` lists a file, selector and value | A raw length, duration, font value or stroke width outside the token files | Use a token from `src/styles/learn.css`, or add one there |
| `css source guard > every ALLOW entry is still needed` | A rule named in the test's allow list was removed or changed | Remove or update that entry in `tests/unit/css-tokens.test.ts` |
| `every query that uses the 520px height threshold is one of the layouts, written the same` | A media query that is not one of the shared layout queries | Use a query from `src/client/layout-queries.ts`, written exactly as the others are |
| `every stroke-width attribute ... uses a var(--stroke-...) token` | A raw `stroke-width` attribute in markup | Use a `--stroke-*` token, or set the width in CSS |
| `lesson <id>: verified against Kubernetes <x>, the course targets <y>` | A ready lesson is behind the course's Kubernetes minor | Re-read the lesson against the release notes, then raise its `verifiedAgainst`; see [Writing a lesson](LESSONS.md#keeping-lessons-current) |
| `lesson <id>: last checked <date> (<n> days ago), the limit is <m>` | A lesson with a calendar clock is past its `maxAgeDays` | Re-check it and set `checkedOn` to today |
| `the edge is darker than the ground and every face` | A new face colour is darker than the diagram edge | Lighten the face; see "Edges are dark, ink is light" in [Visual vocabulary](visual-vocabulary.md) |

## Browser tests

| Symptom | Cause | Fix |
|---------|-------|-----|
| `browserType.launch: Executable doesn't exist` | Playwright's Chromium is not installed | `pnpm exec playwright install chromium` |
| The web server fails to start, or tests hit the wrong build | Port 4321 is in use by another checkout | `KS_E2E_PORT=<port> pnpm e2e` |
| A test passes alone and fails in a full run with a timing message | The machine is under load; timing tests are sensitive to it | Rerun the file alone; if it is a timing test, tag it `@quiet` so it runs in the second pass |
| Changes do not show up in a test | The test served an old `dist/` because `KS_E2E_PREBUILT=1` was set by hand | Run `pnpm e2e`, which builds first |
