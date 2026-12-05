Status: DRAFT for professional review — not in force — version 0.1 (2026-12-04)

# Account deletion and Download my data

**[MUST BE BUILT BEFORE LAUNCH]** Neither exists yet. Today no account can be deleted: every person owns a household,
and an owner's account is protected by `ON DELETE RESTRICT` (`docs/decisions.md` R10, `docs/known-issues.md` KI-2).
Both are stage 6 work, and both are required by Apple and Google before the store launch.

Part 1 is the text for people (the in-app screen and the public web page). Part 2 is what has to be built.

## Part 1. For people: "Delete your Sproutsy Garden account"

This is the proposed text for the public page at [DELETION PAGE URL] and for the in-app screen. [TO CONFIRM wording
with the owner; every in-app string goes into `src/copy.ts`.]

> You can permanently delete your Sproutsy Garden account at any time. Deletion is immediate and can't be undone.
>
> **Before you delete:** download a copy of your garden and photos (Profile → [TO CONFIRM path] → Download my data).
>
> **Delete from inside the app**
>
> 1. Open Sproutsy Garden and sign in. You don't need the phone app: you can also sign in on our website in any browser.
> 2. Go to Profile, then [TO CONFIRM: Account].
> 3. Tap "Delete my account".
> 4. If you share a household, the app tells you what will happen to the shared garden (below).
> 5. Type DELETE [TO CONFIRM: or enter your password] to confirm. Your account is deleted right away.
>
> **Can't sign in? Ask us by email**
>
> Email [PRIVACY CONTACT EMAIL] from the address on your account. We will delete it within 30 days and confirm by reply.
>
> **What happens to your garden**
>
> - **If you're on your own:** your garden, every photo and all its history are deleted.
> - **If you share a household:** the shared garden stays with the other members, because it's theirs too. That
>   includes the plants, photos and notes you added. [TO CONFIRM: your entries will show "a former member" instead of
>   your name.] If you are the household's owner, it passes to [TO CONFIRM: the member you choose / the member who
>   joined first].
> - **A garden you left behind** when you joined your household is deleted.
>
> **What gets erased:** your sign-in account and email address, your display name, your household membership, and any
> garden you have on your own, with its photos.
>
> **What may remain:**
>
> - The shared garden, for the other members of your household (above).
> - Copies you downloaded or shared yourself.
> - [ONLY ONCE BACKUPS EXIST: encrypted backups, for up to [TO CONFIRM] days, then overwritten. We never use them to
>   restore a deleted account.]
> - A minimal record only where the law requires us to keep one. [LAWYER]
>
> **On your phone:** deleting your account signs you out and clears the app's copy of your garden and its scheduled
> reminders. Uninstalling the app doesn't delete your account.

**Download my data (in-app text):**

> Download a copy of everything in your garden: your plants, rooms, waterings, notes, propagation and photos, and your
> account details. [TO CONFIRM format: for example a ZIP holding a structured file (JSON or CSV) and the photos.] This
> needs an internet connection.

## Part 2. What has to be built

### Store requirements this answers

- **Apple** (App Store Review Guideline 5.1.1(v)): an app that lets people create an account must let them start
  deleting it from inside the app. Deactivating is not enough. [LAWYER/owner: re-check the current guideline at
  developer.apple.com/app-store/review/guidelines/ before submission]
- **Google Play** (account deletion requirements): the app must offer deletion inside the app, and the Data safety form
  must give a **web link** where people can ask for deletion without reinstalling the app. The page must name the app,
  give the steps, and say what is deleted or kept and for how long. [re-check Google's current policy in Play Console
  Help, "Understanding Google Play's app account deletion requirements", before submission]
- **Privacy law:** the right to withdraw consent and ask for deletion (PIPEDA, Quebec Law 25, US state laws), and
  Quebec's right to portability in a structured, commonly used technological format (Download my data). [LAWYER]

### Components (each needs the owner's approval; a new server function is an architecture change)

1. **A server-side deletion step.** Deleting a sign-in account needs Supabase's service-role key, which must never be
   in the app. SpendFolio uses a `delete-account` server function for this. Sproutsy has no server functions yet
   (`docs/architecture.md`, "No other servers"), so adding one changes the architecture: explain it to the owner and get
   approval first. It must:
   - check the caller's session (only the person themselves can delete their account);
   - run the household hand-over and deletions in one transaction, under the same person and household locks as the
     household functions, so a join or leave running at the same time can't corrupt the household;
   - delete the photo files from `plant-photos` for every plant that is deleted (database rows cascade; storage files
     don't);
   - delete the Auth user last, once everything else succeeded;
   - log error kinds only (`safeLog`), never names, emails or ids.
2. **The household hand-over** [TO CONFIRM design]:
   - alone (household of one): delete the household, its garden and photo files;
   - member of a shared household: remove the membership; keep the shared garden; decide how `created_by` entries are
     shown (the column has no foreign key, so entries survive; the display name lookup will find no member);
   - owner of a shared household: transfer `households.owner_id` and the `owner` role to another member first, then as
     for a member;
   - delete any dormant household the person owns, with its garden and photo files;
   - invites: delete those the person created for a household that is deleted; clear `used_by` (already `SET NULL`).
3. **The in-app screen:** Profile → Account → Delete my account, with a clear explanation of what happens to a shared
   garden, a typed or password confirmation, an "internet needed" state when offline, and, after success, sign-out
   with `forgetAll()` and cancellation of scheduled reminders.
4. **The public web page** at [DELETION PAGE URL], with Part 1's text and the email route. It must work without
   signing in and without the app installed (Google's requirement).
5. **The email route:** a documented process for requests from people who can't sign in: confirm the request came from
   the account's address, delete within 30 days, reply to confirm, and record the request [TO CONFIRM where].
6. **Download my data:** a file with the person's account details and the household garden, in a structured, commonly
   used format, plus the photos. [LAWYER: what to include from a shared garden: entries by other members?]
7. **Tests:** database tests for each case above (alone, member, owner with members, dormant garden, a join racing the
   deletion), checks that no other household's rows or photos are touched, and e2e tests for the screens. A security
   review against `docs/security.md` before merging.
8. **Documents to update when it lands:** the Privacy Policy (sections 7 and 10), `retention-schedule.md`,
   `store-privacy-answers.md` (the deletion link), `docs/architecture.md`, `docs/security.md` and
   `docs/api-integrations.md`.

---

## Adapted from SpendFolio

- **Kept:** the structure and wording of SpendFolio's public deletion page (`src/components/legal/publicPageText.ts`,
  `/delete-account`): sign in on the web without the app, type DELETE to confirm, immediate deletion, an email route with
  30 days and a reply, "what gets erased" and "what may remain"; and its server-function approach.
- **Changed:** SpendFolio's owner deleting their account ends the shared household for everyone, and each person keeps
  their own records. In Sproutsy the garden belongs to the household, so it is handed over instead.
- **Removed:** receipts, Premium, error alerts and the Gemini note.
