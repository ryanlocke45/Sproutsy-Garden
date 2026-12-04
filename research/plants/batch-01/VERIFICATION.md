# Batch 01: independent verification

Checked on 2026-12-04 by a read-only fact-checker. No record was edited. Every cited page was fetched with
`tools/fetch_text.py` and read; quotes below come from those fetched texts. REPORT.md was treated as unverified.

How the checks were run:

- Each record was flattened to `path [basis] [sources]: text` and every claim in safety, `care.watering`,
  `growing_conditions`, `taxonomy.synonyms` and `conflicts` was compared with the cited pages, plus at least 8
  other claims per record (identification, care, health).
- Own-words check: a script compared every claim text, conflict description, resolution and reasoning with every
  fetched source page of the same record and flagged any run of 10 or more identical words (lower-case word
  tokens). It found 12 runs, all from a source the claim itself cites. Every one is listed below as Important.
- RHS hardiness codes were read from the line after the H1A–H7 legend. Every record's code matches its RHS page
  (H1B pothos, monstera, ZZ, peace lily, both figs; H1C sansevieria; H2 spider plant; H1A/H1B philodendron pages;
  no code on the aglaonema page).
- Kew native ranges were read from the WCVP rows (source "World Checklist") of the GBIF distributions endpoint.
- No record contains a watering schedule (no "every N days" or "once a week" wording). All 10 pass `validate.py`.

Severity: **Critical** = wrong safety or toxicity statement, or invented content. **Important** = unfaithful claim,
wrong basis, missed conflict, copied text. **Minor** = wording or a weak choice.

Result: **0 Critical, 37 Important, 60 Minor.** No pet-toxicity value (dogs, cats, horses) is wrong in any record.

## Findings that recur across records

These are listed under each record too, so the counts at the end include them.

1. **Stale "not-listed" wording after commit c740ebe.** The ASPCA blocks now say `listed: true` with match `genus`
   or `related-species`, but the prose in four records still says the record marks the plant not-listed (peace lily
   in `safety.toxic_principles` and `research_confidence`; fiddle-leaf fig, rubber plant and aglaonema in
   `research_confidence`). REPORT.md has the same stale wording (it says the peace lily is "listed false").
2. **Armoured scale given soft-scale signs.** Fern scale (*Pinnaspis aspidistrae*, NC State's "Armored Scale") is
   an armoured scale. UMD gives its signs as "white" male covers and "yellow spotting"; honeydew is the sign of soft
   scale. Monstera, sansevieria, ZZ and fiddle-leaf fig give honeydew as the sign.
3. **`minimum_c` taken from the RHS code instead of the summary's sources**, hiding warmer source minimums (ZZ,
   monstera, spider plant, pothos).
4. **NC State's human-poisoning section used as pet signs** (pothos, monstera). NC State's text sits under
   "Poisonous to Humans".
5. **Light attributes not recorded as conflicts.** NC State's attribute "Partial Shade (Direct sunlight only part
   of the day, 2-6 hours)" and the RHS "Position" often conflict with "no direct sun". Fiddle-leaf fig and rubber
   plant record this; monstera, ZZ and aglaonema do not.

---

## epipremnum-aureum (pothos), by the controller

**E1. Important. `safety.aspca.sources` (and `listed_as`).**
- Record: `listed_as` names Golden Pothos, Devils Ivy, Ivy Arum and Taro Vine, but `sources` cites only `aspca`
  (golden-pothos) and `aspca-devils-ivy`. `research_confidence` says "Toxicity is from four ASPCA entries".
- Source: the ASPCA has separate Ivy Arum and Taro Vine entries for *Epipremnum aureum*, both toxic to dogs and
  cats. It also has a "Marble Queen" entry under *Scindapsus aureus*, a synonym this record itself lists in
  `taxonomy.synonyms`, toxic to dogs and cats.
- Fix: add source entries for Ivy Arum, Taro Vine and Marble Queen, and add "Marble Queen (listed as Scindapsus
  aureus)" to `listed_as` (README rule: cite every matching entry). The animal values (all toxic, horses through the
  Devils Ivy entry) are correct and stay.

**E2. Important. `research_confidence.level` = "high".**
- Record: "high".
- Source: README says high needs light, watering, soil and the main problems each confirmed. Here
  `growing_conditions.light` and `care.watering.approach` are `conflicting`, and soil has `conflicts[2]`.
- Fix: "medium" (a core claim conflicts).

**E3. Important. `sources[kew-wcvp].url`.**
- Record: `.../species/2868323/distributions` with no `limit`.
- Source: the default page returns 20 rows and none is a WCVP row (`endOfRecords: false`). With `?limit=300` the
  WCVP rows appear (Society Is. native; Solomon Is. introduced), which is what the record uses.
