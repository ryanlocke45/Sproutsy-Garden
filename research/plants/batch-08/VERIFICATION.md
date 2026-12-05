# Batch 08: independent verification

Checked on 2026-12-04 by a read-only fact-checker (one WFO lookup was repeated on 2026-12-05 after a timeout). No
record was edited. Every cited page (168 unique URLs) was fetched with `tools/fetch_text.py` (ASPCA pages through
`aspca_lookup.py`) and read; all returned 200, and none redirected. Extra name lookups were fetched the same way: WFO
and GBIF for Coleus ampoinicus, Plectranthus oertendahlii, Plectranthus coleoides, Pilea ovalis and Pilea cadieri;
GBIF 5341313/synonyms, 7698424 and the verbose and authorship matches for Pilea involucrata and Urtica involucrata.
Quotes below come from those fetched texts. `RESEARCH_CACHE` was left unset. REPORT.md was treated as unverified.

How the checks were run:

- Pet safety first. `aspca_lookup.py` was run for every scientific name, synonym, common name and cultivar name in
  the ten records, and also for "Coleus", "Plectranthus", "ivy", "baby", "mother", "shamrock", "Strelitzia", "bird of
  paradise", "Barbados", "Poinciana", "Natal", "wild banana", "creeping charlie", "turtle", "wandering", "jew",
  "aluminium" and "canna". Every matching entry was opened. `listed`, `match`, `listed_as`, dogs, cats and horses were
  compared with README rule 5 and with the coordinator's Plectranthus ruling. Toxic results were carried over from
  genus and related-species entries; non-toxic results were not. Common-name collisions were checked for a conflicts
  entry, toxic ones first.
- Each record was flattened to `path [basis] [sources]: text`, and every claim was compared with the cited pages:
  NC State (text, attributes and the "Poisonous to Humans" section), MBG, RHS, UF, Penn State, ASPCA, WFO, GBIF,
  every UMD page and the Kew rows in GBIF's distribution lists. Every `confirmed` claim was checked for two different
  publishers stating that exact fact. Every claim list was checked for repeats, bundles, dropped facts, unsupported
  premises and inferred remedies not marked `estimated`.
- Temperatures: `minimum_c` was recomputed from every cited page under the safety-first rule and the day-and-night
  ruling (RESEARCHER.md), and `ideal_c` was checked wherever a cited page gives a day range. °F to °C was redone.
- Names were compared with `catalogue.json` and `tools/name-decisions.tsv` (one batch-08 row, Pilea involucrata).
  Every synonym was checked against WFO placement, GBIF status, NC State "Previously known as", MBG "Synonymous with"
  and RHS "Synonyms", and against every accepted name and input name in the catalogue (rule 6: no clash found).
- Food (Musa, Oxalis) was checked to appear only under `safety.people`, as the pages state it. Oxalis dormancy was
  checked for a schedule. Every record was searched for a watering schedule (none; the only "daily" is the RHS
  advice to mist cissus 'Ellen Danica').
- `python3 -I tools/validate.py batch-08/*.json`: `10/10 records valid`.
- `python3 -I tools/copycheck.py batch-08/*.json`: `0 copied run(s) of 10+ words`.
- `python3 -I tools/copycheck.py --n 7 batch-08/*.json`: `0 copied run(s) of 7+ words`.

Severity: **Critical** = wrong pet-toxicity value, or care advice that could kill the plant or harm a person or pet.
**Important** = unsupported claim, wrong basis, copied text, broken rule. **Minor** = wording or a weak choice.

Result: **1 Critical, 8 Important, 27 Minor**. That is 1 Critical, 5 Important and 21 Minor per record, plus the
shared items counted once each: R1 to R3 Important and R4 to R9 Minor. One pet-toxicity result is wrong:
plectranthus-verticillatus must be toxic to dogs, cats and horses (PV1).

## Findings that recur across records

R1 to R3 are Important and R4 to R9 Minor. They are listed once here and not repeated in the per-record counts.

1. **R1. Important. Bundled claims: facts from different publishers under one `confirmed`.**
   - callisia-repens `identification.summary` (ncsu + rhs): "purple stems" and the hanging baskets are NC State only.
     `identification.flowers[0]`: the pink colour and the seed capsules are NC State only. `native_range[1]`:
     California is Kew only ("California(INTRODUCED)"); the rest is NC State.
   - cissus-alata `care.fertilising[0]` (ncsu + rhs + rhs-ed): the RHS "apply a balanced liquid feed monthly" and NC
     State's four feeds a year are two different intervals, one publisher each; that is a hidden conflict under
     `confirmed`. `growing_conditions.light[1]`: NC State's and MBG's heavy shade and the RHS "Position Full sun,
     Partial shade" are different facts. `identification.stems_and_roots`: "yellowish" is NC State only; MBG says
     "stems covered with reddish hairs".
   - musa-acuminata `identification.summary` (ncsu + mbg + rhs-dc): "one parent of a hybrid" is MBG only.
   - oxalis-triangularis `health.pests[1].likely_causes` (ncsu + mbg): NC State's "no serious insect" line and MBG's
     deer and rabbits are two facts. `identification.native_range[2]` (mbg + rhs): MBG's Brazil and Paraguay and the
     RHS "Peru to Brazil and N Argentina" are different ranges.
   - pilea-cadierei `health.diseases[2].likely_causes` (mbg + psu): MBG "Leaf spots ... may occur" and Penn State's
     bacterial leaf spot from high humidity are two facts.
   - pilea-involucrata `cultivars[0].description[0]` (ncsu + rhs-mv): two different cultivar descriptions (batch-3:
     "A cultivar description from NC State alone is single-source").
   - plectranthus-verticillatus `care.propagation[0].how[0]` (rhs + uf): the RHS "stem-tip cuttings at any time of
     year" and UF's "Stem tip cuttings will root within a month in a clean rooting media" are two facts.
   - soleirolia-soleirolii `care.seasonal_care[0]` (mbg + rhs): MBG "May be grown as an annual in areas with cold
     winter conditions" and the RHS "becoming deciduous in frost-prone areas" are two facts.
     `identification.stems_and_roots` (mbg + rhs): pink or green stems are RHS only, fragile and branching MBG only.
   - strelitzia-nicolai `growing_conditions.temperature.hardiness[1]` (ncsu + uf): NC State zones "10a, 10b, 11a,
     11b" and UF "zones 9B through 11" differ. `growing_conditions.light[0]` (ncsu + rhs): NC State "bright, indirect
     light" and the RHS "full light with shade from hot sun" are different instructions.
   Fix: split each into one claim per fact, `single-source` where one publisher says it, `conflicting` where figures
   or instructions differ.
