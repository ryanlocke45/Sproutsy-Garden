# Stage 1: Foundation and Watering — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first usable version of the plant app. A household shares one garden on an iPhone and a Pixel: plants are added by hand with a photo and organised into categories (rooms), they get a watering schedule, Home lists what needs checking today, and one reminder a day says "check the soil". Everything works offline.

**Architecture:** This is SpendFolio's architecture in a new repository: React + TypeScript, built with Vite and wrapped by Capacitor for Android and iOS, with Supabase behind it (Postgres with row-level security, Auth, a private Storage bucket, Realtime). The phone keeps a full copy of the household's garden in IndexedDB. Every change is written there first and then queued in an outbox that syncs when online. Pure date, schedule and age rules live in small, well-tested modules that the screens and the reminder planner share.

**Tech Stack:** React 18, TypeScript 5.9, Vite 6, Tailwind 3, Vitest 4, Playwright 1.65, Capacitor 8 (`@capacitor/core`, `/android`, `/ios`, `/cli`, `@capacitor/local-notifications`), `@supabase/supabase-js` 2, `lucide-react` icons, and `fake-indexeddb` (tests only). Versions match SpendFolio's `package.json` (`/home/user/spendfolio/package.json`).

**Spec:** `docs/superpowers/specs/2026-12-04-plant-app-design.md` (approved 2026-12-04). Read §5.1–5.7, §5.9 and §6 stage 1 before starting.

**Reference code:** SpendFolio at `/home/user/spendfolio` is the owner's own app with the same stack. Read it for patterns, but **never modify it**. Useful files are `supabase/migrations/20261023112507_add_household_sharing.sql` and `20261023113546_household_limit_four_and_join_hardening.sql` (invites, join, limit of 4), `src/lib/useLiveHousehold.ts` (realtime refresh), `src/lib/idb.ts` and `src/lib/syncQueue.ts` (outbox, held changes), and `tests/db/pg.ts` (local-database test helper).

## Global Constraints

- **The repository is `/home/user/plant-app`.** Work on branch `stage-1`. Nothing is deployed to a hosted Supabase project, and nothing is uploaded to a store, without the owner's explicit go-ahead.
- **Platforms:** Android (Pixel) and iOS (iPhone) from one codebase, plus tablets and the web (owner standards, 2026-12-04, ruling R13). Every screen must work at 360 px and 430 px (phones) and 640–1024 px (tablets) widths, in portrait and landscape, with safe areas respected on all sides; wide screens use a centred content column. E2E projects: `pixel`, `iphone`, `tablet` (Galaxy Tab S9), `pixel-landscape`.
- **Project standards:** `CLAUDE.md` and `docs/` (testing, security, architecture, release checklist, known issues, decisions) bind every task; each task's report uses the ten milestone headings in `CLAUDE.md`.
- **Offline:** browsing, adding and editing plants, logging waterings, snoozing, skipping and taking photos all work with no connection. Anything that can't work offline says so on screen.
- **Never lose data:** no change is silently dropped. A change refused 5 times is **held** on the device with a visible notice and Try again / Discard. Deleting anything asks for confirmation first.
- **Privacy:** no analytics or tracking code. No personal data (names, emails, plant notes) in `console` logs.
- **Dates:** a "day" is the phone's local calendar date, stored as `YYYY-MM-DD` text. Never compare `Date` objects for days.
- **Photos:** resized to **2000 px** on the long edge, JPEG quality **0.85**. A **480 px** thumbnail is made too.
- **Reminder wording** (exact): one plant: `It's time to check your {name}! Feel the soil before watering.` Several: `{n} plants are ready for a check. Feel the soil before watering.` Never "water now".
- **Household:** invite codes of 8 characters, shown `XXXX-XXXX`, valid **7 days**. At most **4** people per household. The whole garden is shared, and each entry records who made it.
- **Default watering frequency:** 7 days. The allowed range is 1–365 days.
- **Default reminder time:** 09:00. At most one notification per person per day.
- **Default categories:** Living Room, Kitchen, Bedroom, Bathroom, Office (indoor); Outdoor Garden, Greenhouse (outdoor).
- **Copy:** calm and friendly, English only. All strings live in `src/copy.ts` so other languages can be added later.
- **Camera and security match SpendFolio** (owner request, 2026-12-04). See Tasks 6, 9 and 14; the reference files are named there.
- **New dependencies:** only those listed in Tech Stack. Anything else must be raised with the owner first.
- **App name and id:** the owner named the app **Sproutsy Garden** (2026-12-04). App id `com.sproutsygarden.app`.

## Review Focus

1. **Midnight and daylight-saving changes.** The due/late state, "Day N" and reminder days must not move by a day around DST (America/Toronto, 2027-03-14 and 2027-11-07) or just after midnight. → tests in Task 3.
2. **Two people acting on the same plant while offline** (both water, or one waters and the other skips). Both entries are kept, the latest date decides the next check, and a retried send never duplicates an entry. → tests in Task 5.
3. **A big garden** (50, 100, 250 and 500 plants, with photos; owner standards 2026-12-04). My Garden and Home must stay smooth: only thumbnails in lists, images loaded lazily, no full-size downloads while scrolling. → test in Task 10.
4. **Deleting while uploads are pending.** Deleting a plant whose photo upload is still queued must drop the queued upload and its row, remove the cached image, and leave no stray file in storage. Deleting a category must move its plants, never delete them. → tests in Task 5 and Task 8.
5. **iPhone photos:** very large images (48 MP) and photos with a rotation flag (EXIF orientation 6) must come out upright and resized without crashing. → test in Task 9.

---

## File structure

```
plant-app/
  package.json, vite.config.ts, vitest.config.ts, tsconfig*.json, tailwind.config.js, postcss.config.js,
  eslint.config.js, index.html, capacitor.config.ts, playwright.config.ts, .nvmrc (22)
  supabase/config.toml
  supabase/migrations/20261205000100_households.sql      households, members, invites, household functions
  supabase/migrations/20261205000200_garden.sql          categories, plants, care_events, plant_photos, storage, realtime
  src/main.tsx, src/App.tsx                               boot, auth gate, tab shell
  src/copy.ts                                             every user-facing string
  src/theme/tokens.css                                    colours, radii, type (from the approved mockups)
  src/ui/                                                 Button, Card, Sheet, TabBar, PlantImage, ConfirmHold, EmptyState
  src/lib/dates.ts                                        local-day arithmetic
  src/lib/schedule.ts                                     next check, due/late/snoozed
  src/lib/age.ts                                          "Day 16", "4 months", "about 2 years"
  src/lib/reminders.ts                                    plan + schedule local notifications
  src/lib/photos.ts                                       resize, thumbnail, orientation
  src/lib/types.ts                                        shared domain types
  src/lib/supabase.ts                                     client
  src/lib/auth.tsx                                        AuthProvider: session + household
  src/lib/household.ts                                    invite / join / leave / remove / rename calls
  src/lib/local/db.ts                                     IndexedDB stores
  src/lib/local/outbox.ts                                 queued writes, held changes
  src/lib/local/sync.ts                                   push outbox, pull household, realtime
  src/lib/garden.tsx                                      GardenProvider: data + actions for screens
  src/data/species.ts                                     starter species list (names + browse groups)
  src/screens/                                            SignIn, Home, Garden, AddPlant, PlantProfile, Calendar,
                                                          Profile, HouseholdScreen, CategoriesScreen, HeldChanges
  tests/unit/*.test.ts                                    Vitest (node + fake-indexeddb)
  tests/db/*.test.ts, tests/db/pg.ts                      against the local Supabase stack
  tests/e2e/*.spec.ts                                     Playwright, phone profiles, local stack
```

