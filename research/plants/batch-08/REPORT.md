# Batch 08 research report (10 houseplant records)

Status: DONE_WITH_CONCERNS (all records valid, copycheck clean at 7 and 10 words; concerns below).

Validator output (`python3 -I tools/validate.py batch-08/*.json`):

```
ok   batch-08/callisia-repens.json
ok   batch-08/cissus-alata.json
ok   batch-08/musa-acuminata.json
ok   batch-08/oxalis-triangularis.json
ok   batch-08/pilea-cadierei.json
ok   batch-08/pilea-involucrata.json
ok   batch-08/plectranthus-verticillatus.json
ok   batch-08/soleirolia-soleirolii.json
ok   batch-08/strelitzia-nicolai.json
ok   batch-08/strelitzia-reginae.json
10/10 records valid
```

`python3 -I tools/copycheck.py batch-08/*.json`: 0 copied run(s) of 10+ words. `python3 -I tools/copycheck.py --n 7 batch-08/*.json`: 0 copied run(s) of 7+ words. Claim counts below were computed from the JSON by script after the last edit.

Every record: last_verified 2026-12-04; provenance human_reviewed false; no watering schedules. Confidence: 2 `low`, 8 `medium`. Only pages fetched with tools/ scripts are cited; WFO by its matching-service URL, GBIF and Kew (WCVP rows via GBIF) by their API URLs. Facts are split: a fact two publishers state is a `confirmed` claim, a single publisher's fact is its own `single-source` claim. Where pages disagree, the claim is `conflicting` with a conflicts entry. The research cache was left at its default. Nothing outside batch-08/ was changed.

## Per-plant table

Claim counts by basis (c = confirmed, s = single-source, x = conflicting, e = estimated, u = unknown).

| Record | Sources used | c | s | x | e | u | Conflicts | Confidence |
|---|---|---|---|---|---|---|---|---|
| callisia-repens | ASPCA 5, GBIF 4, Kew, NC State, RHS, UMD 9, WFO 4 | 13 | 42 | 4 | 1 | 10 | 6 | medium |
| cissus-alata | ASPCA 7, GBIF 4, Kew, MBG, NC State, RHS 2, UMD 11, WFO 4 | 29 | 38 | 2 | 1 | 9 | 5 | medium |
| musa-acuminata | ASPCA 6, GBIF 2, Kew, MBG, NC State, RHS 2, UMD 9, WFO | 24 | 39 | 4 | 1 | 9 | 7 | medium |
| oxalis-triangularis | ASPCA 8, GBIF 2, Kew, MBG, NC State, RHS 2, UMD 8, WFO 2 | 18 | 46 | 2 | 1 | 9 | 4 | medium |
| pilea-cadierei | ASPCA 5, GBIF 2, Kew, MBG, NC State, PSU, RHS, UMD 11, WFO | 23 | 41 | 3 | 1 | 12 | 5 | medium |
| pilea-involucrata | ASPCA 2, GBIF 3, MBG, NC State, PSU, RHS 2, UMD 9, WFO 3 | 24 | 34 | 3 | 1 | 10 | 6 | low |
| plectranthus-verticillatus | ASPCA 10, GBIF 2, Kew, RHS 2, UF, UMD 9, WFO 3 | 3 | 46 | 3 | 1 | 11 | 6 | low |
| soleirolia-soleirolii | ASPCA 10, GBIF 3, Kew, MBG, NC State, RHS, UMD 8, WFO 3 | 23 | 32 | 3 | 1 | 12 | 7 | medium |
| strelitzia-nicolai | ASPCA 7, GBIF 3, Kew, NC State, RHS, UF, UMD 10, WFO 3 | 14 | 52 | 4 | 2 | 4 | 6 | medium |
| strelitzia-reginae | ASPCA 7, GBIF 2, Kew, MBG, NC State, RHS 2, UF, UMD 10, WFO 2 | 28 | 47 | 3 | 1 | 5 | 5 | medium |

(The ASPCA count includes entries cited only in a conflict. UMD counts are general shared pages.)

## Per plant: conflicts and oddities

