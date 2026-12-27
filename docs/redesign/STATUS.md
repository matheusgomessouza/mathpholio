# Night city redesign: status

Shared log for every agent. Append new lines at the end of the right section; never edit or delete another agent's lines.
Format: `YYYY-MM-DD HH:MM | agent | message`

## Decisions

- GitHub carousel and screenshot route: delete. Remove CarouselComponent, /api/github/repos, useGithubRepos, /api/automation/screenshot, useScreenshot, puppeteer, keen-slider and sharp.
- Contact form address: matheuscoworking@outlook.com. Matheus sets it in the EmailJS template, with the {{company}} and {{topic}} variables.
- Postgram card: leave it out.
- Services and FAQ sections: delete both.
- Workers: none. Matheus chose to work alone, so the lead builds D, C, B and A in that order on `feat/night-city` and skips the 4 worktrees.
- Base branch: `origin/master` (`fb01dfc`). The repository has no `main`.
- `npm run build` stays in every gate. Matheus approved it for this repository (1 package, peak 0.88 GB).

## Requests for lead-owned files

## Log
2026-12-27 19:55 | lead | Matheus answered the 4 decisions (see Decisions). Waiting for the go-ahead on Phase 0.
2026-12-27 20:12 | lead | Phase 0 started on `feat/night-city`. Kit committed as `f2328f9`.
2026-12-27 20:12 | lead | Tailwind preflight is off (`corePlugins.preflight: false`), so browser defaults match the prototype. `globals.css` holds the prototype base rules with the same values.
2026-12-27 20:12 | lead | next/font loads the 3 families with `adjustFontFallback: false`. The variables hold the family name only, and each rule adds the prototype fallback stack.
2026-12-27 20:12 | lead | React Query devtools are opt-in (`NEXT_PUBLIC_QUERY_DEVTOOLS=1`). The fixed devtools button falls inside the diff shots.
2026-12-27 20:12 | lead | Removed: carousel, screenshot and GitHub routes, Services, FAQ, old header, old helpers, the 14 orphaned images in `public/assets`, `rollup.config.ts`, and the packages puppeteer, keen-slider, sharp, framer-motion and msw. Added: three 0.160, @types/three, playwright, playwright-core, pixelmatch and pngjs.
2026-12-27 20:12 | lead | `knip.json` ignores three and @types/three until section A imports them. A removes that line.
2026-12-27 20:12 | lead | Boot, HUD and billboard copy move into `data.ts` with sections B and A, because nothing reads them yet.
2026-12-27 20:12 | lead | The contact placeholder renders the old `FormComponent`. Section D restyles it.
2026-12-27 20:12 | lead | Gate: lint clean, 33 tests pass, build passes (26.6 s, peak 0.88 GB), knip clean, `visual-diff --capture-only` wrote 24 prototype shots. One `--only header` compare against the app ran end to end.
2026-12-27 20:12 | lead | Phase 0 merged.
