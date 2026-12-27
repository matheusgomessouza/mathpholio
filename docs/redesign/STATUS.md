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
- Source of truth: the live artifact (Kzuvc9aEzyMvkZ7vCHPF5i, version `1798409905-776a`). The lead read all 702 lines; `docs/redesign/prototype.html` matches it. The reference PNGs can be wrong; the gate renders the prototype live and never uses them.
- Fonts: `next/font/local` with the hinted latin files that Google Fonts serves to Linux and Windows, in `src/app/fonts/` with their OFL licences. next/font/google gets the unhinted Mac build, and its wider text failed the gate (mobile terminal 1.17%).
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
2026-12-27 20:26 | lead | Section D started (terminal, contact). `.sec`, `.sec-head`, `.btn` and `.ctas` moved to `globals.css`, because 4 sections share them. `SectionHeadComponent` renders the heading block.
2026-12-27 20:26 | lead | Font loader changed to next/font/local with hinted files (Matheus approved). Terminal diff went from 1.17% to 0.00%.
2026-12-27 20:26 | lead | Contact form: zod rules copy the prototype (name required, valid email, message of 10 or more characters). One summary line, `aria-invalid` on inputs, focus on the first invalid field, no revalidation before the next submit. Success, pending and failure use the live site's existing EmailJS copy.
2026-12-27 20:26 | lead | Removed react-icons and the old FormField and TextArea components.
2026-12-27 20:26 | lead | Section D gate: lint clean, 39 tests pass, build passes (24.8 s, peak 0.65 GB), visual diff 8/8 pass (terminal 0.06/0.06/0.00/0.00%, contact 0.06/0.05/0.23/0.22%).
2026-12-27 20:48 | lead | Section C started (career, stack). Each block moves to a CSS module with the prototype selectors. Rules that override `.panel` use `:global(.panel)`.
2026-12-27 20:48 | lead | `CityProvider.setApi` is now stable (`useCallback`). A fake city that registers from an effect re-ran that effect on every render, and the test run hung.
2026-12-27 20:48 | lead | First C diff failed on all 8 shots (career 0.84–2.13%, stack 2.56–2.86%, mobile stack 1 px taller). Cause: the B placeholders put the C sections at another fractional y (prototype .33, app .73), and rounding moved every row by 1 px. A scratch copy of the gate that gave the app the same fractional start passed: career 0.06/0.06/0.36/0.24%, stack 0.04/0.04/0.00/0.00%. The committed gate stays unchanged; after B, the real gate gives 0.00% on all 8 C shots.
2026-12-27 20:48 | lead | Section C gate: lint clean; the C-only tree passes 44 tests (checked in a scratch worktree); build passes on the B+C tree (15.0 s, peak 0.60 GB); visual diff 8/8 pass at 0.00% with B in place.