---

### Task 1: Design mockups and tokens (owner approval gate)

**Files:**
- Create: `design/mockups.html` (one self-contained page)
- Create later, after approval: `src/theme/tokens.css` (in Task 2)

**Interfaces:**
- Produces: the approved visual direction: colour tokens (`--leaf-900…--leaf-50`, `--cream`, `--paper`, `--earth`, `--clay`, `--ink`, `--muted`, `--attention`), radii, type scale and font choice. Tasks 6–13 build to it.

- [ ] **Step 1:** Load the `frontend-design` skill. Build `design/mockups.html` with phone-sized (390×844) frames for: **Home** (§5.4 sketch, two rooms, a late plant, the attention and coming-up strip), **My Garden** grid and list (§5.5 card fields), **Plant profile** (§5.7 header and the watering section), **Add plant** (search, browse groups, photo, category), and the **Later** sheet (Snooze / Skip). Use the spec's direction: natural greens, warm whites, earthy accents, big photos, rounded cards, minimal clutter. Use real-looking placeholder plant photos from Wikimedia Commons (CC0/CC-BY, credited in a footer).
- [ ] **Step 2:** Publish it as a private artifact and send the owner the link. Ask: "Does this look and feel right?" **Stop until the owner approves.** Apply the changes they ask for and republish.
- [ ] **Step 3: Commit**

```bash
git add design/mockups.html && git commit -m "design: stage 1 mockups approved by owner"
```

### Task 2: Project scaffold

**Files:**
- Create: `package.json`, `vite.config.ts`, `vitest.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `tailwind.config.js`, `postcss.config.js`, `eslint.config.js`, `index.html`, `.nvmrc`, `.gitignore`, `src/main.tsx`, `src/App.tsx`, `src/theme/tokens.css`, `src/copy.ts`, `tests/unit/smoke.test.ts`

**Interfaces:**
- Produces: the `@/` → `src/` import alias. npm scripts `dev`, `build`, `typecheck`, `lint`, `test` (unit: `tests/unit`), `test:db` (`tests/db`, serial, needs `QA_DB_URL`), `test:e2e` (Playwright). Tailwind colours mapped to the CSS tokens (`bg-paper`, `text-ink`, `bg-leaf-700`, …).

- [ ] **Step 1: Write the failing test** `tests/unit/smoke.test.ts`: `import { copy } from '@/copy'` and assert `copy.app.name === 'Sproutsy Garden'`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (no project yet).
- [ ] **Step 3:** Scaffold with SpendFolio's versions (React 18.3, Vite 6.4, Tailwind 3.4, TypeScript 5.9, Vitest 4.1, ESLint 10). Copy the shape of SpendFolio's `vite.config.ts` aliases and `vitest.config.ts` (env `VITE_SUPABASE_URL=http://localhost:54321`, `VITE_SUPABASE_ANON_KEY=test-anon-key`), without its PWA plugin. Turn on `strict` TypeScript. Fill `tokens.css` from the approved mockups. `src/copy.ts` exports `copy` as a nested `as const` object, starting with `app.name: 'Sproutsy Garden'`.
- [ ] **Step 4:** Run `npm test && npm run typecheck && npm run lint && npm run build`. Expected: all pass.
- [ ] **Step 5: Commit** `chore: scaffold app (React, Vite, Tailwind, Vitest)`

### Task 3: Dates, schedule and age rules

**Files:**
- Create: `src/lib/types.ts`, `src/lib/dates.ts`, `src/lib/schedule.ts`, `src/lib/age.ts`
- Test: `tests/unit/dates.test.ts`, `tests/unit/schedule.test.ts`, `tests/unit/age.test.ts`

**Interfaces:**
- Produces (`types.ts`):
  ```ts
  type Day = string; // 'YYYY-MM-DD', local calendar day
  type Precision = 'day' | 'month' | 'year';
  type Category = { id: string; householdId: string; name: string; isOutdoor: boolean; position: number };
  type Plant = { id: string; householdId: string; categoryId: string; speciesId: string | null; customSpecies: string | null;
    nickname: string | null; acquiredOn: Day; acquiredPrecision: Precision; waterEveryDays: number;
    snoozedUntil: Day | null; notes: string; coverPhotoId: string | null; archivedAt: string | null;
    createdBy: string; createdAt: string; updatedAt: string };
  type CareEvent = { id: string; householdId: string; plantId: string; kind: 'watered' | 'skipped'; occurredOn: Day;
    note: string | null; createdBy: string; createdAt: string };
  type PlantPhoto = { id: string; householdId: string; plantId: string; path: string; thumbPath: string;
    takenAt: string; caption: string | null; createdBy: string; createdAt: string };
  type Member = { userId: string; displayName: string; role: 'owner' | 'member'; joinedAt: string };
  ```
- Produces (`dates.ts`): `today(now?: Date): Day`, `addDays(d: Day, n: number): Day`, `diffDays(from: Day, to: Day): number`, `dayOf(iso: string): Day` (local day of a timestamp).
- Produces (`schedule.ts`):
  ```ts
  type CheckState = 'late' | 'due' | 'snoozed' | 'upcoming';
  nextCheck(plant: Pick<Plant,'waterEveryDays'|'createdAt'>, events: CareEvent[]): Day
  checkStatus(plant: Plant, events: CareEvent[], on: Day): { nextCheck: Day; state: CheckState; daysLate: number }
  isDueOn(plant: Plant, events: CareEvent[], on: Day): boolean
  snoozeUntil(on: Day): Day   // always on + 1
  ```
- Produces (`age.ts`): `ageLabel(acquiredOn: Day, precision: Precision, on: Day): { label: string; days: number | null; before: boolean }`

Rules (from spec §5.9 and §5.8):
- The anchor is the latest `occurredOn` among the plant's `watered` and `skipped` events. `nextCheck = anchor + waterEveryDays`. With no events, `nextCheck = dayOf(createdAt)`, so the plant is due the day it's added.
- `due` when `nextCheck == on`; `late` when `nextCheck < on` (`daysLate = diffDays(nextCheck, on)`); `upcoming` when `nextCheck > on`. If `snoozedUntil > on`, the state is `snoozed`, whatever the date. Snooze never stacks: `snoozeUntil(on) = on + 1`. A snooze dated on or before `on` is ignored.
- Age: the acquisition day is **Day 1**, so `days = diffDays(acquiredOn, on) + 1` (Dec 4 → Dec 20 is **Day 17**; owner informed, see handoff). Under 90 days: `Day N`. From 90 days: completed calendar months, `4 months`. From 12 months: `1 year`, `1 year 3 months`, `2 years 1 month`. For `month` precision, measure from the 1st of the month; for `year` precision, from January 1. Approximate dates never show `Day N`: they show `about N months` / `about 1 year 2 months`, with a minimum of `about 1 month`, and `days: null`. If `on < acquiredOn`: `{ label: 'Before it joined your garden', before: true }`.

