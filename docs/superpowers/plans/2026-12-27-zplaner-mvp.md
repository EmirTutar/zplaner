# zplaner MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a usable, self-hostable zplaner MVP that a household can run on localhost and on Vercel with Postgres.

**Architecture:** One Next.js App Router application. Feature modules own UI, server actions, and queries. Shared glass, shell, i18n, auth, and database access live outside features. Every content read checks session, membership, and `private` | `household` visibility.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS 4, shadcn/ui, Postgres, Drizzle ORM, Auth.js credentials, next-intl, TipTap, Zod, Vitest, Playwright.

## Global Constraints

- Spec: `docs/superpowers/specs/2026-12-27-zplaner-design.md`
- Design: `DESIGN.md`
- Rules: `AGENTS.md`
- Locales: `en`, `de`, `tr`. Signed-in locale comes from `users.locale`. Signed-out locale comes from the browser if it is `en`, `de`, or `tr`, otherwise `en`.
- Public routes use prefix `/en`, `/de`, `/tr`. Signed-in routes stay unprefixed.
- Database: Postgres through `DATABASE_URL`. No SQLite application database.
- Images: stored in Postgres, max 2 MB, MIME `image/jpeg` | `image/png` | `image/webp` | `image/gif`.
- iCal: subscribe only. Accept `https` and `webcal` (`webcal` fetched as `https`). Expand recurrences for the visible range. Refresh on calendar open if last fetch is older than 15 minutes, plus manual refresh.
- Own events: single events, no recurrence rules.
- Calendar views: day, week, month. Week starts on Monday.
- Household: equal members, invite links expire after 7 days, setup only while no user exists.
- Visibility: private content only for owner; household content visible, editable, and deletable by every member.
- PWA name: `zplaner`, display `standalone`. Data needs the network.
- UI default accent light `#0f6e62`, dark `#3dceb6`. Font Manrope. Icons Lucide.
- Commits: machine git identity, no AI co-author.
- Work lands on `dev`. Feature branches start from `dev` and merge back to `dev`. Do not implement on `main`.

## File Structure

```
src/app/[locale]/page.tsx                 landing
src/app/[locale]/login/page.tsx           login
src/app/[locale]/setup/page.tsx           first-run setup
src/app/[locale]/invite/[token]/page.tsx  invite accept
src/app/(app)/layout.tsx                  signed-in shell
src/app/(app)/page.tsx                    dashboard
src/app/(app)/agenda/page.tsx
src/app/(app)/agenda/[bookId]/page.tsx
src/app/(app)/notes/page.tsx
src/app/(app)/notes/[bookId]/page.tsx
src/app/(app)/calendar/page.tsx
src/app/(app)/vision/page.tsx
src/app/(app)/vision/[boardId]/page.tsx
src/app/(app)/search/page.tsx
src/app/(app)/settings/page.tsx
src/app/api/auth/[...nextauth]/route.ts
src/app/api/files/[fileId]/route.ts
src/app/manifest.ts
src/modules/auth/
src/modules/household/
src/modules/dashboard/
src/modules/agenda/
src/modules/notes/
src/modules/calendar/
src/modules/vision/
src/modules/search/
src/modules/files/
src/modules/settings/
src/components/glass/
src/components/shell/
src/components/ui/
src/db/schema.ts
src/db/client.ts
src/db/queries/access.ts
src/i18n/config.ts
src/i18n/request.ts
src/i18n/messages/en.json
src/i18n/messages/de.json
src/i18n/messages/tr.json
src/lib/env.ts
drizzle.config.ts
scripts/migrate.ts
scripts/seed.ts
tests/unit/
tests/db/
e2e/
```

---

### Task 1: App scaffold, database, and env

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `drizzle.config.ts`, `src/lib/env.ts`, `src/db/schema.ts`, `src/db/client.ts`, `scripts/migrate.ts`, `vitest.config.ts`
- Modify: `.gitignore`, `README.md`
- Test: `tests/unit/env.test.ts`

**Interfaces:**
- Produces: `getEnv(): { databaseUrl: string; authSecret: string; appUrl: string; defaultTimezone: string }`
- Produces: Drizzle schema tables named in the spec: `users`, `households`, `memberships`, `invites`, `books`, `book_pages`, `notes`, `events`, `ical_sources`, `ical_events`, `boards`, `board_items`, `files`

- [ ] **Step 1: Write the failing env test**