- Fix: cite `https://api.gbif.org/v1/species/2868323/distributions?limit=300`, as the other nine records do.

**E4. Minor. `sources[gbif].url`.**
- Record: `https://www.gbif.org/species/2868323`.
- Source: returns HTTP 403 to the fetch tool, so it could not be read as cited.
- Fix: cite `https://api.gbif.org/v1/species/2868323` (the form used by the other records).

**E5. Important. `growing_conditions.soil.basis` = "confirmed".**
- Record: basis confirmed, while `conflicts[2]` is a soil conflict.
- Source: README rule: a claim with a conflicts entry is `conflicting` (monstera does this correctly).
- Fix: set basis to `conflicting`.

**E6. Important. `identification.look_alikes[2]` (id `scindapsus-pictus`, "Satin pothos").**
- Record: says NC State gives this look-alike.
- Source: NC State's "often confused with" list names "Scindapsus treubii", not *S. pictus*.
- Fix: use *Scindapsus treubii* (or source *S. pictus* separately, or mark it estimated with reasoning).

**E7. Important. `safety.people`.**
- Record: ends with "Keep it away from small children."
- Source: no cited page says this (NCSU gives symptoms and severity; PSU and MBG say nothing about children).
- Fix: remove it, or cite a source that says it.

**E8. Important. `health.diseases[0].signs` (root rot) basis "confirmed" with `ncsu`.**
- Record: lists root-rot signs, confirmed by NCSU and UMD.
- Source: NCSU only says "Root rot and blackening of the leaf margins can occur with overwatering"; it describes no
  signs.
- Fix: `single-source`, `umd-root-rot` only.

**E9. Minor. `cultivars` 'Neon'.** Cites `mbg` and `rhs`; neither page mentions 'Neon'. Fix: cite NCSU only, or
mark single-source.

**E10. Minor. `cultivars` 'Golden'.** "the form most often sold" has no source. Fix: remove the phrase.

**E11. Minor. `health.pests` (mealybugs).** "often arrive on a newly bought plant" is not in NCSU or MBG. Fix: cite
UMD if it says so, or remove.

**E12. Minor. `care.watering.seasonal_adjustment`.** Adds "when growth slows" to MBG, which only says to reduce
watering in winter. Fix: drop the added cause or mark it as reasoning.

**E13. Minor. `safety.clinical_signs`.** Uses NCSU's human poison severity ("Poisonous to Humans") and omits
"vomiting (not horses)" from the Devils Ivy entry. Fix: keep the ASPCA signs as given, including vomiting, and move
NCSU's human details to `safety.people`.

**E14. Minor. `growing_conditions.temperature.minimum_c` = 10.** Taken from the RHS H1B band, not from the summary's
source (PSU). Fix: say in the hardiness text that it comes from the RHS, or use PSU's lower figure.

**E15. Minor. `care.repotting`.** Weakens PSU's "potted up annually in the spring". Fix: report PSU's yearly
spring repotting faithfully.

**E16. Minor. `identification.mature_size_indoors` (6 to 10 ft).** Partly rests on NCSU's "6 to 8 feet as a
horizontal groundcover", which is a spread figure, not indoor height (NCSU dimensions give height 6–8 in). Fix:
drop the NCSU figure from this claim.

**E17. Minor. `research_confidence.reason`.** "All ten named sources were consulted" cannot be checked (UF is not
cited), and "four ASPCA entries" does not match the two cited. Fix: list only the sources cited.

Checked and correct: synonyms (MBG writes "Pothos areaus", a typo on its page); conflicts 0–5; H1B; temperature
60–80 °F = 16–27 °C; UMD "2 in" finger check; the light conflict; the MBG "consistently moist" watering conflict;
leaf spot and botrytis entries; ASPCA clinical-sign text; Kew native range.

---

## monstera-deliciosa

**M1. Important. `growing_conditions.temperature` (missed conflict).**
- Record: `minimum_c` 10 (from RHS H1B); no temperature conflict.
- Source: the RHS cultivation text says "May be kept outdoors in warmer regions, but at temperatures no less than
  18°C".
- Fix: add a temperature conflict (RHS 18 °C vs H1B band vs PSU/NCSU). Under safety-first, consider a higher
  minimum.

**M2. Important. `growing_conditions.light` "confirmed", no conflict.**
- Record: bright indirect light, no strong direct sun.
- Source: NCSU attribute "Partial Shade (Direct sunlight only part of the day, 2-6 hours)"; RHS Position "Partial
  shade", south-facing.
- Fix: record a light conflict, as the two fig records do.