- [ ] **Step 1: Write the failing tests** (selection; add the obvious neighbours):
  ```ts
  // dates
  expect(addDays('2027-03-13', 1)).toBe('2027-03-14'); expect(addDays('2027-03-14', 1)).toBe('2027-03-15');
  expect(diffDays('2027-11-06', '2027-11-08')).toBe(2);
  // run the dates suite twice: TZ=America/Toronto and TZ=Pacific/Auckland (vitest `env` per file via `process.env.TZ` in a setup)
  expect(today(new Date(2027, 2, 14, 0, 30))).toBe('2027-03-14');
  // schedule
  const p = plant({ waterEveryDays: 7, createdAt: '2026-12-04T15:00:00' });
  expect(nextCheck(p, [])).toBe('2026-12-04');
  expect(nextCheck(p, [ev('watered','2026-12-04'), ev('skipped','2026-12-08')])).toBe('2026-12-15');
  expect(checkStatus(p, [ev('watered','2026-12-01')], '2026-12-10')).toEqual({ nextCheck: '2026-12-08', state: 'late', daysLate: 2 });
  expect(checkStatus({ ...p, snoozedUntil: '2026-12-11' }, [ev('watered','2026-12-01')], '2026-12-10').state).toBe('snoozed');
  expect(checkStatus({ ...p, snoozedUntil: '2026-12-10' }, [ev('watered','2026-12-01')], '2026-12-10').state).toBe('late');
  // age
  expect(ageLabel('2026-12-04', 'day', '2026-12-04').label).toBe('Day 1');
  expect(ageLabel('2026-12-04', 'day', '2026-12-20').label).toBe('Day 17');
  expect(ageLabel('2026-12-04', 'day', '2027-04-10').label).toBe('4 months');
  expect(ageLabel('2025-09-01', 'day', '2026-12-04').label).toBe('1 year 3 months');
  expect(ageLabel('2024-06-01', 'year', '2026-12-04').label).toBe('about 2 years 11 months');
  expect(ageLabel('2026-12-04', 'day', '2026-11-01')).toMatchObject({ before: true });
  ```
- [ ] **Step 2:** Run `npm test -- dates schedule age`. Expected: FAIL (modules missing).
- [ ] **Step 3:** Implement the three modules. For DST safety, do all day arithmetic by parsing `Day` into UTC midnight (`Date.UTC`) and formatting back. `today()` reads the local `getFullYear/getMonth/getDate`.
- [ ] **Step 4:** Run the same command. Expected: PASS in both time zones.
- [ ] **Step 5: Commit** `feat: day, schedule and age rules`

### Task 4: Database (local Supabase) with household sharing

