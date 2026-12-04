# Outside services and the API the app calls

This file lists every service the app talks to, what data it receives, and how failures are handled. Adding a service
that receives any data needs the owner's approval, and this file is updated in the same change.

## Summary

| Service | Used for | Data it receives | Cost | Status |
|---|---|---|---|---|
| **Supabase** | Accounts, the household's cloud copy, photo storage, realtime | Email, display name, the household's garden records and photos | Free tier while the household uses it; paid tier expected at store launch | Built against the local stack. No hosted project yet |
| Local notifications on the device (`@capacitor/local-notifications`) | Daily watering reminders | Nothing: scheduled and shown on the phone, no push service | Free | Task 13 |
| Wikipedia REST API (stage 3, planned) | A short summary for species outside our care guide, labelled "from Wikipedia" | The species name being looked up, and the device's IP address | Free | Not built. Needs the owner's approval when stage 3 is planned |

**Not used, by the owner's decision:** Pl@ntNet, Plant.id, Perenual, any AI or cloud identification, analytics, crash
reporting and ad networks. Plant identification (stage 4) and the care guide (stage 3) run on the device, so they need
no outside API.

## Supabase: the calls the app makes

All calls go through `@supabase/supabase-js` with the anon key and the signed-in person's session. Row-level security
decides what each call may see (`docs/security.md`).

| Call | Where | Notes |
|---|---|---|
| `auth.signUp`, `signInWithPassword`, `signOut`, `resetPasswordForEmail`, `updateUser` | `src/lib/auth.tsx`, `src/lib/supabase.ts` | Task 6 |
| `rpc('ensure_household', { p_display_name })` | after sign-in | Creates or restores the person's household |
| `rpc('create_household_invite')`, `current_household_invite`, `join_household_with_code(p_code, p_bring_plants)`, `leave_household`, `remove_household_member(p_user_id)`, `rename_household(p_name)`, `set_display_name(p_name)` | Household screen (Task 7) | `join_household_with_code` returns `{ok, household_id \| error}` (R7) |
| `from(table).upsert(row, { onConflict: 'id' })`, `.delete().eq('id', …)` | `src/lib/local/sync.ts` via the `Remote` | Tables: categories, plants, care_events, plant_photos. `created_by` is never sent (R8) |
| `from(table).update(patch).eq('id', …).eq('household_id', …)` | `src/lib/local/sync.ts` via the `Remote` | Field-only changes of existing rows (R22) |
| `rpc('delete_category', { p_household_id, p_id, p_move_to })` | `src/lib/local/sync.ts` via the `Remote` | Deleting a room (R23). Returns `{ok, deleted, moved_to, moved_to_name, fallback, moved}` or `{ok: false, error: 'last_category' \| 'not_in_household' \| 'invalid'}` |
| `from(table).select('*').eq('household_id', …).order('id').range(…)` | the pull (`src/lib/local/paging.ts`) | 1,000 rows per page. Any page error fails the pull |
| `storage.from('plant-photos').upload(path, blob, { upsert: false })`, `.remove(paths)`, `.download(path)` | `src/lib/supabase.ts` | "Already exists" counts as sent |
| `channel(...).on('postgres_changes', { filter: 'household_id=eq.<id>' })` | `startSync` | Events are only a trigger to drain and pull |

## Failure handling

The rules for every service:

- **No connection or a timeout:** the action is saved on the device and sent later. The garden stays fully usable.
  Screens that need the internet (joining a household, password reset) say so.
- **Refused** (validation, permission): the change is retried. After 5 refusals it is held on the device with a notice,
  Try again and Discard. Nothing is dropped silently.
- **An unexpected response shape** is treated as a refusal, never as success. A pull that fails keeps the local copy.
- **Rate limits and outages:** the same as "no connection". Known gaps are tracked in `docs/known-issues.md`: 5xx and 429
  responses currently count as refusals, with no back-off.
- A third-party failure must never block access to the existing garden.

## Testing outside services

- Supabase is tested against the local stack: the database suite and the e2e suite.
- Unit tests use a fake `Remote` that can be told to go offline, refuse, or answer slowly.
- A hosted project is tested only with dedicated test accounts.
- Before stage 3 adds Wikipedia: test success, missing pages, a slow response, offline, an unexpected format and a rate
  limit. Cache results on the device, and always show the bundled general-care text as the fallback.

## Research tools used while building (not part of the app)

These help Claude while it builds Sproutsy Garden. The app never calls them, and no person's data goes to them.

| Tool | What it is | How it may be used | Never |
|---|---|---|---|
| **Grove Plant Care** (Claude plugin, added by the owner 2026-12-04) | The published plant-care cards of Grove Plant Care, a commercial plant-care app for iPhone. Each fact cites its sources (university extension services, the ASPCA). Grove is a **direct competitor**: a household plant app with shared care lists. | **Stage 3 research aid:** find the primary sources for a species, then read those sources and cross-check our facts (watering, light, temperature, toxicity). Our guide is written in our own words from the **primary sources**, and cites them, not Grove. It is also useful to check whether two sources agree. | Copying Grove's wording, structure or care ratings into the app. Citing Grove as a source. Using `request_plant`, which sends a request to Grove, without the owner's OK. Sending anything but plant names. |

No terms of use for reusing Grove's content were found in its library (checked 2026-12-04). Until they allow it, its text is treated as all rights reserved.

