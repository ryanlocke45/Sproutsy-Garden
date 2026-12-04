# Known issues and open questions

This is the register of known bugs, gaps, accepted risks and questions for the owner.

- Each row has an id, a severity, a status and an owner.
- When something is fixed, move its row to "Resolved" with the commit.
- Severity levels: **Critical** (data loss or a security hole), **High** (blocks a release), **Medium** (fix before the
  store launch), **Low** (polish).

## Open

| Id | Severity | Area | Issue | Plan |
|---|---|---|---|---|
| KI-1 | High | Backup | No off-site backup of the cloud database and photos exists yet. No hosted project exists either. | Before the household relies on the hosted app: a nightly backup of the database and storage, plus a tested restore (like SpendFolio's backup workflow). Needs the owner's go-ahead. |
| KI-2 | High | Accounts | No account can be deleted yet. A household's owner is protected by `ON DELETE RESTRICT`, and everyone owns a household. | Stage 6: account deletion that hands the household over, and download my data (a store requirement). |
| KI-3 | Medium | Testing | Safari's engine (WebKit) isn't run in this build environment (R12). Firefox, Edge and desktop Safari aren't run yet. | Run the e2e suite with WebKit and the desktop browsers in CI before the first test build. |
| KI-4 | Medium | Testing | Nothing has been run on a real phone yet. | A Pixel debug build after Task 14. An iPhone build needs the Apple Developer account. |
| KI-5 | Medium | Sync | A queued photo row, or a watering of a plant whose own upload was refused, doesn't wait for that plant. It can use up its attempts and be held. A photo row can arrive before its file. | Fix before merging stage 1: block on the parent plant's key as well as the row's own (the Task 5 review). |
| KI-6 | Medium | Sync | Server errors (5xx) and rate limits (429) count as refusals, with no back-off. A request that hangs has no timeout, which stalls sync until restart. | Add a request timeout. Treat 5xx and 429 as temporary, with back-off. |
| KI-7 | Low | Sync | Pulls page by offset. If another phone deletes rows mid-pull, a row can be missed until the next pull. | Switch to keyset paging (`id > last`). |
| KI-8 | Low | Sync | Sync errors are swallowed with no error kind, and there is no "last sync failed" state on screen. | Log the error kind through safeLog, and show a quiet status. |
| KI-9 | Low | Realtime | Accepted residual (R9): a subscriber without a filter sees the row id and household id of another household's deletions. | Re-check before the store launch. |
| KI-10 | Low | Local store | IndexedDB `open()` doesn't handle `onblocked` or `onversionchange`, so a future upgrade could hang with two tabs open. | Handle both before the first schema version 2. |
| KI-11 | Low | Tests | The join-race tests rely on a 3 s lock hold and may be flaky on slow machines. The two-phones sync test uses a hand-built snapshot. "One waters, the other skips" isn't tested. | Strengthen in the final stage 1 review. |
| KI-12 | Medium | Testing | Safe areas (notch, home indicator, landscape edges) are written in CSS (`env(safe-area-inset-*)`) but Chromium reports 0, so non-zero insets have not been seen on any screen. | Check on a Pixel debug build and an iPhone (with KI-4). |
| KI-13 | Medium | Accounts | A password-reset link opens the website. Returning from it into the phone apps (Capacitor) is not built or tested. The link also uses Supabase's direct link, which an email scanner can use up; SpendFolio's token_hash and verifyOtp approach needs a custom email template. | Decide the app link handling in Task 14. Add the custom recovery template before the first real users. |
| KI-14 | Low | Accounts | With email confirmation off (the local stack), signing up shows the neutral answer for an existing email, but a new email signs in at once, so the two can still be told apart. Production should have confirmation on. | Turn confirmation on in the hosted project. |
| KI-15 | Medium | Accounts | Email links work only with Supabase's default templates (`{{ .ConfirmationURL }}`, implicit flow). A production template using `{{ .TokenHash }}`, or a switch to the PKCE flow, would send `token_hash` or `code` links. The app treats those as a link problem, so sign-up confirmation would never sign the person in. | Keep the default templates, or add `verifyOtp`/code exchange first. The release checklist checks the templates. |
| KI-16 | Low | Accounts | By design, when a different person signs in on a phone, the previous person's unsent changes on that phone are wiped without asking. They can't be sent under someone else's account. | Accept for stage 1. Consider warning on the sign-in screen when the phone holds another person's unsent changes. |
| KI-17 | Low | Security | A crafted sign-in link carrying someone else's tokens would sign the person into that account ("login CSRF"). Supabase's default link handling behaves the same way. | Review before store launch. Consider showing which account is signed in after following an email link. |
| KI-18 | Low | Household | The notice that says how many changes on this phone couldn't be saved can be replaced by a later notice with a smaller count: a retry after a failed claim, a switch overtaken by a session change, or a second switch before the first notice is closed. Needs an unlikely double failure. | Keep the larger (or summed) count when replacing a notice. Triage in the stage 1 final review. |
| KI-19 | Medium | Sync | (Narrowed in Task 8 fix round 1: crossed room deletes now recover on their own; see Resolved.) A plant added or moved offline (Tasks 9 and 11) into a room another member deletes meanwhile is refused by the database (the room is gone) and held, and the phone shows it in a room that no longer exists until the held change is discarded. | When a plant write is refused because its room is gone, put it in the first remaining room (as `delete_category` does) and tell the person. Decide with Task 9. |
| KI-20 | Low | Sync | A pull reads which rows have unsent changes outside the transaction that replaces the phone copy. A change written in between can be overwritten on the phone until it is sent and the next pull brings it back. Nothing is lost (the outbox still has it), but the screen can show the old value for a moment. | Read the outbox inside `localReplaceHousehold`'s transaction. |
| KI-21 | Low | Household | (Part 1, a change saved between the count and the wipe of a household switch, fixed in Task 8 fix round 1, and the same window in sign-out, fixed in fix round 2: see Resolved.) The wipe counter and the write stop are per browser tab: a second tab of the same browser can still write the old household's rows after the first tab switched. Its ops can't reach the new household (every category change names its household, and row security refuses the rest), but they may show there as held. Also, if sign-out's one send is still running after its 3 s cap when the person chooses Stay, a room notice that send would have kept is dropped (the plants are moved as the server decided; only the message is lost). | Tell other tabs about a switch or wipe (BroadcastChannel). |
| KI-22 | Low | Rooms | The "never delete the last room" rule is enforced by `delete_category`, which the app uses. A plain table DELETE through the API (not something the app sends) can still remove a household's last room. The app then shows no rooms and the person can add one. | A trigger that refuses deleting a household's last room, except when the household itself is being deleted. |
| KI-23 | High | Release | Deleting a room needs migration `20261205000300_delete_category.sql` on the hosted database. Without it the server refuses the delete; it is held on the phone (Try again / Discard) and nothing is lost, but the room is not deleted. | Deploy the migration with (or before) the first build that has Task 8 (owner's go-ahead, release checklist). |

## Questions for the owner

| Id | Question | Why it matters |
|---|---|---|
| Q2 | Apple Developer account ($99/year, as an individual): the owner says "soon". | It's needed for any iPhone or iPad build (TestFlight) and for real-device testing. |
| Q3 | A hosted Supabase project. The owner said yes (2026-12-04), but it isn't created yet, for two reasons. First, this session's permission system refused the create call. Second, the Supabase organisation is on the free plan and already has 2 active projects (SpendFolio and an older \"bolt-native-database\"), which is the free plan's limit. **Options:** pause or delete the older project if it isn't used, or move the organisation to Pro ($25/month, more for each extra project). Then create \"Sproutsy Garden\" in Canada (ca-central-1), plus staging. The schema goes on after the stage 1 final review, with the owner's go-ahead. | Needed before the household can use the app on their phones. The backup plan (KI-1) depends on it. |
| Q4 | Should the repository stay public? Recommendation (2026-12-04): **make it private** now. | Anyone can read the code and the documentation. No secrets are in it, but private is usual for a commercial app. |
| Q5 | Legal documents: drafts adapted from SpendFolio's are in `docs/legal/`. Who will review them (a lawyer, or a reviewed template)? | They need a professional review for Canada (PIPEDA, Quebec Law 25) and the US (CCPA/CPRA, FTC) before the store launch. |

## Resolved

| Id | Issue | Resolution |
|---|---|---|
| Q1 | Dark mode? | Yes, in stage 1 as Task 13A (owner, 2026-12-04) |
| — | Join race could move a third person's garden into a household they never joined | Locks in id order, plus re-checks (6d738d1) |
| — | Realtime delete events exposed other households' member ids | Published tables and replica identity changed to SpendFolio's design (6d738d1) |
| — | Deleting an owner's account wiped the shared garden | `ON DELETE RESTRICT` (6d738d1) |
| — | A sync in progress could resend or bring back changes removed during it, or write the garden back after sign-out | Re-read before each send, one drain at a time, a wipe generation counter (074edbe) |
| — | Pulls stopped at 1,000 rows and then deleted the rest locally | Paged pulls, and a failed page keeps the local copy (074edbe) |
| — | A resent photo upload was refused for ever | "Already exists" counts as sent (074edbe) |
| KI-19 (part) | Crossed offline room deletes on two phones (A: Kitchen into Bedroom, B: Bedroom into Kitchen) left B with three held changes and its plants shown in a room that no longer exists | One server step, `delete_category`, with a fallback to the first remaining room and a room notice telling the person where the plants went; the last room is kept on the server too (Task 8 fix round 1) |
| KI-21 (part 1) | A change saved while a household switch counted the unsent changes could be wiped without being counted | The switch stops writes (`stopWrites`) before it counts; every change is refused until the wipe (Task 8 fix round 1) |
| KI-21 (part 1, sign-out) | A change saved while sign-out counted the unsent changes (or while its "unsaved changes" question was open) could be wiped without being counted | Sign-out sends once, then stops writes before it counts (`countBeforeSignOut`); Stay, a failed sign-out, or leaving Profile reopens them (`staySignedIn`), and the wipe does after a sign-out (Task 8 fix round 2) |
| — | After a household switch whose wipe failed, every change was refused ("couldn't save") until the app was reloaded, though the old garden was still shown | A switch that fails, and was not superseded, reopens writes (`resumeWrites`); a superseded one leaves the newer switch's stop alone (Task 8 fix round 2) |
