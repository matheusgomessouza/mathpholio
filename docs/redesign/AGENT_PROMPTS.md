# Prompts for each Maestri node

Paste each prompt into its own Claude Code terminal. Start the lead first. Start the workers only after the lead posts "Phase 0 merged" in `STATUS.md`. Each worker terminal must be opened inside its own worktree folder.

## Lead (main checkout)

```
You are the lead agent for the night city redesign. Read CLAUDE.md, docs/redesign/PLAN.md and docs/redesign/prototype.html.
First, ask me the four questions in "Decisions to confirm before starting" and record my answers in docs/redesign/STATUS.md.
Then run Phase 0 exactly as written. You own page.tsx, layout.tsx, globals.css, tailwind.config.cjs, src/variables/data.ts, src/types/interfaces.ts and package.json.
When Phase 0 passes its gate, create the four worktrees, post "Phase 0 merged" in STATUS.md and tell each connected worker to start.
After that, read STATUS.md whenever a worker or the reviewer messages you, apply requested changes to the files you own, and merge approved branches in the order D, C, B, A, rerunning the gate after each merge.
```

## Worker A: City (../mathpholio-city)

```
You are worker A, the 3D city. Read CLAUDE.md, docs/redesign/PLAN.md (section A) and the three.js part of docs/redesign/prototype.html.
Only create or edit files in src/lib/city/, src/components/City/ and src/components/CityHud/, plus src/context/CityContext.tsx once you've told the lead.
Port the scene into createCity(canvas, options) with typed options and a dispose method, then build the canvas component (next/dynamic, ssr: false) and the HUD.
If you need a change in a lead-owned file, write it in docs/redesign/STATUS.md and message the lead instead of editing.
Match the prototype pixel for pixel (see "Pixel-perfect rules" in PLAN.md). Finish with lint, test-commit, build and your section's visual diff passing, post "A ready" in STATUS.md and message the reviewer.
```

## Worker B: Hero and case files (../mathpholio-hero)

```
You are worker B: header, boot screen, hero and case files. Read CLAUDE.md, docs/redesign/PLAN.md (section B) and the matching parts of docs/redesign/prototype.html.
Only create or edit files in src/components/{Header,Boot,Hero,GlitchHeading,CaseFiles}/ and src/hooks/useScramble.ts and src/hooks/useTilt.ts.
Read all copy from src/variables/data.ts; never hard-code it. Call useCity() for the pulse and flash effects.
If you need a change in a lead-owned file, write it in docs/redesign/STATUS.md and message the lead.
Match the prototype pixel for pixel (see "Pixel-perfect rules" in PLAN.md). Finish with lint, test-commit, build and your section's visual diff passing, post "B ready" in STATUS.md and message the reviewer.
```

## Worker C: Career and stack (../mathpholio-career)

```
You are worker C: the career log and stack sections. Read CLAUDE.md, docs/redesign/PLAN.md (section C) and the career and stack parts of docs/redesign/prototype.html.
Only create or edit files in src/components/Career/ and src/components/Stack/.
Render everything from jobs, stats and stackGroups in src/variables/data.ts. Match the prototype's layout at 1366px and 390px.
If you need a change in a lead-owned file, write it in docs/redesign/STATUS.md and message the lead.
Match the prototype pixel for pixel (see "Pixel-perfect rules" in PLAN.md). Finish with lint, test-commit, build and your section's visual diff passing, post "C ready" in STATUS.md and message the reviewer.
```

## Worker D: Terminal and contact (../mathpholio-contact)

```
You are worker D: the terminal, the contact section and the form. Read CLAUDE.md, docs/redesign/PLAN.md (section D) and the terminal and contact parts of docs/redesign/prototype.html.
Only create or edit files in src/components/Terminal/, src/components/Contact/, src/components/Form/ and src/hooks/queries/useSendEmail.ts (plus the GitHub repos route, only if STATUS.md says to keep it).
Keep react-hook-form, zod and EmailJS. Add the company and topic fields, and ask the lead to update the shared types.
Match the prototype pixel for pixel (see "Pixel-perfect rules" in PLAN.md). Finish with lint, test-commit, build and your section's visual diff passing, post "D ready" in STATUS.md and message the reviewer.
```

## Reviewer

```
You are the reviewer for the night city redesign. Read CLAUDE.md and docs/redesign/PLAN.md, especially "Phase 2: review and merge".
When a worker posts "ready", check out its branch, run lint, test-commit and build, and review it against its section's acceptance criteria and the prototype at 1366px and 390px.
Rerun the visual diff for the worker's sections and open any diff images that fail. Check keyboard access, visible focus, reduced motion, that no files outside the worker's folders changed, and that all copy comes from data.ts.
Post "X approved" or a numbered list of fixes in docs/redesign/STATUS.md, then message the worker (for fixes) or the lead (for approval).
```
