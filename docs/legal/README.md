Status: DRAFT for professional review — not in force — version 0.1 (2026-12-04)

# Sproutsy Garden: legal and privacy documents

**Every file here is a DRAFT. None has been reviewed by a lawyer, none is in the app, and none is in force.** They were
adapted on 4 December 2026 from the owner's other app, SpendFolio, and from Sproutsy's own design and code. They make
no claim that the app complies with any law: that is for a professional to judge.

## The rule

Legal text (Privacy Policy, Terms, Disclaimer, consent wording, store privacy answers) changes **only with the owner's
explicit approval** (`CLAUDE.md`, Rules). Drafts stay in this folder, marked for professional review. When approved and
reviewed, the text goes into the app (`src/copy.ts` or a legal screen) and onto the website, with a version date, and
existing users get notice of material changes.

## The files

| File | What it is | Status |
|---|---|---|
| `privacy-policy.md` | The Privacy Policy shown in the app and on the website | DRAFT, not reviewed by a lawyer |
| `terms-of-service.md` | The Terms of Service, including the disclaimer of warranties, limitation of liability and the acceptable-use rules (section 8) | DRAFT, not reviewed by a lawyer |
| `disclaimer.md` | The care-guide, toxicity, identification and reminder disclaimers, as short in-app lines and a full page | DRAFT, not reviewed by a lawyer |
| `retention-schedule.md` | What is kept, for how long, and what happens on deletion and on leaving a household (internal) | DRAFT, for the owner |
| `account-deletion.md` | The user-facing deletion steps and web page text, and what has to be built (Apple and Google requirements) | DRAFT; the feature is not built |
| `store-privacy-answers.md` | Draft answers for Apple's App Privacy label and Google Play's Data safety form | DRAFT, to re-check against the release build |
| `lawyer-briefing.md` | What the app is, for the reviewing lawyer | DRAFT |
| `questions-for-advisers.md` | Every point needing a professional's decision, numbered, with the official sources | DRAFT |

## Markers used in the drafts

| Marker | Meaning |
|---|---|
| `[TO CONFIRM]` | A fact the owner must confirm; nothing was invented to fill it |
| `[LAWYER]` | A point that needs a lawyer's decision (each is a question in `questions-for-advisers.md`) |
| `[MUST BE BUILT BEFORE LAUNCH]` | The draft describes something the app doesn't do yet |
| `[ONLY IF PREMIUM IS INTRODUCED]` | A placeholder for subscription and purchase disclosures |
| `[ONLY IF A WIKIPEDIA LOOKUP IS APPROVED AND BUILT]` | The planned stage 3 lookup, not built and not yet approved |
| `[OPERATOR LEGAL NAME]`, `[PRIVACY CONTACT EMAIL]`, `[SUPPORT EMAIL]`, `[MAILING ADDRESS]`, `[PROVINCE]`, `[PRIVACY POLICY URL]`, `[DELETION PAGE URL]` | Placeholders. **The repository is public:** don't write the owner's personal name, email or address into these files |

## Before any of this can be published

1. The owner fills in the placeholders and answers the `[TO CONFIRM]` points.
2. A lawyer reviews the documents with `lawyer-briefing.md` and `questions-for-advisers.md`.
3. Account deletion, Download my data and the deletion web page are built (stage 6).
4. A backup exists, or the policy keeps its "no backups yet" wording.
5. The store answers are re-checked against the release build.

## Not covered here

- French versions (question 12 in `questions-for-advisers.md`).
- A Quebec privacy impact assessment for transfers outside Quebec (question 8); SpendFolio's
  `docs/legal/quebec-transfer-assessment.md` is the model if one is needed.
- A separate acceptable-use policy: the release checklist (`docs/release-checklist.md`, section 5) lists one; section 8
  of the Terms is meant to cover it, as SpendFolio does (question 22).

---

## Adapted from SpendFolio

- **Kept:** SpendFolio's rule that legal text is drafted, never applied, without the owner's approval, and its habit of
  keeping internal legal documents (briefing, questions, retention schedule) next to the published ones.
- **Changed:** SpendFolio's published texts live in the app source (`src/components/legal/docs/`, English and French)
  with a `LEGAL_VERSION` date that triggers notice to existing accounts; Sproutsy's are still Markdown drafts, English
  only. When they are applied, a similar version date and notice will be needed.
