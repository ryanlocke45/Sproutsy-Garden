# Batch 06 research report (3 upright-foliage records, 2 succulent records, 5 upright-foliage and tree records)

Status: DONE_WITH_CONCERNS (all records valid, copycheck clean at 7 and 10 words; concerns below).

Validator output (`python3 -I tools/validate.py batch-06/*.json`):

```
ok   batch-06/beaucarnea-recurvata.json
ok   batch-06/codiaeum-variegatum.json
ok   batch-06/cordyline-fruticosa.json
ok   batch-06/dracaena-angolensis.json
ok   batch-06/dracaena-braunii.json
ok   batch-06/dracaena-reflexa.json
ok   batch-06/heptapleurum-actinophyllum.json
ok   batch-06/heptapleurum-arboricola.json
ok   batch-06/hypoestes-phyllostachya.json
ok   batch-06/yucca-gigantea.json
10/10 records valid
```

`python3 -I tools/copycheck.py batch-06/*.json`: 0 copied run(s) of 10+ words. `python3 -I tools/copycheck.py --n 7 batch-06/*.json`: 0 copied run(s) of 7+ words. Claim counts below were computed from the JSON by script.

Every record: last_verified 2026-12-04; provenance human_reviewed false; no watering schedules. Confidence: all 10 `medium`. Only pages fetched with tools/ scripts are cited. The WFO matching service and GBIF answered on every fetch, so no timeout caveat applies.

## Per-plant table

Claim counts by basis (c = confirmed, s = single-source, x = conflicting, e = estimated, u = unknown). Publishers: ASPCA, NC State, MBG (Missouri Botanical Garden), RHS, UF (University of Florida IFAS), UMD (University of Maryland Extension, general shared pages), GBIF, Kew (WCVP via GBIF), WFO.

| Record | Sources used | c | s | x | e | u | Conflicts | Confidence |
|---|---|---|---|---|---|---|---|---|
| hypoestes-phyllostachya | ASPCA 5, GBIF 3, Kew, MBG, NC State, RHS, UMD 12, WFO | 15 | 46 | 5 | 1 | 5 | 6 | medium |
| codiaeum-variegatum | GBIF 4, Kew, MBG 2, NC State, RHS 2, UF, UMD 8, WFO | 17 | 44 | 4 | 0 | 8 | 5 | medium |
| cordyline-fruticosa | ASPCA 5, GBIF 3, Kew, MBG, NC State, RHS, UMD 8, WFO | 12 | 40 | 6 | 0 | 8 | 8 | medium |
| dracaena-reflexa | ASPCA 3, GBIF 3, Kew, MBG, NC State, RHS 2, UMD 8, WFO | 17 | 45 | 5 | 0 | 9 | 7 | medium |
| dracaena-braunii | ASPCA 5, GBIF 5, Kew 2, MBG, NC State, RHS 2, UMD 8, WFO 2 | 13 | 38 | 7 | 0 | 11 | 9 | medium |
| dracaena-angolensis | ASPCA 4, GBIF 2, Kew, MBG, NC State, RHS, UMD 7, WFO | 14 | 38 | 6 | 0 | 10 | 7 | medium |
| beaucarnea-recurvata | ASPCA 3, GBIF 3, Kew, MBG, NC State, RHS, UF, UMD 8, WFO | 17 | 32 | 4 | 1 | 8 | 7 | medium |
| yucca-gigantea | ASPCA 2, GBIF 3, Kew, MBG, NC State, RHS, UF, UMD 7, WFO | 24 | 31 | 6 | 0 | 12 | 9 | medium |
| heptapleurum-arboricola | ASPCA 4, GBIF 4, Kew, MBG, NC State, RHS, UMD 7, WFO 2 | 20 | 36 | 5 | 0 | 8 | 7 | medium |
| heptapleurum-actinophyllum | ASPCA 4, GBIF 4, Kew, MBG, NC State, RHS, UMD 8, WFO 2 | 22 | 36 | 2 | 0 | 12 | 5 | medium |

(The ASPCA counts include entries cited only in a conflict. UMD counts are general shared pages. hypoestes cites five ASPCA entries (all non-toxic); codiaeum has no ASPCA entry (not-listed).)

## Per plant: conflicts and oddities