- **strelitzia-reginae**: ASPCA species match, toxic. minimum_c 13. "Bird of paradise" also names Caesalpinia in the ASPCA list; recorded in the safety.aspca conflict.
- **strelitzia-nicolai**: ASPCA related-species match; the toxic result carries over from the S. reginae entries (conflicts entry), plus the Caesalpinia name clash. Synonyms Strelitzia quensonii and Strelitzia alba subsp. nicolai. minimum_c 18, ideal 18 to 29 C.
- **musa-acuminata**: ASPCA species match (Banana, Edible Banana, Musa Paradisiaca), non-toxic. Musa x paradisiaca is its own species in GBIF, so it is a conflicts entry and not a synonym. "Plantain" clashes with the ASPCA's Hosta entries. Eating is mentioned only under safety.people, as the sources state it. minimum_c 16 and ideal 21 to 27 C are UMD's general foliage range, not species figures.
- **cissus-alata**: ASPCA species match through "Grape Ivy (Cissus rhombifolia)", non-toxic. Cissus rhombifolia Vahl is the only synonym; the Rhoicissus names and Cissus rhomboidea could not be verified and are conflicts entries, as are the toxic ivy name clashes. minimum_c 10, ideal null.
- **plectranthus-verticillatus**: low confidence. ASPCA related-species match (Swedish Ivy, White Edged Swedish Ivy, Prostrate Coleus) with all animals "not-stated". The toxic Coleus entries are described in a conflict for the human reviewer and not carried over. P. australis is a misapplied name; UF's facts are single-source with a doubt conflict. No NC State page (404). minimum_c 5.
- **callisia-repens**: ASPCA has no entry (match "none", all "not-listed"), which is not the same as safe. NC State states a calcium oxalate principle and human signs, and its pet remarks are in the safety.aspca conflict. The "inch plant" name clashes with Tradescantia. Synonyms Hapalanthus repens, Tradescantia repens and Tradescantia callisia are each placed under the species by WFO and GBIF. minimum_c 16, ideal 16 to 27 C.
- **oxalis-triangularis**: ASPCA genus match (Shamrock Plant, Good Luck Plant: Oxalis spp.), toxic carried over with a conflict; the clinical signs are labelled as genus-level. Dormancy is described in seasonal_care only as the sources describe it, with no schedule. Name clashes with Cordyline, Sansevieria, Chamaedorea, Rumex and Trifolium. Synonym Oxalis regnellii. minimum_c 16 (UMD general).
- **pilea-cadierei**: ASPCA species match, filed under the misspelling "Pilea cadieri" (Aluminum Plant, Watermelon Pilea), non-toxic. minimum_c 13 and ideal 18 to 24 C come from Penn State's Pilea genus-level range.
- **pilea-involucrata**: low confidence. gbif_key null and name_check "conflict" (RHS name status "Unresolved"; ruling is provisional). Synonym Urtica involucrata Sims only. ASPCA species match through Friendship Plant and Panamiga, non-toxic. minimum_c 15 (RHS H1A), ideal 18 to 24 C.
- **soleirolia-soleirolii**: ASPCA species match (Paddys Wig), non-toxic for dogs, cats and horses. Synonym Helxine soleirolii (WFO and GBIF agree); "Soleirolia green" (RHS) is in neither WFO nor GBIF and is a conflicts entry. Name clashes in one safety.aspca conflict, toxic first: Mother of Millions (Kalanchoe tubiflora) and Kalanchoe spp., toxic to dogs and cats; then Baby's Tears (Hypoestes, mild vomiting and diarrhoea), Purple Baby Tears, Irish and Japanese Moss (Selaginella), Friendship Plant (Pilea) and Mother of Thousands (Tolmiea), all non-toxic. Temperature from MBG alone (day 60 to 65 F, night 50 to 55 F): ideal 16 to 18 C, minimum_c 10. Flower colour and timing differ between sources (conflict). No indoor size, feeding or repotting source.

## Main concerns

1. Plectranthus: the toxic Coleus entries are not carried over to P. verticillatus; a human should decide.
2. Pilea involucrata: provisional name ruling, no GBIF key, low confidence.
3. Callisia repens: ASPCA not listed, but NC State states calcium oxalate toxicity.
4. Oxalis and S. nicolai carry toxic results over from genus or related-species level.
5. minimum_c for musa, oxalis, pilea-cadierei and pilea-involucrata comes from general UMD or Penn State figures, not species pages.
6. ASPCA files Pilea cadierei under the misspelling "Pilea cadieri".

## Source gaps

- No NC State page for plectranthus-verticillatus. No UF or Penn State species pages except where listed in the table (UF for the two Strelitzia and Plectranthus; Penn State for the two Pilea, genus-level).
- RHS pages for several records give names and genus text only. Several records rest on UMD's general houseplant pages for fertiliser, container, repotting and low-light advice, labelled as general.