**Files:**
- Create: `supabase/config.toml` (`npx supabase init`; project id `plant-app`), `supabase/migrations/20261205000100_households.sql`, `supabase/migrations/20261205000200_garden.sql`
- Test: `tests/db/pg.ts` (copy SpendFolio's helper, refusing non-local hosts), `tests/db/households.test.ts`, `tests/db/garden-rls.test.ts`

**Interfaces:**
- Produces tables:
  - `households(id uuid pk, name text ≤ 60, owner_id uuid → auth.users, dormant boolean default false, created_at)`
  - `household_members(household_id → households on delete cascade, user_id uuid UNIQUE → auth.users, role text in ('owner','member'), display_name text ≤ 40, joined_at)`. A user is in **one** active household at a time.
  - `household_invites(code text pk, household_id, created_by, created_at, expires_at default now()+'7 days', used_at, used_by, revoked_at)`
  - `join_attempts(user_id, attempted_at)` for rate limiting
  - `categories(id uuid pk, household_id, name text 1–40, is_outdoor boolean, position int, created_at, updated_at)`
  - `plants(id uuid pk, household_id, category_id → categories, species_id text, custom_species text ≤ 80, nickname text ≤ 60, acquired_on date, acquired_precision text in ('day','month','year'), water_every_days int 1–365, snoozed_until date, notes text ≤ 2000, cover_photo_id uuid, archived_at timestamptz, created_by, created_at, updated_at)`. Check: `species_id` or `custom_species` is not null.
  - `care_events(id uuid pk, household_id, plant_id → plants on delete cascade, kind text in ('watered','skipped'), occurred_on date, note text ≤ 500, created_by, created_at)`
  - `plant_photos(id uuid pk, household_id, plant_id → plants on delete cascade, path text, thumb_path text, taken_at timestamptz, caption text ≤ 200, created_by, created_at)`
  - Ids are generated by the client (UUID v4) so that retried inserts are idempotent.
- Produces database functions (security definer, `search_path = ''`, callable by `authenticated` only):
  - `my_household_id() returns uuid`
  - `ensure_household(p_display_name text) returns uuid`: if the caller has no membership, it creates a household (name `'Our Garden'`), an owner membership and the 7 default categories (positions 0–6, in Global Constraints order). It is idempotent.
  - `create_household_invite() returns table(code text, expires_at timestamptz)`: owner only. It cancels the owner's unused codes. It raises `household_full` when there are already 4 members. The code uses 8 characters from `ABCDEFGHJKMNPQRSTUVWXYZ23456789`.
  - `current_household_invite() returns table(code, expires_at)`
  - `join_household_with_code(p_code text, p_bring_plants boolean) returns uuid`. Errors: `invalid_code`, `already_member`, `household_full`, `too_many_attempts` (more than 10 failed tries in an hour), `owner_has_members` (the caller owns a household with other people in it). If `p_bring_plants` is true, it moves the caller's categories (merged by `lower(name)`: plants are re-pointed and duplicate categories deleted), plants, events and photos into the new household, then deletes the old one. Otherwise the old household is set `dormant = true` and kept. Then it moves the caller's membership and marks the invite used.
  - `leave_household()`: member only. The owner raises `owner_cannot_leave` while others remain. Afterwards the caller goes back to their dormant household (un-dormant, as owner) if they have one; otherwise `ensure_household` runs. The shared garden stays with the household.
  - `remove_household_member(p_user_id uuid)`: owner only. The removed person gets the same treatment as `leave_household`.
  - `rename_household(p_name text)` (any member) and `set_display_name(p_name text)`.
- Row-level security: `households` and `household_members` can be read where `household_id = my_household_id()`, and changed only through the functions above. `categories`, `plants`, `care_events` and `plant_photos` allow select, insert, update and delete where `household_id = my_household_id()`, and inserts also require `created_by = auth.uid()` where the column exists. `anon` gets no privileges on any table.
- Storage: a private bucket `plant-photos`, path `{plant_id}/{photo_id}.jpg` and `{plant_id}/{photo_id}_thumb.jpg`. The policy allows select, insert and delete when a `plants` row with `id = (storage.foldername(name))[1]::uuid` has `household_id = my_household_id()`. (There's no household id in the path, so photos survive the "bring my plants" move.)
- Realtime: publish `categories`, `plants`, `care_events`, `plant_photos` and `household_members` with `REPLICA IDENTITY FULL`.

- [ ] **Step 1: Write the failing tests** in `tests/db/households.test.ts`. Use two or three test users created through the local Auth admin API and clients signed in as each. Cover:
  - `ensure_household` creates exactly 7 categories, and calling it again creates no duplicates.
  - An invite code matches `/^[A-HJ-NP-Z2-9]{8}$/` and expires 7 days later.
  - B joins A with `p_bring_plants=false`: B now sees A's plants, and B's old household is `dormant`.
  - C joins with `p_bring_plants=true`, bringing a plant in a category named "kitchen". The plant is now in A's "Kitchen" category, and there is still only one Kitchen.
  - A 5th person gets `household_full`. The 11th wrong code in an hour gets `too_many_attempts`.
  - B leaves: B is back in their own (formerly dormant) household and can no longer read A's plants.
  - The owner leaving with members present gets `owner_cannot_leave`.

  In `tests/db/garden-rls.test.ts`, cover: user X can't select, insert, update or delete Y's household rows; can't insert with someone else's `created_by`; can't read or upload storage objects of another household's plants; and `anon` reads nothing.
- [ ] **Step 2:** Run `npx supabase start`, then `QA_DB_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres npm run test:db`. Expected: FAIL (no migrations).
- [ ] **Step 3:** Write the two migrations. Adapt the invite-code generator, hardening and rate limit from SpendFolio's `20261023112507` and `20261023113546` migrations.
- [ ] **Step 4:** Run `npx supabase db reset`, then the same test command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(db): households, garden tables, row security, photo storage`

### Task 5: Local store, outbox and sync

**Files:**
- Create: `src/lib/supabase.ts`, `src/lib/local/db.ts`, `src/lib/local/outbox.ts`, `src/lib/local/sync.ts`
- Test: `tests/unit/outbox.test.ts`, `tests/unit/sync.test.ts` (with `fake-indexeddb/auto` and a fake remote)

**Interfaces:**
- Consumes: the types from Task 3, the tables from Task 4.
- Produces (`db.ts`): one IndexedDB database `plant-app` with stores `categories`, `plants`, `care_events`, `plant_photos`, `members`, `photo_blobs` (key = storage path, value = Blob), `outbox` (autoIncrement) and `meta`. Functions: `localAll(householdId)` returns `{ categories, plants, events, photos, members }`, plus `localPut(table, row)`, `localDelete(table, id)`, `localReplaceHousehold(householdId, snapshot, keepIds: Set<string>)`, `blobGet(path)`, `blobPut(path, blob)`, `blobDelete(path)` and `forgetAll()` (on sign-out).
- Produces (`outbox.ts`):
  ```ts
  type Table = 'categories' | 'plants' | 'care_events' | 'plant_photos';
  type OutboxOp =
    | { kind: 'upsert'; table: Table; row: Record<string, unknown> }
    | { kind: 'delete'; table: Table; id: string }
    | { kind: 'upload'; path: string }            // blob comes from photo_blobs
    | { kind: 'remove_object'; paths: string[] };
  type OutboxEntry = { id: number; op: OutboxOp; attempts: number; held: boolean; rowId: string | null };
  enqueue(ops: OutboxOp[]): Promise<void>                 // one transaction, order kept
  dropOpsFor(rowIds: string[], paths: string[]): Promise<void>
  heldEntries(): Promise<OutboxEntry[]>; retryHeld(): Promise<void>; discardHeld(id: number): Promise<void>
  export const OUTBOX_CHANGED = 'plant:outbox-changed'
  ```
- Produces (`sync.ts`):
  ```ts
  interface Remote {                       // the real one wraps supabase-js; tests pass a fake
    upsert(table: Table, row: object): Promise<RemoteResult>; remove(table: Table, id: string): Promise<RemoteResult>;
    upload(path: string, blob: Blob): Promise<RemoteResult>; removeObjects(paths: string[]): Promise<RemoteResult>;
    download(path: string): Promise<Blob | null>; snapshot(householdId: string): Promise<Snapshot>;
  }
  type RemoteResult = { ok: true } | { ok: false; offline: boolean };
  drainOutbox(remote: Remote): Promise<{ sent: number; held: number }>
  pullHousehold(remote: Remote, householdId: string): Promise<void>
  startSync(householdId: string): () => void   // realtime + online + app-resume triggers; returns stop
  export const GARDEN_CHANGED = 'plant:garden-changed'
  ```
Rules: entries are sent in order. An offline result stops the drain without counting an attempt. A refusal adds an attempt, and at 5 attempts the entry becomes `held`. Entries whose `rowId` matches a held entry wait behind it. Upserts use `onConflict: 'id'`, so a retry never duplicates anything. `pullHousehold` replaces the local household copy, except rows that still have unsent outbox entries (local wins until sent). Realtime events and `online`/resume trigger `drainOutbox` and then `pullHousehold`, debounced 800 ms, with resume ignored within 30 s (as in SpendFolio's `useLiveHousehold.ts`).

- [ ] **Step 1: Write the failing tests:**
  - `drain sends in order and empties the outbox`
  - `offline stops the drain without counting attempts`
  - `5 refusals hold the entry and later ops for that row wait behind it`
  - `retryHeld gives one more try; discardHeld removes only that entry`
  - `a retried watering is not duplicated` (the fake remote stores by id; send twice → 1 row)
  - **(Review Focus 2)** `two offline waterings from two phones are both kept and the later date decides nextCheck`
  - **(Review Focus 4)** `dropOpsFor removes the queued upload, row and blob of a deleted plant`
  - `pull keeps a locally changed plant that has an unsent update`
- [ ] **Step 2:** Run `npm test -- outbox sync`. Expected: FAIL.
- [ ] **Step 3:** Implement `db.ts`, `outbox.ts`, `sync.ts` and the real `Remote` in `supabase.ts` (the client is created from `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`). A network error (`TypeError: Failed to fetch`, or `navigator.onLine === false`) counts as `offline: true`.
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat: offline store, outbox and household sync`

### Task 6: Sign-in, app shell and navigation

**Files:**
- Create: `src/lib/auth.tsx`, `src/lib/garden.tsx`, `src/ui/{Button,Card,Sheet,TabBar,EmptyState,ConfirmHold,PlantImage}.tsx`, `src/screens/SignIn.tsx`, `src/screens/Calendar.tsx`, `src/screens/Profile.tsx` (account, sign out; later tasks add sections), `src/screens/HeldChanges.tsx`
- Modify: `src/App.tsx`, `src/copy.ts`
- Test: `tests/e2e/auth.spec.ts`, plus `playwright.config.ts` with projects `pixel` (`devices['Pixel 7']`) and `iphone` (`devices['iPhone 14']`), running against `npm run dev` and the local stack

**Interfaces:**
- Produces: `useAuth(): { user: User | null; householdId: string | null; displayName: string; loading: boolean; signOut(): Promise<void> }`. After sign-in it calls `ensure_household(displayName)` and starts `startSync`.
- Produces: `useGarden(): { categories: Category[]; plants: Plant[]; eventsByPlant: Map<string, CareEvent[]>; photosByPlant: Map<string, PlantPhoto[]>; members: Member[]; today: Day; actions: GardenActions }`. It re-reads the local store on `GARDEN_CHANGED` and `OUTBOX_CHANGED`, and `today` updates at local midnight and on resume.
- Produces: `GardenActions` (each one writes locally, enqueues and triggers a drain):
  ```ts
  addPlant(input: NewPlantInput): Promise<string>
  addPhoto(plantId: string, file: Blob): Promise<string>                // returns photo id; sets coverPhotoId when the plant had none
  updatePlant(id: string, patch: Partial<Pick<Plant,'nickname'|'categoryId'|'speciesId'|'customSpecies'|'acquiredOn'|'acquiredPrecision'|'waterEveryDays'|'notes'|'coverPhotoId'>>): Promise<void>
  setArchived(id: string, archived: boolean): Promise<void>
  deletePlant(id: string): Promise<void>
  water(plantIds: string[], on: Day, note?: string): Promise<void>     // also clears snoozedUntil
  skip(plantId: string, on: Day): Promise<void>                        // also clears snoozedUntil
  snooze(plantId: string, on: Day): Promise<void>
  addCategory(name: string, isOutdoor: boolean): Promise<string>; updateCategory(id: string, patch: Partial<Pick<Category,'name'|'isOutdoor'>>): Promise<void>
  reorderCategories(idsInOrder: string[]): Promise<void>; deleteCategory(id: string, moveTo: string): Promise<void>
  ```
  `NewPlantInput = { speciesId: string | null; customSpecies: string | null; nickname?: string; categoryId: string; photo?: File; acquiredOn?: Day; acquiredPrecision?: Precision; lastWateredOn?: Day; waterEveryDays?: number; notes?: string }`. Tasks 8, 9, 11 and 12 implement the parts of `GardenActions` their screens need. This task creates the provider with those methods typed and stubbed to throw `not implemented`.
- Tab bar (spec §5.3): **Home · My Garden · Add (raised, centre) · Calendar · Profile**. In stage 1 the centre button is **Add**. It becomes Identify in stage 4. Calendar shows upcoming checks for the next 14 days, grouped by day.
- A notice at the top of every screen shows the number of held changes and links to `HeldChanges` (Try again for all, Discard for each).

- [ ] **Step 1: Write the failing tests.** Unit `tests/unit/passwordRules.test.ts`: `Garden2026` fails the special-character rule, `short1!` fails length, and `Sproutsy-2026` passes. E2E `auth.spec.ts`: a weak password shows the unmet rules and can't be submitted; sign up with an email and password and a display name → Home shows the empty state `copy.home.empty`; change the password in Profile → sign out → sign in with the new one works. Sign out and sign in again → Home again. A wrong password shows `copy.auth.wrongPassword`.
- [ ] **Step 2:** Run `npm run test:e2e -- auth`. Expected: FAIL.
- **Security, as in SpendFolio** (read-only references in `/home/user/spendfolio`):
  - **Password rules:** `src/lib/passwordRules.ts` (at least 10 characters, a letter and a digit, a special character), shown as a live checklist on sign-up and change-password.
  - **Remember me** (default on) and **sign out of this device**: `src/lib/supabase.ts` `setRememberMe` / `signOutThisDevice`.
  - **Profile → Account → Change password:** current, new and confirm, with the same errors as `src/components/settings/AccountSecuritySection.tsx`.
  - **Ask the browser to keep the offline copy:** `src/lib/keepStorage.ts`, called after sign-in.
  - **Logs:** `src/lib/safeLog.ts`. Log error kinds, never personal data.
  - Not copied: the biometric lock (SpendFolio offers it only on the website); delete account and download my data (stage 6).
- [ ] **Step 3:** Implement. Sign-in uses email and password, plus "Forgot password" through `resetPasswordForEmail`. Sign-out calls `forgetAll()`. Build the UI components to the approved mockups. The tab bar respects `env(safe-area-inset-bottom)`.
- [ ] **Step 4:** Run the same command (both projects). Expected: PASS.
- [ ] **Step 5: Commit** `feat: sign-in, app shell, tab bar, held-changes notice`

### Task 7: Household screen (invite, join, leave, remove, rename)

**Files:**
- Create: `src/lib/household.ts`, `src/screens/HouseholdScreen.tsx`
- Modify: `src/screens/Profile.tsx` (entry point), `src/copy.ts`
- Test: `tests/e2e/household.spec.ts`

**Interfaces:**
- Consumes: the functions from Task 4.
- Produces: `createInvite(): Promise<{code, expiresAt}>`, `currentInvite()`, `joinWithCode(code: string, bringPlants: boolean): Promise<{ ok: true } | { ok: false; error: JoinError }>`, `leaveHousehold()`, `removeMember(userId)`, `renameHousehold(name)` and `setDisplayName(name)`, where `JoinError = 'invalid_code'|'already_member'|'household_full'|'too_many_attempts'|'owner_has_members'|'failed'`. Codes are accepted with or without the dash, in any case.
- Screen: household name (editable); members with role; "Invite someone" shows the code formatted `XXXX-XXXX` with its expiry and a Share button (`navigator.share`, falling back to copy); "Join a household" takes a code. **If the person has plants**, it asks "Bring your N plants into the shared garden?" (Bring them / Leave them in my own garden). Each error has its own plain message in `copy.household.errors`. There's Leave for members, Remove (with confirmation) for the owner, and the whole screen shows an offline note ("Connect to the internet to invite or join").

- [ ] **Step 1: Write the failing e2e test:** two browser contexts (A on `iphone`, B on `pixel`). A invites; B, who has one plant, joins and chooses Bring them. B's plant appears on A's My Garden. B waters a plant, and within 5 s A's Home no longer lists it. A removes B, and B's My Garden is empty again with B's own default categories. Also: a wrong code shows `copy.household.errors.invalid_code`.
- [ ] **Step 2:** Run `npm run test:e2e -- household`. Expected: FAIL.
- [ ] **Step 3:** Implement. After join, leave or remove, call `forgetAll()` for the old household and pull the new one.
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat: shared household (invite code, join, leave, remove, rename)`

### Task 8: Categories (rooms)

**Files:**
- Create: `src/screens/CategoriesScreen.tsx`
- Modify: `src/lib/garden.tsx` (category actions), `src/screens/Profile.tsx`
- Test: `tests/unit/categories.test.ts`, `tests/e2e/categories.spec.ts`

**Interfaces:**
- Consumes: `GardenActions.addCategory / updateCategory / reorderCategories / deleteCategory`.
- Screen (Profile → Rooms & categories): a list in house order with drag handles (and up/down buttons for accessibility), rename, an indoor/outdoor toggle, add, and delete. Deleting a category that has plants first asks "Move its N plants to…" and offers a category picker. A category can't be deleted if it's the last one.

- [ ] **Step 1: Write the failing tests.** Unit: **(Review Focus 4)** `deleteCategory moves its plants to the chosen category and enqueues plant upserts before the category delete`, and `reorderCategories writes positions 0..n-1`. E2E: rename Kitchen to "Cuisine", reorder it to the top → Home groups follow the new order.
- [ ] **Step 2:** Run `npm test -- categories && npm run test:e2e -- categories`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the same commands. Expected: PASS.
- [ ] **Step 5: Commit** `feat: rooms and categories`

### Task 9: Species list, photos and Add plant

**Files:**
- Create: `src/data/species.ts`, `src/lib/photos.ts`, `src/screens/AddPlant.tsx`
- Modify: `src/lib/garden.tsx` (`addPlant`)
- Test: `tests/unit/species.test.ts`, `tests/unit/photos.test.ts` (fixtures in `tests/fixtures/`: `orientation-6.jpg`, `large-8000x6000.jpg`), `tests/e2e/add-plant.spec.ts`

**Interfaces:**
- Produces (`species.ts`): `type Species = { id: string; common: string; scientific: string; otherNames: string[]; group: SpeciesGroup }`, where `SpeciesGroup = 'trailing' | 'upright-foliage' | 'succulents-cacti' | 'ferns' | 'palms' | 'flowering' | 'herbs-edibles' | 'trees-large'`. Also `SPECIES: Species[]` (the 150–200 most common houseplants; `id` = scientific name, lowercase, hyphenated, e.g. `epipremnum-aureum`), `searchSpecies(q: string): Species[]` (case- and accent-insensitive across common, scientific and other names; prefix matches first; at most 30 results) and `speciesById(id)`. This list becomes the stage 3/4 species list.
- Produces (default pictures, owner request 2026-12-04): `src/assets/plants/{trailing,upright-foliage,succulents-cacti,ferns,palms,flowering,herbs-edibles,trees-large,custom}.svg`. These are illustrations in the approved mockups' style (`design/mockups.html` has the drawing style), each under 8 KB. `defaultPictureFor(plant: Plant): string` in `src/data/species.ts` returns the asset URL for the plant's species group, or `custom` when there is no species.
- Produces (`photos.ts`): `preparePhoto(file: Blob): Promise<{ full: Blob; thumb: Blob; width: number; height: number }>`. It uses `createImageBitmap(file, { imageOrientation: 'from-image' })`, scales the long edge to 2000 (thumb 480) without upscaling, and encodes JPEG 0.85 through `OffscreenCanvas` (falling back to a `<canvas>`).
- `addPlant` (spec §5.6): it writes the plant (`acquiredOn` defaults to today with precision `day`; `waterEveryDays` defaults to 7). With a photo, it calls `preparePhoto`, stores both blobs in `photo_blobs`, and sets `coverPhotoId`. With `lastWateredOn`, it adds a `watered` event. It enqueues, in this order: plant upsert, upload thumb, upload full, photo row upsert, event upsert.
- Produces (`src/ui/CameraCapture.tsx`, as in SpendFolio's `src/components/Scanner.tsx` and `src/lib/torch.ts`): `CameraCapture({ onPhoto(blob: Blob): void; onCancel(): void })`. It's a full-screen live camera using `getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } } })`, with a shutter button, a **flash** toggle shown only when the track supports `torch`, and **Choose from library** (`<input type="file" accept="image/*">`). If the camera is denied (`NotAllowedError`, `SecurityError`, `PermissionDeniedError`) or missing, it shows `copy.camera.denied` / `copy.camera.none`, with library still available. The stream stops on close and when the app goes to the background. Add plant, `addPhoto` (Task 11) and stage 4 scanning all use this component.
- Screen: a search field with results, then browse groups, then "Use '{typed text}' as a custom name". Then the photo step (`CameraCapture`), a category picker preselecting the last-used one (kept in `localStorage`), and Save. A "More details" disclosure holds nickname, acquisition date (day / month / year precision), last watered and watering frequency (1–365) plus notes. Save works offline. Aim for about 15 seconds per plant.

- [ ] **Step 1: Write the failing tests:** `searchSpecies('pothos')` returns `epipremnum-aureum` first; `searchSpecies('MONSTERA')` finds `monstera-deliciosa`; every `SPECIES` id is unique and every species has a group. **(Review Focus 5)** In `tests/e2e/photos.spec.ts` (Playwright against the dev server: `page.evaluate` runs `await import('/src/lib/photos.ts')` on the fixture bytes): `orientation-6.jpg` (4000×3000 stored, rotated) gives full 1500×2000 and thumb 360×480, and `large-8000x6000.jpg` gives 2000×1500 without crashing. Unit: `addPlant with photo and lastWateredOn enqueues plant, 2 uploads, photo row, event in that order`. E2E (Playwright with `--use-fake-device-for-media-stream`): the shutter returns a JPEG blob; with camera permission denied, the denied message and **Choose from library** appear. E2E: add "Pothos" in Kitchen with a photo, **offline** → it appears on My Garden with its photo; back online → the outbox empties and the row exists remotely.
- [ ] **Step 2:** Run the commands. Expected: FAIL.
- [ ] **Step 3:** Implement. Write the species list from reputable sources (common houseplant lists from university extension services and botanical gardens), with the scientific names checked against Plants of the World Online.
- [ ] **Step 4:** Run the commands. Expected: PASS.
- [ ] **Step 5: Commit** `feat: species list, photo preparation, add plant`

### Task 10: My Garden

**Files:**
- Create: `src/screens/Garden.tsx`, `src/ui/PlantCard.tsx`, `src/lib/gardenView.ts`
- Modify: `src/ui/PlantImage.tsx` (thumb/full, lazy, cached)
- Test: `tests/unit/gardenView.test.ts`, `tests/e2e/garden.spec.ts`

**Interfaces:**
- Produces (`gardenView.ts`): `viewPlants(plants: Plant[], opts: { query: string; sort: 'az' | 'oldest' | 'newest'; place: 'all' | 'indoor' | 'outdoor'; categoryId: string | null; archived: boolean }, ctx: { categories: Category[]; species: (id: string) => Species | undefined }): Plant[]`. "Oldest" and "newest" sort by `acquiredOn`, with ties broken by name. Search matches nickname, common name, scientific name and custom species.
- `PlantImage({ photo, plant, size: 'thumb' | 'full' })` shows `defaultPictureFor(plant)` when `photo` is null (the default picture, never a blank). Otherwise it reads `photo_blobs` first, otherwise downloads through `Remote.download` and caches. It renders `loading="lazy"` and shows a soft leaf placeholder when there's no photo, or when offline and not cached.
- `PlantCard` (spec §5.5): photo, display name (`nickname ?? common ?? customSpecies`), `ageLabel(...)`, last watered (`Dec 4` or "Not yet"), next check, and an attention dot when the state is `due` or `late`. There are grid and list variants, and the chosen view and sort are remembered in `localStorage`.

- [ ] **Step 1: Write the failing tests.** Unit: the sort, filter and search cases above; archived plants appear only with `archived: true`. **(Review Focus 3)** E2E: seed 500 plants with photos into the local stack (also run at 50, 100 and 250), open My Garden on `pixel` and `tablet` → the first screen renders in under 1.5 s, only `_thumb.jpg` paths are requested, and fewer than 40 image requests happen before scrolling.
- [ ] **Step 2:** Run the commands. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the commands. Expected: PASS.
- [ ] **Step 5: Commit** `feat: My Garden gallery (grid, list, search, sort, filters)`

### Task 11: Plant profile and watering

**Files:**
- Create: `src/screens/PlantProfile.tsx`, `src/ui/LaterSheet.tsx`
- Modify: `src/lib/garden.tsx` (`updatePlant`, `setArchived`, `deletePlant`, `water`, `skip`, `snooze`)
- Test: `tests/unit/careActions.test.ts`, `tests/e2e/profile.spec.ts`

**Interfaces:**
- Consumes: `checkStatus`, `ageLabel`, `GardenActions`.
- Screen (spec §5.7 and §5.9), stage 1 scope:
  - **Header:** a large cover photo; the name and scientific name; "Added to garden" with the acquisition date (`December 4, 2026`, or `December 2026` / `2026` when approximate); "Age in collection"; "Last watered"; "Next check".
  - **Watering section:** a **Watered** button (today; long-press or "Other day…" picks an earlier date, plus an optional note); a **Later** button opening `LaterSheet` (Snooze to tomorrow / Skip this watering); a frequency stepper (1–365) with the line `Watering frequency is a guide: soil, light, pot size and season all change what your plant needs.`; and the history (newest first): `Watered by Sam · Dec 3` / `Skipped by Sam · Dec 3`, with notes.
  - **Your own photo (owner request):** while the plant shows its default picture, the header carries a **Use your own photo** button (camera or library). It adds the photo with `addPhoto(plantId, file)` (a new `GardenActions` method: it prepares the photo, stores the blobs, enqueues the two uploads and then the photo row, and sets `coverPhotoId`), and the default is replaced straight away. Once the plant has a photo, the button reads **Change photo**: pick one of the plant's photos or add a new one. The same **Use your own photo** action appears on a My Garden card's default picture (long-press menu) and on the Add plant screen's species preview.
  - **Edit:** nickname, species, category, acquisition date and precision, notes, and cover photo (choose from the plant's photos or add a new one).
  - **Archive / Unarchive.** **Delete** uses `ConfirmHold`: the text `This removes {name}, its photos and all its history from your household's garden.` plus a 1.5 s hold. `deletePlant` calls `dropOpsFor`, deletes blobs, and enqueues `remove_object` for all photo paths and then the plant delete.
