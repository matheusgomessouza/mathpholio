# Night city redesign: implementation plan

Port the approved prototype (`docs/redesign/prototype.html`, live preview: https://claude.ai/artifact/Kzuvc9aEzyMvkZ7vCHPF5i) into this Next.js app, using parallel Claude Code agents on a Maestri canvas.

The prototype is the visual and behavioural spec. When this plan and the prototype disagree on how something looks or moves, the prototype wins. When they disagree on architecture, this plan wins.

## Decisions to confirm before starting

The lead agent asks Matheus these four questions first and writes the answers in `STATUS.md`:

1. **Delete the GitHub carousel?** Case files are now static, so the `CarouselComponent`, `/api/github/repos`, `useGithubRepos`, `/api/automation/screenshot` and `useScreenshot` become unused. Deleting them also removes `puppeteer`, `keen-slider` and `sharp` from the bundle and server. Recommended: delete.
   - Why the carousel is empty today, if it's kept: GitHub rejects the token and returns `{message, documentation_url, status}`. `payloadManipulation` runs `Object.entries` on that object and maps three strings into three empty repos, so the API returns `[{},{},{}]`. To fix it, check `response.ok`, return a 502 with the GitHub message, and rotate `GITHUB_TOKEN_ACCESS` on Vercel.
2. **Which address receives the contact form?** The site shows matheuscoworking@outlook.com and the CV shows matheusg_souza@outlook.com. EmailJS sends to whatever the template is set to.
3. **Bring back Postgram?** It's not on the CV and not in the prototype.
4. **Delete the Services and FAQ sections?** Neither is in the prototype. Recommended: delete.

## Target architecture

- **Rendering:** `src/app/page.tsx` stays a client page that composes section components. Only the lead agent edits `page.tsx`.
- **3D city:** vanilla `three` (pin `three@0.160.x` and `@types/three`), not React Three Fiber. The prototype's scene code ports almost line for line, adds one dependency instead of three, and is easy to unit-test outside the canvas.
  - `src/lib/city/createCity.ts` exports `createCity(canvas, options): CityApi`, where `CityApi = { pulse, flash, warp, setPalette, setRain, setMotion, dispose }`.
  - `src/components/City/CityCanvasComponent.tsx` is loaded with `next/dynamic` and `ssr: false`. It mounts after first paint so the hero text stays the LCP element.
- **Shared city state:** `src/context/CityContext.tsx` provides `{ palette, rain, motion, api }` plus setters. Sections call `useCity()` to pulse, flash or warp. The provider sets the `--a1`, `--a2` and `--a3` CSS variables on `<html>` when the palette changes.
- **Content:** all copy lives in `src/variables/data.ts` as typed arrays: `jobs`, `projects`, `stackGroups`, `stats`, `terminalCommands`. Types go in `src/types/interfaces.ts`. Port the values from the prototype's script (`jobs`, `layers`, `surfText`).
- **Styling:** Tailwind for layout and spacing. Each component may also have a `*.module.css` for the effects Tailwind can't express (glitch pseudo-elements, clip-path corners, scan line, map pings), so no two agents ever edit `globals.css` at the same time. The lead owns `globals.css` and `tailwind.config.cjs`.
- **Fonts:** load Chakra Petch (500, 600, 700), IBM Plex Sans (400, 500, 600) and JetBrains Mono (400, 600) with `next/font/google` in `layout.tsx`. Map them to the existing `--font-display` and `--font-sans` variables, plus a new `--font-mono`.
- **Palette:** colours in `tailwind.config.cjs` reference CSS variables, for example `accent1: "var(--a1)"`. Ground `#07051a`, ink `#ece9ff`, muted `#a9a4d6`.
- **Motion and accessibility:** a `usePrefersReducedMotion()` hook. When it's true: no boot screen, no glitch, no scramble, no tilt, and the city renders one still frame. Everything interactive is a real `<button>` or `<a>` with visible focus.
- **Contact form:** keep `react-hook-form`, `zod` and EmailJS (`useSendEmail`). Add `company` (optional) and `topic` (select) to `ContactSchema`, `ContactFormProps` and `ValidFieldNames`. Add matching `{{company}}` and `{{topic}}` variables to the EmailJS template, which Matheus does in the EmailJS dashboard. Unlike the prototype, the real site sends the email itself: success and error states come from the mutation.

## Pixel-perfect rules

The build must match the prototype pixel for pixel at 1366×900 (desktop) and 390×844 (phone). The 3D city and the city controls are the only exceptions; see rule 7.

1. **The prototype's CSS is the spec.** Copy every value exactly: px sizes, colours, `clip-path` corners, shadows, line-heights, letter-spacing, `clamp()` expressions and breakpoints (560, 600, 700, 760, 800, 820 and 1060px). Never round to the nearest Tailwind default. Either use arbitrary values (`p-[28px]`, `gap-[22px]`) or port the section's `<style>` block from the prototype into the component's `*.module.css` and translate the selectors. Porting is the safest route.
2. **Undo Tailwind preflight where the prototype relies on browser defaults.** Preflight removes list bullets and list padding, and restyles buttons and headings. Port the prototype's base rules (the first `<style>` in its `<head>`) into `globals.css` exactly, and restore `list-style` and `padding-left` on the dossier lists.
3. **Fonts:** same families and weights through `next/font/google`: Chakra Petch 500/600/700, IBM Plex Sans 400/500/600 and JetBrains Mono 400/600. Use the same font in each place the prototype does.
4. **Markers for the diff script.** Put `data-spec` attributes on the same areas as the prototype: `header`, `hero`, `work`, `career`, `stack`, `terminal`, `contact`, `city`, `hud` and `boot`. Put `data-spec-sticky` on the stack's sticky detail line.
5. **Accessible names must match**, because the diff script clicks controls by role and name: the "Backend" tab, the "Mobile" filter, the "Redux-Saga" tool, the "Terminal command" input and the "Send message" button.
6. **The form's error state copies the prototype:** one summary line under the message field in the accent colour, invalid fields outlined, and focus moved to the first invalid field. Don't show a separate message under each field.
7. **The city and HUD are excluded from the diff.** Check them by eye against the prototype with motion on, at the top of the page, at Career and at Contact.
8. **Reference screenshots** of every shot are in `docs/redesign/reference/`. They were rendered on Linux, so the vertical katakana falls back to a different font than on macOS. They're for looking at; the pass or fail gate is the live diff.

### The visual diff gate

`scripts/visual-diff.mjs` screenshots the prototype and the running app the same way and compares them pixel by pixel. Both pages run with reduced motion on, the city and controls hidden, and the header made static. It covers 12 shots at each of the 2 sizes: each section, plus these states:

- Community Cares on its Backend tab
- Career filtered to Mobile
- Stack with Redux-Saga selected
- Terminal after `help`
- Contact form submitted empty

A shot passes when no more than 0.5% of its pixels differ and its size matches exactly. The script writes `report.md` plus `proto`, `app` and `diff` images into `docs/redesign/visual-diff/`. Agents should open the diff images to see what's off.

```bash
npm run dev                         # terminal 1
npm run visual-diff                 # everything
npm run visual-diff -- --only stack # one section and its states
npm run visual-diff -- --capture-only   # only screenshot the prototype, to look at it
```

## Canvas layout in Maestri

```
                    ┌──────────────────────┐
                    │  Notes: PLAN.md,     │
                    │  STATUS.md (pinned)  │
                    └──────────┬───────────┘
 ┌────────────┐    ┌───────────┴──────────┐    ┌────────────┐
 │ A  City    ├────┤  LEAD (Claude Code)  ├────┤ B  Hero &  │
 │ worktree   │    │  main worktree       │    │ case files │
 └─────┬──────┘    └───┬──────────────┬───┘    └─────┬──────┘
       │        ┌──────┴─────┐  ┌─────┴──────┐       │
       │        │ C Career & │  │ D Terminal,│       │
       │        │ stack      │  │ contact    │       │
       │        └──────┬─────┘  └─────┬──────┘       │
       └───────────────┴──────┬───────┴──────────────┘
                     ┌────────┴─────────┐
                     │ REVIEWER (Codex  │
                     │ or Claude Code)  │
                     └──────────────────┘
```

- **Lead:** one Claude Code terminal in the main checkout. It runs Phase 0, merges each branch and owns `page.tsx`, `layout.tsx`, `globals.css`, `tailwind.config.cjs`, `data.ts`, `interfaces.ts` and `package.json`.
- **Workers A to D:** one Claude Code terminal each, in its own git worktree and branch. Connect each one to the lead and to the reviewer.
- **Reviewer:** Codex or a second Claude Code, connected to all four workers. It reviews each branch against the acceptance criteria below before the lead merges.
- **Shared memory:** `docs/redesign/STATUS.md`. Every agent appends a line when it starts, finishes, gets blocked or asks for a change to a lead-owned file. Nobody rewrites another agent's lines.

## Phase 0: foundation (lead, sequential)

Branch `feat/night-city` from `main`. Every worker branches from here after Phase 0 merges.

1. Record the answers to the four decisions in `STATUS.md`.
2. Run `npm i three@0.160 && npm i -D @types/three playwright pixelmatch pngjs && npx playwright install chromium`. Add `"visual-diff": "node scripts/visual-diff.mjs"` to the npm scripts, and add `docs/redesign/visual-diff/` to `.gitignore`. Remove the packages that decision 1 frees up.
3. Set up fonts, Tailwind tokens, the base `globals.css` (port the prototype's base rules exactly, per the pixel-perfect rules) and `usePrefersReducedMotion`.
4. Write every content type in `interfaces.ts` and every content array in `data.ts`, ported from the prototype. Write a test asserting that each job has `head`, `pts`, `signals`, `stack` and `tags`.
5. Create a stub `CityContext` whose API methods do nothing, so sections can call `useCity()` before the city exists.
6. Rewrite `page.tsx` as a skeleton: header, then sections with ids `top`, `work`, `career`, `stack`, `terminal` and `contact`, each rendering a placeholder component that a worker replaces. Each placeholder already carries its `data-spec` attribute.
7. Delete the old sections and components the decisions remove, with their tests and snapshots. Run `npm run knip` until it's clean.
8. Create the worktrees:
   ```bash
   git worktree add ../mathpholio-city    -b feat/nc-city    feat/night-city
   git worktree add ../mathpholio-hero    -b feat/nc-hero    feat/night-city
   git worktree add ../mathpholio-career  -b feat/nc-career  feat/night-city
   git worktree add ../mathpholio-contact -b feat/nc-contact feat/night-city
   ```
9. **Gate:** `npm run lint && npm run test-commit && npm run build` all pass, and `npm run visual-diff -- --capture-only` produces the 24 prototype screenshots, which proves the diff tooling works. Commit, then post "Phase 0 merged" in `STATUS.md`.

## Phase 1: parallel work (workers A to D)

Workers create files only inside the folders listed for them. To change a lead-owned file, a worker writes the exact change it needs in `STATUS.md` and messages the lead.

Every worker starts by running `npm run visual-diff -- --capture-only --only <its section>` and looking at the screenshots, then ports that section's `<style>` block from the prototype before writing JSX. A worker isn't ready until `npm run visual-diff -- --only <section>` passes for each of its sections. In each worktree, start the app on its own port with `npx next dev --port <port>` (A 3001, B 3002, C 3003, D 3004) and pass the matching `--app http://localhost:<port>` to the diff.

### A. City (`src/lib/city/`, `src/components/City/`, `src/components/CityHud/`)

- Port the prototype's scene into `createCity`: instanced buildings with a canvas window texture, neon grid floor, flickering signs, holographic billboard, data core, rain line segments, flying traffic points, random lightning, and the scroll- and pointer-driven camera with warp.
- Use lower counts below 700px wide (prototype: 700 buildings, 1,800 drops, 90 cars) and cap device pixel ratio at 1.25 on small screens and 1.6 elsewhere.
- Pause the render loop when the tab is hidden, when `motion` is false and when the canvas is off screen. Dispose of the geometries, materials, textures and renderer on unmount.
- If WebGL is unavailable, render the CSS gradient fallback and make every API method do nothing.
- `CityHudComponent`: the Rain, Neon, Warp and Motion buttons, wired to `CityContext`, with `aria-pressed`.
- Replace the stub in `CityContext` with the real API. This is the one lead-owned file A may edit; tell the lead first.
- Tests: `createCity` with a mocked WebGL context (palette switch updates materials, `dispose` frees everything) and the HUD toggles.

### B. Hero, header and case files (`src/components/{Header,Boot,Hero,GlitchHeading,CaseFiles}/`, `src/hooks/useScramble.ts`)

- Header: sticky with blur; on phones the nav scrolls sideways on a single row. The scramble effect runs on hover.
- Boot screen: types its lines, can be skipped by click or key, shows once per session (`sessionStorage`) and is skipped entirely with reduced motion.
- Hero: glitch name, status line, CTAs, vertical katakana (hidden below 700px), scroll cue.
- Case files: Community Cares as the featured card, with Website, Mobile app, Admin panel and Backend tabs and the SVG map with pinging pins. Below it, Flui (tenant diagram) and My Money Journey (envelope bars) in two columns, one column below 800px. Pointer tilt and glare; no tilt on touch.
- A `useTilt` hook shared by the cards.
- Tests: the scramble ends on the original text, tab switching updates the caption, and the boot screen is skipped with reduced motion.

### C. Career and stack (`src/components/{Career,Stack}/`)

- Stats band (four stats, scrambled once when they scroll into view).
- Filter buttons (All, Frontend, Mobile, Backend, Architecture, Leadership) that dim the roles that don't match and call `pulse()`.
- Role dossiers: left column with dates, company, role, place and description; right column with the headline, bullets, signal labels and stack. Earlier roles go in the smaller two-column grid.
- Stack: eight groups in four columns (two below 1060px, one below 560px), with the sticky detail line above the grid.
- Tests: the filter dims the right roles, selecting a tool shows its note, and everything renders from `data.ts` with no hard-coded copy.

### D. Terminal, contact and cleanup (`src/components/{Terminal,Contact}/`, `src/components/Form/`, `src/hooks/queries/useSendEmail.ts`)

- Terminal: a command map driven by `data.ts`; history with the up and down arrows; quick buttons; commands that call `useCity()` (rain, neon, warp, flash). Output goes in a `role="log"` region.
- Contact: restyle the form to the prototype (name, email, company, topic, message), keeping the zod validation and EmailJS. Show pending, success and error states; on success, reset the form and call `pulse()` and `flash()`.
- If decision 1 keeps the GitHub API, apply the `response.ok` fix in the repos route with a test that uses MSW, which is already a dev dependency.
- Tests: an unknown command shows the help hint, the form shows field errors, and a successful send resets the form (mock EmailJS).

## Phase 2: review and merge

Merge order: D, C, B, A. A goes last because it's the least likely to conflict and the most likely to need performance tuning on the full page.

For each branch:

1. The worker runs `npm run lint && npm run test-commit && npm run build` and its section diffs in its worktree, then posts "ready" in `STATUS.md` with the diff report table.
2. The reviewer checks out the branch and verifies:
   - the acceptance criteria above, and the visual diff for the worker's sections (rerun it; don't trust the posted table);
   - keyboard access to every control, visible focus, and no motion with reduced motion turned on;
   - no edits outside the worker's folders;
   - no new copy that isn't in `data.ts`.
   It posts "approved" or numbered fixes in `STATUS.md`.
3. The lead merges into `feat/night-city`, reruns the gate and the full `npm run visual-diff`, then removes the worktree.

## Phase 3: polish and ship (lead)

- Lighthouse on a Vercel preview. Targets on mobile: performance 85 or higher, accessibility 95 or higher, LCP under 2.5s, CLS under 0.05. If performance misses, lower the counts in A before cutting any features.
- Real-device check: one iPhone (Safari) and one Android (Chrome) for scroll, the boot screen, the form and the canvas.
- Update `metadata` in `layout.tsx` (title, description, Open Graph image).
- Open one PR from `feat/night-city` to `main`. The PR description links the prototype and lists every decision from the top of this plan.

## Definition of done

- Every section in the prototype is live on the preview URL, using real data.
- The full `npm run visual-diff` passes: all 24 shots at 0.5% or less, with exact sizes.
- The city, controls and motion match the prototype by eye with motion on.
- The contact form delivers an email to the address chosen in decision 2.
- `lint`, `test-commit`, `build` and `knip` are clean, and the Husky pre-commit hook passes without `--no-verify`.
- No console errors, and the page works with WebGL off and with reduced motion on.
