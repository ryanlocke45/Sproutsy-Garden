# Decisions

This file records the owner's decisions and the builder's rulings. Read it before changing behaviour or design.

- Newest entries go at the bottom of each section.
- A ruling is the builder's call where the design and the plan were silent. The owner can overrule any of them.
- When a decision changes, edit it in place and add the date. Don't add a contradicting line.

## Owner decisions

| Date | Decision |
|---|---|
| 2026-12-04 | Build a plant app for the owner's household first, then release it on the App Store and Google Play. It will make money later. Basic tracking is never paywalled. |
| 2026-12-04 | The phones are an **iPhone** and a **Google Pixel**. Both platforms are needed from stage 1. |
| 2026-12-04 | **Our own on-device recogniser** identifies plants. No outside identification API (Pl@ntNet, Plant.id or AI) is used, and no photo is sent anywhere to be identified. |
| 2026-12-04 | **Our own care guide**, gathered from web sources and written in our own words with source links kept. No paid plant-data service (Perenual was ruled out). |
| 2026-12-04 | **A shared household, as in SpendFolio.** Data lives on the phones with a cloud copy in Supabase. The whole garden is shared within a household. |
| 2026-12-04 | The design was approved, and so was the stage 1 plan, run with subagent-driven development. |
| 2026-12-04 | The app is named **Sproutsy Garden**, with app id `com.sproutsygarden.app`. The repository is `ryanlocke45/Sproutsy-Garden`, and it is **public**. |
| 2026-12-04 | The mockups (`design/mockups.html`) were approved. Default plant pictures can be replaced with the person's own photo. |
| 2026-12-04 | Realtime and the household work the same way as SpendFolio's. |
| 2026-12-04 | The camera and security settings match SpendFolio's. The biometric lock is not copied, because SpendFolio offers it only on the website. |
| 2026-12-04 | **Dark mode: yes.** Built in stage 1 as Task 13A (System / Light / Dark, default System), after the owner approves dark mockups. |
| 2026-12-04 | **A hosted Supabase project: yes** (free tier for the household now, plus a separate staging project). Not created yet: see `docs/known-issues.md` Q3. |
| 2026-12-04 | **Legal documents:** drafted by adapting SpendFolio's, in `docs/legal/`, for professional review. |
| 2026-12-04 | **The Grove Plant Care plugin is added** as a research tool. It is used only to find and cross-check primary sources for our own care guide, never copied (`docs/api-integrations.md`). |
| 2026-12-04 | **The owner shared a "houseplant-care" Claude skill**, a third-party prompt with an unknown licence. It is used as a **design reference** for the stage 5 "plant rescue" problem finder and the "Problems" section of the care guide:<br>• diagnose before watering, and suspect overwatering first;<br>• read old versus new leaves;<br>• inputs: symptom, which leaves, how fast, window direction and distance, watering habit, drainage, pets;<br>• outputs: likely cause, how to confirm it, the fix, what not to do, a care routine keyed to the light, a fit check, and an honest "recover or let go" verdict.<br>It holds no plant data. Its text is not copied into the app. |
| 2026-12-04 | **Permanent development, testing, security and release standards** apply, in `CLAUDE.md`. They are a commercial-quality bar: tablets, landscape, and Chrome, Safari, Firefox and Edge are supported. There are performance targets for gardens of up to 500 plants, a backup and recovery strategy, legal and privacy preparation for Canada and the US, and the milestone reporting format. |

## Builder's rulings