- Timeline, propagation, notes and care guide sections arrive in stages 2–3. Don't show placeholders for them.

- [ ] **Step 1: Write the failing tests.** Unit: `addPhoto on a plant with no photo sets coverPhotoId and enqueues thumb upload, full upload, photo row in that order`, `water clears snoozedUntil and adds one event per plant`, `skip on Dec 8 with frequency 7 gives nextCheck Dec 15`, `snooze twice on the same day stays at tomorrow`, and **(Review Focus 4)** `deletePlant with a queued upload leaves no upload in the outbox and enqueues remove_object for every photo path`. E2E: water with a note → history shows `Watered by {displayName} · {date}` and the note; Later → Skip → Next check moves; delete after a hold → the plant disappears from My Garden on both projects.
- [ ] **Step 2:** Run the commands. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the commands. Expected: PASS.
- [ ] **Step 5: Commit** `feat: plant profile, watering, snooze, skip, archive, delete`

### Task 12: Home

**Files:**
- Create: `src/screens/Home.tsx`, `src/lib/homeView.ts`
- Test: `tests/unit/homeView.test.ts`, `tests/e2e/home.spec.ts`

**Interfaces:**
- Produces: `homeView(garden: { categories; plants; eventsByPlant; photosByPlant }, today: Day): { toCheck: { category: Category; plants: { plant: Plant; status: ReturnType<typeof checkStatus> }[] }[]; attentionCount: number; comingUp: { tomorrow: number; thisWeek: number }; recentlyAdded: Plant[]; recentPhotos: PlantPhoto[] }`.
  - `toCheck` holds non-archived plants that are `due` or `late`. Groups follow category `position`, and within a group the latest first, then by name. Empty groups are left out.
  - `attentionCount` is the number of plants in `toCheck`.
  - `comingUp.tomorrow` counts plants that become due tomorrow; `thisWeek` counts those due in days 2–7. Snoozed plants count from their snooze date.
  - `recentlyAdded` is the last 5 by `createdAt`, and `recentPhotos` the last 8 by `takenAt`.