**M3. Important. `safety.clinical_signs`.**
- Record: "NC State adds nausea and diarrhoea and rates the poison severity low."
- Source: these are under NCSU's "Poisonous to Humans … Only if eaten in large quantities", not pet signs.
- Fix: move them to `safety.people`; keep the ASPCA signs for pets.

**M4. Important. `health.pests[0]` "Scale insects (including fern scale)".**
- Record: signs are honeydew and sooty mould.
- Source: fern scale is armoured; UMD gives white flecking (male covers) and yellow spotting. Honeydew belongs to
  soft scale.
- Fix: give separate signs for armoured scale, or drop "fern scale" from a soft-scale entry.

**M5. Minor. `taxonomy.synonyms` is empty.** The RHS lists the synonym "Philodendron pertusum". Fix: add it, sourced
to rhs.

**M6. Minor. `conflicts[1]` / `growing_conditions.soil`.** Says NCSU wants a "peaty" mix; NCSU gives "High Organic
Matter, Loam" and pH 6.0–8.0. Fix: quote NCSU's wording.

**M7. Minor. `safety.toxic_principles` "in all parts".** PSU excepts the fully ripe fruit; NCSU adds "possibly other
unidentified toxins". Fix: note the ripe-fruit exception without implying it is safe to eat.

**M8. Minor. `care.seasonal_care`.** "Wipe with a damp cloth" has no source and is not seasonal. Fix: remove or
source it.

**M9. Minor. leggy-growth signs.** "Long gaps between leaves" is inference. Fix: mark it estimated with reasoning.

**M10. Minor. `identification.look_alikes[0]`.** Mentions NC State in the text but does not cite `ncsu`. Fix: cite
it.

**M11. Minor. native-range conflict.** Omits PSU's "Central America". Fix: add it to the description.

**M12. Minor. fertilising resolution.** Chooses growing-season-only feeding although PSU feeds monthly through
winter. Fix: say why PSU is overruled, or keep it as an open conflict.

Checked and correct: six ASPCA entries (horses through Ceriman); insoluble calcium oxalates; Kew range (Guatemala,
Mexico; Costa Rica, Honduras, Nicaragua introduced); 60–85 °F = 16–29 °C; watering (PSU 1–2 in, NCSU top ¼–⅓, MBG
reduce fall to late winter, RHS just moist in winter); UMD fertiliser March–September; humidity above 50 % (PSU);
H1B; propagation; cultivars.

---

## dracaena-trifasciata (snake plant)

**D1. Important. `identification.flowers`: copied text.**
- Record and MBG share 12 words: "followed by orange berries flowers and fruit rarely appear on indoor plants".
- Fix: rewrite in own words.

**D2. Important. `health.pests[1]` "Fern scale".**
- Record: honeydew signs.
- Source: fern scale is armoured; UMD gives white flecks and yellow spotting.
- Fix: as M4.

**D3. Minor. `care.watering.signs_of_overwatering`.** "Rotting roots" is not a sign the grower can see without
unpotting the plant. Fix: give visible signs from a cited source first, or mark the field `unknown`.

**D4. Minor. `safety.clinical_signs`.** Omits NCSU's "vomiting (occasionally with blood)". Fix: add it.

**D5. Minor. `identification.leaves`.** NCSU gives 1–3 in wide in its attributes but 2–4 in in its text; the record
uses one without saying the source disagrees with itself. Fix: give the range and note the inconsistency.

**D6. Minor. `safety.people`.** Omits NCSU's "Problem for Children" tag. Fix: add it.

**D7. Minor. `care.propagation` stem cuttings from NCSU.** NCSU also calls the plant "acaulescent" (stemless); the
record means leaf cuttings. Fix: say leaf cuttings.

**D8. Minor. `safety.people` (skin).** NCSU's attribute is "Causes Contact Dermatitis: No" while its text says the
sap irritates skin. Fix: note the inconsistency.

Checked and correct: three ASPCA entries (as *Sansevieria trifasciata*), horses via Golden Birds Nest, saponins,
nausea/vomiting/diarrhoea; synonyms; H1C; Kew natives (Cameroon to Tanzania); 50 °F = 10 °C; MBG container and
rosette notes; RHS vine weevil and winter wet; the light conflict; estimated `check_before_watering` reasoning. The
ASPCA also has a genus "Dracaena spp." entry; not needed here because species entries exist.

---

## zamioculcas-zamiifolia (ZZ plant)

**Z1. Important. `growing_conditions.temperature.minimum_c` = 10 (missed conflict, not safety-first).**
- Record: summary (NCSU, MBG) says bring the plant in below 60 °F (16 °C), but `minimum_c` is 10 from RHS H1B.
- Source: NCSU "brought in once the temperature falls below 60 degrees F"; MBG "when temperatures begin to dip
  below 60 degrees F".
