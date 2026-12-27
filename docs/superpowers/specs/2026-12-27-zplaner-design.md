# zplaner product spec

Date: 2026-12-27  
Status: approved for implementation after this file is reviewed

## Purpose

zplaner is an open-source household planner that anyone can fork and self-host. The documented production path is Vercel plus a Postgres URL. The same code runs on localhost with Postgres.

One deployed instance is one household. Members keep private material and share household material. The product is a daily place for agendas, notes, time, and vision.

## Scope of the first usable MVP

A person can:

- open a small trilingual landing page
- finish setup and create the first account with email and password
- invite other members with a link
- sign in and land on a daily dashboard
- switch UI language among English, German, and Turkish, stored on the account
- use light or dark theme, and a coloured glass ground
- keep time books and topic books on an agenda shelf
- create, edit, and delete own events
- subscribe to iCal URLs and see those events, including recurrences from the feed
- keep rich-text notebooks on a notes shelf
- build vision boards from images, quotes, goals, and colours
- upload images up to 2 MB into Postgres
- search across books, notes, events, and boards
- install zplaner as a PWA on a phone or desktop
- mark content private or household

The MVP is usable every day, with empty states, filled states, and a development seed.

## Out of scope for this MVP

- SQLite as the application database
- writing events back to Google, Outlook, or other calendars
- two-way iCal
- recurrence rules for events created in zplaner
- offline reading or offline editing
- email delivery, magic links, OAuth
- billing, organisations beyond one household, guest read-only role
- public marketing site beyond the small landing page
- legal imprint and privacy pages

## Approaches considered

1. **Next.js app with Postgres (chosen).** One repository, one deploy, server-side data access, fits Vercel forks.
2. Separate frontend and API. Extra services for every fork.
3. Local-first sync with a device database. Stronger offline story, weaker fit for household sharing on Vercel.

## Architecture

Single Next.js application.

| Area | Responsibility |
| --- | --- |
| `auth` | Setup, login, logout, session, password hash |
| `household` | Household, members, invites |
| `dashboard` | Day overview assembled from the other modules |
| `agenda` | Shelf, time books, topic books, pages |
| `notes` | Shelf, notebooks, rich-text notes |
| `calendar` | Day, week, month, own events, iCal sources |
| `vision` | Boards and freely placed items |
| `search` | Global search across the modules above |
| `files` | Upload, 2 MB limit, bytes in Postgres |
| `settings` | Locale, theme, ground, timezone |
| `i18n` | Message catalogues and locale resolution |
| `shell` | Rail, glass, landing, PWA |

Shared glass lives in one UI package inside the app. Feature modules import it. They do not copy the CSS.

Data access goes through server code. The browser never receives `DATABASE_URL`.

## Locale

Supported locales: `en`, `de`, `tr`.

Resolution:

1. Signed-in: `users.locale`
2. Signed-out: browser language if it is `en`, `de`, or `tr`, otherwise `en`
3. A signed-out switch is kept in a cookie and copied onto the account at first login if the account has no locale yet

Public routes use a locale prefix: `/en`, `/de`, `/tr`.  
Signed-in routes stay unprefixed. The account locale drives the UI.

Changing language in settings writes `users.locale` and updates the UI at once.

All UI strings live in message files. Dates and times use the active locale and the account timezone.

## Auth, household, invites

- Passwords are hashed with a modern password hash.
- Session is an HTTP-only cookie.
- Setup runs only while no user exists. It creates the household and the first account.
- After setup, registration is closed. A new member joins through an invite link.
- Every member can create an invite link. Links expire after 7 days and can be revoked.
- Roles are equal. Any member can change household name, iCal sources marked household, and invites.
- Private content is visible, editable, and deletable only by its owner.
- Household content is visible, editable, and deletable by every member.

## Data model

Core tables:

