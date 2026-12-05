Status: DRAFT for professional review — not in force — version 0.1 (2026-12-04)

# Draft answers: Apple App Privacy label and Google Play Data safety form

Based only on what the app does or is designed to do (`docs/architecture.md`, `docs/security.md`,
`docs/api-integrations.md`, the migrations). Before submitting, re-check each answer against the release build and the
stores' current questions, which change. The answers must match the Privacy Policy exactly. [TO CONFIRM every row
against the release build; LAWYER where marked]

**What makes these answers simple:** no analytics, tracking or crash-reporting code; no ads or ad identifiers; no
location; no payments; photos re-encoded on the phone, which removes EXIF location; plant recognition on the phone, so
scanned photos are not "collected" unless saved to the garden; reminders scheduled on the phone with no push service.
The only processor is Supabase.

## Apple: App Privacy (App Store Connect)

**Do you or your third-party partners collect data from this app?** Yes.

**Tracking: is data used to track people?** No. No data is linked with other companies' data for advertising or shared
with data brokers. The app never shows the App Tracking Transparency prompt.

| Data type (Apple's category) | Collected? | Linked to the person? | Used for tracking? | Purposes |
|---|---|---|---|---|
| Contact Info → Email Address | Yes | Yes | No | App Functionality (sign-in, password reset) |
| Contact Info → Name | Yes [TO CONFIRM: the display name may be a real name, so declare it] | Yes | No | App Functionality (shown to the household) |
| User Content → Photos or Videos | Yes (plant photos saved to the garden) | Yes | No | App Functionality |
| User Content → Other User Content | Yes (plant names, rooms, notes, waterings, propagation, captions, household name) | Yes | No | App Functionality |
| Identifiers → User ID | Yes (the account id, used for household membership and "who made each entry") | Yes | No | App Functionality |
| Identifiers → Device ID | No | — | — | — |
| Location (precise or coarse) | No (EXIF removed before upload; no location permission) [TO CONFIRM by test] | — | — | — |
| Usage Data, Diagnostics | No (no analytics or crash reporting) [TO CONFIRM: whether Supabase's sign-in logs of IP address and device type need declaring; Apple's definitions decide] | — | — | — |
| Purchases | No [ONLY IF PREMIUM IS INTRODUCED: Purchase History, App Functionality, linked] | — | — | — |
| Health & Fitness, Financial Info, Contacts, Browsing History, Search History, Sensitive Info | No | — | — | — |

**Other App Store items:**

- Privacy Policy URL: [PRIVACY POLICY URL] (required).
- Account deletion: in-app deletion is required (Guideline 5.1.1(v)) [MUST BE BUILT BEFORE LAUNCH].
- Usage strings for the camera and photo library (`ios/` Info.plist, Task 14) must say why: for example "Take photos of
  your plants for their timeline." [TO CONFIRM wording]
- Age rating questionnaire: no objectionable content. [LAWYER: toxicity information is reference content, not
  "medical/treatment information"; confirm how to answer]
- [ONLY IF STAGE 4 SENDS NOTHING] Review notes: "Plant identification runs on the device with a bundled model; no photo is
  sent to any server to be identified."

## Google Play: Data safety (Play Console → App content)

**Does your app collect or share any of the required user data types?** Yes.
**Is all of the user data collected by your app encrypted in transit?** Yes (HTTPS only; plain HTTP is not allowed in the
phone apps).
**Do you provide a way for users to request that their data is deleted?** Yes, in the app and at [DELETION PAGE URL]
[MUST BE BUILT BEFORE LAUNCH].
**Account creation:** Username and password (email and password). Delete-account URL: [DELETION PAGE URL].

| Data type (Google's category) | Collected | Shared | Optional or required | Purposes |
|---|---|---|---|---|
| Personal info → Email address | Yes | No | Required | App functionality, Account management |
| Personal info → Name | Yes [TO CONFIRM, as for Apple] | No | Required [TO CONFIRM: a default is made from the email if none is given] | App functionality |
| Personal info → User IDs | Yes | No | Required | App functionality, Account management |
| Photos and videos → Photos | Yes | No | Optional | App functionality |
| App activity → Other user-generated content | Yes (plant names, notes, waterings, propagation, captions) | No | Required [TO CONFIRM: a plant name is required; notes optional] | App functionality |
| Location | No | — | — | — |
| App info and performance (crash logs, diagnostics) | No | — | — | — |
| Device or other IDs | No | — | — | — |
| Financial info | No [ONLY IF PREMIUM IS INTRODUCED: Purchase history] | — | — | — |

**Notes for the form:**

- **"Shared" is No.** Google does not count transfers to a service provider that processes data on the developer's
  behalf (Supabase) as sharing, and household members are other users of the app, chosen by the person.
  [LAWYER/owner: re-check Google's current definitions]
- **On-device recognition** (stage 4): data processed only on the device and not sent off it is not "collected" under
  Google's definitions. The scanned photo is declared only because the person can save it to the garden.
- **Reminders:** local notifications send nothing anywhere; nothing to declare. Android asks for `POST_NOTIFICATIONS`.
- **Permissions:** only CAMERA and POST_NOTIFICATIONS (`docs/security.md`). Choosing photos from the library should use
  the system photo picker, which needs no permission; Google restricts broad photo-access permissions.
  [TO CONFIRM when the phone apps are built]
- **Target audience and content:** 13 and over [LAWYER], not designed for children, so the Families policy should not
  apply. Contains ads: No. In-app purchases: No [until Premium].
- **Independent security review:** No.
- Privacy Policy URL: [PRIVACY POLICY URL] (required).

---

## Adapted from SpendFolio

- **Kept:** the approach in SpendFolio's `docs/legal/pending-changes.md` (sections A5, F6 and H): store answers kept
  next to the policy and updated in the same change, Supabase treated as a processor (not "shared"), and "no tracking"
  declared only because nothing tracks.
- **Removed:** ads (AdMob's device ID and advertising data), purchases, receipt photos, financial info and diagnostics
  from error reports. Sproutsy has none of them.
- **New:** plant photos, user-generated garden content, the display name, on-device recognition and local reminders.
