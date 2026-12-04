# Batch 06: re-check after fix round 1

Checked 2026-12-04 by an independent read-only fact-checker. No record, REPORT.md or VERIFICATION.md was edited, and
nothing was committed. Pages were fetched with `tools/fetch_text.py` and ASPCA entries with `tools/aspca_lookup.py`.
The fixer's "Fix round 1" section of REPORT.md (commit 25b7169) was treated as unverified. The old and new JSON were
diffed by script to find every sourced claim that was dropped or reworded.

## Tool results

- `python3 -I tools/validate.py batch-06/*.json`: `10/10 records valid`
- `python3 -I tools/copycheck.py batch-06/*.json`: `0 copied run(s) of 10+ words`
- `python3 -I tools/copycheck.py --n 7 batch-06/*.json`: `0 copied run(s) of 7+ words`

Scripted structure checks found nothing: no `confirmed` claim with fewer than two publishers (UMD pages count once, ASPCA
entries count once), no `single-source` claim with more than one, no `conflicting` claim without a conflicts entry at its
field, no conflicts entry whose field resolves to a claim that is not `conflicting`, no `unknown` claim with sources, and
every `estimated` claim has a reason. No record contains a watering schedule. The only intervals are feeding intervals
(RHS "every 2-3 weeks", "monthly") and none is a watering interval; NC State's "water only about every 2 weeks" for
angolensis and "Change the water weekly" for braunii are correctly left out.

## What was fetched

The NC State, MBG, RHS, UF and UMD pages that the ten records cite, the WFO matching pages, GBIF species 5304712,
7431653, 3038724 and 8322892, and the ASPCA entries (36 pages), all read. `aspca_lookup.py` was re-run for the accepted
names, synonyms and common names of every record. `tools/name-decisions.tsv` and `catalogue.json` were read for R10.

## Verdict counts

33 ids (R1 to R10, HY1 to HY4, CD1 to CD4, CO1 to CO2, DR1 to DR2, DB1, DA1 to DA2, BR1 to BR3, YU1, HA1, HC1 to HC3):
**32 verified fixed, 1 not fixed (R5), 0 fix wrong, 0 disagreement upheld.** HY4 is verified fixed in its minimal
form (`unknown`); a cleaner fix is described below. Several "verified fixed" ids carry a residue that is listed under New
findings (R2, R9, CO1, HC1, YU1, DA2).

New findings: **0 Critical, 2 Important (N1, N2), 14 Minor (N3 to N16).** No pet-toxicity value is wrong in any record,
and nothing in a record is care advice that could kill a plant.

## Verdicts by original finding

### Recurring findings