- `users`: id, email, password_hash, name, locale, timezone, theme, ground, created_at
- `households`: id, name, created_at
- `memberships`: user_id, household_id
- `invites`: id, household_id, token_hash, created_by, expires_at, revoked_at, accepted_at
- `books`: id, household_id, owner_id, visibility, kind (`time` \| `topic` \| `notes`), title, cover, created_at
- `book_pages`: id, book_id, title, body, page_date, sort
- `notes`: id, book_id, title, doc_json, updated_at
- `events`: id, household_id, owner_id, visibility, book_id nullable, title, starts_at, ends_at, all_day, location, notes
- `ical_sources`: id, household_id, owner_id, visibility, name, url, last_fetched_at, last_error
- `ical_events`: id, source_id, uid, recurrence_id, title, starts_at, ends_at, all_day, raw
- `boards`: id, household_id, owner_id, visibility, title
- `board_items`: id, board_id, kind (`image` \| `quote` \| `goal` \| `color`), payload_json, x, y, w, h, z
- `files`: id, household_id, owner_id, mime, byte_size, bytes, created_at

`kind = notes` books are notebooks on the notes shelf. `time` and `topic` books sit on the agenda shelf.

Search reads titles and plain text extracted from notes, events, books, and board items, scoped by the same visibility rules.

## Images

The database stores file metadata and bytes. Upload rejects files over 2 MB and MIME types outside `image/jpeg`, `image/png`, `image/webp`, `image/gif`.

Rich-text notes and vision boards reference `files.id`. A file is readable when the member can read the note or board that references it.

## Calendar and iCal

Views: day, week, month. Week starts on Monday.

Own events are single events. They may belong to a book or stand on the calendar alone.

iCal:

- a member adds a name and an `https` or `webcal` URL; `webcal` is fetched as `https`
- the server fetches, parses, and stores instances
- recurrences from the feed are expanded for the visible range
- refresh runs when a member opens the calendar and at least 15 minutes have passed, and through a manual refresh action
- a failed fetch stores `last_error` and keeps the last good events

The dashboard shows today's own events and today's subscribed events.

## Agenda shelf

The shelf shows books as a row of covers on glass.

- Time book: pages by date, linked events, daily notes
- Topic book: named pages, linked events, free notes

A member can create, rename, open, and delete books they are allowed to edit. Household books appear for every member. Private books appear only for the owner.

## Notes shelf

Notebooks with a rich-text editor. A note has a title and a document. Members can create, edit, search, and delete notes they are allowed to edit. Images in a note use the files module.

## Vision boards

A board is a free canvas. Items: image, quote, goal, colour block. Members drag, resize, and layer items. Board visibility follows the same private / household rule.

## Dashboard

The signed-in home shows:

- greeting and date
- today's events
- open goals from vision boards the member can see
- recent notes
- a short strip of agenda books

Empty modules show an icon, a short line, and the action that creates the first item.

## Search

One search field in the shell finds books, notes, events, and boards the member can see. Results open the item.

## UI

Follow [DESIGN.md](../../../DESIGN.md).

- Desktop: icon rail on the left
- Phone: icon bar at the bottom
- Themes: light, dark, or system
- Landing, setup, login, invite: trilingual, same glass

## PWA

- Name and short name: `zplaner`
- Display: `standalone`
- Manifest, icons, theme colour, apple touch icon
- Service worker caches the shell assets needed for install
- Data requests need the network
- HTTPS on Vercel; localhost is enough for local install tests

## Settings

Each account stores locale, theme, ground, and timezone. Default timezone for a new account is `DEFAULT_TIMEZONE`, falling back to `Europe/Berlin`.

## Error handling

- Missing session redirects to login, except landing, setup, login, and invite
- Private records of another member return not found
- Invalid iCal URL or fetch failure stays on the source row
- Upload over limit returns a field error
- Setup after the first user returns not found

## Testing

- Unit: locale resolution, visibility checks, iCal parse and recurrence expansion, upload limits
- Database: private rows stay hidden from other members; household rows are visible
- End to end: setup, login, language switch, create a book, a note, a board, open calendar, read the web manifest

## Self-host

Required environment: `DATABASE_URL`, `AUTH_SECRET`, `APP_URL`, `DEFAULT_TIMEZONE`.

README describes fork, Neon or other Postgres, Vercel variables, deploy, setup.

## Git

- Foundation commit on `main`
- `dev` branches from that commit
- Feature branches start from `dev` and merge to `dev`
- Commits use the machine git identity, with no AI co-author

## Success

The MVP is done when a fork with Postgres can run the flows in **Scope of the first usable MVP** on localhost, and the same environment variables are enough for a Vercel deploy.
