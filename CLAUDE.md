# Mathpholio

Matheus Souza's portfolio site: Next.js 16 (app router, Turbopack), React 19, TypeScript, Tailwind, Vitest, deployed on Vercel.

## Commands

- `npm run dev`: local server on port 3000
- `npm run lint`, `npm run test-commit` and `npm run build`: the gate every change must pass
- `npm run knip`: finds unused files, exports and dependencies
- `npm run visual-diff`: compares the app on localhost:3000 with `docs/redesign/prototype.html`, pixel by pixel (run `npm run dev` first)

The Husky pre-commit hook runs the tests and lint. Never commit with `--no-verify`.

## Conventions

- Each component lives in its own folder: `src/components/Name/NameComponent.tsx`, with a colocated `NameComponent.test.tsx`. Use named exports.
- Import with the `@/` alias, which points at `src/`.
- Copy and content live in `src/variables/data.ts`, and shared types in `src/types/interfaces.ts`. Don't hard-code copy in components.
- Data fetching uses TanStack Query hooks in `src/hooks/queries/`.
- Forms use react-hook-form with zod schemas.
- Tailwind handles layout. Use a component's `*.module.css` for effects Tailwind can't express.
- Every interactive element is a real `button` or `a` with visible focus, and all motion respects `prefers-reduced-motion`.

## Current work

The night city redesign: see `docs/redesign/PLAN.md`, `docs/redesign/prototype.html` and the shared log `docs/redesign/STATUS.md`. It must match the prototype pixel for pixel, and `scripts/visual-diff.mjs` is the gate. Reference screenshots are in `docs/redesign/reference/`.