- **hypoestes-phyllostachya**: common names and light attributes conflict between sources; "polka dot plant" and related names are recorded. UMD's general light pages are cited where NC State agrees (see concern 5).
- **codiaeum-variegatum**: "croton" is also the genus Croton, a different plant; recorded as a common-name conflict and a safety.* conflict. Croton sap and euphorbia-type skin irritation is recorded under safety.people. No UF species page for croton beyond the one cited; UMD lists croton as a host of brown soft scale and fern scale.
- **cordyline-fruticosa**: ASPCA species match through the synonym Cordyline terminalis (Baby Doll Ti Plant, Ti-Plant): dogs, cats, horses toxic. minimum_c 18 (MBG winter minimum), ideal_c 18 to 35; NC State says 10 C (conflict). The MBG summary says eastern Asia while its text differs (native-range conflict). Other conflicts: size, light, humidity, watering, common names, and the ASPCA's Hawaiian Ti / Giant Dracaena and Red Palm Lily entries.
- **dracaena-reflexa** (song of India): ASPCA species match through "Malaysian Dracaena" plus the genus entry "Dracaena"; dogs, cats, horses toxic. The "Lance Pleomele" entry (spelt "Draceana spp.") is non-toxic and is not used. NC State's page is for var. reflexa; MBG's page title is the cultivar 'Variegata'; the RHS has a species page and a 'Song of India' page whose name status is not established. UF's dracaena page redirects to D. marginata and was not used. minimum_c 18 (ideal 18 to 24); RHS H1B. Conflicts: 'Song of India' description, habit, size, light, temperature, soil (peat), the ASPCA entries, common names.
- **dracaena-braunii** (lucky bamboo, sold as D. sanderiana): name_check "conflict" under the provisional ruling; WFO accepts braunii, GBIF accepts both braunii and sanderiana Mast. The record uses GBIF 5304712 (D. braunii Engl.); catalogue key 7431653 is cited as an extra source. ASPCA genus match ("Dracaena", "Ribbon Plant"): dogs and cats toxic; horses toxic by carry-over from the Corn Plant entry. "Lance Pleomele" and the ASPCA "Bamboo" entries are not used (not this plant). minimum_c 16 and ideal_c 21 to 27 are UMD's general recommended range for foliage plants (no species source gives a figure). NC State's "change the water weekly" was left out; growing in water is recorded as a cultural method only. The RHS page filed under braunii is empty; the RHS 'sanderiana (v)' page is for the variegated form. MBG's summary says zone 9 to 12 and its text says 10 to 12. "Lucky bamboo" is not a bamboo (conflict).
- **dracaena-angolensis** (formerly Sansevieria cylindrica): ASPCA genus match ("Dracaena spp."); related entries are snake plant (Sansevieria trifasciata), plus Corn Plant for horses. minimum_c 16 (UMD general); NC State says bring indoors below 13 C; RHS H1B. NC State's fixed watering frequency was left out. The RHS still files it under Sansevieria cylindrica. Cultivar 'Boncel' is described. Conflicts: size, light, temperature.
- **beaucarnea-recurvata**: ASPCA species match through three entries (Pony Tail, Bottle Palm, Bottle Palm 2 = Nolina tuberculata): non-toxic to dogs, cats and horses. minimum_c 16 (UMD); NC State says hardy to 10 C; RHS H1C. UF's page is for outdoor South Florida. Conflicts: leaves, native range (MBG adds Belize and Guatemala), light, temperature, hardiness, family (old Agavaceae at UF and the ASPCA), "palm" names ("ponytail palm" is not a palm).
- **yucca-gigantea** (sold as Y. elephantipes): ASPCA genus entry "Yucca": dogs, cats, horses toxic. UF's spineless-yucca page says "safe around kids" while also saying it is toxic if eaten (about the spines). minimum_c 21, the low end of the 70 to 90 F range that UF and NC State both prefer (a recommended range, not a hardiness limit; UMD's 16 C, NC State's 10 C and the RHS H2 band are a temperature conflict); ideal_c 21 to 32. MBG and the RHS are filed under Y. elephantipes (the RHS marks it "not valid"). "Elephant foot" collides with the ASPCA's non-toxic Beaucarnea entries. Conflicts: leaves, size, temperature, hardiness, watering, skin irritation under safety.people, common names.
- **heptapleurum-arboricola** (formerly Schefflera arboricola): name_check "conflict" under the provisional ruling. Record uses GBIF 3038724; catalogue key 8322892 is cited as an extra source. ASPCA genus match ("Schefflera"): dogs and cats toxic; horses toxic by carry-over from the Australian Ivy Palm entry. minimum_c 16 (NC State and MBG); ideal_c null. Conflicts: leaflet size, plant size (RHS far smaller), light, temperature, hardiness, "umbrella tree" and "octopus tree" collisions with the other schefflera. The RHS refers to a "pruning group 1" page that was not read.
- **heptapleurum-actinophyllum** (formerly Schefflera actinophylla): ASPCA species match through the synonym Brassaia actinophylla (Umbrella Tree, Octopus Tree, Australian Ivy Palm) plus the genus entry: dogs, cats, horses toxic; the entries describe signs differently. minimum_c 18 is the low end of NC State's preferred 18 to 32 C; NC State's floor is 16 C. NC State reports it as an exotic pest plant in Florida. Conflicts: size (NC State 4 to 6 ft, MBG 6 to 15 ft), light, temperature.

