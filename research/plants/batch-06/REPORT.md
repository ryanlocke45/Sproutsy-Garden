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
| hypoestes-phyllostachya | ASPCA 5, GBIF 3, Kew, MBG, NC State, RHS, UMD 12, WFO | 17 | 38 | 5 | 1 | 4 | 5 | medium |
| codiaeum-variegatum | GBIF 4, Kew, MBG 2, NC State, RHS 2, UF, UMD 8, WFO | 17 | 34 | 5 | 0 | 7 | 6 | medium |
| cordyline-fruticosa | ASPCA 5, GBIF 3, Kew, MBG, NC State, RHS, UMD 8, WFO | 14 | 35 | 6 | 0 | 7 | 8 | medium |
| dracaena-reflexa | ASPCA 3, GBIF 3, Kew, MBG, NC State, RHS 2, UMD 8, WFO | 15 | 37 | 6 | 0 | 10 | 8 | medium |
| dracaena-braunii | ASPCA 5, GBIF 5, Kew 2, MBG, NC State, RHS 2, UMD 8, WFO 2 | 12 | 34 | 6 | 0 | 12 | 9 | medium |
| dracaena-angolensis | ASPCA 4, GBIF 2, Kew, MBG, NC State, RHS, UMD 7, WFO | 14 | 34 | 3 | 0 | 11 | 6 | medium |
| beaucarnea-recurvata | ASPCA 3, GBIF 3, Kew, MBG, NC State, RHS, UF, UMD 8, WFO | 15 | 23 | 6 | 0 | 9 | 8 | medium |
| yucca-gigantea | ASPCA 2, GBIF 3, Kew, MBG, NC State, RHS, UF, UMD 7, WFO | 24 | 21 | 6 | 0 | 12 | 9 | medium |
| heptapleurum-arboricola | ASPCA 4, GBIF 4, Kew, MBG, NC State, RHS, UMD 7, WFO 2 | 18 | 29 | 5 | 0 | 8 | 8 | medium |
| heptapleurum-actinophyllum | ASPCA 4, GBIF 4, Kew, MBG, NC State, RHS, UMD 8, WFO 2 | 22 | 25 | 3 | 0 | 12 | 6 | medium |

(The ASPCA counts include entries cited only in a conflict. UMD counts are general shared pages. hypoestes and codiaeum have no ASPCA entry cited as toxic or non-toxic for the plant; see below.)

## Per plant: conflicts and oddities

