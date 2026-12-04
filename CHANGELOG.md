# Changelog

This file records what changed in Sproutsy Garden. The newest entries come first. Released versions get a version number
and a date.

## Unreleased: stage 1 (foundation and watering), in progress on branch `stage-1`

### Added
- The design, the stage 1 plan and the approved mockups (`docs/superpowers/`, `design/mockups.html`).
- The project scaffold:
  - React 18, TypeScript, Vite, Tailwind and Vitest;
  - design tokens from the mockups;
  - the Fraunces and Figtree fonts, bundled.
- Local-day dates, the watering schedule (next check, snooze and skip) and plant age. Daylight-saving safe, and tested in
  two time zones.
- The database:
  - households with invite codes, joining, leaving and removing members;
  - garden tables with row-level security;
  - a private photo bucket;
  - realtime as in SpendFolio.
- The offline store: a copy of the garden on the device, an outbox of changes, household sync, and held changes.
- Sign-in and the app shell:
  - email and password sign-in and sign-up with the password rules, Remember me, Forgot password with a Set a new
    password screen, and Change password in Profile;
  - the tab bar (Home, My Garden, Add, Calendar, Profile) in a centred column that fits phones and tablets, with safe areas;
  - Calendar (the next 14 days), and a notice for changes held on the device with Try again and Discard;
  - sign-out that asks before it would lose unsent changes, and a phone copy that is wiped when someone else signs in.
- The Household screen (Profile → Household): invite code with Share, join with a code (bringing your plants or leaving them), leave, remove a member, rename the household and your name. Joining or leaving first sends any unsent changes, and a removed person's app switches back to their own garden and says how many changes, if any, could not be saved (or, if they joined another household from another device, says that this phone now shows that one).
- Rooms & categories (Profile → Rooms & categories): rooms in house order, reordered by dragging the handle or with
  Move up / Move down buttons; rename and Indoor/Outdoor in an Edit sheet; add a room; delete a room after confirming,
  always choosing where its plants go ("Move its N plants to…", or "Delete Kitchen?" with the same picker for a room
  with no plants on this phone, since another phone may have added some). The last room can't be deleted, and a second
  room with the same name (any case) is refused. Everything works offline and is sent when back online.
- Sync: changes to existing rows can be queued as field-only updates (never bringing back a row another member deleted,
  never undoing their edit of other fields). A room is deleted on the server by the database function `delete_category`,
  which moves every plant still in it (including ones this phone hasn't seen) and deletes it in one step; if the chosen
  room was deleted on another phone meanwhile, the plants go to the first remaining room and the person is told where
  (a notice at the top of the screen). The last room is never deleted on the server either.
- Permanent project standards and documentation:
  - `CLAUDE.md`;
  - `docs/architecture.md`, `security.md`, `testing.md`, `api-integrations.md`;
  - `docs/release-checklist.md`, `known-issues.md` and `decisions.md`;
  - this changelog.

### Fixed (found in review, before any release)
- Database:
  - Two joins at the same moment could move someone's garden into the wrong household.
  - Realtime could expose other households' member ids.
  - Deleting an owner's account deleted the shared garden.
- Sync:
  - Changes removed while a sync was running could be resent or come back.
  - Large gardens were cut off at 1,000 rows.
  - A resent photo upload was refused.
- Rooms (Task 8 review, fix round 1):
  - Crossed room deletes on two offline phones left changes held and plants shown in a room that no longer existed.
  - A change saved while a household switch was counting unsent changes could be wiped without being counted.
  - Deleting a room that looked empty could move another phone's plants to a room the person never chose.
  - Ties in house order depended on the phone's language; now a fixed order, as in the database.
  - The offline note is announced by screen readers (an always-present status), and focus returns to the room name after
    a failed add.
- Sign-out and household switches (Task 8 review, fix round 2):
  - A change saved while sign-out was counting unsent changes could be wiped without being counted.
  - After a household switch whose wipe failed, every change was refused until the app was reloaded.
