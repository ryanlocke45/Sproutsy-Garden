# Testing

This file covers the test suites, the device list, when to run what, and the failure log. Update it when a suite, a
profile or a target changes.

**Rules:**
- A test that fails without the change goes with every change.
- Never report a test as passed if it wasn't run.
- An emulated device is never reported as a real one.
- A failing test is fixed at its cause, never skipped, disabled or changed to expect the wrong result.

## Suites

| Suite | Command | What it covers | Needs |
|---|---|---|---|
| Unit | `npm test` | Dates, schedule and age (including daylight-saving changes and midnight in Toronto and Auckland), My Garden's search, sort, filters and card facts, the photo cache, the outbox and sync rules, paging, error classification, password rules, the room actions (delete order, held plant moves, two phones, household switch) | Nothing (uses `fake-indexeddb`) |
| Types and lint | `npm run typecheck && npm run lint` | TypeScript strictness, React hooks rules | Nothing |
| Database | `npm run test:db` | Row-level security for every table, household functions, join races (two real sessions), realtime isolation, storage policies | The local stack, plus `QA_DB_URL` |
| End-to-end | `npm run test:e2e` | Real user flows in a browser on phone and tablet profiles, offline and back online | The local stack, `VITE_SUPABASE_*` read at runtime |
| Dependency check | `npm audit --omit=dev` | Known vulnerabilities in shipped packages | Network |

**Starting the local stack:**
1. Run `npx supabase start` (needs Docker).
2. Read the keys at runtime with `npx supabase status -o env`, and never write them to a file.
3. `QA_DB_URL` is the local Postgres URL from the same output.

## When to run what

| Change | Run |
|---|---|
| Any code | Unit, typecheck, lint |
| A migration, row rule, function or storage policy | Database (all of it) |
| Outbox, sync or local store | Unit (sync and outbox), plus the offline e2e specs |
| A screen or component | Its e2e spec on every profile, plus the screen-size checks below |
| Before a merge to `main` or a release | Everything, on every profile, plus `docs/release-checklist.md` |

## Device and browser list

Rows marked "Automated" run here, in the e2e suite. "Not run here" rows must be run somewhere else (CI or a real device)
before a release. Results are recorded below.

| Platform | Profile / device | How | Status |
|---|---|---|---|
| Android phone | `pixel` (Pixel 7, 412 px) | Playwright, Chromium | Automated |
| Android phone, landscape | `pixel-landscape` (Pixel 7, 863×360) | Playwright, Chromium | Automated |
| Android tablet | `tablet` (Galaxy Tab S9, 640×1024) | Playwright, Chromium | Automated |
| iPhone | `iphone` (iPhone 14 size and agent) | Playwright, **Chromium here** (R12) | Automated layout only. Safari engine **not run here** |
| iPhone / iPad, Safari engine | iPhone 14, iPad Pro 11 | Playwright WebKit (`E2E_WEBKIT=1`) in CI | Not run yet |
| Small phone | 360 px wide | Playwright viewport | Checked per screen |
| Desktop browsers | Chrome, Firefox, Edge, Safari | Playwright projects in CI, or by hand | Not run yet |
| Real Pixel | The owner's Pixel | A debug build installed by hand | Not run yet. Needs the device |
| Real iPhone | The household's iPhone (TestFlight) | Needs an Apple Developer account | Not run yet. Needs the account |
| OS versions | Android 7 (API 24) up to current; iOS 15 up to current | Emulators or simulators where available, real devices before release | Not run yet |

## What every screen is checked for

Each screen is checked at 360, 430, 640 and 1024 px wide, in portrait and landscape. Check that:

- buttons work and navigation goes where it should;
- loading, empty and error states are shown;
- the offline notice appears;
- modals and forms work, including validation messages;
- text stays readable at 200% text size;
- screen-reader names, focus order and contrast meet WCAG 2.1 AA;
- photos keep their proportions (`object-fit: cover`, never stretched);
- the browser console has no errors.

## Performance targets