| # | Verdict | Evidence |
|---|---|---|
| R1 | verified fixed | `safety.people` in dracaena-reflexa now carries NC State's symptoms: "mouth and throat irritation with nausea, vomiting and diarrhoea, and handling some species can irritate the skin". NC State: "If ingested, mouth and throat irritation, nausea, vomiting, and diarrhea. Skin irritation can occur when handling some species" (https://plants.ces.ncsu.edu/plants/dracaena-reflexa-var-reflexa/). braunii `safety.people`: "people should not eat it and ... the sap can cause skin irritation" (NC State "Humans should not eat this plant. The sap can cause skin irritation."). angolensis `safety.people[1]`: "skin irritation can follow contact with the sap". No "gives no symptoms" sentence remains. |
| R2 | verified fixed (residue N2) | Every listed location is split into one claim per fact. hypoestes `identification.growth_habit` (ncsu), `leaves[0..2]`, `flowers[0..3]` (RHS "magenta" on its own, MBG "Bloom Description: Lilac" on its own); codiaeum `flowers[0..1]`, `growth_habit[0..1]`, `leaves[0..2]`; cordyline `leaves[0..2]`; reflexa `care.watering.approach[0..3]`; angolensis `care.watering.seasonal_adjustment[0..1]`. Codiaeum's `care.watering.approach` is a new bundle, see N2. |
| R3 | verified fixed | Each collision is in the `safety.aspca` or `common_names` conflict with the other plant's ASPCA result and the instruction to look pet safety up by record id: hypoestes conflicts[5] ("'Flamingo plant' ... toxic Anthurium scherzeranum entries (for example Oilcloth Flower ...)" and "'baby's tears' ... non-toxic Soleirolia soleirolii entry Paddys Wig"); codiaeum conflicts[4] (Joseph's coat, Iresine herbstii); braunii conflicts[5] ("'Ribbon plant' is also the name of the ASPCA's non-toxic Chlorophytum comosum entries"); beaucarnea conflicts[6] (elephant foot tree, Yucca spp.); arboricola conflicts[5] (umbrella plant, Eriogonium umbellatum). All five ASPCA pages were read and the values agree. No non-toxic value carries over. |
| R4 | verified fixed | `research/plants/aspca-index.json` is absent from the checkout and `git check-ignore -v` reports `.gitignore:8:research/plants/aspca-index.json`; `git ls-files` lists no copy. REPORT.md's "no change needed (gitignored)" is true now, though the original finding was that a copy had been written there. |
| R5 | **not fixed** (partial; see "The two partial fixes" and N4, N7, N8, N10, N11, N14, N16) | The listed repeats between `seasonal_care` and `seasonal_adjustment` are gone in cordyline, reflexa, angolensis (partly), beaucarnea, actinophyllum. Still repeated: codiaeum (three places, N4), yucca (bring-indoors three times, N7), arboricola (two, N11), angolensis (N10), braunii disorders[4] against disorders[0] (not merged), beaucarnea heated air twice (N8), hypoestes seasonal_adjustment against approach[0] (N14). REPORT.md's R5 line ("seasonal_care no longer repeats ... in codiaeum ... arboricola") is false for codiaeum and arboricola. |
| R6 | verified fixed | RHS repotting advice is a `single-source` (rhs) item in `care.repotting[1]` in reflexa ("moving to a larger pot in spring"), beaucarnea ("topping up the surface mix or moving to a larger pot in spring") and angolensis ("pot on only when the plant is pot-bound"); the disorder entries are gone. RHS (hypoestes page, same wording style): "Water freely in growth and sparingly in winter". |
| R7 | verified fixed | hypoestes conflicts[5] ends "NC State tags this plant non-toxic for cats, dogs and horses, which agrees but is not an ASPCA finding" (page tags: "non-toxic for cats ... dogs ... horses"). cordyline conflicts[6]: "NC State tags the plant toxic to dogs, cats and horses and says to supervise children and pets" (page: "This plant is toxic to dogs, cats, and horses ... Supervise children and pets in the presence of this plant."). yucca conflicts[5]: "NC State's poison section also gives pet symptoms: vomiting in dogs and cats and liver disease in horses". |
| R8 | verified fixed | codiaeum no longer has the degree-of-irritation conflict; beaucarnea `growing_conditions.light` is `confirmed` [0] plus UF single-source [1] with no light conflict; arboricola and actinophyllum `light[0]` are `confirmed` with the attribute-list differences as separate single-source claims; reflexa and braunii `growing_conditions.soil` are `confirmed` [0] plus single-source claims and have no soil conflict (braunii `soil[2]`: "NC State's attributes call the drainage 'occasionally wet' and the texture loam"). |
| R9 | verified fixed (residue N5) | arboricola: "formerly named Schefflera arboricola"; actinophyllum: "formerly named Schefflera actinophylla". NC State: "Previously known as". "Sold as" survives in other records, see N5. |
| R10 | verified fixed | See "R10" below. |

### hypoestes-phyllostachya

| Id | Verdict | Evidence |
|---|---|---|
| HY1 | verified fixed | `care.watering.approach[0..2]` are three single-source claims: rhs "water freely while the plant is growing and sparingly in winter", mbg "a medium water need", ncsu "intolerant of drought". The invented "lightly moist and well drained" opening is gone. RHS: "Water freely in growth and sparingly in winter"; MBG: "Water: Medium"; NC State tag "drought intolerant". |
| HY2 | verified fixed | conflicts[5]: "Its fifth entry, 'Measles Plant', gives the scientific name as 'Acantha' and shares this plant's other common names, so it is counted only through those names." `safety.aspca.listed_as[4]` carries the same note. |
| HY3 | verified fixed | `mature_size_indoors` (`conflicting`): "the RHS describes a bushy sub-shrub to 30 cm tall and gives a maximum height band of 0.1 to 0.5 m". RHS: "## Max Height 0.1-0.5 metres". |
| HY4 | verified fixed in the minimal form; a cleaner fix is possible | `health.disorders[2].action` is now `unknown` and `health.diseases[1].likely_causes` is `unknown`. Both are what the finding asked for. The page does give a basis for a remedy, see "The two partial fixes". |