- Screen (spec §5.4 sketch): a greeting by time of day with the date, then "Today: N plants to check". For each room there's a header with a count and **Watered all**; each row has the thumbnail, name, status (`due today` / `2 days late`), a 💧 **Watered** button and **Later**. Then the attention and coming-up strip, and horizontal strips for recently added and recent photos. When nothing is due, it shows a calm empty state (`copy.home.allDone`) and still shows coming-up. After an action, the row fades out, and an Undo toast (5 s) removes the queued event if it hasn't been sent, or else enqueues its delete.

- [ ] **Step 1: Write the failing tests.** Unit: grouping by category order; late before due; a snoozed plant is not in `toCheck` but counts in `comingUp.tomorrow`; an archived plant appears nowhere. E2E: three plants due across two rooms → **Watered all** on the first room → only the second room remains; Undo brings them back.
- [ ] **Step 2:** Run the commands. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the commands. Expected: PASS.
- [ ] **Step 5: Commit** `feat: Home with today's checks by room`

### Task 13: Daily reminders

**Files:**
- Create: `src/lib/reminders.ts`
- Modify: `src/screens/Profile.tsx` (reminder settings section)
- Test: `tests/unit/reminders.test.ts`

**Interfaces:**
- Produces:
  ```ts
  type ReminderSettings = { enabled: boolean; time: string /* 'HH:MM' */ };   // per phone, localStorage 'plant:reminders'
  type PlannedReminder = { id: number; at: Date; title: string; body: string };
  planReminders(plants: Plant[], eventsByPlant: Map<string, CareEvent[]>, names: (p: Plant) => string,
                settings: ReminderSettings, now: Date, days = 14): PlannedReminder[]
  applyReminders(plan: PlannedReminder[]): Promise<void>   // native only; web no-op
  ```