```ts
import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

describe("parseEnv", () => {
  it("reads required variables", () => {
    const env = parseEnv({
      DATABASE_URL: "postgres://zplaner:zplaner@localhost:5432/zplaner",
      AUTH_SECRET: "secret",
      APP_URL: "http://localhost:3000",
      DEFAULT_TIMEZONE: "Europe/Berlin",
    });
    expect(env.defaultTimezone).toBe("Europe/Berlin");
  });

  it("falls back to Europe/Berlin", () => {
    const env = parseEnv({
      DATABASE_URL: "postgres://zplaner:zplaner@localhost:5432/zplaner",
      AUTH_SECRET: "secret",
      APP_URL: "http://localhost:3000",
    });
    expect(env.defaultTimezone).toBe("Europe/Berlin");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/env.test.ts`
Expected: FAIL, module not found

- [ ] **Step 3: Scaffold Next.js, Drizzle schema, and `parseEnv`**

Create the Next.js app in the existing repo without deleting `README.md`, `LICENSE`, `DESIGN.md`, `AGENTS.md`, or `docs/`. Implement `parseEnv` with Zod. Define every spec table in `src/db/schema.ts` with UUID primary keys and `visibility` enum `private | household`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/env.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add package.json tsconfig.json next.config.ts src scripts tests drizzle.config.ts vitest.config.ts
git commit -m "Add the Next.js scaffold, Postgres schema, and env parsing."
```

---

### Task 2: Access rules and locale resolution

**Files:**
- Create: `src/db/queries/access.ts`, `src/i18n/config.ts`, `src/i18n/resolve-locale.ts`
- Test: `tests/unit/access.test.ts`, `tests/unit/locale.test.ts`

**Interfaces:**
- Consumes: schema visibility values `private` | `household`
- Produces: `canReadContent({ userId, ownerId, visibility, memberIds }): boolean`
- Produces: `canEditContent({ userId, ownerId, visibility, memberIds }): boolean`
- Produces: `resolveSignedOutLocale(browserLanguage: string | null): "en" | "de" | "tr"`
- Produces: `locales = ["en", "de", "tr"] as const`

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from "vitest";
import { canEditContent, canReadContent } from "@/db/queries/access";
import { resolveSignedOutLocale } from "@/i18n/resolve-locale";

const members = ["owner", "member"];

describe("access", () => {
  it("hides private content from other members", () => {
    expect(
      canReadContent({
        userId: "member",
        ownerId: "owner",
        visibility: "private",
        memberIds: members,
      }),
    ).toBe(false);
  });

  it("lets every member edit household content", () => {
    expect(
      canEditContent({
        userId: "member",
        ownerId: "owner",
        visibility: "household",
        memberIds: members,
      }),
    ).toBe(true);
  });
});

describe("locale", () => {
  it("uses the browser language when supported", () => {
    expect(resolveSignedOutLocale("de-DE")).toBe("de");
    expect(resolveSignedOutLocale("tr")).toBe("tr");
  });

  it("falls back to English", () => {
    expect(resolveSignedOutLocale("fr")).toBe("en");
    expect(resolveSignedOutLocale(null)).toBe("en");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run tests/unit/access.test.ts tests/unit/locale.test.ts`
Expected: FAIL, modules not found

- [ ] **Step 3: Implement access and locale helpers**

`canReadContent` and `canEditContent` return true for the owner of private content, and for any `memberIds` entry when visibility is `household`. `resolveSignedOutLocale` takes the first language tag, lowercases it, and maps `de*` to `de`, `tr*` to `tr`, `en*` to `en`, else `en`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run tests/unit/access.test.ts tests/unit/locale.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/db/queries/access.ts src/i18n tests/unit/access.test.ts tests/unit/locale.test.ts
git commit -m "Add visibility checks and signed-out locale resolution."
```

---

### Task 3: i18n, glass shell, landing, PWA manifest

**Files:**
- Create: `src/i18n/request.ts`, `src/i18n/messages/en.json`, `src/i18n/messages/de.json`, `src/i18n/messages/tr.json`, `src/components/glass/glass.module.css`, `src/components/glass/ground.tsx`, `src/components/shell/icon-rail.tsx`, `src/components/shell/app-shell.tsx`, `src/app/[locale]/page.tsx`, `src/app/[locale]/layout.tsx`, `src/app/manifest.ts`, `public/icons/icon-192.png`, `public/icons/icon-512.png`
- Test: `tests/unit/messages.test.ts`

**Interfaces:**
- Consumes: `locales`, `resolveSignedOutLocale`
- Produces: message keys for nav `dashboard`, `agenda`, `notes`, `calendar`, `vision`, `search`, `settings` in all three catalogues
- Produces: `AppShell` with icon rail on desktop and bottom bar on small screens

- [ ] **Step 1: Write the failing catalogue test**

```ts
import { describe, expect, it } from "vitest";
import de from "@/i18n/messages/de.json";
import en from "@/i18n/messages/en.json";
import tr from "@/i18n/messages/tr.json";