| # | Ruling | Why | Cost if wrong |
|---|---|---|---|
| R1 | Logic tasks went ahead while the mockups awaited approval. Screens waited for the owner's approval. | Logic doesn't depend on the look. | None. Screens waited. |
| R2 | The owner's approval of the mockups is that task's review. | It's a visual draft. | None. |
| R3 | The fonts `@fontsource-variable/fraunces` and `/figtree` are bundled. | The approved mockups use them, and the app must work offline. | Remove two packages. |
| R4 | For a month or year acquisition date, "before" is judged against the start of that period. | Approximate dates are stored as the period start. | One comparison. |
| R5 | Rename to Sproutsy Garden throughout. | Owner decision. | String edits. |
| R6 | A plant with no photo shows a default picture for its species group (8 SVGs, plus one for custom names). Every place that shows it offers "Use your own photo". | Owner request. | Artwork. |
| R7 | `join_household_with_code` returns `{ok, household_id \| error}`. | Failed attempts are recorded for rate limiting. | One call site. |
| R8 | Upserts never send `created_by`. The database fills it, and a trigger keeps it fixed. | Row security refuses another member's `created_by`. | None found. |
| R9 | Realtime follows SpendFolio's design. Only the four garden tables are published, with replica identity `(household_id, id)`, and `household_members` is not published. **Accepted residual:** a subscriber without a filter sees the row id and household id of another household's deletions, with no content. | Owner asked for SpendFolio's design. | Re-check before store launch. |
| R10 | A household's owner can't be deleted while the household exists (`ON DELETE RESTRICT`). Account deletion with a garden hand-over is stage 6 work. | Deleting one account must never wipe a shared garden. | Until stage 6, no account can be deleted. |
| R11 | Camera and security as in SpendFolio:<br>• in-app camera with a library fallback;<br>• password rules: at least 10 characters, a letter, a digit and a special character;<br>• Remember me, change password, sign out of this device;<br>• the browser is asked to keep the offline copy;<br>• `safeLog`;<br>• CSP and security headers;<br>• Android `allowBackup=false`;<br>• the iPhone's web storage is kept out of backups. | Owner request. | None. |
| R12 | Only Chromium is installed in the build environment. The "iphone" e2e project uses the iPhone 14 profile on Chromium. WebKit (Safari) runs are recorded as **Unverified** until they run in CI or on a device. | Browser installs aren't allowed in this environment. | Safari-only bugs surface later. |
| R13 | Following the owner's standards, every screen works at phone widths (360 and 430 px) and tablet widths (640–1024 px), in portrait and landscape. Wide screens use a centred content column. The e2e projects are `pixel`, `iphone`, `tablet` (Galaxy Tab S9) and `pixel-landscape`. Firefox, Edge, desktop Safari and iPad (WebKit) are added to the release checks. | Owner standards (2026-12-04). | Layout rework if the owner wants a different tablet layout. |
| R14 | ~~Dark mode not in stage 1.~~ Superseded the same day: the owner said yes, so it is Task 13A. Dark mockups are approved before it is built. | Owner decision. | None. |
| R20 | Room names are trimmed and 1–40 characters (counted as the database counts them, an emoji is one). A second room whose name matches another's ignoring case is refused, on add and on rename. | Joining with "bring my plants" already treats such rooms as one (`lower(name)` in `join_household_with_code`), and two rooms called the same would be confusing in the "Move its plants to" picker. Two phones adding the same name offline can still make two; the database allows it and the app shows both. | One check in `categoryNameProblem`. |
| R21 | Rooms are reordered by dragging the handle with **pointer events** (mouse, finger, pen; `touch-action: none` on the handle) and, for keyboards and screen readers, with Move up / Move down buttons. No drag library. | No drag library is approved; pointer events cover every platform. | Rework if the owner wants a library. |
| R22 | A change to an existing row is queued as an **`update` op**: only the changed fields, limited to the row's household. New rows stay `upsert`. | A Postgres upsert can't carry only some fields (NOT NULL and CHECK are checked on the row it would insert, even when the id exists), and a full-row upsert would undo another member's unpulled edit and bring back a row they deleted. | A rename of a room another member deleted meanwhile is dropped (the room stays deleted). |
| R23 | Deleting a room always asks first and always asks where its plants go ("Move its N plants to…", or "Delete Kitchen?" with the same picker when this phone knows of no plants in it, since another phone may have put some there). The delete is one call to the database function `delete_category(household, room, move_to)` (migration `20261205000300`, purely additive): on the server, in one transaction, every plant still in the room moves to the chosen room, then the room is deleted. If the chosen room was deleted on another phone meanwhile, the plants go to the first remaining room in house order and the person is told where (a room notice); the last room is never deleted (the server answers `last_category` and the phone gets it back); a room already deleted elsewhere is left as that phone left it. Fix round 1 replaced the round-0 `move_plants` op and per-plant `update` ops with this. | KI-19: with separate plant updates, a move and a delete, crossed deletes on two phones left three held changes and plants shown in a room that no longer exists. One server step can't half-apply, picks a room that exists, enforces "never the last room" on the server, and moves plants this phone has never seen. | One more database function to keep (tests in `tests/db/delete-category.test.ts`). A direct table DELETE (not used by the app) can still remove the last room. |
| — | The local stack's `additional_redirect_urls` includes `http://localhost:5173` (the dev server), so a password-reset email can return to the app in development. Production's list is set when the hosted project is created. | Reset links must return to the app's own address. | One config line. |