### codiaeum-variegatum

| Id | Verdict | Evidence |
|---|---|---|
| CD1 | verified fixed | `safety.clinical_signs` is `unknown` ("The ASPCA has no entry for this plant"); `safety.toxic_principles` is single-source ncsu "NC State names diterpene esters" (page: "Diterpene esters"); UF's pet remark is in `safety.people[3]` and conflicts[4]. UF: "Keep children and pets from nibbling on crotons' leaves, as they're known to possess irritating and poisonous qualities." |
| CD2 | verified fixed | `mature_size_indoors[0]` (mbg, "about 2 to 4 ft ... can reach about 6 ft") and `[1]` (ncsu, "about 3 ft ... 8 ft in its native habitat") are separate single-source claims. |
| CD3 | verified fixed | `health.pests[0].likely_causes` and `pests[1].likely_causes` now cite `rhs-pictum`. RHS: "May be susceptible to scale insects and glasshouse red spider mite". |
| CD4 | verified fixed | `care.watering.check_before_watering[1]` is single-source uf: "UF says new foliage wilts when the plant is thirsty". UF: "New foliage will wilt when thirsty, and can be used as a watering guide." The same fact is also in `health.disorders[2].signs`, see N4. |

### cordyline-fruticosa

| Id | Verdict | Evidence |
|---|---|---|
| CO1 | verified fixed (residue N3) | "sparsely branched" is gone. `growth_habit[1]` is ncsu "an erect, open habit" (NC State attributes: "erect ... open"). `growth_habit[2]` credits MBG with "sheds its lower leaves as it ages", which MBG says ("As the plant ages, it loses its lower leaves"), but also "describes an upright plant", which MBG does not, see N3. |
| CO2 | verified fixed | conflicts[4] resolution: "only NC State links brown leaf tips to dry air". NC State: "brown if the air is too dry"; MBG says only "as long as its high humidity needs can be met". |

### dracaena-reflexa

| Id | Verdict | Evidence |
|---|---|---|
| DR1 | verified fixed | `identification.summary[0]` (mbg, rhs) says "narrow, dark green leaves"; `summary[1]` credits "glossy ... in whorls" to the RHS alone. |
| DR2 | verified fixed | The soil conflict is gone. `soil[1]` ncsu (moist, with perlite or sand), `soil[2]` mbg ("loamy, peaty"), `soil[3]` rhs ("loam-based compost, and peat-free") are separate claims and no sentence says that all sources agree on loam. |

### dracaena-braunii

| Id | Verdict | Evidence |
|---|---|---|
| DB1 | verified fixed | "woody-stemmed" is gone from `summary[0]`. `summary[1]` is `conflicting` (ncsu: "attribute list calls it a woody plant") and `summary[2]` `conflicting` (mbg: "herbaceous perennial"), with conflicts[8] at `identification.summary`. NC State attribute "Woody"; MBG: "herbaceous perennial native to tropical western Africa". |

### dracaena-angolensis

| Id | Verdict | Evidence |
|---|---|---|
| DA1 | verified fixed | `identification.leaves[1..3]` are `conflicting`, one per publisher (ncsu "lengthwise stripes", mbg "dark green, horizontal banding", rhs "dark green leaves cross-banded with paler green"), with conflicts[6] at `identification.leaves`; the summary now says "stiff, spear-like, cylindrical leaves" with no colour. |
| DA2 | verified fixed | `care.watering.approach[1]` gives MBG's "water semi-regularly through the growing season"; `check_before_watering` no longer says "with any pot". The same phrase survived in beaucarnea and yucca, see N1. |

### beaucarnea-recurvata

| Id | Verdict | Evidence |
|---|---|---|
| BR1 | verified fixed | `care.watering.signs_of_underwatering` is `estimated` with a reason: "UF says that outdoors in South Florida extra water in the dry season gives darker green leaves and less leaf fall. The reverse for a dry plant is inferred". UF: "supplemental irrigation in the dry season produces darker green leaves and less tendency for leaf fall". |
| BR2 | verified fixed | `hardiness[0]` is `confirmed` (ncsu, mbg, uf) "USDA zones 10 to 11"; the hardiness conflict is gone. UF: "it's hardy only in zones 10A to 11". |
| BR3 | verified fixed | `care.watering.approach[2]` (mbg): "outdoor plants should get regular water in summer, but be allowed to dry out between applications". |

