# zplaner

A self-hosted household planner. Each instance is forked, deployed, and run with its own setup. People in a household keep private books and notes, share household books, subscribe to iCal calendars, keep a notes shelf, a daily dashboard, and vision boards.

The UI is in English, German, and Turkish. The signed-in app is an installable PWA named **zplaner**.

## Status

The repository currently holds the project foundation: license, rules, design, and the approved product spec. Application code follows after the spec review.

Read these first:

- [Product spec](docs/superpowers/specs/2026-12-27-zplaner-design.md)
- [Build plan](docs/PLAN.md)
- [Design](DESIGN.md)
- [Contributor and agent rules](AGENTS.md)

## Planned stack

Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Postgres, Drizzle, Auth.js, next-intl, TipTap, and a web app manifest for PWA install.

Postgres is the database on a laptop and on Vercel. Set `DATABASE_URL` in the environment.

## Self-host on Vercel

1. Fork this repository.
2. Create a Postgres database, for example on [Neon](https://neon.tech).
3. Import the fork into Vercel.
4. Set the variables from [`.env.example`](.env.example): `DATABASE_URL`, `AUTH_SECRET`, `APP_URL`, `DEFAULT_TIMEZONE`.
5. Deploy.
6. Open the instance, finish setup, and create the first account.

The first account creates the household. Every member can invite others with a link.

## Local development

Needs Node.js 22 or newer and a Postgres database.

```sh
cp .env.example .env.local
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

The app scripts land with the application code. Until then this repository is documentation and project rules.

## License

[MIT](LICENSE)