These are checked with generated gardens. The garden sizes are tested in Task 10 (`tests/e2e/garden-perf.spec.ts`, the
"a garden of N plants" tests, on `pixel` and `tablet`); the full set is part of the release checks. Task 10's brief asks
for the first screen under 1.5 s and fewer than 40 image requests before scrolling, which the test asserts; the 1 s
target below is reported from a run with Chromium's CPU slowed 4×, an emulation, not a real 2021 phone (KI-29).

| Garden | Target |
|---|---|
| 50, 100, 250 and 500 plants, each with 3 photos | My Garden first paint under 1 s on a 2021 mid-range phone profile. Scrolling stays smooth. Only thumbnails load, lazily. Task 10, emulated: 0.07–0.13 s (dev server) and 0.04–0.05 s (production build) unthrottled, 0.18–0.34 s with the CPU slowed 4×; a cold open (reload on My Garden, dev server) 0.20–0.53 s, 0.63–0.90 s at 4×; 8 (phone) or 12 (tablet) thumbnails before scrolling; never a full photo |
| A plant with 300 photos | The timeline opens in under 1 s and loads images lazily |
| Start-up | Interactive within 2 s from the offline copy, before any network request |
| Photo processing | A 48 MP photo with EXIF orientation 6 comes out upright and resized without crashing (Task 9) |

## Results and failure log

