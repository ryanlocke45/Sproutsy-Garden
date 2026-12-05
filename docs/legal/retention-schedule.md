Status: DRAFT for professional review — not in force — version 0.1 (2026-12-04)

# How long Sproutsy Garden keeps information (draft for the owner)

Canada's privacy law (PIPEDA, Principle 4.5) asks that personal information be kept only as long as it is needed and
then destroyed, under a written schedule. This is that schedule, built from what the code does today (stage 1) and what
is planned. Where the Privacy Policy says something different, the policy is changed with the owner's approval, never
silently here. [LAWYER: whether the periods are appropriate under PIPEDA, Quebec Law 25 and US state laws]

## What is kept, and for how long

| Information | Where | Kept | How it goes | Checked in |
|---|---|---|---|---|
| Account: email, password (hashed by Supabase Auth, never seen by us) | Supabase Auth | Until the person deletes the account | Account deletion [MUST BE BUILT BEFORE LAUNCH]; within 30 days of an emailed request | `docs/known-issues.md` KI-2 |
| Display name, role, date joined | `household_members` | While the person is in a household | Moves with the person when they leave or join; removed with the account (`ON DELETE CASCADE`) | `supabase/migrations/20261205000100_households.sql` |
| Household: name, owner, dormant flag | `households` | While the household exists | Deleted with the last person's account [MUST BE BUILT BEFORE LAUNCH]. Today an owner's account can't be deleted at all (`ON DELETE RESTRICT`, decision R10) | same |
| A garden left behind when joining another household ("dormant") | `households` and its garden rows | While the person's account exists; it comes back if they leave | Deleted with the account [MUST BE BUILT BEFORE LAUNCH] | same, `_restore_household` |
| Invite codes (who created each, when and by whom it was used) | `household_invites` | Valid 7 days or until used; **the row stays until the household is deleted** | With the household; `used_by` is cleared when that person's account is deleted | same |
| Wrong invite-code attempts (account, time) | `join_attempts` | About a day: rows older than a day are deleted **the next time anyone tries to join** | Pruned inside `join_household_with_code`; with the account | same |
| Garden: rooms, plants, notes, waterings and skips with notes, propagation, photo records and captions, who made each entry | `categories`, `plants`, `care_events`, `plant_photos` | While the household exists, until a member deletes the item | A member deletes it (deleting a plant deletes its events and photo rows); deleted with the household | `supabase/migrations/20261205000200_garden.sql` |
| Plant photos and thumbnails | Supabase Storage, private bucket `plant-photos` | Until the photo or its plant is deleted, or the household is | [TO CONFIRM: that the app removes the storage files when a photo or plant is deleted, including offline; the database rows cascade but the files are removed by app code] | `src/lib/supabase.ts` (`.remove`) |
| Entries made by someone who has left the household | The garden tables | Stay with the household, labelled with `created_by` | [TO CONFIRM design: keep the name, or show "a former member"] | `created_by` has no foreign key to the account |
| The offline copy (garden, photo blobs, outbox) | IndexedDB on each phone or browser | Until sign-out, uninstall or clearing the app's data | `forgetAll()` on sign-out; kept out of Android and iCloud backups | `src/lib/local/db.ts`, `docs/security.md` |
| Scheduled watering reminders | The phone's local notification system | Until rescheduled or the app is signed out | [TO CONFIRM: that sign-out and account deletion cancel scheduled reminders] | Task 13 |
| Sign-in logs (IP address, device type) | Supabase | [TO CONFIRM: the period on the plan used] | Supabase removes them | — |
| Password-reset and other auth emails | The person's inbox; Supabase's email logs | [TO CONFIRM] | — | — |
| Support emails | [SUPPORT EMAIL] inbox [TO CONFIRM provider] | [TO CONFIRM: 12 months, as in SpendFolio] | Deleted by hand | — |
| Database and photo backups | **None yet** (KI-1) | [TO CONFIRM once built: SpendFolio keeps 30 days for the database, 14 days for photos] | Expire; never used to restore a deleted account | `docs/known-issues.md` KI-1 |
| Breach register | [TO CONFIRM location] | At least 24 months after each breach (the minimum in Canada's Breach of Security Safeguards Regulations) [LAWYER: Quebec's register] | Kept, then removed | — |
| Downloaded data files | The person's own device | Outside Sproutsy Garden once downloaded | — | [MUST BE BUILT BEFORE LAUNCH] |
| [ONLY IF PREMIUM IS INTRODUCED] Purchase records (product, date, store reference; no card) | [TO CONFIRM] | While the account exists | With the account | — |
| [ONLY IF PREMIUM IS INTRODUCED] Business records: store sales and payout reports | The owner's files | [TO CONFIRM with an accountant: 6 years is the usual Canada Revenue Agency rule] | Deleted after that | — |

## On leaving a household

- **A member leaves, or is removed by the owner:** their membership row is removed. They go back to their dormant
  garden if they have one, or to a new, empty household. The shared garden stays with the household, including every
  plant, photo, watering and note they added. Nothing is copied out to them. [TO CONFIRM design; the Privacy Policy and
  Terms say this plainly, because a person may expect to take "their" plants with them]
- **The owner** can leave only once everyone else has left (`owner_cannot_leave`). They then have a household of one.
- **On the leaver's phone:** [TO CONFIRM: that the next pull replaces the local copy with the new household's garden, so
  the old household's photos and notes don't stay cached on that phone]

## On account deletion [MUST BE BUILT BEFORE LAUNCH: see account-deletion.md]

| The person is… | What happens |
|---|---|
| Alone in their household | The household, its whole garden and every photo file are deleted, with any dormant garden, invite codes, join attempts, membership and the account. |
| A member of a shared household (not the owner) | Their membership, dormant garden and account are deleted. The shared garden stays with the other members [TO CONFIRM how their entries are labelled]. |
| The owner of a shared household | Ownership passes to another member [TO CONFIRM: chosen by the owner, or the longest-standing member], then as above. |

A minimal record is kept only where the law requires it [LAWYER: what, if anything].

## Open points for the owner

1. **Invite codes** are never deleted while the household exists, though they stop working after 7 days. A clean-up
   after, say, 30 days would follow the principle better. It needs a database job, so a migration: your approval.
2. **Wrong-attempt rows** are pruned only when someone next tries to join. A daily job would make "about a day" true for
   everyone. Same approval.
3. **Dormant gardens** are kept for the life of the account. Should a person be told they have one, and be able to
   delete it?
4. **Entries by people who have left** stay with the household. Decide whether their display name stays on them.
5. **Backups:** once built (KI-1), add their periods here and to the Privacy Policy before launch.
6. Review this table once a year, and whenever a new kind of information is stored.

---

## Adapted from SpendFolio

- **Kept:** the format of SpendFolio's `docs/legal/retention-schedule.md` (information, where, how long, how it goes,
  where it is checked), the PIPEDA 4.5 framing, the account and offline-copy rows, the breach register's 24 months, and
  the open-points list.
- **Changed:** household rows. In SpendFolio, shared items become private again when someone leaves; in Sproutsy the
  garden belongs to the household and stays with it. SpendFolio ends the household when its owner deletes their
  account; Sproutsy is to hand it over.
- **Removed:** error reports (90 days), support-inbox error alerts, Premium purchases and store messages, scan
  allowances, rewarded scans and the monthly summary log. Sproutsy has none of these.
- **New:** dormant gardens, invite codes, join attempts, photo files and local reminders.