2. **R2. Important. "Generally pest-free / disease-free" and "no serious problems" are recorded as conflicts.**
   RESEARCHER.md (batch 4): "'Generally disease-free' is not a conflict. The RHS line 'Generally disease-free' agrees
   with NC State's or MBG's 'no serious disease problems'... Don't record it as a conflict, and don't mark the claim
   `conflicting` because of it." The same holds for a page that says "pest-free" and also says "monitor for" pests.
   - callisia-repens `health.diseases[1]` and conflicts[4]; `health.pests` conflicts[3].
   - cissus-alata `health.diseases[3]` and conflicts[3]. MBG itself says "No serious insect or disease problems" and
     then "Mildew, leaf spots and stem/root rots may occur"; that "no serious" line is not recorded.
     https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=287557&isprofile=1&basic=Cissus%20alata
   - musa-acuminata `health.diseases[0]` and conflicts[5]. NC State: "No known insect or disease problems; however,
     ... susceptible to anthracnose, wilt and mosiac virus"; MBG: "No serious insect or disease problems ...
     Susceptible to anthracnose". The "no known / no serious" lines, which agree with the RHS, are dropped.
   - oxalis-triangularis `health.diseases[2]` and conflicts[2].
   - pilea-cadierei `health.pests[4]`, `health.diseases[3]`, conflicts[2] and [3].
   - pilea-involucrata `health.pests[2]`, `health.diseases[2]`, conflicts[3] and [4]. NC State: "This plant has no
     serious pest problems"; the RHS: "Generally pest-free". They agree.
   - plectranthus-verticillatus `health.pests[2]` and conflicts[4].
   - soleirolia-soleirolii `health.pests[2]` and conflicts[5]. NC State: "No serious insect or disease issues.
     Aphids, whiteflies, and scale are possible problems."
   Fix: one `confirmed` (or `single-source`) claim for the low-risk statement, the listed pests and diseases as their
   own claims, and remove these conflicts entries.
3. **R3. Important. NC State's "Poisonous to Humans" section is used in a pet field.** RESEARCHER.md: "NC State's
   poison section is about people", and batch 5: "Pet remarks from publishers other than the ASPCA go in the
   `safety.aspca` conflicts entry". `safety.toxic_principles` is a pet field next to the ASPCA values.
   - callisia-repens `safety.toxic_principles` = "Calcium oxalate crystals." (`single-source`, ncsu). The only
     source is NC State's "Poisonous to Humans: ... Poison Toxic Principle: Calcium oxalate crystals"; the ASPCA has
     no entry. conflicts[0] does not mention calcium oxalate, although `research_confidence.reason` says the
     "calcium oxalate" remark "is in a conflict". https://plants.ces.ncsu.edu/plants/callisia-repens/
   - oxalis-triangularis `safety.toxic_principles` (`confirmed`, aspca-shamrock + aspca-goodluck + ncsu): NC State's
     "Poison Toxic Principle: Soluble calcium oxylates" sits under "Poisonous to Humans". The text also does not say
     the principle comes from genus-level entries ("Scientific Name: Oxalis spp."), as `clinical_signs` does.
   - strelitzia-reginae `safety.toxic_principles` (`confirmed`, aspca-bop-flower + ncsu): NC State's "Poison Toxic
     Principle: GI irritants" is in its "Poisonous to Humans" section.
   Fix: callisia `toxic_principles` `unknown` ("The ASPCA has no entry, so no toxic principle is given for pets"),
   and add NC State's calcium oxalate statement to conflicts[0]. Oxalis: `single-source` from the two ASPCA entries,
   "Soluble calcium oxalates, from the ASPCA's genus-level entries for Oxalis spp." Strelitzia reginae:
   `single-source` from the two ASPCA entries. Keep NC State's principle in `safety.people`.
4. **R4. Minor. Light and position attributes that disagree with the light text have no conflict.** RESEARCHER.md
   (batch 1 and 2) counts NC State light attributes and RHS Position as conflicts.
   - callisia-repens: NC State's attribute "Partial Shade (Direct sunlight only part of the day, 2-6 hours)" against
     its own "bright, indirect sunlight" and scorch from "intense, direct sun"; `light[0]` is `confirmed`.
   - cissus-alata: NC State "Dappled Sunlight" and "Partial Shade (... 2-6 hours)"; RHS "Position Full sun, Partial
     shade" against "bright, filtered light".
   - pilea-cadierei: NC State "Deep shade (Less than 2 hours to no direct sunlight)"; RHS "Full shade, Partial shade"
     against "bright, indirect light".
   - soleirolia-soleirolii: RHS "Position Full sun, Partial shade" against NC State "Direct sunlight can scorch the
     leaves" and MBG "intolerant of direct sun (foliage will often scorch)". MBG's part to full shade (`light[1]`) is
     also NC State's ("Dappled Sunlight", "Deep shade", "Partial Shade") and could be `confirmed`.
   - strelitzia-nicolai: NC State "Light: Partial Shade (Direct sunlight only part of the day, 2-6 hours)" and RHS
     "Position Full sun, Partial shade" against NC State's "bright, indirect light".
   Fix: add a light conflicts entry, or say in the claims which page says what and mark them `conflicting`.
5. **R5. Minor. Remedies inferred by the researcher are not `estimated`.**
   - callisia-repens `health.disorders[0].action` (`confirmed`, "keep in bright indirect light") and
     `disorders[1].action[1]` (pruning): neither page gives these as remedies for the disorder.
   - cissus-alata `health.disorders[0].action` ("Adjust watering"): NC State and MBG give watering advice, not a
     remedy for leaf drop.
   - pilea-cadierei `health.disorders[0].action[1]`: NC State and MBG give pinching as routine care, not as the
     remedy for leggy growth.
   - soleirolia-soleirolii `health.disorders[0].action` (`confirmed`): siting advice turned into a scorch remedy.
   Fix: mark them `estimated` with reasoning, or reword as the pages' general advice.