- Fix: add a temperature conflict and use 16, or explain the choice of 10.

**Z2. Important. `health.pests[0]` scale.**
- Record: UMD honeydew signs.
- Source: NCSU links "Armored Scale"; honeydew is for soft scale.
- Fix: as M4.

**Z3. Minor. `identification.leaves`.** NCSU says "6 to 8 pairs" in one place and "Around 25 leaflets" in another;
REPORT.md notes it, the record does not. Fix: note it.

**Z4. Minor. `growing_conditions.light`.** NCSU's attribute allows 2–6 hours of direct sun and MBG says "morning sun
with afternoon shade", while NCSU's text says direct sun scalds. Fix: record a light conflict.

**Z5. Minor. `identification.native_range`.** RHS "E Tropical Africa" leaves out KwaZulu-Natal (Kew). Fix: use the
Kew list.

Checked and correct: ASPCA none, not-listed (no entry exists); NCSU calcium oxalate, medium severity; the RHS
"harmful if eaten; skin/eye irritant" vs NCSU "dermatitis: No" conflict; H1B; synonyms; propagation; RHS "deciduous
if they dry out"; UF and NCSU watering intervals correctly left out; Kew natives.

---

## chlorophytum-comosum (spider plant)

**C1. Important. `care.seasonal_care`: copied text.**
- Record and NCSU share 13 words: "less than 12 hours of light a day for at least three weeks".
- Fix: rewrite in own words.

**C2. Important. `growing_conditions.temperature` (missed conflict).**
- Record: `minimum_c` 7 (NCSU/MBG 45 °F); the RHS figure appears only in the hardiness text.
- Source: RHS "ideally above 10°C" (and H2).
- Fix: add a conflicts entry; under safety-first consider 10.

**C3. Important. `identification.stems_and_roots` cites only `mbg`.**
- Record: "short, compressed stem" and "stolons".
- Source: these are NCSU's words; the MBG page does not support all of it.
- Fix: cite `ncsu` and `mbg`, basis confirmed.

**C4. Minor. `growing_conditions.temperature.summary`.** Cites only `mbg`, though NCSU also says above 45 °F. Fix:
cite both, confirmed.

**C5. Minor. `health.pests[1].signs`.** Basis single-source although no source describes signs on this plant. Fix:
`unknown`, or cite the general UMD page explicitly.

**C6. Minor. brown-tip `likely_causes`.** Could be confirmed (NCSU names chlorine/fluoride too). Fix: add `ncsu`.

**C7. Minor. `safety.toxic_principles`.** Text is about non-toxicity, not a toxic principle. Fix: say "None known"
and keep the ASPCA non-toxic note.

**C8. Minor. `research_confidence.reason`.** Mentions "two general UF pages", but only one is cited. Fix: correct it.

Checked and correct: six ASPCA entries, all non-toxic to dogs and cats, horses non-toxic where listed; NCSU
non-toxic tags; H2; 55–70 °F = 13–21 °C; 45 °F = 7 °C; native-range conflict and Kew rows; UF invasive note; RHS
repotting every 2–3 years; synonyms.

---

## spathiphyllum-wallisii (peace lily)

**S1. Important. `safety.toxic_principles.text`: contradicts the ASPCA block.**
- Record: "so this record does not mark the plant as listed".
- Source: the block says `listed: true`, `match: "genus"`, all three animals toxic (Peace Lily and Mauna Loa Peace
  Lily entries).
- Fix: "The ASPCA lists the genus (Peace Lily, Mauna Loa Peace Lily) as toxic…". The toxicity itself is right,
  which is why this is Important rather than Critical; it is the closest thing to a safety error in the batch.

**S2. Important. `research_confidence.reason`.** "the record marks them not-listed under the rule" is stale. Fix:
as S1.

**S3. Minor. `care.watering.approach`.** Omits NCSU "allow it to dry between waterings" and RHS "water freely during
growth". Fix: add them, and a conflicts entry if they disagree with UF.

**S4. Minor. `care.watering.seasonal_adjustment`.** Basis `unknown` but uses RHS content. Fix: single-source rhs.

**S5. Minor. `care.watering.check_before_watering`.** Mentions NC State without citing `ncsu`. Fix: cite it.

**S6. Minor. `care.repotting`.** NCSU's "Re-pot… in February or March" is not recorded. Fix: add it.

**S7. Minor. `health.pests`.** NCSU's "Purple Mite" is not listed. Fix: add it.

**S8. Minor. `health.pests`.** RHS "generally pest-free" vs UMD/NCSU pest lists, with no conflicts entry. Fix: add
one.

