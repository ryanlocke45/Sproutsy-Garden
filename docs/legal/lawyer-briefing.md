Status: DRAFT for professional review — not in force — version 0.1 (2026-12-04)

# Briefing for legal review of Sproutsy Garden's legal documents

**For:** a Canadian lawyer, ideally with Quebec privacy and consumer-protection experience, and US privacy experience
for the US launch. **From:** the owner of Sproutsy Garden [OPERATOR NAME and contact to be given directly, not written
here: the repository is public]. **Prepared:** 4 December 2026.

Send with this briefing:

- `privacy-policy.md`, `terms-of-service.md` and `disclaimer.md` (the drafts to review);
- `retention-schedule.md` and `account-deletion.md`;
- `store-privacy-answers.md`;
- `questions-for-advisers.md` (every question, numbered).

Nothing in these files contains anyone's personal information.

## 1. The product in brief

- **What it is:** Sproutsy Garden is a plant-care journal for households. People add their plants by name or photo
  (and later identify them with an on-device recogniser), log waterings with reminders, record propagation, keep a dated
  photo timeline of each plant, and read a care guide we write.
- **Households:** each person belongs to one household. A household has at most 4 people, who join only with an invite
  code (8 characters, valid 7 days). **The whole garden is shared**: every member sees and can change every plant,
  photo, watering and note, and sees who made each entry and each member's display name. Members do not see each
  other's email addresses.
- **No social features**, no public content, no messaging between users.
- **Personal information:** email, password (handled by Supabase Auth; the operator never sees it), display name
  (defaults to the part of the email before "@"), household membership and invite codes, plant records and notes,
  plant photos (re-encoded on the phone, which removes EXIF location), and who in the household made each entry.
- **Where it is stored:** in the household's account on Supabase (a US company); the region is planned to be Canada
  (AWS ca-central-1) [TO CONFIRM when the project is created]; plus a copy on each phone for offline use. The app does
  not claim that data stays on the device.
- **What it does not do:** no analytics, tracking or crash-reporting code; no ads; no AI; no photo is sent to an
  outside identification service (recognition runs on the phone); no sale or sharing of personal information.
  Reminders are scheduled locally on the phone, with no push service.
- **Third parties:** Supabase (hosting, database, storage, sign-in and its emails), as processor. Apple and Google as
  app distributors. Possibly later: a Wikipedia lookup of a species name (sends the species name and the device's IP
  address; planned, not built, needs the owner's approval).
- **Care content:** a care guide, Plant Tips, watering suggestions and toxicity notes (cats, dogs, people), written by
  us from reputable sources. Toxicity is checked against the ASPCA's lists. Identification can be wrong. One plant
  category is "herbs & edibles".
- **Platforms:** Android, iPhone, iPad and the web (one web app, wrapped with Capacitor for the stores).
- **Language:** English only for now.
- **Price:** free. A Premium tier may come later; basic plant tracking will never be paywalled.
- **Audience:** Canada and the United States. Not directed at children under 13 (or 16 in Quebec [TO CONFIRM]).
- **Status:** in development (stage 1 of 6). Account deletion, Download my data, legal pages and store builds are
  stage 6 work, before the store launch. No hosted database exists yet, and no backup exists yet.
- **Operator:** [individual or company, province: TO CONFIRM]. The same owner runs another app, SpendFolio, whose
  documents these drafts adapt.

The technical statements in the drafts were checked against the repository's code and design documents on
4 December 2026. Parts describing features not yet built are marked. The review needed is legal, not technical.

## 2. What we need from the review

1. Whether the Privacy Policy is accurate, complete and sufficient for PIPEDA, Quebec Law 25, the other provincial
   laws and the US state laws that apply at launch size (questions 1 to 16).
2. Whether the Terms of Service, including the disclaimer, limitation of liability and acceptable-use rules, are
   enforceable against consumers in Canada (Quebec in particular) and the United States (questions 17 to 24).
3. Whether the care-guide, toxicity and identification disclaimers are adequate and prominent enough, given a risk of
   physical harm to people and pets (questions 25 to 27).
4. The minimum age and children's privacy (questions 28 to 31).
5. The app store requirements and the draft store answers (questions 32 to 36).

The questions are in `questions-for-advisers.md`, numbered.

## 3. What is deliberately undecided

- The operator's legal identity, province, mailing address and privacy contact (placeholders in every document).
- The Supabase region (planned Canada).
- The account-deletion design for shared households (hand-over to which member; how a former member's entries are
  labelled).
- Whether French versions are needed before the app is offered in Quebec.
- Premium: whether it will exist, and whether it is a subscription.

---

## Adapted from SpendFolio

- **Kept:** the format of SpendFolio's `docs/legal/lawyer-briefing.md`: what to send, the product in brief, "the review
  needed is legal, not technical", and numbered questions.
- **Changed:** the owner is not named (the repository is public), the questions live in one file
  (`questions-for-advisers.md`) instead of being split between the two, and the product facts are Sproutsy's.
- **Removed:** every finance, receipt, bank, Gemini, ads, tax and Premium-purchase point, the GDPR question (Sproutsy is
  English only and offered in Canada and the US) and the accountant's questions (no revenue yet).
