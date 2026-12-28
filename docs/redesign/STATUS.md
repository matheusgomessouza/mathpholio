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
2026-12-27 20:50 | lead | Section B started (header, boot, hero, case files). `useScramble` and `useTilt` copy the prototype functions: same glyphs, frame count, 0.6 view threshold and tilt angles. The scramble reads reduced motion when it runs, as the prototype does, because the hook still holds the server value during hydration.
2026-12-27 20:50 | lead | Scramble targets: nav links on hover; each section `h2` and the 4 stat values once in view.
2026-12-27 20:50 | lead | Boot: once per session (`sessionStorage`), never with reduced motion, client only. Prototype timings: a line every 300 ms from 220 ms, fade at 2.3 s, a click or any key skips it. Boot copy and its types are back in `data.ts` and `interfaces.ts`.
2026-12-27 20:50 | lead | Case files keep the prototype selectors, because `.card .holo` outranks `.map` and sets the featured map to 260 px. `.cc:global(.panel):hover` keeps the hover border that `.card:hover` gives in the prototype.
2026-12-27 20:50 | lead | `src/test/setup.ts` gives jsdom a default `matchMedia` and `IntersectionObserver`. Tests that need reduced motion or a visible element stub their own.
2026-12-27 20:50 | lead | Section B gate: lint clean, 54 tests pass, build passes (13.1 s, peak 0.53 GB), knip clean, full visual diff 24/24 pass. 23 shots differ by 0.00–0.06%; desktop-work-backend differs by 0.12%, from the dash phase of 1 dashed border.
2026-12-27 20:59 | lead | Section A started (city, HUD). `createCity` ports the prototype scene to three 0.160 with the same counts and motion values. `ColorManagement` is off and the output is `LinearSRGBColorSpace`, so the colours match r128.
2026-12-27 20:59 | lead | The render loop stops while the tab is hidden, the canvas is off screen or motion is off. With motion off, scroll, pointer, resize and API calls draw 1 frame, so the camera still follows the page.
2026-12-27 20:59 | lead | If WebGL fails, `<body>` gets `no3d` (the CSS gradient) and every API method does nothing. `CityCanvasComponent` loads through `next/dynamic` with `ssr: false`; three ships in its own chunk, and the first load of `/` is 130 kB.
2026-12-27 20:59 | lead | The Motion control follows the reduced-motion setting when the setting changes, as in the prototype. `idleCityApi` moved to `src/lib/city/`; `CityContext` re-exports it. `knip.json` no longer ignores three.
2026-12-27 20:59 | lead | By-eye check (rule 7): headless Chromium with SwiftShader, motion on, at the top, Career and Contact, at 1366×900 and 390×844. Palette, building tint, window texture, data core and HUD position match the prototype. The layouts differ only by the random values of each run. No console errors.
2026-12-27 20:59 | lead | Section A gate: lint clean, 65 tests pass, build passes (16.1 s, peak 0.70 GB), knip clean, full visual diff 24/24 pass (23 at 0.00%, desktop-work-backend 0.12%). The artifact is still version `1798409905-776a`.
2026-12-27 21:06 | lead | Matheus said go. Branch pushed; PR #36 opened against `master` (assignee and `enhancement` label; the repository has no board and no issue for this work).
2026-12-27 21:06 | lead | Testing gate on `8f671a8`: APPROVED. Lint, 65 tests and knip clean; 2 code mutations (no `renderer.dispose()`, inverted career filter) each failed their test. Its note on the missing "motion starts on" check is closed by 1 assertion in the HUD test. Its Warp note does not apply: Warp is an action, not a toggle, and has no `aria-pressed` in the prototype.