### yucca-gigantea

| Id | Verdict | Evidence |
|---|---|---|
| YU1 | verified fixed (residue N6) | See "YU1" below. |

### heptapleurum-arboricola

| Id | Verdict | Evidence |
|---|---|---|
| HA1 | verified fixed | `identification.leaves[3]` (rhs): "long-stalked and leathery, with glossy leaflets". RHS: "long-stalked, leathery leaves composed of 7-9 glossy leaflets". `leaves[0]` no longer says leathery. |

### heptapleurum-actinophyllum

| Id | Verdict | Evidence |
|---|---|---|
| HC1 | verified fixed (residue N13) | `temperature.summary` now cites ncsu and rhs. The text still gives only NC State's figures and not the RHS band that makes it `conflicting`; the band is only in conflicts[1] ("the RHS band H1B implies 10 to 15 C"). |
| HC2 | verified fixed | `health.diseases[2].signs` is single-source rhs "The RHS calls it generally disease-free"; the NC State "no serious problems" sentence is gone from the claim. |
| HC3 | verified fixed | `safety.aspca.listed_as[4]` is "Starleaf (listed as Brassaia actinophylla, a synonym)" and conflicts[2] names it. |

## The two partial fixes

Since 25b7169 a disorder's `signs`, `likely_causes` and `action` accept claim lists. REPORT.md says
dracaena-braunii disorders[4] still sits beside disorders[0] "because the schema gives `likely_causes` one claim". That
reason no longer holds.

**R5 on dracaena-braunii (`health.disorders[4]` "Other causes of brown leaf tips")**: not fixed. disorders[0] "Brown leaf
tips" has `likely_causes` `confirmed` "Low humidity (NC State, MBG)" and `action` "MBG says filtered or rain water may
help". disorders[4] has `signs` `unknown` and `likely_causes` single-source mbg: "MBG names incorrect lighting and
heavily treated water, chlorine being its example". Clean fix: delete disorders[4], and make disorders[0].likely_causes a
list: [0] `confirmed` ncsu+mbg "Low humidity" (unchanged); [1] single-source mbg "Incorrect lighting, and water that
has been heavily treated, with chlorine as MBG's example" (MBG: "chlorine ... can brown leaf tips"); the chlorine
warning is also in `care.watering.approach`, so drop "chlorine" from [1] or from the approach. The `action` already
covers the water part.

**HY4 (hypoestes `health.disorders[2]` "Faded leaves in low light")**: the minimal fix (`unknown`) was applied and is
acceptable. The better fix, now possible: NC State's passage is "Too little lighting can result in the leaves fading as
well as a plant that becomes leggy as they reach for brighter lighting", beside "locating this plant in an area that
receives bright, filtered lighting". Merge disorders[1] and [2] into one "Fading and leggy growth in low light" disorder:
`signs` list [0] `confirmed` ncsu+umd-low-light "stretches and turns leggy or lanky", [1] single-source ncsu "leaves
fade"; `likely_causes` one `confirmed` claim; `action` list [0] single-source umd-low-light "bring nearer a light source
or supply artificial light", [1] single-source ncsu "keep it in bright, filtered light" (no `estimated` needed because
NC State says it). Then delete disorders[2]. `diseases[1].likely_causes` `unknown` is right: NC State says only "Root rot
and powdery mildew can occur", with no cause (the Penn State-style "too much moisture" sentence I found belongs to
another plant's page). The old pinching remark is correctly left in `care.pruning` only.

## R10: name-decision rationales

Verified fixed. `tools/name-decisions.tsv` now reads, for Dracaena sanderiana, "WFO accepts D. braunii, with D.
sanderiana as a synonym; GBIF holds both as accepted (D. braunii Engl., key 5304712, lists D. sanderiana Sander as a
synonym; D. sanderiana Mast., key 7431653, is also accepted)", and for Schefflera arboricola "GBIF holds both as
accepted (Heptapleurum arboricola Hayata, key 3038724; Schefflera arboricola Hayata, key 8322892)". The GBIF pages agree:
species 5304712 `taxonomicStatus` ACCEPTED, 7431653 ACCEPTED, 3038724 ACCEPTED, 8322892 ACCEPTED. catalogue.json carries the
same rationale. The two records use the braunii and Heptapleurum keys and explain the departure from the catalogue key
(braunii conflicts[7], arboricola conflicts[6]); both resolutions say the catalogue key is cited as an extra source. The
wording "GBIF still accepts" appears nowhere.

