# EgyptFi (frontend)

Starknet crypto payment gateway: merchants create payment links and invoices, accept crypto, settle in stablecoins, and earn yield. These instructions cover the **frontend only**. Backend routes, contracts and the database are out of scope unless the user says otherwise.

## Stack
Next.js 15 (App Router) · React 18 · TypeScript (strict) · Tailwind v4 (CSS-first, tokens in `app/globals.css`) · shadcn/ui (new-york) on Radix · framer-motion · next-themes · Clerk + Chipi (auth/wallet) · starknet-react · react-hook-form + zod · Jest (no component tests yet).

## Commands
- `pnpm dev` / `pnpm build` / `pnpm lint` / `pnpm test` (the repo has `pnpm-lock.yaml`; use pnpm)

## Product feel
The UI should feel **animated, responsive and reassuring**. Money is moving, so users must always know what is happening, what happened, and what to do next. Motion exists to communicate state, never to decorate the payment path.

## Non-negotiables
1. **Read before you write.** Check for an existing component, hook, token or util before creating one.
2. **Every async view has four states:** loading (skeleton), empty, error (with a recovery action), success.
3. **Motion uses framer-motion and the shared motion kit.** No new GSAP. Honour `prefers-reduced-motion`.
4. **Tokens, not literals.** No hex colours or raw palette classes (`green-600`) in components. Brand ink comes from `--primary` (the Figma "NAXUS - EGYPFI" rebrand replaced gold).
5. **Small files.** Components stay under ~300 lines and do one job. Do not grow `app/dashboard/page.tsx`; extract instead.
6. **No new `any`, no `console.*` left behind, no dead or commented-out code in files you touch.**
7. **One toast system: sonner.** Do not add react-hot-toast or shadcn `useToast` calls.
8. **Never read, print or commit `.env*` files or secrets.** No secrets behind `NEXT_PUBLIC_`.

## Rules (read the relevant file before working)
- `.claude/rules/architecture.md` — folders, naming, data fetching, dependencies
- `.claude/rules/ui-motion.md` — motion kit, states, tokens, accessibility, responsive
- `.claude/rules/design-principles.md` — hierarchy, composition, balance, spacing, theme; read before **any** visual change, including small tweaks
- `.claude/rules/3d-elements.md` — hero physics, footer wordmark, .glb sourcing/budgets; read before any 3D work
- `.claude/rules/workflow.md` — how to patch, add a feature, refactor, commit, and what "done" means
- `.claude/rules/security-hygiene.md` — frontend security and logging
- `.claude/BACKLOG.md` — prioritised known issues; pick work from here and update it when items are done

## Working agreement
- **Every UI change, however small, goes through the design step in `design-principles.md`:** research the existing pattern and convention first, then say which principle drove the choice.
- For anything beyond a small fix, state the plan (states, motion, a11y, responsive) before coding.
- Prefer the smallest change that solves the problem. Refactor only the surface you are touching, in a separate commit.
- Verify in the browser (mobile and desktop widths, light and dark) before calling UI work done. If you cannot, say so.
- Commits: conventional style (`feat(dashboard): ...`), authored solely by the user. Never add Claude as author or co-author. Details in `workflow.md`.