Record every run that matters (a task's completion, a release check), plus every failure and how it was resolved. Use
this form:

`date | suite | counts | result | notes`

| Date | Suite | Counts | Result | Notes |
|---|---|---|---|---|
| 2026-12-04 | Unit | 51/51 | Pass | Task 3: dates, schedule and age, in the Toronto and Auckland time zones |
| 2026-12-04 | Database | 73/73 | Pass | After Task 4 fix round 1. Before the fix, 3 join-race tests failed (they proved the race), plus the realtime leak and owner-delete tests |
| 2026-12-04 | Unit | 65/65 | Pass | Task 5 first version |
| 2026-12-04 | Unit | 74/74 | Pass | Task 5 fix round 1. 4 new safety tests failed before the fix |
| 2026-12-04 | Unit | 97/97 | Pass | Task 6 fix round 1: password rules, safeLog, keepStorage, upcoming checks, reset link, sign-out check, phone-copy owner |
| 2026-12-04 | End-to-end (`auth`) | 81 passed, 4 skipped by design (17 tests on 5 projects: pixel, iphone, small 360 px, tablet, pixel-landscape) | Pass | Task 6. Chromium only; the iphone project is emulation, not Safari (R12). Reset link made with the admin API (the local stack allows 2 emails an hour) |
| 2026-12-04 | Unit | 106/106 | Pass | Task 7: household code, name and error helpers (8 new) |
| 2026-12-04 | End-to-end (`household`) | 13 passed, 32 skipped by design (9 tests; 8 two-person or API-driven flows run on `pixel` only, the share and layout test on all 5 projects) | Pass | Task 7. A on an iPhone 14 descriptor and B on Pixel 7 inside one test (Chromium emulation, not Safari). Before the screen existed all 9 failed |
| 2026-12-04 | End-to-end (`auth`) | 86 passed, 4 skipped by design | Pass | Regression check after the `auth.tsx` household-switch change |
| 2026-12-04 | Unit | 113/113 | Pass | Task 7 fix round 1: household switch rules (7 new), join answer carries the household id |
| 2026-12-04 | End-to-end (`household`) | 18 passed, 52 skipped by design (14 tests; 13 on `pixel` only) | Pass | Task 7 fix round 1. Before the fixes 5 of the 6 new tests failed (the sixth, the layout test, failed on a test mistake) |
| 2026-12-04 | End-to-end (`auth`) | 86 passed, 4 skipped by design | Pass | Regression after the household-switch rewrite in `auth.tsx` |
| 2026-12-04 | Unit | 119/119 | Pass | Task 7 fix round 2 (late answer guard, user binding) |
| 2026-12-04 | End-to-end (`household`) | 22 passed, 68 skipped by design | Pass | Task 7 fix round 2 |
| 2026-12-04 | End-to-end (`auth`) | 86 passed, 4 skipped by design (3 runs) | Pass | First run after round 2: 85 passed, 1 failed, test not captured and not reproduced in two further full runs (both 86 passed): unexplained, possibly timing |
| 2026-12-04 | Unit | 120/120 | Pass | Task 7 fix round 3 |
| 2026-12-04 | End-to-end (`household`) | 25 passed, 80 skipped by design | Pass | Task 7 fix round 3. One earlier run failed on the browser's own "WebSocket is closed before the connection is established" note after a reload; the test helper now ignores that note |
| 2026-12-04 | End-to-end (`auth`) | 86 passed, 4 skipped by design (2 runs) | Pass | Task 7 fix round 3 |
| 2026-12-04 | Unit | 122/122 | Pass | Task 7 fix round 4: the household notice's words for each case (2 new; both failed before) |
| 2026-12-04 | End-to-end (`household`) | 28 passed, 92 skipped by design (2 runs) | Pass | Task 7 fix round 4. The round-3 blanket filter is gone. The "WebSocket is closed before the connection is established" warning was traced (stack trace of `WebSocket.close`) to supabase-js's realtime socket closing itself on `pagehide` when a test closes a page about 200 ms after loading it; it is allowed only during that close step, in the one test that does it. 3 new tests and 3 changed ones failed on the old app code (6 failed, 1 regression guard passed). Two test races were also fixed: the sign-up helper now waits for the first sync's household check (a test read the phone copy before it was written), and the rename test waits for its own card's "Saved.". One run in between failed because a source file was edited while it ran (Vite reloaded `auth.tsx` mid-test); the two runs after were clean |
| 2026-12-04 | End-to-end (`auth`) | 86 passed, 4 skipped by design (2 runs) | Pass | Task 7 fix round 4. An earlier run had 1 failure ("auth: household check: unknown" in the sign-out test, pixel-landscape), reproduced on demand: the test went offline while the household check after the first sync was on its way. The sign-up helper now waits for that check (the round-2 unexplained failure was probably the same) |
| 2026-12-04 | Unit | 122/122 | Pass | Task 7 fix round 5 (no unit change) |
| 2026-12-04 | End-to-end (`household`) | 31 passed, 104 skipped by design (2 runs) | Pass | Task 7 fix round 5. The removal notice and its lost count are stored before the owner read; 3 new tests and 2 changed ones failed on 91001c1 (5 of 5). Correction to the round-3 row above: rebuilt from the commits (ae32b92's tests and copy on b175207's app code), that RED was 7 failed, 14 passed, not 8 and 13 |
| 2026-12-04 | End-to-end (`auth`) | 86 passed, 4 skipped by design | Pass | Task 7 fix round 5 |
| 2026-12-04 | Unit | 141/141 | Pass | Task 8: 19 room tests (`categories.test.ts`). Before the actions existed all 18 first-written tests failed (`createGardenActions is not a function`). Mutation checks: without the drain's wait for `after`, 4 fail; without the wipe check in `commitChange`, 1 fails |
| 2026-12-04 | End-to-end (`categories`) | 12 passed, 28 skipped by design (2 runs) | Pass | Task 8: 8 tests; the order, reload and layout test on all 5 projects, the rest on `pixel` (one with A on an iPhone 14 descriptor and B on Pixel 7, Chromium). Before the screen existed all 11 that ran failed. A real-touch drag (CDP touch events) fails if the handle loses `touch-action: none` |
| 2026-12-04 | End-to-end (`household`) | 31 passed, 104 skipped by design | Pass | Task 8 regression (the shared `useOnline` hook) |
| 2026-12-04 | End-to-end (`auth`) | 86 passed, 4 skipped by design | Pass | Task 8 regression (Profile links) |
| 2026-12-04 | Unit | 152/152 | Pass | Task 8 fix round 1: room deletes through `delete_category` (`categories.test.ts` 23, new `roomNotices.test.ts` 6), the household switch's write stop (KI-21, `householdSwitch.test.ts` +1), code-point house order. On 0f62e73 the new and changed tests failed (14, plus `roomNotices.test.ts` not loading); with the old fake's move the crossed-delete test failed on its 3 held/waiting entries (KI-19). Mutation checks: without the write stop, without the pull keeping a queued delete's rows, without the target room in `after`, or without the notice's wipe check, a test fails each time; a full-row rename upsert fails the 19th test (deleted room brought back) |
| 2026-12-04 | Database (`test:db`) | 79/79 (5 files) | Pass | Task 8 fix round 1: new `delete-category.test.ts` (6 tests, all failed before the migration was applied locally: function not found). Without the `FOR UPDATE` lock, the two-session last-rooms race fails |
| 2026-12-04 | End-to-end (`categories`) | 13 passed, 32 skipped by design (2 runs) | Pass | Task 8 fix round 1: 9 tests, including crossed deletes on two phones to the end, the always-present connection note, the picker for a room that looks empty (a server-only plant goes to the chosen room), focus after a failed add, and the Galaxy Tab S9 descriptors in portrait and landscape. On 0f62e73, 3 of the pixel run failed; the failed-add focus check failed with the round-0 focus handling |
| 2026-12-04 | Unit | 158/158 | Pass | Task 8 fix round 2: sign-out's write stop (KI-21, `signOutCheck.test.ts` +3), a failed switch reopening writes (`householdSwitch.test.ts` +2), the fake remote's code-point fallback (`categories.test.ts` +1). Before the fix 4 failed (the 3 sign-out tests on `countBeforeSignOut is not a function`, the failed-wipe test on a refused save); without the `stopWrites` line the 3 sign-out tests fail on behaviour (a save during the count succeeds); with the old fake's UTF-16 comparison the tie-break test fails. The superseded-switch test passed before the fix (a guard) |
| 2026-12-04 | End-to-end (`auth`) | 86 passed, 4 skipped by design | Pass | Task 8 fix round 2: the Stay test now also adds a room after Stay; with `staySignedIn` made a no-op it fails ("Porch added." never shown). A first run had 1 failure (iphone, weak password: Gate error) caused by this session's mutation check editing `signOutCheck.ts` while the dev server served the run (Vite HMR timestamps match the edit and restore to the second); the rerun on the finished tree passed |
| 2026-12-04 | End-to-end (`household`) | 31 passed, 104 skipped by design | Pass | Task 8 fix round 2 regression (switch failure path) |
| 2026-12-04 | End-to-end (`categories`) | 13 passed, 32 skipped by design | Pass | Task 8 fix round 2 regression |
| 2026-12-04 | End-to-end (`household`) | 31 passed, 104 skipped by design | Pass | Task 8 fix round 1 regression (switch write stop, shared form styles) |
| 2026-12-04 | End-to-end (`auth`) | 86 passed, 4 skipped by design | Pass | Task 8 fix round 1 regression |
| 2026-12-04 | Unit | 178/178 | Pass | Task 9: `species.test.ts` 8, `addPlant.test.ts` 7, `plantRoom.test.ts` 5, `outbox.test.ts` changed (see below). Before the code existed, all 11 first-written add-plant and KI-19 tests failed (`not implemented` from the stubs, and no `PlantError` yet). Mutation checks: without the photo row and watering waiting for their plant, 3 fail; with uploads not keyed by the plant, 2 fail; without the room recovery, 3 fail; without the pictures built in as `data:` URLs, 1 fails. `outbox.test.ts` "5 refusals hold…" expected a watering of a held plant to be sent (KI-5's bug); it now expects that watering to wait and another plant's to be sent |
| 2026-12-04 | Database (`test:db`) | 79/79 (5 files) | Pass | Task 9 regression (no database change) |
| 2026-12-04 | End-to-end (`photos`, `add-plant`) | 21 passed, 15 skipped by design (9 tests on 4 projects: pixel, iphone, tablet, pixel-landscape; the 3 photo tests and the offline Pothos test on all 4, the rest on `pixel`) | Pass | Task 9. Chromium with `--use-fake-device-for-media-stream`. The photo tests failed before `photos.ts` existed. The screen tests were written after the screen; mutation checks instead: without the camera stop when hidden, or on close, the release test fails; without the room recovery the two-phone KI-19 test fails; without the portal the camera starts 8 px down and the Pothos test fails. First runs found two app faults, both fixed: room chips with a hidden input that a tap on the name couldn't reach in tests (the input now covers the chip), and the default pictures failing to load offline (now built in, R27) |
| 2026-12-04 | End-to-end (`categories`, `household`, `auth`) | 9, 27 and 18 passed on `pixel` | Pass | Task 9 regression |
| 2026-12-04 | Unit | 191/191 | Pass | Task 9 fix round 1: `joinStop.test.ts` 5 (KI-24), `addPlant.test.ts` +5 (year, photo kinds, signed out, narrower waits), `dates.test.ts` +2 (`isDay`, `periodStart` moved there), `safeLog.test.ts` +1 (DOMException name). RED before each fix (`stopWritesAround is not a function`; the year accepted; the photo kind lost; a plant saved with no author; `isDay` missing; the watering held back; '0' for NotAllowedError). Mutation checks: without the stop before the call, 2 fail; without the generation check on resume, the sign-out overlap test fails; without blocking a waiting upload's file, 1 fails; with the old watering wait, 2 fail; without a photo row's file waits, 2 fail |
| 2026-12-04 | End-to-end (`add-plant`, `photos`) | 14 passed, 6 skipped by design (pixel, iphone) | Pass | Task 9 fix round 1: the camera's focus trap and its logged kinds failed before the fix; with the old capture code the "frame that cannot be drawn" test fails. The fake camera flag is now added to each project's own launch options, on Chromium only |
| 2026-12-04 | End-to-end (`household`, `auth`, `categories`) | 28, 18 and 9 passed on `pixel` | Pass | Task 9 fix round 1. New KI-24 test failed before the fix (the plant was saved during the join call). Two flaky tests found and fixed (test races, explained): `auth` "garden can't be found" failed 2 of 6 sequence runs (Try again and back-online merged into one retry; the test now waits for the second call), 0 of 4 after; `household` "removed with a change still waiting" failed once on the realtime pagehide warning (its reloads now use `pageGoesAway`), 0 of 2 full runs after |
| 2026-12-05 | Unit | 224/224 (24 files) | Pass | Task 10: `gardenView.test.ts` 28 (sort, filters, search, archived, card facts in Toronto and Auckland, remembered view and sort), `photoCache.test.ts` 5. RED: all 28 and all 5 failed against `not implemented` stubs |
| 2026-12-05 | End-to-end (`garden`, `add-plant`, `photos`) | 48 passed, 47 skipped by design (garden 22/23, add-plant 11/24, photos 15/0) on pixel, iphone, small, tablet, pixel-landscape | Pass | Task 10. Chromium only (iphone is the iPhone 14 profile on Chromium, R12). Before the screen existed all 7 garden tests run on `pixel` failed. The big-garden numbers are in the Task 10 report and above (all emulation) |
| 2026-12-05 | End-to-end (`auth`, `household`, `categories`) | 55 passed on `pixel` | Pass | Task 10 regression (App shell, garden context) |
| 2026-12-05 | Unit | 227/227 (24 files) | Pass | Task 10 fix round 1: `coverPhoto` (2) and `blobsMissing` (1) new; all 3 failed against `not implemented` stubs first |
| 2026-12-05 | End-to-end (`garden`, `garden-perf`, `add-plant`) | 27 passed, 11 skipped by design on `pixel` and `tablet`; then `garden` and `photos` 34 passed, 21 skipped on all five projects | Pass | Task 10 fix round 1. Before the fixes 6 of 8 `garden` tests on `pixel` failed (a sync cut a 250-plant garden to 48 cards; no read-failed state; all-archived dead end; offline note with every photo on the phone; heading read "Fernando Needs a check"). The perf block moved to `garden-perf.spec.ts` and now times a cold open too |
| 2026-12-05 | End-to-end (`auth`, `household`, `categories`) | 55 passed on `pixel` | Pass | Task 10 fix round 1 regression (garden context) |
