# Architecture

This file records how Sproutsy Garden is built and why. Update it whenever a part, a data flow or a storage place changes.
Such changes need the owner's approval first (`CLAUDE.md`, Rules).

## The pieces

```
 Phone / tablet / browser                                 Supabase (cloud copy, shared by the household)
┌──────────────────────────────────────────┐            ┌──────────────────────────────────────────┐
│ React UI (src/screens, src/ui)           │            │ Auth: email + password                   │
│   │ useAuth / useGarden (src/lib)        │            │ Postgres + row-level security            │
│   ▼                                      │   HTTPS    │   households, household_members,         │
│ Local store: IndexedDB "plant-app"       │◄──────────►│   household_invites, join_attempts,      │
│   garden tables, photo blobs, outbox     │  (outbox,  │   categories, plants, care_events,       │
│ Sync: drain outbox → pull household      │   pull)    │   plant_photos                           │
│   triggered by Realtime, online, resume  │◄───────────│ Realtime: 4 garden tables (triggers only)│
│ On-device recogniser (stage 4, WASM)     │            │ Storage: private bucket plant-photos     │
│ Care guide + tips (stage 3, bundled)     │            └──────────────────────────────────────────┘
│ Local notifications (Capacitor)          │
└──────────────────────────────────────────┘
```

- **One codebase.** It is a React + TypeScript + Vite web app. Capacitor 8 wraps the same build for Android and iOS.
  The web build is also installable on its own. This is the same stack as SpendFolio, the owner's other app (design §4.1).
- **No other servers.** Supabase is the only backend. Nothing else receives data (`docs/api-integrations.md`).

## Data model (`supabase/migrations/`)

- **Households.** Each person belongs to exactly one active household. Someone on their own has a household of one.
  - `household_members`: who is in it.
  - `household_invites`: 8-character codes, valid for 7 days. A household holds at most 4 people.
  - `join_attempts`: records failed joins, for rate limiting (10 per hour).
  - Household changes go only through security-definer functions:
    - `ensure_household`
    - `create_household_invite`
    - `join_household_with_code`
    - `leave_household`
    - `remove_household_member`
    - `rename_household`
    - `set_display_name`
  - These functions take a per-person lock, then household locks in id order, so concurrent joins can't corrupt a
    household.
  - A person who joins another household keeps their old one, dormant. Leaving, or being removed, brings it back.
- **Garden.** These tables carry `household_id`, `created_by` (set by the database, can never change) and `updated_at`:
  - `categories` (rooms)
  - `plants`
  - `care_events` (`watered` or `skipped`, with a local day)
  - `plant_photos`
- **Row-level security:** a person can read and write only rows of their own active household. Triggers check that a
  plant's category and links belong to the same household.