- Rules: for each day `d` from today to today + 13, count non-archived plants with `isDueOn(plant, events, d)`, assuming no further actions. Skip days with a count of 0, and skip today if `time` has already passed. `id = 1000 + dayIndex`. The title is `Plant check`. The body is the exact wording from Global Constraints (with `{name}` from `names`). `applyReminders` cancels ids 1000–1013, then schedules with `@capacitor/local-notifications` (`schedule: { at, allowWhileIdle: true }`). It's re-run (debounced 2 s) whenever the garden changes, after each pull, and on resume. Tapping the notification opens Home.
- Settings (Profile): an on/off switch and a time picker. Turning it on requests permission. If permission is denied, the switch shows off with `copy.reminders.denied` and a button to the system settings.

- [ ] **Step 1: Write the failing tests:** 1 due plant → body `It's time to check your Monstera! Feel the soil before watering.`; 6 due → `6 plants are ready for a check. Feel the soil before watering.`; nothing due → no entry for that day; `time` already past today → the first entry is tomorrow; a plant watered today with frequency 7 → it first appears on day 7; **(Review Focus 1)** under `TZ=America/Toronto`, `now = 2027-03-13T20:00`, time `09:00` → the entry for 2027-03-14 is at local 09:00 (`at.getHours() === 9`); disabled → `[]`.
- [ ] **Step 2:** Run `npm test -- reminders`. Expected: FAIL.
- [ ] **Step 3:** Implement. Add `@capacitor/local-notifications` (listed in Tech Stack).
- [ ] **Step 4:** Run the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat: one daily "check your plants" reminder per phone`

### Task 13A: Dark theme (owner decision 2026-12-04)

**Files:**
- Modify: `src/theme/tokens.css` (a dark token set), `tailwind.config.js` if needed, `src/screens/Profile.tsx` (Appearance), `src/copy.ts`, `design/mockups.html` (dark frames)
- Create: `src/lib/theme.ts`
- Test: `tests/unit/theme.test.ts`, `tests/e2e/theme.spec.ts`

**Interfaces:**
- Produces: `type ThemeChoice = 'system' | 'light' | 'dark'`; `getTheme(): ThemeChoice` and `setTheme(choice: ThemeChoice): void`, saved on the device (`localStorage`, key `sproutsy:theme`, default `system`); `applyTheme()` sets `data-theme="dark"|"light"` on `<html>` and follows `prefers-color-scheme` while the choice is `system`.

- [ ] **Step 0: The owner approves the look first.** Add dark versions of the Home, My Garden, plant profile and sign-in frames to `design/mockups.html` (same layout, dark tokens: deep green-black backgrounds, warm off-white text, the leaf greens lifted for contrast), publish privately, and wait for the owner's approval. No dark screens are built before that.
- [ ] **Step 1: Write the failing tests.** Unit: `getTheme()` defaults to `system`; `setTheme('dark')` persists and `applyTheme()` sets `data-theme="dark"`; with `system`, a `prefers-color-scheme: dark` media change switches it. E2E (`pixel` and `tablet`, `colorScheme: 'dark'`): every stage 1 screen renders with dark tokens and no element has text contrast under 4.5:1 (computed from the rendered colours); Profile → Appearance → Light overrides the system setting and survives a reload; plant photos are never filtered or dimmed.
- [ ] **Step 2:** Run `npm test -- theme` and `npm run test:e2e -- theme`. Expected: FAIL.
- [ ] **Step 3:** Implement. Every colour comes from a token (no hard-coded colours in components; add a lint or unit check that `src/` has no hex colours outside `tokens.css`). Default pictures (SVGs) get dark-friendly fills through `currentColor`/tokens. The phone status bar and splash follow the theme (Task 14 uses `applyTheme` output).
- [ ] **Step 4:** Run the same commands. Expected: PASS.
- [ ] **Step 5: Commit** `feat: dark theme with system, light and dark choices`

### Task 14: Android and iOS apps

**Files:**
- Create: `capacitor.config.ts` (`appId: 'com.sproutsygarden.app'`, `appName: 'Sproutsy Garden'`, `webDir: 'dist'`, background colour from tokens, iOS `contentInset: 'never'`), `android/`, `ios/` (via `npx cap add`), app icon and splash placeholders from the design tokens, and `docs/phones.md` (how to build, install on the Pixel, and send to TestFlight)
- Modify: `package.json` scripts `android:sync`, `ios:sync` (as in SpendFolio)
- Test: `tests/e2e/offline.spec.ts`

**Interfaces:**
- **Android**, as in SpendFolio's `android/app/src/main/AndroidManifest.xml`:
  - `CAMERA` and `POST_NOTIFICATIONS` permissions.
  - `android.hardware.camera` and `android.hardware.camera.autofocus` with `required="false"`.
  - `android:allowBackup="false"` and `res/xml/data_extraction_rules.xml` (no cloud or device-transfer backup of the app's data).
  - `SCHEDULE_EXACT_ALARM` is **not** requested (`allowWhileIdle` is enough).
- **iOS:**
  - `NSCameraUsageDescription`: `Sproutsy Garden uses the camera to take photos of your plants.`
  - `NSPhotoLibraryUsageDescription`: `Sproutsy Garden lets you choose plant photos from your library.`
  - The web view's storage is kept out of iCloud and computer backups (as SpendFolio did for its P2-5).
- **Web build:** `public/_headers` with SpendFolio's security headers and Content-Security-Policy (`src/lib/securityHeaders.ts` fills in the Supabase origin; `connect-src` allows only that origin). A CSP `<meta>` with the same policy applies in the phone apps.

- [ ] **Step 1: Write the failing tests:** `tests/unit/securityHeaders.test.ts` (the rendered headers name only the build's Supabase origin, and include `frame-ancestors 'none'` and `object-src 'none'`); `tests/unit/nativeConfig.test.ts` reads `AndroidManifest.xml` and `Info.plist` and asserts the permissions, `allowBackup="false"` and the two usage strings above. Then the e2e test `offline.spec.ts` (both projects): go offline → add a plant, water two plants, snooze one → reload the page while offline → everything is still there → go online → the outbox empties within 10 s, and a second signed-in context in the same household sees the changes.
- [ ] **Step 2:** Run `npm run test:e2e -- offline`. Expected: FAIL until the app shell caches its files. Add a minimal service worker for the web build *only if* the reload step fails; the phone apps load from the bundle and don't need one.
- [ ] **Step 3:** Run `npx cap add android && npx cap add ios`, and set the permissions and strings. Build the Android debug APK with `npm run android:sync && cd android && ./gradlew assembleDebug`.
- [ ] **Step 4:** Run the full suite: `npm test && npm run test:db && npm run test:e2e && npm run build`. Expected: all pass, with counts reported. The APK builds. Report as **Unverified** anything that needs a real device (notification delivery, camera, the iPhone build, which needs a Mac or a cloud Mac build and the owner's Apple Developer account).
- [ ] **Step 5: Commit** `feat: Android and iOS app shells; offline end-to-end test`

### Task 15: Hand-off to the household

- [ ] **Step 1:** Write `docs/stage-1-handoff.md`: what works, how to install it on the Pixel (APK) and the iPhone (TestFlight, once the owner's Apple account exists), the owner's to-do list (create a Supabase project for the plant app; approve applying the two migrations to it; Apple Developer enrolment), and the Unverified list.
- [ ] **Step 2:** Ask the owner for the go-ahead before creating the hosted Supabase project's schema or any store upload. **Stop until they say yes.**
- [ ] **Step 3: Commit** `docs: stage 1 hand-off`
