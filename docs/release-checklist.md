# Release checklist

Every release goes through this list: a household test build, a store build, or a website update. Each line is ticked
with evidence (a command and its counts, a run link, or a screenshot), or written as **Unverified: what, because why**.
The release goes ahead only when the owner says so.

## 1. Quality gate
- [ ] No open critical or high bugs in `docs/known-issues.md`.
- [ ] Unit, typecheck, lint, database and e2e suites all pass on every profile, with the counts recorded in `docs/testing.md`.
- [ ] Every essential flow tested end to end:
  - sign up, sign in, sign out, password reset;
  - create a household, invite, join (bring plants / leave them), leave, remove;
  - add a plant (search, browse, custom name, photo, default picture);
  - edit, archive and delete (with confirmation);
  - watering, snooze and skip, and reminders;
  - categories;
  - held changes.
- [ ] Offline end to end:
  - open the app with no connection;
  - water, add and edit;
  - restart;
  - reconnect, and the changes sync;
  - two phones both water offline, and both entries are kept;
  - a change the server keeps refusing is held, then retried or discarded.
- [ ] Performance targets met (`docs/testing.md`), for gardens of 50, 100, 250 and 500 plants.
- [ ] No console errors or warnings in any e2e run.

## 2. Security and privacy
- [ ] An independent security review of everything since the last release, against `docs/security.md`. Results recorded there.
- [ ] `npm audit --omit=dev` shows no high or critical issues. Package licences allow commercial use.
- [ ] Searched the build and the repository for secrets: no service-role key, and no `.env` files committed.
- [ ] Row-level security and storage isolation tests pass. They are run against the target project too, with test accounts.
- [ ] Logs checked for personal data. There is no analytics or crash-reporting code (or, if the owner has approved some, it is documented and disclosed).

## 3. Data, backup and recovery
- [ ] Migrations applied to the staging project, the app tested against it, and the migrations are additive only.
- [ ] A backup of the production database and photo storage exists. **A restore has been tested** into a scratch project, with the date recorded.
- [ ] Changing phones, reinstalling, and losing a phone have each been tested: sign in on a fresh install, and the whole garden and photos come back.
- [ ] Rollback plan written: the previous build and the previous database state, and how to return to them.

## 4. Platforms
- [ ] Android: a release build installed on a real phone, or emulators from API 24 up to current. Camera, notifications, photo library, Back button, landscape and tablet checked.
- [ ] iPhone and iPad: a TestFlight build on a real device. Camera and photo-library prompts, notifications, safe areas, landscape and iPad layout checked.
- [ ] Web: Chrome, Safari, Firefox and Edge on desktop; tablet browser layouts.
- [ ] Anything not run on a real device is listed as **Requires real-device verification**.

## 5. Legal and store
- [ ] A Privacy Policy, Terms of Service, disclaimer, acceptable-use policy and data-retention policy, reviewed by a professional. They cover PIPEDA, Quebec Law 25, CCPA/CPRA and FTC rules. Drafts are in `docs/legal/`.
- [ ] In-app account deletion and download my data. Both are required by Apple and Google, and arrive in stage 6.
- [ ] Apple privacy "nutrition label" and Google Play Data safety form filled in to match what the app actually does.
- [ ] Subscription disclosures, if Premium is introduced.
- [ ] App icon, splash screen, screenshots (phone and tablet), store descriptions, age rating and support URL.
- [ ] Version name and build number raised on both platforms. The changelog entry is written.
- [ ] Production configuration checked: the right Supabase URL and anon key, debug flags off, CSP in place.
- [ ] Supabase Auth settings checked: email confirmation on, the redirect URLs listed, and the email templates still use `{{ .ConfirmationURL }}` (KI-15). A sign-up confirmation and a password reset have each been tested end to end with a real inbox.

## 6. Approval
- [ ] The owner has read the report, using the ten headings in `CLAUDE.md`, and approved the release in the conversation.
