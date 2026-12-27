# Build plan

This is the order of work after the product spec is accepted. The spec is [docs/superpowers/specs/2026-12-27-zplaner-design.md](superpowers/specs/2026-12-27-zplaner-design.md).

`main` holds the foundation. Implementation happens on `dev` through feature branches.

## Wave 0 — Foundation

Already in this repository: license, ignore files, README, agent rules, design, spec, plan.

## Wave 1 — App shell

Next.js app, Postgres, Drizzle, Auth.js, setup of the first account, household, invite links, i18n for `en` / `de` / `tr`, account locale, glass rail, light and dark, landing, PWA manifest.

## Wave 2 — Daily surfaces

Dashboard, agenda shelf with time books and topic books, own events, day / week / month, notes shelf with rich text, vision boards, image upload into Postgres, global search.

## Wave 3 — Calendar subscribe

iCal URL sources, parse, refresh, show recurring iCal events, errors on the source.

## Wave 4 — Seed, checks, self-host docs

Demo household seed, unit and database tests, Playwright smoke, README steps for fork and Vercel.

## Done when

A person can fork the repo, set `DATABASE_URL` and `AUTH_SECRET`, open localhost or Vercel, create a household, switch language, install the PWA, and use dashboard, shelves, calendar, notes, vision boards, and search with private and household content.