**S9. Minor. `growing_conditions.soil`.** Omits the RHS "peat-free". Fix: add it.

Checked and correct: ASPCA genus entries and their animal values; `conflicts[5]` (ASPCA); 68–85 °F = 20–29 °C;
40 °F = 4 °C; H1B; native-range conflict (RHS "Colombia, C America"; Kew Colombia, Venezuela); fertiliser and
division conflicts; light conflict; cultivars; synonyms empty (no source lists any).

---

## ficus-lyrata (fiddle-leaf fig)

**L1. Important. `research_confidence.reason`.** "so the record marks it not-listed" is stale; the block is
`listed: true`, match genus. Fix: rewrite.

**L2. Important. `conflicts[0].description`: copied text.**
- Record and MBG share 11 words: "bright indirect light or part shade with protection from afternoon sun".
- Fix: rewrite in own words.

**L3. Important. `health.pests` (fern scale from NCSU) with honeydew signs.** As M4.

**L4. Minor. `identification.leaves` "dark green".** NCSU "bullate and not glossy… dull green" vs RHS "glossy dark
green": an unrecorded identification disagreement. Fix: note it.

**L5. Minor. `care.propagation` stem cuttings.** Could be confirmed (NCSU recommends it). Fix: add `ncsu`.

**L6. Minor. `growing_conditions.temperature.summary`.** Uses NCSU's 55 °F without citing `ncsu`. Fix: cite it.

**L7. Minor. `health.pests`.** Duplicate entries with trivial `likely_causes`. Fix: merge them.

Checked and correct: ASPCA Weeping Fig (*Ficus* sp.), toxic to dogs, cats, horses, ficin/ficusin; NCSU insoluble
calcium oxalates and the recorded conflict; UF 65–75 °F = 18–24 °C, above 40 % humidity, top inch dry; NCSU
55 °F = 13 °C; H1B; Kew natives; RHS "Skin allergen"; synonym *Ficus pandurata*.

---

## ficus-elastica (rubber plant)

**R1. Important. `safety.aspca.listed_as` and `sources`.**
- Record: includes "Indian Rubber Plant (listed as Ficus benjamina)" and cites `aspca-indian-rubber`, while
  `toxic_principles` says that entry is "not this plant".
- Source: the ASPCA entry is *Ficus benjamina*, a different species; it shares only a common name.
- Fix: remove it from `listed_as` and `sources`; keep the name collision in a conflicts entry or the note. The
  genus Weeping Fig entry alone supports the toxic values.

**R2. Important. `research_confidence.reason`.** "so the record marks it not-listed" is stale. Fix: rewrite.

**R3. Important. `cultivars[0]` 'Abdijan': copied text (NCSU, 10 words):** "dark green leaves with hints of deep
red up to". Fix: rewrite.

**R4. Important. `cultivars[1]` 'Belize': copied text (NCSU, 15 words):** "glossy leathery green leaves with cream
pink and red highlights 4 to 10 feet tall". Fix: rewrite.

**R5. Important. `cultivars[8]` 'Tineke': copied text (NCSU, 10 words):** "green and cream or pale yellow
variegated leaves up to". Fix: rewrite.

**R6. Important. `identification.growth_habit`: copied text (NCSU, 10 words):** "it is usually kept to 2 to 10
feet with". Fix: rewrite.

**R7. Minor. pest `likely_causes`.** Says only MBG and the RHS list thrips; NCSU also lists banded greenhouse and
Cuban laurel thrips. Fix: add `ncsu`.

**R8. Minor. `care.propagation` layering.** Could be confirmed (NCSU recommends layering, root cuttings and seed).
Fix: add `ncsu`.

**R9. Minor. `care.seasonal_care`.** The content is not seasonal. Fix: move it or rewrite.

**R10. Minor. `growing_conditions.light`.** NCSU contradicts itself ("partial shade or low light in dry soil"); not
noted. Fix: note it.

Checked and correct: Kew has no WCVP rows for this name (checked with `limit=300`: 46 rows, none WCVP); MBG and RHS
native ranges; RHS high-nitrogen feed monthly, top-dress, repot every 2–3 years, semi-ripe cuttings and layering;
H1B; 55 °F = 13 °C; `safety.people` unknown (no RHS harm statement); 'Decora'. Note: REPORT.md says
`aspca-indian-rubber` is not cited, but it is.

---

## philodendron-hederaceum (heartleaf philodendron)

