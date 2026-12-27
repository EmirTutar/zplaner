# Agent and contributor rules

These rules apply to every change in zplaner. The product spec in `docs/superpowers/specs/2026-12-27-zplaner-design.md` wins when a detail is missing here. [DESIGN.md](DESIGN.md) wins for look and motion.

## Authorship

- Commit as the signed-in git user on this machine.
- Do not add AI agents, bots, or tools as author or `Co-authored-by`.
- Do not change `git config`.

## Product

- zplaner is a self-hosted household planner: dashboard, agenda shelf, notes shelf, calendar with iCal subscribe, vision boards, global search.
- UI languages: `en`, `de`, `tr`. Persist the choice on the account.
- The signed-in app is an installable PWA named `zplaner`.
- One instance is one household. Members are equal and can invite others.
- Content is `private` or `household`.

## Code

- TypeScript, strict. No `any` unless a third-party type forces a narrow escape, then isolate it.
- Feature modules own their UI, server logic, and queries. Shared glass, shell, and i18n live in shared folders.
- Keep files small and named for one job. Prefer clear names over comments.
- Comments in English, and only when the reason is not in the code.
- README, specs, and code identifiers in English. UI copy lives in message files for `en`, `de`, and `tr`.
- Validate input with Zod at the server boundary.
- Secrets stay in environment variables. Never commit `.env` or `.env.local`.

## Data and access

- Postgres through `DATABASE_URL`.
- Every query that reads household data checks session, membership, and visibility.
- Images and other uploads go into Postgres with a 2 MB limit per file.
- iCal sources are subscribe-only. Store the URL, fetch, parse, and refresh. Do not write back to Google, Outlook, or other calendars.

## UI

- Follow DESIGN.md. Reuse the glass primitives. Do not rebuild the material inside a feature.
- Icon-only controls have an accessible name and a tooltip.
- Honour `prefers-reduced-motion` and `prefers-reduced-transparency`.
- Meet WCAG 2.2 AA contrast.

## Git

- `main` is the stable branch. Day-to-day work lands on `dev`.
- Feature work happens on branches from `dev` and merges back to `dev`.
- Do not force-push `main` or `dev`.
- Do not skip hooks.

## Quality

- Add or update tests with the behaviour you change.
- Before you call work done: lint, typecheck, and the tests that cover the change.
- User-facing behaviour in a web flow is checked in the browser when the app is running.