- **hypoestes-phyllostachya**: common names and light attributes conflict between sources; "polka dot plant" and related names are recorded. UMD's general light pages are cited where NC State agrees (see concern 5).
- **codiaeum-variegatum**: "croton" is also the genus Croton, a different plant; recorded as a common-name conflict and a safety.* conflict. Croton sap and euphorbia-type skin irritation is recorded under safety.people. No UF species page for croton beyond the one cited; UMD lists croton as a host of brown soft scale and fern scale.
- **cordyline-fruticosa**: ASPCA species match through the synonym Cordyline terminalis (Baby Doll Ti Plant, Ti-Plant): dogs, cats, horses toxic. minimum_c 18 (MBG winter minimum), ideal_c 18 to 35; NC State says 10 C (conflict). The MBG summary says eastern Asia while its text differs (native-range conflict). Other conflicts: size, light, humidity, watering, common names, and the ASPCA's Hawaiian Ti / Giant Dracaena and Red Palm Lily entries.
- **dracaena-reflexa** (song of India): ASPCA species match through "Malaysian Dracaena" plus the genus entry "Dracaena"; dogs, cats, horses toxic. The "Lance Pleomele" entry (spelt "Draceana spp.") is non-toxic and is not used. NC State's page is for var. reflexa; MBG's page title is the cultivar 'Variegata'; the RHS has a species page and a 'Song of India' page whose name status is not established. UF's dracaena page redirects to D. marginata and was not used. minimum_c 18 (ideal 18 to 24); RHS H1B. Conflicts: 'Song of India' description, habit, size, light, temperature, soil (peat), the ASPCA entries, common names.
- **dracaena-braunii** (lucky bamboo, sold as D. sanderiana): name_check "conflict" under the provisional ruling; WFO accepts braunii, GBIF accepts both braunii and sanderiana Mast. The record uses GBIF 5304712 (D. braunii Engl.); catalogue key 7431653 is cited as an extra source. ASPCA genus match ("Dracaena", "Ribbon Plant"): dogs and cats toxic; horses toxic by carry-over from the Corn Plant entry. "Lance Pleomele" and the ASPCA "Bamboo" entries are not used (not this plant). minimum_c 16 and ideal_c 21 to 27 are UMD's general recommended range for foliage plants (no species source gives a figure). NC State's "change the water weekly" was left out; growing in water is recorded as a cultural method only. The RHS page filed under braunii is empty; the RHS 'sanderiana (v)' page is for the variegated form. MBG's summary says zone 9 to 12 and its text says 10 to 12. "Lucky bamboo" is not a bamboo (conflict).
- **dracaena-angolensis** (formerly Sansevieria cylindrica): ASPCA genus match ("Dracaena spp."); related entries are snake plant (Sansevieria trifasciata), plus Corn Plant for horses. minimum_c 16 (UMD general); NC State says bring indoors below 13 C; RHS H1B. NC State's fixed watering frequency was left out. The RHS still files it under Sansevieria cylindrica. Cultivar 'Boncel' is described. Conflicts: size, light, temperature.
- **beaucarnea-recurvata**: ASPCA species match through three entries (Pony Tail, Bottle Palm, Bottle Palm 2 = Nolina tuberculata): non-toxic to dogs, cats and horses. minimum_c 16 (UMD); NC State says hardy to 10 C; RHS H1C. UF's page is for outdoor South Florida. Conflicts: leaves, native range (MBG adds Belize and Guatemala), light, temperature, hardiness, family (old Agavaceae at UF and the ASPCA), "palm" names ("ponytail palm" is not a palm).
- **yucca-gigantea** (sold as Y. elephantipes): ASPCA genus entry "Yucca": dogs, cats, horses toxic. UF's spineless-yucca page says "safe around kids" while also saying it is toxic if eaten (about the spines). minimum_c 16 (UMD), NC State says 10 C; ideal_c 21 to 32. MBG and the RHS are filed under Y. elephantipes (the RHS marks it "not valid"). "Elephant foot" collides with the ASPCA's non-toxic Beaucarnea entries. Conflicts: leaves, size, temperature, hardiness, watering, skin irritation under safety.people, common names.
- **heptapleurum-arboricola** (sold as Schefflera arboricola): name_check "conflict" under the provisional ruling. Record uses GBIF 3038724; catalogue key 8322892 is cited as an extra source. ASPCA genus match ("Schefflera"): dogs and cats toxic; horses toxic by carry-over from the Australian Ivy Palm entry. minimum_c 16 (NC State and MBG); ideal_c null. Conflicts: leaflet size, plant size (RHS far smaller), light, temperature, hardiness, "umbrella tree" and "octopus tree" collisions with the other schefflera. The RHS refers to a "pruning group 1" page that was not read.
- **heptapleurum-actinophyllum** (Schefflera actinophylla): ASPCA species match through the synonym Brassaia actinophylla (Umbrella Tree, Octopus Tree, Australian Ivy Palm) plus the genus entry: dogs, cats, horses toxic; the entries describe signs differently. minimum_c 18 is the low end of NC State's preferred 18 to 32 C; NC State's floor is 16 C. NC State reports it as an exotic pest plant in Florida. Conflicts: size (NC State 4 to 6 ft, MBG 6 to 15 ft), light, temperature.

## Source gaps

- Every Penn State URL tried returned 404, so Penn State is not cited anywhere.
- UMD's spider-mite and aphid pages returned HTTP 403, so pest signs and control are `unknown` where no species source gives them.
- UF has no pages for lucky bamboo, snake plant, polka dot plant, ti plant, croton (beyond the page cited) or schefflera; its "dracaena" page redirects to D. marginata and was not used.
- The RHS page filed under D. braunii is empty.
- No ASPCA entry names croton or hypoestes under the plant's name (see the records' safety sections); not listed is not safe.
- Ideal temperature ranges come only from MBG (cordyline), NC State, or UMD's general foliage range; dracaena-braunii and heptapleurum-arboricola have none from a species source.

## Sourced details with no free slot

Each detail below is stated by a cited page, but the only slot for it already holds a claim from other publishers, and the schema allows one claim per slot, so it is listed here instead of being bundled into a `confirmed` claim. The schema could be widened later.

