# Batch 07 research report (10 tree and shrub records)

Status: DONE_WITH_CONCERNS (all records valid, copycheck clean at 7 and 10 words; concerns below).

Validator output (`python3 -I tools/validate.py batch-07/*.json`):

```
ok   batch-07/fatsia-japonica.json
ok   batch-07/ficus-altissima.json
ok   batch-07/ficus-benghalensis.json
ok   batch-07/ficus-microcarpa.json
ok   batch-07/ficus-pumila.json
ok   batch-07/hedera-helix.json
ok   batch-07/pachira-aquatica.json
ok   batch-07/polyscias-fruticosa.json
ok   batch-07/polyscias-scutellaria.json
ok   batch-07/radermachera-sinica.json
10/10 records valid
```

`python3 -I tools/copycheck.py batch-07/*.json`: 0 copied run(s) of 10+ words. `python3 -I tools/copycheck.py --n 7 batch-07/*.json`: 0 copied run(s) of 7+ words. Claim counts below were computed from the JSON by script after the last edit.

Every record: last_verified 2026-12-04; provenance human_reviewed false; no watering schedules. Confidence: 2 `low`, 8 `medium`. Only pages fetched with tools/ scripts are cited; WFO is cited by its matching-service URL in every record, GBIF and Kew (WCVP rows via GBIF) by their API URLs. Claims are one per fact: a fact two publishers state is a `confirmed` claim, a single publisher's fact is its own `single-source` claim, and fields hold lists where that was needed. Hardiness lists the RHS H-band and the USDA zone as separate entries. Where two pages describe the same thing differently (flower colour, light, size), the claim is `conflicting` with a conflicts entry, never `confirmed`. The research cache was left at its default (outside the repository).

## Per-plant table

Claim counts by basis (c = confirmed, s = single-source, x = conflicting, e = estimated, u = unknown). Publishers: ASPCA, NC State, MBG (Missouri Botanical Garden), RHS, UMD (University of Maryland Extension, general pages), Kew (WCVP via GBIF), WFO, GBIF.

| Record | Sources used | c | s | x | e | u | Conflicts | Confidence |
|---|---|---|---|---|---|---|---|---|
| fatsia-japonica | ASPCA 3, GBIF 2, Kew, MBG, NC State, RHS, UMD 13, WFO | 17 | 46 | 3 | 1 | 2 | 6 | medium |
| ficus-altissima | ASPCA 3, GBIF 2, Kew, RHS 2, UMD 14, WFO | 1 | 28 | 0 | 1 | 13 | 3 | low |
| ficus-benghalensis | ASPCA 3, GBIF 2, Kew, NC State 2, RHS, UMD 14, WFO | 11 | 57 | 1 | 2 | 1 | 5 | medium |
| ficus-microcarpa | ASPCA 3, GBIF, Kew, NC State 3, RHS 2, UMD 13, WFO 2 | 11 | 51 | 0 | 1 | 2 | 4 | medium |
| ficus-pumila | ASPCA 3, GBIF 2, Kew, MBG, NC State, RHS, UMD 12, WFO | 17 | 39 | 2 | 1 | 3 | 4 | medium |
| hedera-helix | ASPCA 10, GBIF, Kew, MBG, NC State, RHS, UMD 13, WFO | 20 | 51 | 2 | 1 | 5 | 6 | medium |
| pachira-aquatica | ASPCA, GBIF 3, Kew, MBG 2, NC State 3, RHS, UMD 13, WFO 2 | 18 | 52 | 3 | 3 | 3 | 7 | medium |
| polyscias-fruticosa | ASPCA 5, GBIF 2, Kew, MBG, NC State, RHS, UMD 13, WFO | 17 | 34 | 5 | 1 | 3 | 8 | medium |
| polyscias-scutellaria | ASPCA 5, GBIF 3, Kew, NC State, RHS, UMD 10, WFO 2 | 1 | 21 | 0 | 0 | 12 | 4 | low |
| radermachera-sinica | GBIF 2, Kew, MBG, RHS, UMD 11, WFO | 7 | 36 | 3 | 0 | 5 | 4 | medium |