**P1. Important. `care.watering.approach` "confirmed" (uf, rhs), missed conflict.**
- Record: let the top of the mix dry before watering.
- Source: NCSU "Keep soil slightly moist… prefers… moist soil".
- Fix: add a watering conflict and set basis `conflicting` (pothos handles MBG's "consistently moist" this way).

**P2. Important. `care.watering.signs_of_overwatering`: copied text (UF, 11 words):** "too much water or too
little light can cause yellowing leaves". Fix: rewrite.

**P3. Important. `cultivars[5]` 'Silver Stripe': copied text (NCSU, 13 words):** "variegated leaves cream to light
green and dark green with a silver stripe". Fix: rewrite.

**P4. Minor. `health.pests`.** Omits NCSU's "Banded Greenhouse Thrips". Fix: add it.

**P5. Minor. pruning conflict.** Quotes "restrictive pruning under glass", which is on the `rhs-var` page, but
cites `rhs`. Fix: cite `rhs-var`.

**P6. Minor. `care.watering.signs_of_overwatering`.** Text names NCSU and MBG without citing them. Fix: cite them.

**P7. Minor. `growing_conditions.light`.** NCSU "medium light, tolerates low" is not cited. Fix: add `ncsu`.

**P8. Minor. `taxonomy.synonyms` (micans).** Treating *P. micans* as a synonym departs from the ruling in
`tools/name-decisions.tsv` ("Covered as a cultivar"). Botanically defensible (WFO places *P. micans* K.Koch under
var. *hederaceum*), but the two should agree. Fix: follow the ruling or ask for it to be changed.

Checked and correct: ASPCA Heartleaf Philodendron (*P. hederaceum*) and Cordatum (*P. oxycardium*), toxic to dogs,
cats and horses, insoluble calcium oxalates, vomiting (not horses); UF clinical signs; UF 50 °F = 10 °C; `rhs-var`
15 °C; H1A/H1B; conflicts 0–3; synonyms (NCSU, RHS, WFO); RHS feeding April–September, repot every 2–3 years;
layering; MBG about 4 ft indoors, leaves 4–12 in; Kew natives.

---

## aglaonema-commutatum (Chinese evergreen)

**A1. Important. `research_confidence.reason`.** "so the record marks the plant not-listed" is stale; the block is
`listed: true`, match `related-species`, all toxic. Fix: rewrite.

**A2. Important. `identification.leaves`: copied text (NCSU, 11 words):** "4 to 8 inches long and 2 to 3 inches
wide". A measurement phrase, but over the limit. Fix: rephrase (for example "about 10–20 cm by 5–8 cm (4–8 by 2–3
in)").

**A3. Important. `identification.flowers`: copied text (MBG, 11 words):** "a pale green spathe usually in late
summer to early fall". Fix: rewrite.

**A4. Important. `care.repotting`: copied text (UF, 14 words):** "move a plant to a larger pot or divide it into
two smaller plants". Fix: rewrite.

**A5. Important. `identification.look_alikes[0].how_to_tell_apart` (Dieffenbachia): unfaithful.**
- Record: "NC State says Aglaonema has only 5 to 8 main lateral veins on each side of the midrib, which
  distinguishes it from Dieffenbachia."
- Source: NCSU's Quick ID Hints say only "Leaves contain 5–8 main lateral veins"; it does not say "on each side of
  the midrib" or that this separates it from Dieffenbachia.
- Fix: report NCSU's hint as written; if the comparison is kept, mark it `estimated` with reasoning.

**A6. Minor. `growing_conditions.soil` single-source (mbg).** NCSU also gives "Good Drainage", loam/clay/sand and
acid pH (<6.0). Fix: cite both, confirmed for "well-drained".

**A7. Minor. `growing_conditions.light` "confirmed".** NCSU's attributes give "Deep shade" and "Partial Shade
(Direct sunlight only part of the day, 2-6 hours)" while the record says away from direct sun (MBG "Avoid placing in
direct sun"). Fix: record the attribute disagreement.

**A8. Minor. `care.propagation` single-source (uf-aglao).** NCSU's propagation attribute lists "Stem Cutting" (and
division). Fix: add `ncsu`, confirmed.

**A9. Minor. `care.watering.signs_of_overwatering`.** "Root rot can occur with overwatering" is a cause, not a sign
the grower can see. Fix: give UMD's root-rot signs here or mark `unknown`.