## Source gaps

- Every Penn State URL tried returned 404, so Penn State is not cited anywhere.
- UMD's spider-mite and aphid pages returned HTTP 403, so pest signs and control are `unknown` where no species source gives them.
- UF has no pages for lucky bamboo, snake plant, polka dot plant, ti plant, croton (beyond the page cited) or schefflera; its "dracaena" page redirects to D. marginata and was not used.
- The RHS page filed under D. braunii is empty.
- No ASPCA entry names croton or hypoestes under the plant's name (see the records' safety sections); not listed is not safe.
- Ideal temperature ranges come only from MBG (cordyline), NC State, or UMD's general foliage range; dracaena-braunii and heptapleurum-arboricola have none from a species source.

## Sourced details

The details earlier listed as having no free slot were restored as their own `single-source` claims in claimSlot lists, together with the per-publisher facts trimmed from `confirmed` claims (each RHS hardiness band is a separate single-source entry in temperature.hardiness, next to the USDA-zone claim, and no longer repeated in temperature.summary). The disorder entries "Weak growth", "Cold or drafty position" and "Dry indoor air" were removed because their facts now sit in pruning, seasonal_care and humidity.

## Concerns

1. **Pet safety is carried over, not named**: dracaena-braunii, dracaena-angolensis, yucca-gigantea and heptapleurum-arboricola rely on genus or related-species ASPCA entries; horses for braunii and arboricola rest on related-species entries. Each has a safety.aspca conflict, and the app must say the ASPCA lists the genus or a related species, not the plant by name.
2. **Beaucarnea non-toxic result**: it rests on species-matching entries, but "elephant foot" and "palm" names collide with toxic Yucca and other plants. The app must look up pet safety by scientific name only.
3. **minimum_c from UMD's general range**: dracaena-braunii (16, with ideal_c 21 to 27), dracaena-angolensis and beaucarnea-recurvata (16) use UMD's general recommended range for foliage plants, because no species source gave a figure at or above 16 C. These are care guidance, not hardiness limits.
4. **Provisional name rulings**: dracaena-braunii and heptapleurum-arboricola follow provisional rulings (name_check "conflict"); MBG and RHS pages are filed under old names or cultivars (reflexa 'Variegata', yucca under elephantipes, sanderiana (v)).
5. **Bundled claims split** (checker request after the first checkpoint): check_before_watering is now UMD-only in the records that had mixed it (the species publishers' own advice is in `approach`); signs_of_overwatering and signs_of_underwatering are UMD-only `single-source` claims, with each species publisher's watering symptoms kept in its own disorder entries; repotting is UMD-only, with RHS repotting advice as separate single-source disorder entries (beaucarnea, dracaena-angolensis, dracaena-reflexa); container_and_drainage is one publisher per record (dracaena-braunii's water-culture pebbles moved into `approach`, NC State's pebble-weight remark into its own disorder entry); hypoestes humidity is RHS-only with UMD's general humidity advice and the excess-light and low-light facts in separate entries. Every other `confirmed` claim was re-read: the ones that attributed different facts to different publishers were trimmed to the fact the cited publishers share (hardiness is now the USDA zones only, the RHS band staying in the temperature summary), propagation methods that differ in detail are one entry per publisher, and beaucarnea's mature size is now `conflicting` with a new conflicts entry. Small publisher-specific details that could not be placed in a slot were restored as separate single-source claims (see "Sourced details").
6. **Left out of the records**: NC State's fixed watering frequencies (dracaena-angolensis and others) and NC State's weekly water change for lucky bamboo; water culture is recorded as a growing method only.
7. **Confidence is medium everywhere**: no record has light and watering both confirmed from species sources, and each rests largely on one species page per publisher.
8. **Batch-5 re-check lessons applied**: safety.toxic_principles in every record holds only a toxic principle (no pet remarks from non-ASPCA publishers); the one remedy inferred from a cause (hypoestes disorders[0].action) is now `estimated`; no claim adds a premise a cited page does not give.
9. **Validator note**: a conflict about a list item must use the exact path (for example health.disorders[0].likely_causes).

## Fix round 1

Response to batch-06/VERIFICATION.md (0 Critical, 12 Important, 21 Minor). One line per finding id.

- **R1** fixed: NC State's people symptoms are in `safety.people` for dracaena-reflexa, dracaena-braunii and dracaena-angolensis, and the "no symptoms" sentences are gone.
- **R2** fixed: the bundled claims in hypoestes (growth_habit, leaves, flowers), codiaeum (flowers, growth_habit, leaves, seasonal_care), cordyline (leaves), dracaena-reflexa (watering.approach) and dracaena-angolensis (seasonal_adjustment) are split into one claim per fact in claim lists.
- **R3** fixed: the collisions are in each record's `safety.aspca` conflict with the other plant's ASPCA result: flamingo plant and baby's tears (hypoestes), Joseph's coat (codiaeum), ribbon plant (braunii), elephant foot tree (beaucarnea, new `safety.aspca` entry), umbrella plant (arboricola). The ASPCA pages were fetched and are cited.
- **R4** no change needed (aspca-index.json is gitignored); RESEARCH_CACHE stays unset.
- **R5** fixed: repeated facts are kept once (seasonal_care no longer repeats seasonal_adjustment or the temperature summary in codiaeum, cordyline, reflexa, angolensis, beaucarnea, yucca, arboricola, actinophyllum; yucca's 50 F point is only in the temperature summary; angolensis shallow roots only in container_and_drainage; arboricola's pebble tray only in humidity; hypoestes pinching only in pruning; cordyline ti logs only in propagation). Where a cordyline or reflexa seasonal_care had nothing left, it says no further source advice. dracaena-braunii disorders[4] was renamed "Other causes of brown leaf tips" but still sits beside disorders[0], because the schema gives `likely_causes` one claim.
- **R6** fixed: RHS repotting advice is a `single-source` item in `care.repotting` for reflexa, beaucarnea and angolensis; the disorder entries are removed.
- **R7** fixed: NC State's non-toxic tags (hypoestes), toxic-to-pets remark (cordyline) and pet symptoms (yucca) are named in the `safety.aspca` conflicts.
- **R8** fixed: codiaeum conflicts[4], beaucarnea light, arboricola and actinophyllum light, reflexa soil and braunii soil conflicts are removed; each field is a confirmed claim plus per-publisher single-source claims.
- **R9** fixed: "sold as Schefflera ..." is now "formerly named Schefflera ..." in both heptapleurum summaries and this report.
- **R10** skipped: it needs edits to tools/name-decisions.tsv and catalogue.json, which are outside batch-06/ (left to the coordinator). The two records already explain the GBIF departure in a conflict.
- **HY1** fixed: the invented opening sentence is gone; the RHS, MBG and NC State watering facts are separate claims.
- **HY2** fixed: the `safety.aspca` conflict says the Measles Plant entry is counted only through its common names (scientific name "Acantha").
- **HY3** fixed: the RHS 0.1 to 0.5 m height band is in `mature_size_indoors`.
- **HY4** fixed in part: faded leaves no longer carry the pinching remedy (now "no remedy"), and root-rot `likely_causes` is `unknown`; NC State's pinching advice is in pruning.
- **CD1** fixed: `clinical_signs` is `unknown`; `toxic_principles` is diterpene esters only; UF's pet remark is in the `safety.aspca` conflict. The earlier report statement that hypoestes/codiaeum had no ASPCA entry cited was wrong for hypoestes (five entries) and is corrected.
- **CD2** fixed: size is two single-source claims (MBG, NC State).
- **CD3** fixed: the RHS var. pictum page is cited for spider mites and scale.
- **CD4** fixed: UF's wilting check is in `check_before_watering`.
- **CO1** fixed: "sparsely branched" is dropped; NC State's habit and MBG's leaf shedding are separate claims.
- **CO2** fixed: only NC State is credited with brown leaf tips in dry air.
- **DR1** fixed: "glossy" is credited to the RHS only.
- **DR2** fixed: soil is a list; the conflict is removed.
- **DB1** fixed: stem type is `conflicting` (NC State woody, MBG herbaceous) with a conflicts entry.
- **DA1** fixed: leaves are `conflicting` (longitudinal, horizontal, cross-banded) with a conflicts entry; the summary no longer says banded.
- **DA2** fixed: MBG's "semi-regularly" line replaces the opening sentence; "with any pot" is removed.
- **BR1** fixed: the underwatering claim is `estimated` with reasoning.
- **BR2** fixed: USDA zones 10 to 11 are one confirmed claim; the hardiness conflict is removed.
- **BR3** fixed: MBG's "regular water" is its outdoor summer advice.
- **YU1** fixed: minimum_c is 21 and ideal_c [21, 32], with the spread recorded and the research_confidence reason and REPORT line corrected.
- **HA1** fixed: "leathery" is credited to the RHS.
- **HC1** fixed: the temperature summary cites ncsu and rhs.
- **HC2** fixed: the overall disease entry cites only the RHS.
- **HC3** fixed: the ASPCA Starleaf entry is in `listed_as`.
