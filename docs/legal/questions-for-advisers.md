Status: DRAFT for professional review — not in force — version 0.1 (2026-12-04)

# Questions for the lawyer (and, later, the accountant)

Send this page together with `lawyer-briefing.md` (what the app is) and the drafts. Every place in the drafts marked
[LAWYER] is covered by a question here. Nothing here contains anyone's personal information.

**Sources.** The official pages below are where each rule is published. They were **not opened or re-checked in this
session** (no web browsing was done); the adviser should rely on the current official text, not on this list.

| Body | Where |
|---|---|
| Office of the Privacy Commissioner of Canada (PIPEDA, breach reporting) | priv.gc.ca |
| Commission d'accès à l'information du Québec (Law 25) | cai.gouv.qc.ca |
| Office québécois de la langue française (Charter of the French language) | oqlf.gouv.qc.ca |
| Office of the Information and Privacy Commissioner of Alberta; of British Columbia | oipc.ab.ca; oipc.bc.ca |
| California Privacy Protection Agency (CCPA/CPRA) | cppa.ca.gov |
| US Federal Trade Commission (FTC Act s. 5, COPPA) | ftc.gov |
| Apple: App Store Review Guidelines; App Privacy details | developer.apple.com/app-store/review/guidelines/; developer.apple.com/app-store/app-privacy-details/ |
| Google Play: Data safety; account deletion requirements; User Data policy; Families policy | Play Console Help (support.google.com/googleplay/android-developer) |

## Canada: PIPEDA

1. **Consent.** Is agreement to the Privacy Policy at sign-up meaningful consent for every purpose listed (section 3),
   given that the whole garden, including photos and notes, is shared with every household member? Does anything need
   separate, express consent?
2. **Household members' information.** Each entry shows who made it. When a person asks for access, correction or
   deletion, how should entries made by other members be handled? And when a member leaves, may their entries stay in
   the shared garden, labelled with their display name (privacy policy section 7, retention schedule)?
3. **Accountability and the processor.** Is Supabase's standard data processing agreement enough, and what must be on
   file (PIPEDA Principle 4.1.3)?
4. **Retention.** Are the periods in `retention-schedule.md` appropriate (Principle 4.5), particularly: invite codes
   kept until the household is deleted, and a garden left dormant for the life of the account?