6. **R6. Minor. The same fact is given twice, in a list or across fields.**
   - callisia-repens and pilea-cadierei `care.watering.signs_of_overwatering[0]` (root rot) repeat
     `health.diseases[0]`; root rot is a disease, not a sign.
   - cissus-alata `care.seasonal_care[0]` repeats `watering.seasonal_adjustment` and the 50 °F minimum.
   - musa-acuminata `health.pests[1]`, `[2]` and `[3]` repeat pests already named in `pests[0]`.
   - oxalis-triangularis: NC State's dormancy line is given in five places (`temperature.summary[1]`,
     `watering.seasonal_adjustment`, `signs_of_underwatering[0]`, `seasonal_care[0]`, `disorders[0]`); `pruning[1]`
     repeats `diseases[0].action`.
   - soleirolia-soleirolii `health.disorders[1]` repeats `care.seasonal_care[0]` and `temperature.hardiness[0]`.
   Fix: keep each fact once, in the field it belongs to.
7. **R7. Minor. `listed_as` entries for another species or for the genus are not marked.** Batch 07's
   polyscias-fruticosa writes "Coffee Tree (listed as Polyscias guilfoylei, a different species)", and RESEARCHER.md
   says `listed_as` names only this plant, its synonyms or its genus.
   - strelitzia-nicolai: "Bird of Paradise Flower" and "Bird's Tongue Flower" are Strelitzia reginae.
   - oxalis-triangularis: "Shamrock Plant" and "Good Luck Plant" are "Oxalis spp." (genus entries).
   - plectranthus-verticillatus: "Swedish Ivy" and "White Edged Swedish Ivy" are given as Plectranthus australis,
     "Prostrate Coleus" as Plectranthus oetendahlii (see PV1 for the entries to add).
   Fix: add "(listed as ..., a different species)" or "(genus entry, Oxalis spp.)" to each.
8. **R8. Minor. Some ASPCA name collisions are incomplete.** Every exact-name collision is recorded; these are
   missing entries for the same plants or near names:
   - cissus-alata conflicts[0]: "ivy" also matches Laurel ("Mountain laurel, Spoonwood, Mountain Ivy, Calico Bush,
     Ivy Bush", Kalmia latifolia, toxic to dogs, cats and horses), then Spider Ivy (Chlorophytum) and Ivy Peperomia
     (Peperomia griseoargentea), non-toxic.
     https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/laurel
   - soleirolia-soleirolii conflicts[0]: the ASPCA's Chandelier Plant entry for the same Kalanchoe tubiflora lists
     "Mother of Millions" and is toxic to dogs, cats and **horses**; the record says dogs and cats. Hardy Baby Tears
     (Sedum album, "Stonecrop", non-toxic to dogs and cats) is not cited.
     https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/chandelier-plant
   - oxalis-triangularis conflicts[0]: Golden Birds Nest (Sansevieria trifasciata, also "Good Luck Plant") adds
     horses; the record says Sansevieria is toxic to dogs and cats.
   Fix: add these entries to each conflict, toxic first, with the horse value.
9. **R9. Minor. UMD's root-rot page is cited for "poorly drained mix".** The page names fungal pathogens (Pythium,
   Phytophthora, Rhizoctonia) as "The most common causes" and advises "avoiding excess water"; it never mentions
   drainage. https://extension.umd.edu/resource/root-rots-indoor-plants
   - musa-acuminata `health.diseases[1].likely_causes`, oxalis-triangularis `health.diseases[1].likely_causes`,
     pilea-involucrata `health.diseases[1].likely_causes`, soleirolia-soleirolii `health.diseases[0].likely_causes`
     and strelitzia-nicolai `health.diseases[0].likely_causes` ("poor drainage").
   Fix: drop "poorly drained mix", or cite UMD's overwatered page, which says "Problems with excess water can result
   from poorly drained soil or over watering".

## callisia-repens