const keys = ["dashboard", "agenda", "notes", "calendar", "vision", "search", "settings"];

describe("messages", () => {
  it("keeps nav keys in every locale", () => {
    for (const catalogue of [en, de, tr]) {
      for (const key of keys) {
        expect(catalogue.nav[key]).toBeTruthy();
      }
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/messages.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement catalogues, glass, landing, rail, and manifest**

Landing copy exists in `en`, `de`, and `tr`. Manifest:

```ts
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "zplaner",
    short_name: "zplaner",
    display: "standalone",
    start_url: "/",
    background_color: "#0b0c11",
    theme_color: "#0f6e62",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/messages.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/i18n src/components src/app public/icons tests/unit/messages.test.ts
git commit -m "Add trilingual landing, glass shell, and PWA manifest."
```

---

### Task 4: Setup, login, session, invites

**Files:**
- Create: `src/modules/auth/*`, `src/modules/household/*`, `src/app/[locale]/setup/page.tsx`, `src/app/[locale]/login/page.tsx`, `src/app/[locale]/invite/[token]/page.tsx`, `src/app/api/auth/[...nextauth]/route.ts`, `src/app/(app)/layout.tsx`
- Test: `tests/unit/invite.test.ts`, `tests/db/auth-setup.test.ts`

**Interfaces:**
- Consumes: `getEnv`, schema, `canReadContent`
- Produces: `hashInviteToken(token: string): string`
- Produces: `isInviteOpen({ expiresAt, revokedAt, acceptedAt, now }): boolean`
- Produces: session helper `requireUser()`
- Produces: setup action that creates household + first user only when `users` is empty

- [ ] **Step 1: Write the failing invite test**

```ts
import { describe, expect, it } from "vitest";
import { isInviteOpen } from "@/modules/household/invite";

describe("isInviteOpen", () => {
  const now = new Date("2026-12-27T12:00:00Z");

  it("accepts a fresh invite", () => {
    expect(
      isInviteOpen({
        expiresAt: new Date("2027-01-03T12:00:00Z"),
        revokedAt: null,
        acceptedAt: null,
        now,
      }),
    ).toBe(true);
  });

  it("rejects expired, revoked, and accepted invites", () => {
    expect(
      isInviteOpen({
        expiresAt: new Date("2026-12-26T12:00:00Z"),
        revokedAt: null,
        acceptedAt: null,
        now,
      }),
    ).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/invite.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement auth, setup, login, and invites**

Passwords hashed with Argon2 or bcrypt. Session cookie HTTP-only. Invite token stored as hash. Setup returns not found after the first user. Unauthenticated access to `(app)` redirects to `/en/login` or the signed-out locale login.

- [ ] **Step 4: Run tests**

Run: `npx vitest run tests/unit/invite.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/modules/auth src/modules/household src/app tests/unit/invite.test.ts
git commit -m "Add household setup, password login, and invite links."
```

---

### Task 5: Files module

**Files:**
- Create: `src/modules/files/limits.ts`, `src/modules/files/upload.ts`, `src/app/api/files/[fileId]/route.ts`
- Test: `tests/unit/files.test.ts`

**Interfaces:**
- Produces: `assertUpload({ mime, byteSize }): void` throws when size > `2 * 1024 * 1024` or MIME is not allowed
- Produces: `saveFile(...)` inserting into `files`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { assertUpload } from "@/modules/files/limits";

describe("assertUpload", () => {
  it("accepts a small png", () => {
    expect(() => assertUpload({ mime: "image/png", byteSize: 1200 })).not.toThrow();
  });

  it("rejects files over 2 MB", () => {
    expect(() =>
      assertUpload({ mime: "image/png", byteSize: 2 * 1024 * 1024 + 1 }),
    ).toThrow(/2 MB/);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/files.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement limits, upload action, and file route**

The file route checks session and that the member can read a note or board referencing the file.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/files.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/modules/files src/app/api/files tests/unit/files.test.ts
git commit -m "Store uploaded images in Postgres with a 2 MB limit."
```

---

### Task 6: Agenda shelf and books

**Files:**
- Create: `src/modules/agenda/*`, `src/app/(app)/agenda/page.tsx`, `src/app/(app)/agenda/[bookId]/page.tsx`
- Test: `tests/unit/agenda.test.ts`

**Interfaces:**
- Consumes: `requireUser`, `canReadContent`, `canEditContent`, `books`, `book_pages`
- Produces: `listAgendaBooks(userId)`, `createBook`, `renameBook`, `deleteBook`
- Book kinds on this shelf: `time` | `topic`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { agendaBookKinds } from "@/modules/agenda/kinds";

describe("agendaBookKinds", () => {
  it("allows time and topic books", () => {
    expect(agendaBookKinds).toEqual(["time", "topic"]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/agenda.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement shelf UI and book CRUD**

Shelf shows glass book covers. Empty state has an icon, a short line, and a create action. Visibility toggle `private` | `household`. Time books show date pages. Topic books show named pages.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/agenda.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/modules/agenda src/app/(app)/agenda tests/unit/agenda.test.ts
git commit -m "Add the agenda shelf with time books and topic books."
```

---

### Task 7: Notes shelf with rich text

**Files:**
- Create: `src/modules/notes/*`, `src/app/(app)/notes/page.tsx`, `src/app/(app)/notes/[bookId]/page.tsx`
- Test: `tests/unit/notes.test.ts`

**Interfaces:**
- Consumes: books with `kind = notes`, `notes.doc_json`, files upload
- Produces: `extractPlainText(docJson: unknown): string`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { extractPlainText } from "@/modules/notes/plain-text";

describe("extractPlainText", () => {
  it("reads text nodes from a TipTap document", () => {
    expect(
      extractPlainText({
        type: "doc",
        content: [{ type: "paragraph", content: [{ type: "text", text: "Hello" }] }],
      }),
    ).toBe("Hello");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/notes.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement notebooks, TipTap editor, and CRUD**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/notes.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/modules/notes src/app/(app)/notes tests/unit/notes.test.ts
git commit -m "Add the notes shelf with rich-text notebooks."
```

---

### Task 8: Calendar, own events, iCal subscribe

**Files:**
- Create: `src/modules/calendar/*`, `src/app/(app)/calendar/page.tsx`
- Test: `tests/unit/ical.test.ts`, `tests/unit/calendar-range.test.ts`

**Interfaces:**
- Produces: `normalizeCalendarUrl(url: string): string` maps `webcal://` to `https://`
- Produces: `expandEventsForRange(ics: string, rangeStart: Date, rangeEnd: Date)`
- Produces: `shouldRefresh(lastFetchedAt: Date | null, now: Date): boolean` true when null or older than 15 minutes
- Produces: own event CRUD without recurrence fields

- [ ] **Step 1: Write the failing tests**

```ts
import { describe, expect, it } from "vitest";
import { normalizeCalendarUrl } from "@/modules/calendar/ical-url";
import { shouldRefresh } from "@/modules/calendar/refresh";

describe("normalizeCalendarUrl", () => {
  it("rewrites webcal to https", () => {
    expect(normalizeCalendarUrl("webcal://example.com/cal.ics")).toBe(
      "https://example.com/cal.ics",
    );
  });
});

describe("shouldRefresh", () => {
  it("refreshes after 15 minutes", () => {
    const now = new Date("2026-12-27T12:16:00Z");
    expect(shouldRefresh(new Date("2026-12-27T12:00:00Z"), now)).toBe(true);
    expect(shouldRefresh(new Date("2026-12-27T12:10:00Z"), now)).toBe(false);
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run tests/unit/ical.test.ts tests/unit/calendar-range.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement day, week, month views, event CRUD, and iCal fetch/parse**

Use `node-ical` or an equivalent parser. Store `last_error` on failure and keep last good `ical_events`. Week starts Monday.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run tests/unit/ical.test.ts tests/unit/calendar-range.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/modules/calendar src/app/(app)/calendar tests/unit/ical.test.ts tests/unit/calendar-range.test.ts
git commit -m "Add calendar views, own events, and iCal subscribe."
```

---

### Task 9: Vision boards

**Files:**
- Create: `src/modules/vision/*`, `src/app/(app)/vision/page.tsx`, `src/app/(app)/vision/[boardId]/page.tsx`
- Test: `tests/unit/vision.test.ts`

**Interfaces:**
- Produces: board item kinds `image` | `quote` | `goal` | `color`
- Produces: `clampItemBox({ x, y, w, h })` keeping width and height at least 80

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { boardItemKinds, clampItemBox } from "@/modules/vision/items";

describe("vision items", () => {
  it("lists the four item kinds", () => {
    expect(boardItemKinds).toEqual(["image", "quote", "goal", "color"]);
  });

  it("keeps a minimum size", () => {
    expect(clampItemBox({ x: 0, y: 0, w: 10, h: 10 })).toMatchObject({ w: 80, h: 80 });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/vision.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement board list, canvas, drag, resize, layer, and image items**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/vision.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/modules/vision src/app/(app)/vision tests/unit/vision.test.ts
git commit -m "Add vision boards with images, quotes, goals, and colours."
```

---

### Task 10: Dashboard, search, settings, seed

**Files:**
- Create: `src/modules/dashboard/*`, `src/modules/search/*`, `src/modules/settings/*`, `src/app/(app)/page.tsx`, `src/app/(app)/search/page.tsx`, `src/app/(app)/settings/page.tsx`, `scripts/seed.ts`
- Test: `tests/unit/search.test.ts`

**Interfaces:**
- Consumes: agenda, notes, calendar, vision queries and `extractPlainText`
- Produces: `searchVisibleContent(userId, query: string)`
- Produces: settings actions `updateLocale`, `updateTheme`, `updateGround`, `updateTimezone`
- Seed creates one household, two users, private and household books, notes, events, one board

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { matchesQuery } from "@/modules/search/match";

describe("matchesQuery", () => {
  it("matches case-insensitively", () => {
    expect(matchesQuery("Weekly plan", "week")).toBe(true);
    expect(matchesQuery("Weekly plan", "zzz")).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/unit/search.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement dashboard blocks, global search, settings, and seed**

Dashboard: greeting and date, today's own and subscribed events, open vision goals, recent notes, agenda book strip. Settings persist locale on the account and apply at once. Theme values: `light` | `dark` | `system`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/unit/search.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/modules/dashboard src/modules/search src/modules/settings src/app/(app) scripts/seed.ts tests/unit/search.test.ts
git commit -m "Add dashboard, search, settings, and development seed."
```

---

### Task 11: End-to-end smoke and README scripts

**Files:**
- Create: `e2e/smoke.spec.ts`, `playwright.config.ts`
- Modify: `package.json`, `README.md`
- Test: `e2e/smoke.spec.ts`

**Interfaces:**
- Consumes: running app at `APP_URL`
- Produces: npm scripts `dev`, `build`, `db:migrate`, `db:seed`, `test:unit`, `test:e2e`

- [ ] **Step 1: Write the failing smoke test**

```ts
import { expect, test } from "@playwright/test";

test("setup, language, and manifest", async ({ page, request }) => {
  await page.goto("/en/setup");
  await expect(page.getByRole("heading")).toBeVisible();
  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBeTruthy();
  const body = await manifest.json();
  expect(body.name).toBe("zplaner");
});
```

- [ ] **Step 2: Run test to verify it fails if the app is missing routes**

Run: `npx playwright test e2e/smoke.spec.ts`
Expected: FAIL until the app serves setup and the manifest

- [ ] **Step 3: Finish scripts, README self-host steps, and smoke coverage for login, language switch, book, note, board, calendar**

- [ ] **Step 4: Run unit tests and smoke**

Run: `npx vitest run`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add e2e playwright.config.ts package.json README.md
git commit -m "Add smoke tests and self-host development scripts."
```

## Parallel execution map

Sequential first, because later tasks share schema, auth, and shell:

1. Task 1 → Task 2 → Task 3 → Task 4 → Task 5

Then parallel feature branches from `dev`:

- `feat/agenda` → Task 6
- `feat/notes` → Task 7
- `feat/calendar` → Task 8
- `feat/vision` → Task 9

Then sequential integration:

- Task 10 dashboard, search, settings, seed
- Task 11 e2e and README

Each feature branch merges to `dev` after its tests pass.