5. **Openness.** What must be published about the person accountable (Principle 4.8.2: "the name or title, and the
   address")? Can a title and a business email replace a name, and is a PO box acceptable as the address?
6. **Breaches.** Is the breach wording enough, and what must the breach register contain (Breach of Security Safeguards
   Regulations: 24 months)?

## Quebec: Law 25 and the Charter of the French language

7. **Person in charge of the protection of personal information.** By default it is the person with the highest
   authority in the business. Must the title and contact details be published on the website, and what else applies to
   a small operator outside Quebec whose app Quebec residents can download?
8. **Privacy impact assessment for cross-border transfer (s. 17).** If the Supabase region is Canada (AWS
   ca-central-1), is an assessment still needed, given that Supabase is a US company whose support and subprocessors
   may be outside Quebec or Canada? If the region is not Canada, what must the assessment contain? (The owner's other app
   has one: SpendFolio's `docs/legal/quebec-transfer-assessment.md`, which can be adapted.)
9. **Privacy by default (s. 9.1).** Law 25 asks that technological products offer the highest level of confidentiality
   by default, without intervention. Sproutsy has no public settings, but joining a household shares the whole garden by
   design, and the person is asked whether to bring their plants. Is that consistent with privacy by default, or must the
   app offer more choice (for example, private notes or private photos)?
10. **Privacy impact assessment for a new product (s. 3.3).** Is one required for the app itself, or for the account
    deletion and household hand-over design?
11. **Incident register and notification to the CAI.** What must be kept, and is a shared register with PIPEDA's enough?
12. **French language.** The app and its documents are English only. Do the Charter's rules on contracts of adhesion
    (French first) and on software offered in Quebec mean French versions are needed before the app is offered in
    Quebec, or should Quebec be excluded from the store listings until then?

## Other provinces

13. **Alberta and British Columbia** have their own private-sector privacy laws, considered substantially similar to
    PIPEDA. Does anything in them change the documents for a small app operator outside those provinces?

## United States

14. **State privacy laws.** At launch size (a free app, no sale of data, no ads), do the comprehensive state laws apply
    (California CCPA/CPRA, and Colorado, Virginia, Connecticut, Texas, Oregon and others), given their thresholds? If
    not now, what should trigger a review? Is the policy's "United States" paragraph (rights, no sale, appeal by reply)
    enough meanwhile, and does California's CalOPPA need anything beyond the "Do Not Track" and Global Privacy Control
    statement in section 8?
15. **FTC.** Are the privacy claims ("no analytics, tracking or crash-reporting code", "no ads", "no AI", "recognition
    runs on your phone", "we do not sell or share") accurate as worded and safe under FTC Act section 5? Should any be
    narrowed (for example, Apple and Google may collect their own analytics about app downloads)?
16. **Breach notification.** Is the general wording ("as your state's law requires") enough?

## Terms of Service

17. **Limitation of liability (section 13).** Is the structure enforceable against consumers in Quebec (Consumer
    Protection Act s. 10, Civil Code art. 1474), elsewhere in Canada and in the US? What cap amount is appropriate for a
    free app (SpendFolio uses the greater of fees paid in 12 months and CAD $50)?
18. **Exclusions for plants and pets.** Can liability be limited for the loss of a plant, and what cannot be limited
    where the care guide or toxicity notes are said to have contributed to injury to a person or illness of a pet?
19. **Indemnity (section 14).** Keep, narrow or remove for consumers?
20. **Governing law and forum (section 17).** Which province should govern, and is anything needed for the US (an
    arbitration clause was deliberately left out, as in SpendFolio)?
21. **Changes to the Terms (section 16).** Is 30 days' notice in the app enough (Quebec CPA s. 11.2)?
22. **Acceptable use (section 8).** Are the rules enough for an app with no public content, or is a separate
    acceptable-use policy advisable (the release checklist lists one)?
23. **Shared content (sections 5 and 7).** Content a person adds stays with the household when they leave. Is the
    licence and the notice adequate?
24. **Subscriptions (section 6, placeholder).** If Premium is introduced as a subscription: what do provincial consumer
    laws and US state automatic-renewal laws require (disclosure before purchase, reminders, easy cancellation)? And the
    FTC's rules on negative-option and "click to cancel" offers? [Only if Premium is introduced]

## Disclaimers

25. **Care guide and toxicity.** Are the disclaimers (`disclaimer.md`) adequate and prominent enough, given that wrong
    toxicity information could contribute to harm to a child or a pet? Should toxicity notes be shown at all, or only
    with stronger wording?
26. **Emergency numbers.** Should the app list poison control and animal poison control numbers? If so, which official
    sources, for Canada (provincial centres) and the US?
27. **Identification and edible plants.** Is "never eat a plant because of the App's identification" enough, given a
    "herbs & edibles" category? And for content from Wikipedia, if that lookup is built: attribution and licence.

## Children and age

28. **Minimum age.** The facts given for these drafts are: not directed at children under 13, "or 16 in Quebec". Note:
    the owner's other app's briefing (SpendFolio `docs/legal/lawyer-briefing.md`, question 15a) says Law 25 requires
    parental consent only **under 14**. Which age is right for Quebec, and should the app use one age everywhere?
29. **COPPA.** With a minimum age of 13 and no child-directed content, is an age question or checkbox at sign-up enough
    to avoid "actual knowledge"? What should happen if a household member adds a child's photo to a plant's timeline?
30. **Teenagers.** For people between 13 and the age of majority: is a statement that a parent or guardian agrees enough
    for the Terms?
31. **US app-store age laws.** Texas (SB 2420) and, reportedly, Utah and Louisiana have laws requiring developers to use
    the app stores' age signals (SpendFolio `pending-changes.md` section L6 found Texas's applies since 4 June 2026, with
    Utah and Louisiana unconfirmed). Do they apply to Sproutsy, and from when?

## App stores

32. **Account deletion.** Does the design in `account-deletion.md` meet Apple's Guideline 5.1.1(v) and Google's account
    deletion requirements (in-app deletion, plus a web link for Google), including the shared-household hand-over?
33. **Data safety and App Privacy.** Are the draft answers in `store-privacy-answers.md` right, in particular: "Shared:
    No" for Supabase as a processor, the display name declared as "Name", and Supabase's sign-in logs (IP address and
    device type)?
34. **Apple's minimum licence terms.** Does section 18 of the Terms still match them?
35. **Age rating.** How to answer the questionnaires for an app with toxicity information.
36. **Operator identity in the stores.** A personal developer account shows the developer's name (and, on Google Play
    once anything is sold, an address). Is a company or a business address advisable before launch?

## For the accountant (only once Premium or other revenue is planned)

37. GST/HST registration and the stores' tax settings; US tax forms for Apple and Google; business-name registration;
    how long to keep sales and payout reports (6 years assumed). SpendFolio's `questions-for-advisers.md` has the full
    list, which applies as is.

---

## Adapted from SpendFolio

- **Kept:** the format of SpendFolio's `docs/legal/questions-for-advisers.md` and the questions in its briefing that still
  apply: limitation of liability in Quebec, indemnity, governing law, 30 days' notice, subscriptions, the transfer
  assessment, the privacy officer, breach response, US state laws and CalOPPA, minimum age and the US app-store age laws.
- **Changed:** grouped by law, numbered in one list, with the official sources named. Quebec's French-language question
  is sharper because Sproutsy is English only (SpendFolio has French versions).
- **Removed:** the Gramm-Leach-Bliley question, CASL and the monthly email, the Gemini disclosure, the GDPR question, the
  Washington health-data question, Newfoundland and Labrador distance-contract rules for Premium sales, and the home
  address question as worded.
- **New:** shared-household access and deletion, privacy by default (s. 9.1), the plant and pet liability limits,
  toxicity and edible-plant disclaimers, emergency numbers, COPPA and children's photos, and the account hand-over.