Pet safety: correct. No ASPCA entry for Callisia, Callisia repens, Hapalanthus repens, Tradescantia repens,
Tradescantia callisia, turtle vine, creeping inch plant or creeping basket plant: `listed: false`, `match: none`, all
three animals `not-listed`. Collisions are in conflicts[0], toxic first: Inch Plant, Variegated Inch Plant and
Variegated Laurel ("Scientific Name: Tradescantia flumeninsis", toxic to dogs, cats and horses, "Clinical Signs:
Dermatitis"), Tahitian Bridal Veil (tradescantia multiflora, dogs and cats), then Giant White Inch Plant
(non-toxic). NC State's pet lines ("Be aware that the turtle vine is toxic to pets and children, if ingested. The sap
may also cause skin irritation for humans and pets.") are correctly in conflicts[0]. The calcium oxalate principle is
not (R3). https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/inch-plant

- **CR1 Important.** `growing_conditions.humidity` and `care.watering.check_before_watering` apply UMD general
  advice to a plant NC State calls "a trailing and mat-forming succulent". UMD: "With the exception of the cacti and
  succulents, all indoor plants benefit from treatments to raise the humidity", and the finger test "works for most
  plants but there are exceptions like succulents and cacti". RESEARCHER.md (batch 3): "UMD's finger test names
  succulents as an exception, so it is not the check for a succulent." Fix: say UMD names succulents as an exception
  and mark both `conflicting` or `unknown`, or use NC State's own watering text.
  https://extension.umd.edu/resource/temperature-and-humidity-indoor-plants
- **CR2 Minor.** `identification.native_range[0]` (`confirmed`, kew + ncsu) ends "to northern and eastern South
  America". Kew's native rows include "Argentina Northeast, Argentina Northwest", "Bolivia", "Paraguay", "Peru" and
  "Mississippi". https://api.gbif.org/v1/species/5303420/distributions?limit=300 Fix: "to South America as far as
  Peru, Bolivia, Paraguay and northern Argentina", and add Mississippi.
- **CR3 Minor.** `identification.leaves[1]` and conflicts[1]: NC State's 1.5 in (3.8 cm) and the RHS 4 cm agree;
  the conflict is not real. NC State's own attribute "Leaf Length: 1-3 inches" is not recorded. Fix: one claim each,
  and record the 1 to 3 in attribute.

Shared: R1 (summary, flowers[0], native_range[1]), R2, R3, R4, R5, R6.

Not counted, for the owner: Tradescantia repens and Tradescantia callisia are this plant's old names. By analogy
with the Plectranthus ruling, a toxic Tradescantia entry would carry over only if its plant were a Callisia or had a
Callisia synonym. Tradescantia fluminensis and Gibasis geniculata were not checked for one.

Checked and correct: `minimum_c` 16 and `ideal_c` 16 to 27 (NC State "They prefer temperatures between 60 to 80
degrees Fahrenheit"; RHS "temperatures do not fall below 10°C in winter", H1B; UMD night 60 °F); the three synonyms
(WFO and GBIF both place each under Callisia repens); `safety.people` (NC State severity, parts and symptoms).

## cissus-alata

Pet safety: correct. A species match: Grape Ivy ("Scientific Name: Cissus rhombifolia", "Toxic Principles:
Non-toxic", non-toxic to dogs, cats and horses). Cissus rhombifolia is this plant: WFO places "Cissus rhombifolia
Vahl" at Cissus/alata$Cissus/rhombifolia, GBIF match 3039161 is a SYNONYM of 7760485, NC State gives "Previously
known as: ... Cissus rhombifolia" and MBG "Synonymous with Cissus rhombifolia". The synonym is verified, as recorded.
Collisions: English Ivy, Devils Ivy and Australian Ivy Palm (toxic) are listed first, then Kenilworth, Poison Ivy and
Begonia Climbing (ASPCA spells it "Cissus dicolor"); see R8 for Laurel.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/grape-ivy

- **CA1 Important.** `identification.summary` ends "sold as a houseplant mostly under the name Cissus rhombifolia".
  No cited page says how it is mostly sold. Fix: drop the phrase or say "also known as Cissus rhombifolia (NC State,
  MBG)".
- **CA2 Minor.** conflicts[1] says "The RHS lists Cissus rhomboidea as a synonym for the 'Ellen Danica' cultivar".
  The species page gives "Synonyms Cissus rhomboidea"; the 'Ellen Danica' page gives "Synonyms Rhoicissus rhomboidea
  'Ellen Danica'". https://www.rhs.org.uk/plants/72690/cissus-rhombifolia-ellen-danica/details The cultivar may
  belong to Rhoicissus, so RESEARCHER.md (batch 3) applies: "A page that may be about a different plant confirms
  nothing". rhs-ed is a source in `confirmed` claims (`light[1]`, `fertilising[0]`). Fix: correct the attribution
  and use rhs-ed only for single-source cultivar claims.
- **CA3 Minor.** The cited WFO URL for "Cissus alata" returns `"match": null` with two candidates (Cissus alata
  Jacq., and Cissus alata Blanco placed under Cayratia). The record's wfo-0000605974 is the Jacq. candidate. Fix: say
  so in the source title, or cite the URL with the authorship.

Shared: R1 (fertilising[0], light[1], stems_and_roots), R2, R4, R5, R6, R8.

Checked and correct: `minimum_c` 10 (NC State "Do not allow indoor temperatures below 50 degrees F", MBG "minimum
50F in winter", RHS H1C); `ideal_c` null (no day range cited); Rhoicissus rhombifolia (WFO no match, GBIF genus only)
and Cissus rhomboidea (GBIF 4052929 under Rhoicissus rhomboidea) correctly kept out of the synonyms; Kew native rows.

## musa-acuminata

Pet safety: correct. A species match: Banana, Edible Banana and Musa Paradisiaca ("Scientific Name: Musa acuminata"),
non-toxic to dogs, cats and horses. Collisions: "Plantain" is the ASPCA's Hosta and Plantain Lily (Hosta plantaginea,
toxic to dogs, cats and horses, "Saponins"), recorded first, then Banana Squash (non-toxic).
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/banana

- **MA1 Minor.** `care.seasonal_care[0]` says MBG "lists four ways to overwinter" and then gives three. Fix: give
  all four as MBG lists them, or say "three".

Shared: R1 (summary), R2, R6 (pests), R9.

Checked and correct: Musa × paradisiaca kept out of the synonyms (GBIF "Musa × paradisiaca L." is ACCEPTED);
eating appears only in `safety.people`, as NC State ("edible fruits"), MBG and the RHS state it, with no preparation;
`minimum_c` 16 and `ideal_c` 21 to 27 from UMD (no species page gives a higher figure; RHS H1B for both cultivars;
MBG frost only); Kew native rows.

## oxalis-triangularis

Pet safety: correct. A genus match: Shamrock Plant and Good Luck Plant ("Scientific Name: Oxalis spp.", toxic to
dogs, cats and horses) carried over with a conflicts entry. `clinical_signs` is labelled genus-level and matches the
two entries ("Kidney failure (rare in dogs/cats), tremors, salivation"; "Consuming Oxalis species can produce colic in
horses"). Collisions are recorded toxic first (Ti plant, Snake Plant, Dock and Sorrel, Alsike Clover), then Good Luck
Palm; see R8 for Golden Birds Nest.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/shamrock-plant

- **OT1 Minor.** conflicts[0] calls Alsike Clover "the plant that 'shamrock' sometimes means". No cited page says
  so; the ASPCA's Alsike Clover entry does not use "shamrock". Fix: drop the phrase, or explain why the entry is
  cited (it is not a name collision).

Shared: R1 (pests[1], native_range[2]), R2, R3, R6 (dormancy, pruning[1]), R7, R8, R9.

Checked and correct: `safety.people[1]` ("Edibility: Leaves and flowers are edible but should be used in
moderation", NC State) with no preparation; dormancy described only as NC State does ("may go dormant for a while in
the autumn, or if it gets too hot or too dry. Cut back on watering and wait for new growth"), with no schedule;
synonym Oxalis regnellii (WFO and GBIF); `minimum_c` 16 and `ideal_c` 21 to 27 (UMD; no species page gives an indoor
figure); light "Full sun to part shade" as NC State, MBG and the RHS give it; Kew rows.

## pilea-cadierei

Pet safety: correct. A species match: Aluminum Plant (non-toxic to dogs, cats and horses) and Watermelon Pilea (dogs
and cats), both "Scientific Name: Pilea cadieri". That is a misspelling of this plant: WFO has no match for "Pilea
cadieri" and gives Pilea cadierei Gagnep. & Guillaumin as its candidate; GBIF matches it (fuzzy, 96) to 5671157; no
other Pilea has that epithet. Collisions with the Peperomia and Pellionia watermelon entries (non-toxic) are
recorded. "Aluminium" returns nothing.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/aluminum-plant

- **PC1 Minor.** `identification.leaves[0]` says "oval to egg-shaped". NC State and MBG say "Elliptic to obovate"
  (obovate is egg-shaped with the broad end at the tip). Fix: "elliptic to obovate", as the pages say.
- **PC2 Minor.** `health.diseases[0].likely_causes` is `single-source` (ncsu) but also reports that "Missouri
  Botanical Garden also says stem rot may occur", without citing MBG. Fix: a separate MBG claim.

Shared: R1 (diseases[2]), R2, R4, R5, R6.

Checked and correct: `minimum_c` 13 and `ideal_c` 18 to 24 (Penn State "daytime temperatures between 65–75oF and
night temperatures higher than 55oF"; RHS H1C; no UMD temperature page cited; no species page gives more); Penn
State's species line ("native to the tropical forests of China and Vietnam"); Kew rows.

## pilea-involucrata

Pet safety: correct. A species match: Friendship Plant (non-toxic to dogs, cats and horses) and Panamiga (dogs and
cats). https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/friendship-plant

- **PI1 Important.** conflicts[0] says GBIF "has no accepted species of that name" and that "the only GBIF species
  record with this name" is Pilea involucrata Urb. (key 5361843). That is wrong. GBIF has "Pilea involucrata (Sims)
  C.H.Wright & Dewar", key 7698424, "taxonomicStatus":"HETEROTYPIC_SYNONYM", "accepted":"Pilea ovalis Griseb."
  (5669908): https://api.gbif.org/v1/species/7698424. The match with authorship returns it as an EXACT SYNONYM
  (confidence 100), and the plain verbose match lists it as an alternative. WFO accepts "Pilea ovalis Griseb." as its
  own species (placement .../Pilea/ovalis, fetched 2026-12-05). So WFO and GBIF really disagree: GBIF folds this
  plant into Pilea ovalis. GBIF also puts Urtica involucrata and Pilea pubescens var. involucrata under 5669908.
  `name_check: conflict` is right, but the reason is not. The `tools/name-decisions.tsv` row ("GBIF matched only the
  genus (no species record found)") is wrong in the same way; that file is outside this check, so the owner should
  correct it. Fix: rewrite conflicts[0] with GBIF 7698424 and 5669908, cite those URLs, and keep Pilea ovalis out of
  the synonyms, because WFO accepts it as a separate species. Keep `gbif_key` null, or set it to 7698424 if the
  schema allows a synonym key; that is a botanist's call. The low confidence stays.
- **PI2 Minor.** Synonyms are handled inconsistently. Pilea pubescens var. involucrata is left out "because GBIF
  places it elsewhere", but Urtica involucrata Sims is kept, although GBIF places it in the same elsewhere (5669908).
  WFO places both under this plant, and NC State gives both ("Previously known as: Pilea pubescens var. involucrata /
  Urtica involucrata"). Fix: treat both the same way. Following WFO under rule 7, add Pilea pubescens var. involucrata
  (Sims) Wedd.
- **PI3 Minor.** `cultivars[0].description[1]` says Penn State, "quoting Missouri Botanical Garden, says it is also
  sold as a cultivar of Pilea mollis". Penn State lists it as "Pilea mollis 'Moon Valley'". The MBG sentence it
  quotes says the reverse: "'Moon Valley' is also commonly sold in commerce as a cultivar of Pilea involucrata, but
  synonymity has not been conclusively determined." https://extension.psu.edu/pilea-as-a-houseplant Fix: Penn State
  files it under P. mollis, notes confusion between P. mollis and P. involucrata on labels, and quotes MBG.
- **PI4 Minor.** The 'Moon Valley' RHS page's "Diseases May be susceptible to Powdery mildews" and its propagation
  line ("by seed, by division or detatch rosettes in spring") are not used, yet `health.pests[2]` cites rhs-mv for
  "generally pest-free". https://www.rhs.org.uk/plants/49384/pilea-involucrata-moon-valley/details Fix: add them as
  RHS cultivar claims.

Shared: R1 (cultivars[0].description[0]), R2, R9.

Checked and correct: `minimum_c` 15 (RHS H1A ">15C", higher than Penn State's 13) and `ideal_c` 18 to 24 (Penn
State); the RHS "Name Status Unresolved"; ASPCA conflict; no other catalogue species is named Pilea ovalis.

## plectranthus-verticillatus

Pet safety: **wrong**. Under the coordinator's ruling, a toxic ASPCA entry whose plant has a Plectranthus synonym in
WFO or GBIF is a related species, and its toxic result carries over. The record has dogs, cats and horses
`not-stated` and leaves the Coleus entries to a human reviewer.

- **PV1 Critical.** The ASPCA's Coleus, Bread and Butter Plant, Indian Borage and Spanish Thyme entries all give
  "Scientific Name: Coleus ampoinicus", "Toxicity: Toxic to Dogs, Toxic to Cats, Toxic to Horses", "Toxic Principles:
  Essential Oils", "Clinical Signs: Vomiting, diarrhea, depression, anorexia, occasionally bloody diarrhea or
  vomiting". https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/coleus
  "Coleus ampoinicus" is a misspelling of Coleus amboinicus Lour., and that plant has a Plectranthus synonym in both
  lists:
  - GBIF's match for "Coleus ampoinicus" returns 5341313, Coleus amboinicus Lour., ACCEPTED
    (https://api.gbif.org/v1/species/match?name=Coleus%20ampoinicus). Its synonym list includes "Plectranthus
    amboinicus (Lour.) Spreng." (https://api.gbif.org/v1/species/5341313/synonyms?limit=100). The record's own gbif-amb
    page gives usageKey 2926636, "status":"SYNONYM", "species":"Coleus amboinicus".
  - WFO has no exact match for "Coleus ampoinicus"; its first candidate is Coleus amboinicus Lour. (wfo-0000913469).
    The record's own wfo-amb page places "Plectranthus amboinicus (Lour.) Spreng." at
    ".../Coleus/amboinicus$Plectranthus/amboinicus".
    https://list.worldfloraonline.org/matching_rest.php?input_string=Plectranthus%20amboinicus
  So the record must change. Values:
  - `safety.aspca`: `listed` true, `match` `related-species`, **dogs `toxic`, cats `toxic`, horses `toxic`**.
    Sources: aspca-coleus, aspca-bread-butter, aspca-indian-borage and aspca-spanish-thyme added to the Swedish Ivy,
    White Edged Swedish Ivy and Prostrate Coleus entries.
  - `listed_as`: add "Coleus", "Bread and Butter Plant", "Indian Borage" and "Spanish Thyme", each marked "(listed as
    Coleus ampoinicus, i.e. Coleus amboinicus, syn. Plectranthus amboinicus; a different species)". Mark the existing
    three too (R7).
  - `safety.toxic_principles` (`single-source`, the four Coleus entries): "Essential oils, as the ASPCA gives them
    for Coleus amboinicus (syn. Plectranthus amboinicus), a related species; there is no entry for P. verticillatus."
  - `safety.clinical_signs` (`single-source`, the same entries): "From the ASPCA's entries for Coleus amboinicus (syn.
    Plectranthus amboinicus): vomiting, diarrhoea, depression, loss of appetite, and occasionally bloody diarrhoea or
    vomiting."
  - conflicts[0]: say the toxic result carries over from the Coleus amboinicus entries under the related-species
    rule. The non-toxic Swedish Ivy, White Edged Swedish Ivy, Prostrate Coleus, Candle Plant, Creeping Charlie and
    Creeping Pilea entries do not carry over and cannot override a toxic entry (rule 5: "an animal counts as toxic if
    any entry says so"). Keep the note that the RHS calls P. australis a misapplied name for this plant. The app
    shows toxic, flagged as carried over from a related species.
  - Update `research_confidence.reason` and REPORT.md (concern 1 and the plectranthus line) to match.
  The other Plectranthus-related entries were checked and are non-toxic, so they set nothing: Swedish Ivy and White
  Edged Swedish Ivy (Plectranthus australis; WFO and GBIF place it under Coleus australis), Prostrate Coleus
  ("Plectranthus oetendahlii"; WFO's candidate Plectranthus oertendahlii T.C.E.Fr. is accepted in Plectranthus, GBIF
  3902748 ACCEPTED), Candle Plant (Plectranthus coleoides; WFO places it under Coleus paniculatus, and GBIF 3905412 is
  a synonym of Coleus paniculatus) and Creeping Charlie / Creeping Pilea (Pilea nummulariifolia, with "Swedish Ivy
  (Plectranthus)" as a name). conflicts[0] cites no WFO or GBIF page for the Candle Plant placement it states; add
  one.
- **PV2 Important.** `growing_conditions.temperature.minimum_c` is 5 and `ideal_c` null, but the record cites UMD's
  temperature page (`humidity`). UMD: "foliage indoor plants grow best between 70° and 80°F during the day and from
  60° to 68°F at night". RESEARCHER.md: "minimum_c uses every cited page, including UMD's temperature page", and the
  day-and-night ruling gives 16 °C and `ideal_c` 21 to 27. The 5 is also not the highest of the species figures:
  UF's "40 degrees and up" is 4 °C, and RHS H2 is "(1 to 5)". Fix: `minimum_c` 16 and `ideal_c` 21 to 27, labelled
  UMD's general figures, with UF and the RHS recorded as short-term tolerance. If the team holds that UMD should not
  set the figure for this plant, say so in conflicts[5].
- **PV3 Minor.** `identification.summary` (rhs + rhs-b) says it is grown "in baskets and containers". The RHS says
  "used as foliage plant either in beds or in a container"; the hanging basket is UF's ("Swedish ivy looks best in a
  hanging basket"). Fix: credit the basket to UF or drop it.
- **PV4 Minor.** conflicts[2] (light) records compatible advice as a conflict. The RHS covers outdoor beds and "Can
  be grown under glass but shade from hot sun"; UF says "As an indoor plant, it prefers bright light, but outdoors it
  must be kept in the shade". UF's "average temperatures and moderate light year-round" is not recorded.
  https://gardeningsolutions.ifas.ufl.edu/plants/houseplants/swedish-ivy/ Fix: two claims, no conflict, and add
  "moderate light year-round".

Shared: R1 (propagation[0].how[0]), R2, R7.

Checked and correct: name, WFO id and GBIF key match the catalogue; Plectranthus australis kept out of the synonyms
(RHS "Plectranthus australis misapplied"; WFO places P. australis R.Br. under Coleus australis); UF facts are
single-source with the doubt recorded; `safety.people` `unknown` (no page has a poison section); Kew rows.

## soleirolia-soleirolii

Pet safety: correct. A species match: Paddys Wig ("Scientific Name: Soleirolia soleirolii", other names include
Baby Tears, Irish Moss, Angel's Tears and Mind-your-own-business), non-toxic to dogs, cats and horses. Collisions
are recorded toxic first: Mother of Millions (Kalanchoe tubiflora) and Kalanchoe spp. Then come Baby's Tears and
Polka Dot Plant (Hypoestes), Purple Baby Tears (Frithia), Irish and Japanese Moss (Selaginella kraussiana),
Friendship Plant (Pilea involucrata) and Piggy Back Plant ("Mother of Thousands", Tolmiea), all non-toxic. See R8 for
Chandelier Plant and Hardy Baby Tears.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/paddys-wig

- **SS1 Important.** `health.disorders[2].likely_causes` is `confirmed` (umd-low-light + mbg), but its own text
  says MBG "says this plant copes with low light". MBG: "Works well indoors as a houseplant because it thrives in
  low-light conditions." MBG does not support the claim, so it confirms nothing.
  https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=287425&isprofile=1&basic=Soleirolia%20soleirolii
  Fix: `single-source` (umd-low-light), with MBG's low-light line as its own claim or a conflict.
- **SS2 Minor.** `identification.mature_size_indoors[0]` gives MBG "3 to 6 inches (sometimes taller)". MBG's text
  says "Upward growth is only 1-2" (sometimes to 5") tall"; its header says "Height: 0.25 to 0.50 feet". Fix: give
  both MBG figures as written.
- **SS3 Minor.** NC State's stem description is dropped: "fleshy stems ... have stinging hairs" ("Stem Surface:
  Hairy (pubescent)"). https://plants.ces.ncsu.edu/plants/soleirolia-soleirolii/ Fix: add it to
  `identification.stems_and_roots` as NC State's claim.
- **SS4 Minor.** `care.propagation[0].how[1]` (`confirmed`) turns NC State's and MBG's weed warnings ("any stem
  pieces left can regrow"; "any small stem section not removed will often regenerate") into propagation advice.
  Fix: mark it `estimated`, or move it to `growth_habit`, where it already is.
- **SS5 Minor.** `health.disorders[0].likely_causes` says "Missouri Botanical Garden adds high temperatures and
  drought" as causes of scorch. MBG lists separate intolerances ("direct sun (foliage will often scorch), high
  temperatures, droughty soils, or poorly-drained wet soils") and ties scorch only to direct sun. Fix: keep direct
  sun as the cause.

Shared: R1 (seasonal_care[0], stems_and_roots), R2, R4, R5, R6, R8, R9.

Checked and correct: synonym Helxine soleirolii Req. (WFO placement under Soleirolia soleirolii; GBIF 5361810
SYNONYM of 2984366; MBG "Synonymous with and formerly known as Helxine soleirolii"); "Soleirolia green" kept out (WFO
"match": null; GBIF HIGHERRANK genus 2984365); look-alike id selaginella-kraussiana is in the catalogue (batch 9);
`minimum_c` 10 and `ideal_c` 16 to 18 (MBG "daytime temperatures of 60-65°F and night time temperatures of 50-55°F";
RHS H4; NC State gives no figure); flower colour and size conflicts; cultivars; Kew rows.

## strelitzia-nicolai

Pet safety: correct. A related-species match: the ASPCA has no entry for Strelitzia nicolai, white or giant bird of
paradise, Natal wild banana or wild banana. Its two Strelitzia reginae entries (Bird of Paradise Flower, Bird's
Tongue Flower: toxic to dogs, cats and horses, "GI irritants") carry over with a conflicts entry. `toxic_principles`
and `clinical_signs` say where they come from. NC State's pet line ("If pets ingested any part of the plant, nausea,
vomiting, and drowsiness can occur") is correctly in the conflict, and its human lines are in `safety.people`. The
Caesalpinia "Bird of Paradise" collision (Caesalpinia gilliesii and Poinciana gilliesii entries, toxic to dogs and
cats, the Poinciana entry also horses) is recorded.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/bird-paradise-flower

- **SN1 Minor.** RHS facts are dropped. "Pests May be susceptible to scale insects, glasshouse red spider mite and
  mealybugs" is not cited, so `health.pests[0]`, `[1]` and `[2]` are NC State `single-source` where they could be
  `confirmed`. "Diseases Generally disease-free" and NC State's "No significant known diseases" appear only inside
  `diseases[0]`'s reasoning. https://www.rhs.org.uk/plants/82161/strelitzia-nicolai/details Fix: add the RHS to the
  pest claims, and add a `confirmed` low-disease-risk claim.
- **SN2 Minor.** `care.seasonal_care[1]` holds UMD's general day and night temperatures, which are not seasonal care
  and repeat the temperature section. Fix: move the line to `temperature.summary`.

Shared: R1 (hardiness[1], light[0]), R4, R7, R9.

Checked and correct: synonyms Strelitzia quensonii Lem. and Strelitzia alba subsp. nicolai (WFO places both under
S. nicolai; GBIF EXACT SYNONYM of 2763112; NC State "Previously known as"; RHS "Synonyms"); common names (NC State
lists "Wild Banana"); `minimum_c` 18 and `ideal_c` 18 to 29 (NC State "prefers temperatures between 65 to 85 degrees
Fahrenheit. It will not tolerate temperatures below 50 degrees"; RHS H1B; UMD night 16 is lower); the RHS range
conflict ("Plant Range S Natal, NE Cape") against Kew's native rows (Botswana, KwaZulu-Natal, Mozambique, Zimbabwe);
`safety.people`; feeding from NC State and the RHS.

## strelitzia-reginae

Pet safety: correct. A species match: Bird of Paradise Flower and Bird's Tongue Flower ("Scientific Name: Strelitzia
reginae", toxic to dogs, cats and horses, "Clinical Signs: Mild nausea, vomiting, drowsiness; caused mainly by fruit
and seeds. Should not be confused with Caesalpinia or Poinciana gilliesii, which is also known as Bird of Paradise and
is more toxic."). The Caesalpinia collision is recorded with all five C. gilliesii / Poinciana gilliesii entries
(Bird of Paradise, Bird of Paradise 2, Poinciana, Barbados Pride 2, Brazilwood). The Caesalpinia pulcherrima entries
(Barbados Pride, Dwarf Poinciana, Peacock Flower) share only "Barbados Pride" and "Peacock Flower", not a Strelitzia
name. Crane flower and bird's tongue return only the two Strelitzia entries.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/bird-paradise-flower

- **SR1 Minor.** Low-risk lines are dropped:
  - NC State: "The Bird of Paradise is usually pest and disease free."
  - UF: "Major pest issues are rare" and "Its drought tolerance and pest resistance".
  - RHS: "Diseases Generally disease-free".
  - MBG: "Tolerate: Drought" and "can survive with very little water once established".
  https://plants.ces.ncsu.edu/plants/strelitzia-reginae/ Fix: add a `confirmed` low pest and disease risk claim
  (NC State, UF, RHS), and MBG's and UF's drought tolerance for established plants.
- **SR2 Minor.** NC State's pet line "The plant is toxic to cats, dogs, and horses" (and its tags "problem for cats,
  problem for dogs, problem for horses") is not recorded. Batch 5: pet remarks from other publishers go in the
  `safety.aspca` conflicts entry. Fix: add it to conflicts[0] as agreeing with the ASPCA.

Shared: R3.

Checked and correct: synonym Strelitzia regalis Salisb. (WFO placement under S. reginae; GBIF EXACT SYNONYM of
2763116; NC State "Previously known as"); `minimum_c` 13 (NC State "55 to 65 F at night", MBG "65-55°F at night";
RHS H1B; RHS "ventilate when temperatures exceed 20°C"); `ideal_c` null (no day range cited); `safety.people` (NC
State "Poison Severity: Low", "Mild nausea, vomiting, drowsiness; caused mainly by fruit and seeds", "Causes Contact
Dermatitis: No"); 'Mandela's Gold' as the RHS synonym of 'Kirstenbosch Gold'; the Musa basjoo look-alike as NC State
gives it ("Strelitzia reginae is often confused with: Musa basjoo"); UMD's brown soft scale host list naming
"bird-of-paradise (Strelitzia reginae)"; leaf, bloom and size conflicts; Kew rows (Cape Provinces, KwaZulu-Natal).

## Counts per record

| Record | Critical | Important | Minor |
|---|---|---|---|
| callisia-repens | 0 | 1 | 2 |
| cissus-alata | 0 | 1 | 2 |
| musa-acuminata | 0 | 0 | 1 |
| oxalis-triangularis | 0 | 0 | 1 |
| pilea-cadierei | 0 | 0 | 2 |
| pilea-involucrata | 0 | 1 | 3 |
| plectranthus-verticillatus | 1 | 1 | 2 |
| soleirolia-soleirolii | 0 | 1 | 4 |
| strelitzia-nicolai | 0 | 0 | 2 |
| strelitzia-reginae | 0 | 0 | 2 |
| Shared (R1 to R9) | 0 | 3 | 6 |
| **Total** | **1** | **8** | **27** |

## Checked and correct

- Pet safety in nine records: `listed`, `match`, dogs, cats and horses agree with the ASPCA pages and README rule 5.
  - Species matches: cissus (Grape Ivy, as Cissus rhombifolia), musa (three entries), pilea-cadierei (as "Pilea
    cadieri"), pilea-involucrata (Friendship Plant, Panamiga), soleirolia (Paddys Wig) and strelitzia-reginae (two
    entries).
  - Genus carry-over of a toxic result: oxalis, through the two Oxalis spp. entries, with a conflicts entry.
  - Related-species carry-over of a toxic result: strelitzia-nicolai, through the two S. reginae entries.
  - callisia is correctly `not-listed` for all three animals, and no Tradescantia or Albiflora result is carried
    over.
  - No non-toxic value is carried over from another plant's entry.
  - The exception is plectranthus-verticillatus (PV1).
- Names, WFO ids, GBIF keys, authorship, group and family match `catalogue.json` for all ten. No synonym is another
  catalogue species' accepted or input name (rule 6). The GBIF reasoning for pilea-involucrata is wrong (PI1).
- No record contains a watering schedule. Feeding intervals (RHS monthly, NC State monthly or four times a year, UF
  every three months) are given as each source's advice.
- °F to °C conversions are right throughout. `minimum_c` is right in nine records: callisia 16, cissus 10, musa 16,
  oxalis 16, pilea-cadierei 13, pilea-involucrata 15, soleirolia 10, strelitzia-nicolai 18 and strelitzia-reginae 13.
  Plectranthus is wrong (PV2). `ideal_c` is filled wherever a cited page gives a day range, except plectranthus.
- RHS bands and USDA zones match the pages. Kew native rows match GBIF's WCVP rows (callisia's summary wording, CR2).
- Food appears only under `safety.people`, as the sources state it, for musa and oxalis. Oxalis dormancy has no
  schedule.
- Copycheck at 10 and 7 words: nothing copied.
- REPORT.md statements found to be wrong or incomplete:
  - "The toxic Coleus entries are described in a conflict for the human reviewer and not carried over" (PV1).
  - Pilea involucrata has "no GBIF key" because GBIF has no species record (PI1).
  - Callisia's NC State remarks are "in the safety.aspca conflict"; the calcium oxalate principle is in
    `toxic_principles` (R3).
  - Every fact is split and confirmed claims carry two publishers (R1, SS1).

## What each record needs

- **callisia-repens:** CR1, CR2, CR3; shared R1 (summary, flowers[0], native_range[1]), R2 (diseases[1],
  conflicts[3], [4]), R3 (toxic_principles to `unknown`, calcium oxalate into conflicts[0]), R4, R5 (disorders[0],
  disorders[1].action[1]), R6.
- **cissus-alata:** CA1, CA2, CA3; shared R1 (fertilising[0], light[1], stems_and_roots), R2 (diseases[3],
  conflicts[3]), R4, R5 (disorders[0].action), R6 (seasonal_care[0]), R8 (Laurel, Spider Ivy, Ivy Peperomia).
- **musa-acuminata:** MA1; shared R1 (summary), R2 (diseases[0], conflicts[5]), R6 (pests[1] to [3]), R9.
- **oxalis-triangularis:** OT1; shared R1 (pests[1], native_range[2]), R2 (diseases[2], conflicts[2]), R3, R6
  (dormancy, pruning[1]), R7, R8 (Golden Birds Nest), R9.
- **pilea-cadierei:** PC1, PC2; shared R1 (diseases[2]), R2 (pests[4], diseases[3], conflicts[2], [3]), R4, R5
  (disorders[0].action[1]), R6.
- **pilea-involucrata:** PI1 (and the owner should correct the name-decisions.tsv row), PI2, PI3, PI4; shared R1
  (cultivars[0].description[0]), R2 (pests[2], diseases[2], conflicts[3], [4]), R9.
- **plectranthus-verticillatus:** PV1 (toxic to dogs, cats and horses; related-species carry-over from Coleus
  amboinicus), PV2, PV3, PV4; shared R1 (propagation[0].how[0]), R2 (pests[2], conflicts[4]), R7.
- **soleirolia-soleirolii:** SS1, SS2, SS3, SS4, SS5; shared R1 (seasonal_care[0], stems_and_roots), R2 (pests[2],
  conflicts[5]), R4, R5 (disorders[0].action), R6 (disorders[1]), R8 (Chandelier Plant, Hardy Baby Tears), R9.
- **strelitzia-nicolai:** SN1, SN2; shared R1 (hardiness[1], light[0]), R4, R7, R9.
- **strelitzia-reginae:** SR1, SR2; shared R3.