## YU1: minimum_c 21 and ideal_c 21 to 32

Verified fixed. UF (https://gardeningsolutions.ifas.ufl.edu/plants/ornamentals/spineless-yucca/): "It prefers
temperatures between 70°F and 90°F; cold and freezing temperatures can cause damage to plant tissues or lead to
die-back. If potted, bring your plant indoors during cold ..." NC State: "When grown outdoors, it thrives in warm
climates with temperatures between 70 to 90 degrees Fahrenheit". 70 F is 21 C and 90 F is 32 C. Neither page gives a
separate night range, so the day/night ruling (night range's low end applies) does not pull the figure down to UMD's 16
C: UMD's 60 to 68 F night range is a general foliage-plant range and is below 21, so the rule "highest minimum any
cited source gives, a preferred range's low end counts" gives 21. The record says so in conflicts[2] and names UMD's 16
C, NC State's 10 C and the RHS H2 band as the spread. `research_confidence.reason` no longer says the minimum comes from
UMD. REPORT.md's yucca line agrees. Residue N6: NC State's range is stated for outdoor growing and the text drops that.

## Pet safety (README rule 5)

No pet-toxicity value is wrong. Every `safety.aspca` block was re-checked against its pages and `aspca_lookup.py`.

| Record | match | dogs / cats / horses | Basis (pages read) |
|---|---|---|---|
| hypoestes-phyllostachya | species | non-toxic x3 | Baby's Tears, Freckle Face, Pink Splash, Polka Dot Plant (Hypoestes phyllostachya); Measles Plant counted through its common names (noted). Paddys Wig and the toxic Anthurium "flamingo plant" entries excluded, recorded in conflicts[5]. |
| codiaeum-variegatum | none | not-listed x3 | No entry under Codiaeum or "croton"; Joseph's Coat (Iresine) is another plant and is not used. `listed: false`. Not-listed is not recorded as safe. |
| cordyline-fruticosa | species | toxic x3 | Baby Doll Ti Plant (dogs, cats, horses) and Ti-Plant (dogs, cats) under synonym Cordyline terminalis; Red Palm Lily (non-toxic, C. rubra) and Hawaiian Ti not used. |
| dracaena-reflexa | species | toxic x3 | Malaysian Dracaena (D. reflexa) toxic for all three; Lance Pleomele ("Draceana spp.") non-toxic and correctly not used. |
| dracaena-braunii | genus | toxic x3 | Dracaena and Ribbon Plant (Dracaena spp.), dogs and cats; horses from Corn Plant (D. fragrans), a related species, and the conflict says so. Lance Pleomele, Bamboo and the Chlorophytum "ribbon plant" entries are non-toxic and not carried over. |
| dracaena-angolensis | genus | toxic x3 | Dracaena genus entry plus Snake Plant and Corn Plant as related species; horses from Corn Plant. No non-toxic carried. |
| beaucarnea-recurvata | species | non-toxic x3 | Pony Tail, Bottle Palm, Bottle Palm 2 (Nolina tuberculata, synonym). The Yucca (toxic) collision is recorded and the conflict says each result never carries to the other plant. |
| yucca-gigantea | genus | toxic x3 | Yucca (Yucca spp.): "Dogs, cats: Vomiting; Horses: liver disease, dermatitis". UF's "safe around kids" is correctly treated as about the lack of spines. |
| heptapleurum-arboricola | genus | toxic x3 | Schefflera genus entry, dogs and cats; horses from the related Brassaia actinophylla (Australian Ivy Palm). Umbrella Plant (Eriogonium, non-toxic) not used. |
| heptapleurum-actinophyllum | species | toxic x3 | Umbrella Tree, Octopus Tree, Australian Ivy Palm, Starleaf (Brassaia actinophylla) plus the Schefflera genus entry; both descriptions of the signs are given. |

The R3 collision conflicts each cite the colliding ASPCA page and state the other plant's toxicity correctly. Other
publishers' pet remarks are in the `safety.aspca` conflicts (R7), not in `toxic_principles` or `clinical_signs`
(`toxic_principles` is now ASPCA-only in all ten records except codiaeum, where it is NC State's single-source
"diterpene esters", which is a toxic principle and is labelled as NC State's).

## REPORT.md against the JSON

The c/s/x/e/u counts, the conflicts counts and the confidence in the per-plant table match the JSON for all ten rows
(recounted by script). The "Sources used" column does not: the ASPCA counts are stale after the added collision pages.

| Record | REPORT.md ASPCA | JSON ASPCA sources |
|---|---|---|
| hypoestes-phyllostachya | 5 | 7 |
| codiaeum-variegatum | none listed | 1 (Joseph's Coat) |
| dracaena-braunii | 5 | 7 |
| beaucarnea-recurvata | 3 | 4 |
| heptapleurum-arboricola | 4 | 5 |
| heptapleurum-actinophyllum | 4 | 5 |

The parenthesis "hypoestes cites five ASPCA entries ... codiaeum has no ASPCA entry cited" is stale for the same
reason. The R5 line is wrong as described in the table above. Everything else in "Fix round 1" that I checked (R1, R3,
R6, R7, R8, R10, YU1, BR1, BR2, DB1, CD1) is true.

## New findings

Severity: Critical = wrong pet-safety value or advice that could kill a plant; Important = a false or unsupported
sourced statement that could mislead care, or a bundled `confirmed`; Minor = wording, repeats, residue.

- **N1. Important. "can be used with any pot" is not UMD's claim.** beaucarnea `care.watering.check_before_watering` and
  yucca `care.watering.check_before_watering` (both single-source, umd-watering) end "lifting the pot to judge how much
  lighter it has become, can be used with any pot". UMD (https://extension.umd.edu/resource/overwatered-indoor-plants):
  "Periodically lift the pot for changes in weight and compare to when it was watered. On large containers insert a
  stick or a dowel ... into the pot." DA2 removed the phrase from angolensis only. Fix: end the sentence at "become";
  add "UMD says to use a stick or dowel on large containers".
- **N2. Important. Codiaeum `care.watering.approach` bundles three different facts under one `confirmed` (R2 again).**
  Text: "Keep the mix evenly moist but not wet in the growing season and cut back from autumn to late winter (NC State, MBG);
  UF says to water frequently but not excessively." The UF half is single-source ("Crotons thrive in warm, humid
  weather and should be watered frequently, but not excessively"), and the cut-back is again `care.watering.seasonal_adjustment`.
  Fix: `approach[0]` `confirmed` ncsu+mbg "evenly moist but not wet while growing"; `approach[1]` single-source uf "water
  frequently, but not excessively"; delete the cut-back sentence (it is in `seasonal_adjustment`).
- **N3. Minor. Cordyline `identification.growth_habit[2]` (mbg) says MBG "describes an upright plant".** The MBG page
  has no "upright": it says "typically grows as a short tree or shrub to 10' tall" and "As the plant ages, it loses its
  lower leaves". Fix: drop "and describes an upright plant".
- **N4. Minor. Codiaeum repeats (R5 residue).** `care.seasonal_care` ("Bring plants that spent the summer outdoors
  indoors before night temperatures reach about 50 F") repeats `temperature.summary` ("bring plants indoors when night
  temperatures near 50 F"); `care.watering.seasonal_adjustment` repeats the cut-back in `approach` (N2); `disorders[2]`
  "Wilting new leaves when thirsty" repeats `check_before_watering[1]`. Fix: `seasonal_care` `unknown` with the cordyline
  wording; delete the cut-back from `approach`; delete `disorders[2]` or delete the check.
- **N5. Minor. "Sold as" survives in two records (R9).** braunii `identification.summary[0]`: "sold as lucky bamboo";
  reflexa `identification.summary[0]`: "sold as song of India" and the cultivar note ("the variegated plant sold as song of
  India"). MBG says "commonly called lucky bamboo"; NC State lists "Lucky Bamboo" as a common name; none says what the
  plant is sold as. Fix: "commonly called lucky bamboo", "known as song of India".
- **N6. Minor. Yucca drops NC State's "outdoors" qualifier.** `temperature.summary` says "NC State and UF both say it
  prefers 70 to 90 F"; NC State's sentence is "When grown outdoors, it thrives in warm climates with temperatures between
  70 to 90 degrees Fahrenheit". Fix: "NC State, for plants grown outdoors, and UF both give 70 to 90 F".
- **N7. Minor. Yucca says "bring indoors" three times (R5).** `temperature.summary` ("potted plants must come indoors in cold
  weather"), `health.disorders[0].action` (confirmed ncsu+uf) and `care.seasonal_care[0]` ("must be brought in before frost
  or cold spells"). Fix: keep it in `disorders[0].action`; `seasonal_care[0]` only "Potted plants can spend summer
  outdoors (MBG, RHS)".
- **N8. Minor. Beaucarnea repeats.** "Heated indoor air" is in `temperature.summary` and in `humidity`;
  `seasonal_adjustment[0]` ("Water less in winter (NC State, MBG, RHS)") is repeated by [1] and [2]; `seasonal_care`
  (`confirmed`) joins three different statements (NC State patio, MBG last frost, UF "transition slowly") and is only
  loosely one fact. Fix: keep heated air in `humidity` only; keep [0] and drop the "reduce" half of [2], leaving NC State's
  "prefers dry winters" and the RHS "just moist"; split `seasonal_care` by publisher.
- **N9. Minor. Beaucarnea conflicts[6] refers to "this batch's yucca-gigantea record"** and yucca's conflict points back.
  A knowledge-base record should not refer to a batch. Fix: "the yucca-gigantea record".
- **N10. Minor. Angolensis.** `care.seasonal_care` (summer outdoors, morning sun or shady spots) repeats
  `health.disorders[0].action`; `health.pests[1].signs` ends with a UMD host-list remark ("UMD lists 'snake plant
  (Sansevieria/Dracaena)', a different, genus-level entry") that is a cause, not a sign. Fix: delete the `seasonal_care`
  claim (`unknown`); move the host remark to `pests[1].likely_causes[1]` as single-source umd-scale.
- **N11. Minor. Arboricola repeats.** `care.pruning` ("remove yellow leaves as they appear") repeats
  `disorders[0].action`; `care.seasonal_care` ("summer outdoors in a sheltered spot") repeats `temperature.summary` (NC
  State "go outside in a sheltered place when temperatures will not fall below 60 F"). Fix: keep each once.
- **N12. Minor. Braunii `health.disorders[3]` "Toppling container (grown in water)" holds a remedy in `signs`.** `signs`
  (ncsu): "a few pebbles in the bottom of the container add weight so it does not tip over"; `action` is `unknown`. NC
  State: "gives weight to the container to prevent it from tipping over". Fix: `signs` `unknown` ("container tips
  over" is not stated), `action` single-source ncsu with the pebbles remark.
- **N13. Minor. Actinophyllum `temperature.summary` cites rhs without stating the RHS.** Fix: add "The RHS rates it
  H1B, a minimum range of 10 to 15 C." as a separate single-source claim.
- **N14. Minor. Hypoestes repeats.** `care.watering.seasonal_adjustment` (rhs "water sparingly in winter") repeats
  `care.watering.approach[0]` ("sparingly in winter"). Fix: cut "and sparingly in winter" from `approach[0]`.
- **N15. Minor. Reflexa `care.watering.approach[1]` and `[2]` repeat the tap-water fact.** [1] is `confirmed` "dislikes tap
  water (NC State, RHS)"; [2] gives NC State's fluoride and chlorine detail. Fix: delete [1]; keep [2] and add an
  RHS single-source claim if the RHS's own words differ.
- **N16. Minor. REPORT.md.** Stale ASPCA counts and the false R5 claim (see "REPORT.md against the JSON"); line 63 "No
  ASPCA entry names croton or hypoestes" contradicts the hypoestes row (five non-toxic species entries). Fix: recount from
  `sources` and correct the R5 and R5-codiaeum wording.

## What still needs fixing, by record

- **hypoestes-phyllostachya**: HY4 (optional clean merge of disorders[1] and [2]), N14.
- **codiaeum-variegatum**: N2 (Important), N4.
- **cordyline-fruticosa**: N3.
- **dracaena-reflexa**: N5, N15.
- **dracaena-braunii**: R5 (merge disorders[4] into disorders[0].likely_causes), N5, N12.
- **dracaena-angolensis**: N10.
- **beaucarnea-recurvata**: N1 (Important), N8, N9.
- **yucca-gigantea**: N1 (Important), N6, N7.
- **heptapleurum-arboricola**: N11.
- **heptapleurum-actinophyllum**: N13.
- **REPORT.md**: N16.