(The ASPCA count includes entries cited only in a conflict. The UMD counts are general shared pages.)

## Per plant: conflicts and oddities

- **fatsia-japonica**: ASPCA species match (Japanese Aralia and Figleaf Palm, both Fatsia japonica): non-toxic to dogs, cats and horses. The RHS cautions about the fruit, recorded in the safety.aspca conflict. "Aralia" collides with Polyscias guilfoylei (toxic) and Aralia spinosa (toxic) in the ASPCA list, and the ASPCA's False Aralia (Dizygotheca, non-toxic); recorded in a common_names conflict. Other conflicts: leaves, size, light, minimum_c (16, the low end of MBG's recommended 16 to 21 C).
- **hedera-helix**: ASPCA species match through seven entries, all toxic (the California Ivy entry lists dogs and cats only; horses toxic through the others). The invasive status is recorded only as NC State and MBG state it, with no outdoor planting advice. NC State's sap and skin symptoms are in safety.people. Ivy collisions (Devils Ivy, Swedish Ivy, Grape Ivy, Poison Ivy and others) are in the common_names conflict. The RHS page is the 'Glacier' cultivar page only. NC State's leaf length differs between its attribute list and its text. minimum_c 16 (UMD's general low end).
- **pachira-aquatica**: ASPCA species match: Money Tree (Money Plant) is non-toxic to dogs, cats and horses. NC State carries a "problem for cats" tag that disagrees with the ASPCA; it sits in the safety.aspca conflict and the ASPCA value stands. P. glabra: only NC State's pachira-glabra page and the WFO and GBIF match pages were read; WFO and GBIF handling of P. glabra, and NC State listing Bombax glabrum under P. aquatica, are recorded as a taxonomy.synonyms conflict, and no P. glabra fact is used in the record. "Money plant" and "money tree" collisions: Crassula (NC State page) and Lunaria (NC State page) are recorded; the Epipremnum collision is NOT recorded because no fetched page states it (the ASPCA's Devils Ivy / Golden Pothos entries do not use the name "money plant"). minimum_c 18 (NC State's recommended range starts there).
- **ficus-microcarpa**: ASPCA genus match through the Weeping Fig (Ficus sp.) entry; the Fig and Indian Rubber Plant entries are for Ficus benjamina and are cited as related-species context. Toxic for dogs, cats and horses carries over, with a safety.aspca conflict. "Banyan", "Chinese banyan", "Indian laurel" and "ginseng ficus" were searched: the ASPCA has no entry for any of them. The 'Ginseng' form is called commonly mislabelled as Ficus retusa by NC State; WFO treats retusa as a separate name; recorded as a cultivars[0] conflict. GBIF lists "Ficus benjamina Thunb." among the synonyms of F. microcarpa; it is not recorded (see concern 5). minimum_c 20 (NC State).
- **ficus-pumila**: ASPCA genus match, toxic carry-over, safety.aspca conflict. "Creeping fig" has no ASPCA entry. Light is conflicting (NC State and MBG say bright indirect light or part shade; NC State's attribute list and the RHS give wider positions). Size and minimum_c (16, UMD) conflicts. Look-alikes recorded: Euonymus fortunei, Hedera helix, Peperomia caperata. NC State describes milky sap in its description; people's irritation is taken from the RHS skin-allergen note only.
- **ficus-benghalensis**: ASPCA genus match, toxic carry-over. NC State's poison section (sap skin irritation, ingestion signs) is in safety.people with the RHS note. Conflicts: light, minimum_c 18 (NC State; ideal 18 to 27 C), seasonal watering (the RHS says keep moist over winter; no other page gives a seasonal change), common_names. Cultivars 'Audrey' and Chandelier Happiness.
- **ficus-altissima**: low confidence. The RHS profile is almost empty (names and a Ficus genus description), and NC State and MBG have no page, so many fields are `unknown`. ASPCA genus match, toxic carry-over. minimum_c 16 (UMD's general low end).
- **polyscias-fruticosa**: related-species ASPCA match through the three Polyscias guilfoylei entries (saponin; dermatitis, vomiting, loss of appetite, depression): toxic to dogs, cats and horses. NC State tags the plant a problem for cats and dogs (agrees; in the conflict). NC State has no poison section for it, so safety.people is `unknown`. Conflicts: flower colour (NC State green-white, MBG pale yellow to white) and timing (all year vs summer), native range (Kew's Malesia and southwest Pacific rows vs MBG's "India to Polynesia"), light, misting, minimum_c 16 (MBG), "aralia" name collisions (Fatsia and Dizygotheca non-toxic, Polyscias guilfoylei toxic). The RHS page has only names.
- **polyscias-scutellaria**: low confidence. Only the RHS (family, range and a Polyscias genus description) and Kew rows describe the species; NC State, MBG and UF have no page. NC State's Polyscias balfouriana page cannot be used: WFO (wfo-0000280007) and GBIF (3035891) each list P. balfouriana as its own species. It is described only in a conflicts entry (its low-severity saponin poison note is not applied to P. scutellaria). ASPCA related-species match as for P. fruticosa. Kew rows without an introduced marker: Maluku, New Guinea, Santa Cruz Is., Solomon Is., Vanuatu. minimum_c 16 is UMD's general low end, not a species figure. The catalogue's "Shield aralia" is recorded from GBIF's vernacular name.
- **radermachera-sinica**: no ASPCA entry for the genus or any common name searched (China doll, serpent tree, emerald tree, Asian bell tree), so match "none" and every animal "not-listed", which is not the same as safe. NC State has no page (404). MBG and the RHS conflict on light (bright indirect vs full sun to partial shade), size (MBG 4 to 6 ft indoors; RHS 1.5 to 2.5 m) and native range (Kew adds Assam, East Himalaya, Myanmar, Vietnam). minimum_c 16 is the low end of MBG's night range (60 to 65 F) and ideal_c 21 to 24 comes from its day range (70 to 75 F), per the day-and-night ruling.

## Source gaps

- No NC State species page for radermachera-sinica, polyscias-scutellaria, ficus-altissima; none from MBG for scutellaria, altissima, microcarpa or benghalensis. The RHS pages for fruticosa, scutellaria and altissima hold names and genus text only.
- No UF or Penn State page is cited anywhere in the batch. Several records rest on UMD's general houseplant pages for humidity, container, fertiliser, repotting and low-light advice, labelled as general.
- No fetched page states the Epipremnum "money plant" collision for pachira-aquatica.
- Pet safety: radermachera-sinica has no ASPCA entry; polyscias-fruticosa, polyscias-scutellaria and the four Ficus without species entries rely on the carry-over rule. Human toxicity is `unknown` for altissima, scutellaria, radermachera and fruticosa.
- Size, flowers, stems or hardiness are `unknown` for scutellaria and altissima.

## Concerns

1. **Pet safety is carried over, not named**: hedera-helix and fatsia-japonica are species matches, but the Ficus records (genus entry, Ficus sp.) and both Polyscias records (P. guilfoylei) rely on the toxic carry-over rule. The app must say the ASPCA lists the genus or a related species, not the plant by name.
2. **Non-toxic findings apply only where the ASPCA names the species**: fatsia-japonica and pachira-aquatica. radermachera-sinica is not-listed, not safe.
3. **Name collisions touch pet safety**: "aralia" (Fatsia non-toxic, Dizygotheca non-toxic, Polyscias guilfoylei and Aralia spinosa toxic), "ivy" (Devils Ivy, Swedish Ivy, Grape Ivy), "money plant" and "rubber plant" cross genera. Each is a conflict where it concerns a record. The app must look up pet safety by scientific name only.
4. **Polyscias scutellaria vs P. balfouriana**: the NC State page for P. balfouriana is the nearest care page, but WFO and GBIF separate the two species, so the NC State balfouriana care text was not used. Please confirm the intended plant for the catalogue entry.
5. **GBIF lists "Ficus benjamina Thunb." as a synonym of Ficus microcarpa**. This is not recorded. The ASPCA's Ficus benjamina entries (Fig, Indian Rubber Plant) are therefore used only as related context, never as a species match for F. microcarpa.
6. **minimum_c** values are care guidance, not hardiness limits: 16 (fatsia, hedera, pumila, altissima, fruticosa, scutellaria, radermachera), 18 (benghalensis, pachira), 20 (microcarpa). Where a value is the low end of a recommended range or UMD's general low end, the record says so.
7. **Low-confidence records**: ficus-altissima and polyscias-scutellaria are not ready for the app.
8. **Source oddities**: NC State's attribute list and text disagree on light and leaf length for several species; the RHS typo "Maylay banyan" appears on a Ficus page and is not copied; NC State tags P. aquatica "problem for cats" against the ASPCA's non-toxic entry.
9. **Not re-verified line by line**: the "descriptive words quoted exactly" lesson was applied to flower colour in polyscias-fruticosa and radermachera-sinica; the older records were written under the same rule but a second reviewer should spot-check `confirmed` claims that mention shape or colour.

## Fix round 1 (batch-6 lessons applied to fatsia, hedera, pachira and the four Ficus)

- **People symptoms**: every cited NC State page was re-read for a poison section. Only hedera-helix, pachira-aquatica (low severity, seeds) and ficus-benghalensis have one; their symptoms are already in `safety.people`. The fatsia, ficus-microcarpa, ficus-pumila and ficus-altissima pages have none (fatsia has a "non-toxic" tag only; the milky sap on microcarpa and pumila is described as a plant feature, not as harm). NC State's cat GI remark in the pachira poison section stays in the safety.aspca conflict.
- **minimum_c** checked against every page's preferred range: fatsia 16 (MBG "likes 60 to 70 F"), pachira 18 (NC State 65 to 75 F), microcarpa 20 (NC State "above 68 F"), benghalensis 18 (NC State 65 to 80 F); hedera, pumila and altissima have no species figure and keep UMD's general 16. Open question: UMD's general daytime range (70 to 80 F, 21 C) could be read as raising these UMD-based values to 21; I kept the batch-05 convention (UMD's 16 C low end) and the coordinator should rule.
- **clinical_signs** now holds signs only: the four Ficus read "Gastrointestinal irritation and skin (dermal) irritation" (ASPCA Fig entry); the "No entry names this species" remark is gone (it was already in the safety.aspca conflict, and the same remark was removed from `toxic_principles`); hedera lost "foliage is more toxic than the berries"; pachira lost "Although the entry is non-toxic".
- **Confirmed claims re-read against both pages**: hedera 'Glacier' (NC State "creamy white margins" vs the RHS "narrow, irregular cream edge") is now two single-source claims; pachira flowers split into a confirmed petal and stamen-count claim and a `conflicting` stamen-colour claim (NC State and MBG red-tipped, the RHS gold and crimson) with its conflicts entry, and the "seldom flowers" conflict moved to flowers[2]; pachira light no longer says "bright, indirect" as one confirmed phrase. Fatsia (lobes 7 to 9 per MBG, 7 to 11 per NC State, so the confirmed claim says only "several"), the other Ficus, and hedera claims were re-read and left as they were.
- **Ficus benjamina Thunb.**: recorded in ficus-microcarpa taxonomy.synonyms (GBIF heterotypic synonym, with a note that it is a different usage from the weeping fig, F. benjamina L.), together with Ficus retusa Miq. (GBIF). The ASPCA match is unchanged.
- **Money plant**: `aspca_lookup.py "money plant"` returns only the ASPCA's Money Tree (Money Plant) entry, which is Pachira aquatica (already the species match). No Epipremnum or Crassula entry carries the name; the Crassula collision stays recorded from NC State's page, and the Epipremnum collision is still not recorded.
- **Polyscias scutellaria**: the NC State P. balfouriana page stays out. WFO, GBIF (species, synonyms and a match for "Polyscias scutellaria Balfourii") were checked: none says 'Balfourii' is a synonym or cultivar of P. scutellaria.
- **minimum_c ruling (day and night ranges)**: radermachera-sinica is corrected to minimum_c 16 (low end of MBG's night range, 60 to 65 F), ideal_c 21 to 24 (MBG's day range); the temperature summary and conflict say so. Hedera, pumila and altissima keep UMD's 16.