| Record | Detail (own words) | Source | Slot that is full |
|---|---|---|---|
| beaucarnea-recurvata | UF: on tree-sized outdoor plants the caudex reaches about 7 ft (2.1 m) across | https://gardeningsolutions.ifas.ufl.edu/plants/trees-and-shrubs/trees/ponytail-palm/ | identification.stems_and_roots (NC State, MBG, RHS) |
| beaucarnea-recurvata | UF: outdoor plants in Florida flower in spring or summer, some two or three times a year, and spent seed clusters can be eased off by hand to tidy the plant | same UF page | identification.flowers (NC State, MBG, RHS) |
| beaucarnea-recurvata | MBG: it overwinters well with furnace heat | https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=282253&isprofile=1&basic=Beaucarnea%20recurvata | care.seasonal_care (NC State, MBG, UF) and growing_conditions.humidity (NC State, MBG) |
| cordyline-fruticosa | NC State: rhizomatous, with white roots | https://plants.ces.ncsu.edu/plants/cordyline-fruticosa/ | identification.stems_and_roots (NC State, MBG) |
| heptapleurum-actinophyllum | NC State: thin green trunk that turns woody and grey-brown with age; young plants cling to other trees as epiphytes and it roots in the ground when older; growth is rapid | https://plants.ces.ncsu.edu/plants/heptapleurum-actinophyllum/ | identification.stems_and_roots and growth_habit (NC State, MBG, RHS) |
| heptapleurum-actinophyllum | NC State: use rainwater or filtered water | same NC State page | care.watering.approach (NC State, MBG); care.seasonal_care (NC State, MBG) |
| heptapleurum-actinophyllum | NC State: it can be cut back in winter | same NC State page | care.pruning (NC State, MBG) |
| yucca-gigantea | UF: flowers appear once the plant is about 8 to 10 ft tall and attract hummingbirds and moths; UF: training can shape it as a tree or a shrub | https://gardeningsolutions.ifas.ufl.edu/plants/ornamentals/spineless-yucca/ | identification.flowers; identification.growth_habit |
| yucca-gigantea | NC State: oval, fleshy brown fruit; its older name referred to a trunk like an elephant's foot | https://plants.ces.ncsu.edu/plants/yucca-gigantea/ | identification.flowers; identification.stems_and_roots |
| dracaena-braunii | RHS: the variegated form has glossy leaves striped white lengthways | https://www.rhs.org.uk/plants/6097/dracaena-sanderiana-v/details | identification.leaves (NC State, MBG) |
| dracaena-reflexa | MBG: leaves narrow lance-shaped to elliptic, about 4 to 6 in (10 to 15 cm) long, with parallel veins | https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=264736&isprofile=1&basic=Dracaena%20reflexa | identification.leaves (NC State, MBG, RHS) |
| dracaena-reflexa | NC State suggests a humidifier and MBG regular misting (in addition to a wet-pebble tray) | https://plants.ces.ncsu.edu/plants/dracaena-reflexa-var-reflexa/ and the MBG page above | growing_conditions.humidity (NC State, MBG) |

Disorder entries added during the split each carry a real sourced fact (the other fields hold the schema-required "no source" unknown); none is a placeholder only, so none was removed.

## Concerns

1. **Pet safety is carried over, not named**: dracaena-braunii, dracaena-angolensis, yucca-gigantea and heptapleurum-arboricola rely on genus or related-species ASPCA entries; horses for braunii and arboricola rest on related-species entries. Each has a safety.aspca conflict, and the app must say the ASPCA lists the genus or a related species, not the plant by name.
2. **Beaucarnea non-toxic result**: it rests on species-matching entries, but "elephant foot" and "palm" names collide with toxic Yucca and other plants. The app must look up pet safety by scientific name only.
3. **minimum_c from UMD's general range**: dracaena-braunii (16, with ideal_c 21 to 27), dracaena-angolensis, beaucarnea-recurvata and yucca-gigantea (16) use UMD's general recommended range for foliage plants, because no species source gave a figure at or above 16 C. These are care guidance, not hardiness limits.
4. **Provisional name rulings**: dracaena-braunii and heptapleurum-arboricola follow provisional rulings (name_check "conflict"); MBG and RHS pages are filed under old names or cultivars (reflexa 'Variegata', yucca under elephantipes, sanderiana (v)).
5. **Bundled claims split** (checker request after the first checkpoint): check_before_watering is now UMD-only in the records that had mixed it (the species publishers' own advice is in `approach`); signs_of_overwatering and signs_of_underwatering are UMD-only `single-source` claims, with each species publisher's watering symptoms kept in its own disorder entries; repotting is UMD-only, with RHS repotting advice as separate single-source disorder entries (beaucarnea, dracaena-angolensis, dracaena-reflexa); container_and_drainage is one publisher per record (dracaena-braunii's water-culture pebbles moved into `approach`, NC State's pebble-weight remark into its own disorder entry); hypoestes humidity is RHS-only with UMD's general humidity advice and the excess-light and low-light facts in separate entries. Every other `confirmed` claim was re-read: the ones that attributed different facts to different publishers were trimmed to the fact the cited publishers share (hardiness is now the USDA zones only, the RHS band staying in the temperature summary), propagation methods that differ in detail are one entry per publisher, and beaucarnea's mature size is now `conflicting` with a new conflicts entry. Small publisher-specific details that could not be placed in a slot are listed, with source URLs, under "Sourced details with no free slot" instead of being left inside a `confirmed` claim.
6. **Left out of the records**: NC State's fixed watering frequencies (dracaena-angolensis and others) and NC State's weekly water change for lucky bamboo; water culture is recorded as a growing method only.
7. **Confidence is medium everywhere**: no record has light and watering both confirmed from species sources, and each rests largely on one species page per publisher.
8. **Batch-5 re-check lessons applied**: safety.toxic_principles in every record holds only a toxic principle (no pet remarks from non-ASPCA publishers); the one remedy inferred from a cause (hypoestes disorders[0].action) is now `estimated`; no claim adds a premise a cited page does not give.
9. **Validator note**: a conflict about a list item must use the exact path (for example health.disorders[0].likely_causes).
