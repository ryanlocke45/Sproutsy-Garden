# Security and privacy requirements

These rules hold for every change. A review against this file is required for any change that touches:

- sign-in, sessions or passwords;
- households, invites or row-level security;
- storage or photos;
- the outbox and sync;
- logging;
- a third-party service or package;
- native permissions or configuration;
- anything before a release.

The reviewer is an independent agent or person who did not write the change. The results go in the change's report,
and open issues go in `docs/known-issues.md`.

## Requirements

### Accounts and sessions
- Sign-in is by email and password (Supabase Auth). Passwords need at least 10 characters, a letter, a digit and a
  special character, with a live checklist as the person types (as in SpendFolio).
- "Forgot password" works through Supabase's reset email. Error messages never reveal whether an email has an account.
- "Remember me" is on by default. When it is off, the session ends when the app closes. "Sign out of this device" signs
  out only that device.
- Sign-out wipes the device's offline copy (`forgetAll`). It waits at most 3 s for a sync in progress.

### Authorization and data isolation
- Every garden table has row-level security: a person reads and writes only rows of their own active household. `anon`
  has no privileges at all.
- Household changes go only through the security-definer functions, which re-check membership and ownership under
  locks. Client roles can't execute the internal helper functions.
- `created_by` is set by the database and can't be changed.
- Storage: the `plant-photos` bucket is private. Object names are checked against `{uuid}/{uuid}(_thumb)?.jpg`, and
  access requires the folder to be a plant of the caller's household. Only JPEG, at most 10 MB.
- Invite codes:
  - 8 characters, valid for 7 days;
  - at most 4 people per household;
  - failed join attempts are rate-limited to 10 per hour per person.
- Realtime publishes only the four garden tables, with replica identity `(household_id, id)`. Clients subscribe with a
  household filter and treat events only as "something changed".
  - **Accepted residual (R9):** a subscriber without a filter can see the row id and household id of another
    household's deletions. No content is exposed.

### Secrets
- The client may contain only the public Supabase URL and the anon key, injected at build time. The service-role key
  never appears in client code, the repository, logs, tests or reports.
- The repository is **public**. Never commit `.env*` files (git ignores them). Local stack keys are read at runtime.
- No API keys for third-party services exist. If one is ever needed, it lives only in a Supabase server function's
  secrets, never in the app.

### Data in transit and at rest
- All network traffic is HTTPS (Supabase). Plain HTTP is not allowed in the phone apps.
- The offline copy lives in the app's IndexedDB, inside the app sandbox. Android `allowBackup=false` and the iPhone's
  backup exclusion keep it out of cloud and device-transfer backups.
- Photos are uploaded only to the household's private bucket.

### Input validation
- Every form validates on the device:
  - watering frequency 1–365 days;
  - dates as valid `YYYY-MM-DD`, not in the future where that makes no sense;
  - names trimmed and length-limited.
- The database enforces the same limits with constraints and checks.
- Photos are re-encoded on the device before upload: resized to JPEG, which also strips EXIF location data.

### Logging and privacy
- There is no analytics, tracking or crash-reporting code.
- Logs go through `safeLog` and contain error kinds only. They never contain names, emails, plant notes, photo paths,
  household ids or keys.
- No plant photo is ever sent to an outside service (owner decision).

### Web and app hardening (Task 14)
- Content-Security-Policy with `default-src 'self'`, `connect-src` limited to the Supabase origin, `object-src 'none'`
  and `frame-ancestors 'none'`. The phone apps carry the same policy as a `<meta>` tag.
- Security headers as in SpendFolio's `public/_headers`.
- Android: only the CAMERA and POST_NOTIFICATIONS permissions are requested. No exact-alarm permission.
- iOS: the camera and photo library usage strings explain why they are needed.

### Dependencies
- New packages need the owner's approval (`CLAUDE.md`).
- `npm audit --omit=dev` must show no high or critical issues before a release. Package licences must allow commercial
  use.

## Review checklist

1. Who can now read or change what? Try it as a member of another household, as a removed member, and signed out.
2. What is logged, and could it contain personal data?
3. What leaves the device, and to where?
4. Does anything new need a secret, a permission or a third party? If so, it needs the owner's approval.
5. Is every input validated on the device and enforced in the database?
6. Can a failure (network, refusal, race) lose, duplicate or expose data?
7. Do tests prove the isolation, for example `tests/db/garden-rls.test.ts`, `households.test.ts`, `join-race.test.ts`
   and `realtime.test.ts`?

## Review record

| Date | Scope | Reviewer | Result |
|---|---|---|---|
| 2026-12-04 | Database: households, row-level security, storage policies, realtime (Task 4) | Independent review agent, with a re-review after fixes | 2 critical and 1 important issue found and fixed: the join race, the realtime leak and the owner-delete cascade. 73/73 database tests pass. |
| 2026-12-04 | Offline store, outbox and sync (Task 5) | Independent review agent, with a re-review after fixes | 3 important issues fixed: the stale drain and sign-out race, the 1,000-row cap on pulls, and repeated uploads not being recognised. 74/74 unit tests pass. |