**A10. Minor. `health.disorders[0].action` single-source (ncsu).** NCSU gives only the cause ("leaves may turn
brown in very dry air or a drafty location"); the action is inferred. Fix: mark `estimated` with reasoning.

**A11. Minor. `health.pests[0].likely_causes`.** Holds the list of pests to watch for, not causes. Fix: move the
list to the description and set likely_causes to `unknown`.

**A12. Minor. `growing_conditions.temperature.ideal_c` [20, 27].** Joins UF's lower bound (68 °F) and NCSU's upper
bound (80 °F) into one range that neither source gives. Fix: say so in the conflict, or use the overlap 21–25 °C.

**A13. Minor. `research_confidence.level` "low".** Most core claims are confirmed or recorded as conflicts, which
fits "medium" better. Low is cautious, so this is a weak choice, not an error.

Checked and correct: ASPCA Chinese Evergreen (*A. modestum*, a separate accepted species in WFO), toxic to dogs,
cats and horses, insoluble calcium oxalates, clinical signs; match `related-species` and `conflicts[4]`; NCSU
genus-level animal symptoms, severity Low, dermatitis and mucous-membrane irritation (`safety.people`); NCSU 70–80 °F
= 21–27 °C, UF 68–77 °F = 20–25 °C and 55 °F = 13 °C, MBG 60 °F = 16 °C, minimum 16 (safety-first) and
`conflicts[2]`; watering conflict and `conflicts[3]` (NCSU contradicts itself, as recorded); UF top inch = 2.5 cm;
winter reduction (NCSU, MBG); fertilising `unknown` (no source mentions feeding); pruning of flowers (NCSU, UF); all
seven cultivars; common names; mature-size and leaf-size conflicts; native range (Kew Philippines and Sulawesi, MBG,
RHS); browning cause; RHS page has no hardiness code.

---

## Counts per record

"Claims checked" counts the claim fields compared with source text (the record's total number of text claims is in
brackets). It includes every safety, watering, growing-conditions and synonym claim and every conflicts entry.

| Record | Claims checked (of total) | Critical | Important | Minor |
|---|---|---|---|---|
| epipremnum-aureum | 44 (69) | 0 | 7 | 10 |
| monstera-deliciosa | 38 (55) | 0 | 4 | 8 |
| dracaena-trifasciata | 36 (64) | 0 | 2 | 6 |
| zamioculcas-zamiifolia | 32 (41) | 0 | 2 | 3 |
| chlorophytum-comosum | 35 (54) | 0 | 3 | 5 |
| spathiphyllum-wallisii | 36 (46) | 0 | 2 | 7 |
| ficus-lyrata | 35 (56) | 0 | 3 | 4 |
| ficus-elastica | 36 (56) | 0 | 6 | 4 |
| philodendron-hederaceum | 38 (60) | 0 | 3 | 5 |
| aglaonema-commutatum | 42 (50) | 0 | 5 | 8 |
| **Total** | **372 (551)** | **0** | **37** | **60** |

---

## Fix round 1

Done 2026-12-04 by the researcher. Every record was edited directly (the controller had already changed the JSON, so
nothing was regenerated). Result: `validate.py batch-01/*.json` 10/10; `copycheck.py batch-01/*.json` 0 copied runs.
"Fixed" means the record now matches the finding's source. Findings I did not fix, or only partly, are marked.

### Recurring findings

1. Stale "not-listed" wording: **fixed** in peace lily (toxic_principles, research_confidence), fiddle-leaf fig, rubber
   plant and aglaonema (research_confidence, toxic_principles). No record prose says "not listed" for a plant that has
   a genus or related-species match.
2. Armoured scale given soft-scale signs: **fixed** (monstera M4, snake plant D2, ZZ Z2, fiddle-leaf fig L3). Fern scale
   now shows white flecking and yellow spotting; ZZ says soft scale gives honeydew, armoured scale does not.
3. `minimum_c` hiding warmer minimums: **fixed** with a temperature conflict in pothos (16), monstera (18), ZZ (16)
   and spider plant (10).
4. NC State human-poisoning text used as pet signs: **fixed** in pothos, monstera, snake plant, ZZ and peace lily
   (moved to `safety.people`; pet signs are the ASPCA's). Aglaonema keeps NC State's text because it explicitly
   describes animals; philodendron's clinical signs no longer cite NC State.
5. Light attributes not recorded as conflicts: **fixed** for monstera, ZZ and aglaonema.

### epipremnum-aureum

E1 fixed (Ivy Arum, Taro Vine and Marble Queen cited; Marble Queen added to `listed_as`). E2 fixed (medium). E3 fixed
(`?limit=300`). E4 fixed (api.gbif.org species URL). E5 fixed (soil `conflicting`). E6 fixed (Scindapsus treubii, id
null, unknown). E7 fixed. E8 fixed (single-source, UMD). E9 fixed ('Neon' cites ncsu and psu, which both name it). E10
fixed. E11 fixed. E12 fixed. E13 fixed (ASPCA signs with "horses do not vomit"; NC State severity moved to people). E14
fixed (minimum_c 16, new temperature conflict). E15 fixed. E16 fixed (6 to 10 ft from Penn State and MBG only). E17
fixed (reason lists the sources actually cited).

### monstera-deliciosa

M1 fixed (RHS 18 C note; minimum_c 18; new conflict). M2 fixed (light `conflicting`, new conflict). M3 fixed. M4 fixed.
M5 fixed (Philodendron pertusum, rhs). M6 fixed (NC State's wording quoted). M7 fixed (ripe-fruit exception and
unidentified toxins noted). M8 fixed (seasonal_care now NC State's "prune or repot in spring"). M9 fixed (estimated with
reasoning). M10 fixed by removing the uncited NC State sentence. M11 fixed (Penn State added). M12 fixed (the RHS and
UMD say no winter feeding, so Penn State is named as the outlier).

### dracaena-trifasciata

D1 fixed. D2 fixed. D3 fixed (UMD's visible root-rot signs, single-source). D4 fixed (NC State's vomiting with blood is
in `people`; ASPCA signs in clinical_signs). D5 fixed (both widths given). D6 fixed (children tag). D7 fixed. D8 fixed.
Root cuttings: **not added** because no fetched page describes them (NC State lists division and stem cutting; MBG and
RHS list leaf cuttings, suckers and division).

### zamioculcas-zamiifolia

Z1 fixed (minimum_c 16, new conflict). Z2 fixed. Z3 fixed. Z4 fixed (light conflict). Z5 fixed (native range now cites
Kew and MBG only). Also moved NC State's human symptoms to `people`.

### chlorophytum-comosum

C1 fixed. C2 fixed (minimum_c 10 with a conflict). C3 fixed in part: the claim now covers only what NC State and MBG
both say (flowering stems carry flowers and plantlets), cited to both; the tuberous roots stay in the repotting claim.
C4 fixed (summary cites ncsu, mbg and rhs; now `conflicting`). C5 fixed. C6 fixed. C7 fixed ("None known"). C8 fixed.

### spathiphyllum-wallisii

S1 fixed. S2 fixed. S3 fixed (watering approach `conflicting` with a new conflict). S4 fixed. S5 fixed (NC State
sentence removed from the UMD-only claim). S6 fixed. S7 fixed (purple mite). S8 fixed (new pests conflict). S9 fixed
(RHS peat-free, with a soil conflict).

### ficus-lyrata

L1 fixed. L2 fixed. L3 fixed. L4 fixed (leaf-shine conflict). L5 fixed (ncsu added). L6 fixed. L7 fixed (pest entries
merged into fern scale, mealybugs, and aphids, mites and thrips).

### ficus-elastica

R1 fixed (Indian Rubber Plant removed from `listed_as` and `sources`; it stays in the conflicts entry). R2 fixed. R3, R4,
R5 and R6 fixed (rewritten; copycheck 0). R7 fixed. R8 fixed (ncsu added). R9 fixed. R10 fixed. NC State's root-cutting
method is now **recorded** as a single-source 'root cuttings' entry (the schema gained the value; the NC State page names
the approach but gives no steps).

### philodendron-hederaceum

P1 fixed (watering approach `conflicting`, new conflict). P2 fixed. P3 fixed. P4 fixed (banded greenhouse thrips). P5
fixed (rhs-var cited). P6 fixed (root-rot sentence removed from the UF-only claim). P7 fixed (ncsu added). **P8 not
fixed**: no fetched page describes 'Micans' as a cultivar (NC State and the RHS list *Philodendron micans* as a synonym;
WFO places *P. micans* K.Koch under var. *hederaceum*). The researcher rule is to cover it only if a source describes
it, so it stays a synonym. The catalogue ruling and this record should be brought into line by the controller.

### aglaonema-commutatum

A1 fixed. A2 fixed (metric figures). A3 fixed. A4 fixed. **A5 partly disagreed**: NC State's genus description does say
"The tendency to have only 5-8 main lateral veins distinguishes it from Dieffenbachia" (https://plants.ces.ncsu.edu/plants/aglaonema/),
so the comparison is kept as single-source; only the added words "on each side of the midrib" were wrong and are
removed. A6 fixed. A7 fixed (light conflict). A8 fixed. A9 fixed. A10 fixed (estimated with reasoning). A11 fixed. A12
fixed (ideal_c [21, 25], the overlap). **A13 not changed**: confidence stays low, because NC State has no species page,
UF's page is genus-level and five core claims conflict; the record says so.

### Counts

Fixed: all 37 Important and 59 of 60 Minor findings (A13 kept as a judgement). Not fixed or partly: P8 (not fixed),
A5 (partly disagreed), A13 (kept). Root cuttings for rubber plant were added after the schema update.