- **Deleting a room:** `delete_category(household, room, move_to)` (SECURITY INVOKER, so row security applies; the
  household must be the caller's own). In one transaction it locks the household's rooms, moves every plant still in the
  room to `move_to` (or, if that room is gone, to the first remaining room in house order), and deletes the room. It
  never deletes the last room (`last_category`), and a room already deleted is answered "not deleted here". The app
  deletes rooms only through it (`20261205000300_delete_category.sql`).
- **Photos:**
  - Stored in the private bucket `plant-photos` at `{plant_id}/{photo_id}.jpg`, with a thumbnail at
    `{plant_id}/{photo_id}_thumb.jpg`. JPEG only, at most 10 MB.
  - Storage policies allow access only when the folder is a plant of the caller's household.
  - Photos are made upright (EXIF orientation, `createImageBitmap(..., { imageOrientation: 'from-image' })`) and resized
    on the device to 2000 px on the long edge (JPEG quality 0.85), with a 480 px thumbnail, never enlarged
    (`src/lib/photos.ts`, OffscreenCanvas with a `<canvas>` fallback). Nothing else of the original is kept: the EXIF
    data (location included) is not copied into the JPEGs the app makes.
- **Deleting an owner:** a household's owner can't be deleted while the household exists (`ON DELETE RESTRICT`). Account
  deletion that hands the garden over arrives in stage 6.

## Offline and sync (`src/lib/local/`)

- **`db.ts`:** the IndexedDB database `plant-app`. It holds:
  - one store per garden table, plus `members`;
  - `photo_blobs` (the cached images);
  - `outbox`;
  - `meta`.

  `forgetAll()` wipes it all on sign-out and on a household switch. A wipe "generation" counter stops any sync still
  running from writing back afterwards. A household switch, and sign-out after its one send, first call `stopWrites()`:
  from then until the wipe, every change is refused, so nothing is saved after the unsent changes were counted (KI-21).
  Joining or leaving a household stops writes earlier, before the server call (`stopWritesAround` in
  `householdSwitch.ts`, KI-24, R32): a join or leave that doesn't end in a switch reopens them.
  The wipe reopens writes; so does `resumeWrites()` when the person stays signed in or a switch fails (the old copy is
  then still whole, because the wipe is one transaction).
  `meta` also holds the room notices (`notices.ts`): what the person is told when a room delete sent from this phone
  didn't go as they chose. They are shown at the top of every screen until closed, and wiped with the rest.
- **`outbox.ts`:** every change is written locally first, then queued. Each user action is queued in one transaction,
  in order. The actions built so far (categories, Task 8) write the phone copy and queue their ops in the **same**
  transaction (`commitChange`), and that transaction is refused if the phone copy was wiped (a household switch or
  sign-out) after the action read it, so a change made for one household is never written or sent after the switch.
  - **Ops:** `upsert` (a new row, or a whole row), `update` (only the named fields of an existing row of a named
    household: it never brings back a row someone deleted, and never undoes another member's edit of other fields),
    `delete` (optionally limited to a named household), `upload`, `remove_object`, and `delete_category`.
  - A Postgres upsert can't carry only some fields: Postgres checks NOT NULL and CHECK on the row it would insert even
    when the id exists. That is why field changes are `update` ops.
  - **Deleting a category:** on the phone, the plants in it move to the chosen room and the room goes. One
    `delete_category` op is queued; it is sent as the database function of the same name, which moves every plant still
    in the room on the server (including plants this phone has never seen) and deletes the room in one step. The op
    lists the plants it moved and the target room in `after`: while one of their changes is held or refused, it waits
    (using no attempts), so it never runs ahead of them. Until it is sent, a pull keeps this phone's version of those
    rows. Its answer can say the target room was gone (the plants went to the first remaining room), that this was the
    last room (kept), or that the room was already deleted elsewhere; the person is then told, in plain words, with the
    rooms' names (room notices). Nothing is held and no plant is ever shown in a room that doesn't exist.
  - Category changes are scoped to their household (`household_id` in the filter), because a category keeps its id when
    a person joins another household with "bring my plants".
  - **Adding a plant** (`gardenActions.addPlant`, Task 9): checked first (`checkNewPlant`), then the photo is prepared
    (`preparePhoto`), then one transaction writes the plant (and the photo row and watering, if any), puts both JPEGs
    in `photo_blobs` (so the photo shows offline at once), and queues, in this order: the plant upsert, the thumbnail
    upload, the full upload, the photo row upsert, the watering upsert. It is refused with no one signed in (no
    author). A watering waits, using no attempts, while its plant's insert is held or was just refused; a photo row
    waits for its plant's insert and its own two files (`waitsFor` and `blocks`, R31), so neither runs ahead of what
    the database or the storage rule needs (KI-5). Uploads are keyed by the plant's folder.
  - **Showing photos** (`photoCache.ts`, `src/ui/PlantImage.tsx`, Task 10, R36): a screen asks for a stored photo by
    its path only when the image comes near the screen (one shared IntersectionObserver, 400 px ahead). The photo is
    read from `photo_blobs`; if it isn't there it is fetched once with `Remote.download` (lists ask only for the 480 px
    `_thumb.jpg`) and kept in `photo_blobs`, unless the phone copy was wiped meanwhile (the wipe generation, so no other
    garden's photo is left behind). Two requests for one path share one fetch. Offline and not on the phone, a leaf
    placeholder shows and the fetch is tried again when the phone is back online. A plant with no photo shows its
    default picture.
  - **My Garden** (`src/screens/Garden.tsx`, `src/lib/gardenView.ts`, Task 10) reads only the phone copy. The view
    (grid or list) and the sort are remembered on the device (`localStorage`, `plant_garden_view` and
    `plant_garden_sort`: those two values only, R38). A big garden is drawn in steps of 48 cards after the first screen;
    a re-read of the phone copy keeps what is drawn (R37). If the first read of the phone copy fails, the garden
    context says so (`readFailed`) and My Garden offers Try again (`retryRead`, R40). Offline, it asks `photo_blobs`
    whether a shown cover thumbnail is missing (`blobsMissing`) before saying photos will show once online (R36).
  - The species list (`src/data/species.ts`, R25) and the nine default pictures (R6, built in as `data:` URLs, R27) are
    part of the app. The room picked last is remembered on the device per household (`localStorage`,
    `plant_last_room_{householdId}`: a room id only).
- **`sync.ts`, sending queued changes (the drain):**
  - Only one drain runs at a time. Entries are sent in order, and each entry is re-read just before it is sent.
  - An **offline** result stops the drain without counting an attempt.
  - A **refusal** counts an attempt. After **5**, the entry is **held** on the device and shown with Try again / Discard.
    Later changes to the same row wait behind it, and so does an op that lists that row in `after` (`delete_category`).
  - Upserts use the row's client-made id (`onConflict: 'id'`), so a resend never duplicates anything. A photo upload
    that finds the file already there counts as sent.
  - **A plant whose room is gone (KI-19, R24):** a plant upsert the database refuses because its room no longer exists
    (code 23503 naming the category, read by `realRemote.upsert` as `refusal: 'room_missing'`) is moved by
    `rehome.ts`: the remaining rooms are read (`Remote.categories`), the plant goes to the first in house order (phone
    copy and queued op, one transaction, refused after a wipe), a room notice names the plant and both rooms, and it is
    sent again at once without using an attempt. No room is ever made; with none left it is held as usual.
- **`sync.ts`, fetching the household (the pull):**
  - It replaces the local copy with the server's, fetched 1,000 rows at a time.
  - Rows with unsent changes keep the local version (and so do the rows a queued room delete moved on this phone).
  - Any page error fails the whole pull, and the local copy stays as it was.
- **When sync runs:** Realtime events on the four garden tables (filtered to the household, and used only as a "something
  changed" signal), coming back online, and the app resuming. It is debounced 800 ms, and a resume within 30 s is
  ignored.
- **Two people offline:** both waterings are kept, and the latest date decides the next check (design §5.2).

## Days and schedules (`src/lib/dates.ts`, `schedule.ts`, `age.ts`)

- **Days:** stored as local `YYYY-MM-DD` text. The arithmetic goes through `Date.UTC`, so a daylight-saving change can't
  shift a day.
- **Next check:** the latest watered or skipped event plus `waterEveryDays` (default 7, range 1–365). With no events, it
  is the day the plant was added.
  - Snooze moves the check to tomorrow (snoozes never stack).
  - Skip counts as checked today.
- **Plant age:** "Day N" for the first 90 days (the acquisition day is Day 1), then whole months and years. An approximate
  acquisition date shows "about …".

## Phone apps (Task 14)

- Capacitor 8, app id `com.sproutsygarden.app`.
- Local notifications: at most one per person per day, at 09:00 by default.
- Camera permission, with a library fallback.
- Android `allowBackup=false`. The iPhone's web storage is kept out of iCloud backups.
- A Content-Security-Policy that allows only the Supabase origin.

## Where things are going

These stages are planned (design §6). Each changes this file when it lands:

- **Stage 2:** the photo timeline, notes and propagation.
- **Stage 3:** the bundled care guide.
- **Stage 4:** the on-device recogniser, running in WebAssembly with the model bundled in the app.
- **Stage 6:** account deletion and download my data, legal pages, and store builds.

## Backup and recovery

| Situation | What protects the data today | Status |
|---|---|---|
| A change made offline | The IndexedDB outbox. Held, never dropped. | Implemented, unit-tested |
| A new phone, a reinstall or a lost phone | The cloud copy in Supabase. Signing in pulls the whole household garden. | Implemented in code. **Not tested end to end** (Task 6 onwards) |
| The Supabase project itself is lost or corrupted | **Nothing yet.** No hosted project exists. Free-tier projects have no point-in-time recovery. | **Not implemented.** Needs a nightly off-site database and storage backup with a tested restore before the household relies on it (`docs/known-issues.md`, KI-1) |
| Accidental delete by a person | Confirmation before every delete | Rooms (Task 8): implemented and e2e-tested. Other screens: planned |

Never claim a backup exists until it has been built and a restore has been tested.

## Environments

| Environment | What | Status |
|---|---|---|
| Development and test | The local Supabase stack (`npx supabase start`, Docker) and `npm run dev` | In use |
| Staging | A separate hosted Supabase project for test builds | Not created. Needs the owner's go-ahead |
| Production | A hosted Supabase project, store builds | Not created. Needs the owner's go-ahead |
