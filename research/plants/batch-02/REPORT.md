# Batch 02 research report (10 upright-foliage and trailing records)

Status: DONE_WITH_CONCERNS (all records valid, copycheck clean; concerns below).

Validator output (`python3 -I tools/validate.py batch-02/*.json`):

```
ok   batch-02/aspidistra-elatior.json
ok   batch-02/dieffenbachia-seguine.json
ok   batch-02/dracaena-fragrans.json
ok   batch-02/dracaena-reflexa-var-angustifolia.json
ok   batch-02/ficus-benjamina.json
ok   batch-02/hoya-carnosa.json
ok   batch-02/peperomia-argyraea.json
ok   batch-02/peperomia-caperata.json
ok   batch-02/peperomia-obtusifolia.json
ok   batch-02/pilea-peperomioides.json
10/10 records valid
```

`python3 -I tools/copycheck.py batch-02/*.json`: 0 copied run(s) of 10+ words.

Every record: research_confidence "medium" (none is "high"); last_verified 2026-12-04; provenance human_reviewed false; no fixed watering schedules. Only pages fetched with tools/fetch_text.py (or the GBIF/WFO web services) are cited. The WFO wfo-ID pages are blocked by the proxy (403), so WFO is cited by its matching-service URL. No TLS or proxy setting was touched.

## Per-plant table

Claim counts by basis (c = confirmed, s = single-source, x = conflicting, e = estimated, u = unknown). Publishers: ASPCA, NC State, MBG (Missouri Botanical Garden), RHS, UF (UF/IFAS), PSU (Penn State), UMD (University of Maryland Extension, general pages), Kew (WCVP via GBIF), WFO, GBIF.

| Record | Sources used | c | s | x | e | u | Conflicts |
|---|---|---|---|---|---|---|---|
| ficus-benjamina | ASPCA 3, NC State, MBG, RHS, UMD 8, Kew, WFO, GBIF | 21 | 36 | 1 | 1 | 6 | 2 |
| dracaena-fragrans | ASPCA 7, NC State, MBG 2, RHS, UF, UMD 9, Kew, WFO, GBIF | 25 | 32 | 2 | 1 | 5 | 3 |
| dracaena-reflexa-var-angustifolia | ASPCA 7, NC State, MBG 2, RHS, UF, UMD 8, Kew, WFO 2, GBIF 2 | 24 | 24 | 3 | 1 | 4 | 4 |
| aspidistra-elatior | ASPCA 1, NC State, MBG, RHS, UMD 8, Kew, WFO, GBIF | 20 | 31 | 2 | 0 | 5 | 2 |
| dieffenbachia-seguine | ASPCA 9, NC State, MBG, RHS, UF, UMD 8, Kew, WFO, GBIF | 25 | 27 | 3 | 0 | 5 | 4 |
| pilea-peperomioides | ASPCA 4 (related species), NC State, RHS, PSU, UMD 10, Kew, WFO, GBIF | 23 | 21 | 1 | 0 | 13 | 2 |
| peperomia-obtusifolia | ASPCA 5, NC State, MBG, RHS, UF, UMD 8, Kew, WFO, GBIF | 24 | 19 | 5 | 0 | 8 | 5 |
| peperomia-argyraea | ASPCA 3, NC State, MBG, RHS, UF, UMD 7, WFO, GBIF (Kew has no rows) | 19 | 20 | 2 | 0 | 10 | 3 |
| peperomia-caperata | ASPCA 5, NC State, MBG, RHS, UMD 7, Kew, WFO, GBIF | 21 | 21 | 3 | 0 | 11 | 3 |
| hoya-carnosa | ASPCA 4, NC State, MBG, RHS, UF, UMD 8, Kew, WFO, GBIF | 24 | 23 | 3 | 0 | 3 | 3 |

## Per plant: conflicts and oddities

- **ficus-benjamina**: ASPCA "Fig" and "Indian Rubber Plant" name F. benjamina, and "Weeping Fig" is Ficus sp.; species match, dogs and cats toxic, horses toxic via two entries. NC State's "Indian rubber plant" common name is used for both F. benjamina and F. elastica, and the ASPCA "Indian Rubber Plant" entry is F. benjamina, so that name is ambiguous.
- **dracaena-fragrans**: ASPCA has an odd "Lance Pleomele" entry (Draceana spp.) saying non-toxic to all three animals while every other Dracaena entry says toxic. It is recorded as an unresolved conflict and not used for the toxicity values. Horse status varies between Dracaena entries.
- **dracaena-reflexa-var-angustifolia**: name is provisional (input "Dracaena marginata"); research_confidence.reason says so. WFO accepts D. reflexa var. angustifolia and treats D. marginata Lam. as a synonym. GBIF accepts both D. marginata (key 10818704, authorship "Lem.", no distribution rows) and the variety (5304437); the catalogue key 10818704 is used for gbif_key and 5304437 for the native range. name_check is "unmatched", as in the catalogue. Authorship mismatch Lem. vs Lam. between GBIF and WFO. ASPCA species match through the synonym; a Malaysian Dracaena (D. reflexa parent) entry is cited in a conflict but not in listed_as.
- **aspidistra-elatior**: native range conflict (MBG says China and Japan; Kew, NC State and RHS say Japan); minimum temperature conflict (MBG 10 C vs RHS H3, -5 C), minimum_c 10. NC State's size for the cultivar 'China Star' looks wrong and was not repeated. ASPCA non-toxic to all three.
- **dieffenbachia-seguine**: RHS shows "Name Status: Unresolved". MBG summary says "Caribbean, northern South America" while its description says "native to Brazil". The ASPCA has no entry under the accepted name; nine entries for synonyms and common names (D. amoena, D. picta, genus-level) are all toxic, and only "Charming Dieffenbachia" lists horses, recorded as a conflict (safety.aspca.horses). NC State says "may be fatal to pets and livestock", which the ASPCA does not. UF page is genus level, and UF no longer recommends it in Florida. Light and temperature conflicts (UF 13 C vs RHS H1A, so minimum_c 15).
- **pilea-peperomioides**: no ASPCA entry for the species or its common names; match "related-species" (four other Pilea species, all non-toxic), animals "not-stated", with a safety.aspca conflict explaining this is not a clearance. NC State says it is "safe for pets and children" (its own claim, not ASPCA-backed). ASPCA's "Friendship Plant" is Pilea involucrata, though NC State uses that name for this plant. No MBG page exists. Penn State page is genus level. minimum_c 13 (PSU) vs RHS H1C.
- **peperomia-obtusifolia**: MBG summary vs description disagree on native range, UF calls it a Florida native, Kew lists Florida as native; conflicts for size, native range, light, humidity and pruning (MBG cut back vs RHS no pruning). ASPCA species match, non-toxic to all three (horses via American Rubber Plant only).
- **peperomia-argyraea**: catalogue taxonomy_check "conflict" with a provisional ruling. WFO accepts argyraea (wfo-0000478316; the catalogue's input matched wfo-0000478317, the argyreia synonym); GBIF, MBG (page titled argyreia), NC State's synonyms and the ASPCA use argyreia. Both spellings were searched, and argyreia and P. sandersii are recorded as synonyms. Kew's WCVP has no distribution rows under this GBIF key, so the native range rests on NC State, MBG and RHS. ASPCA non-toxic.
- **peperomia-caperata**: ASPCA lists five entries, all non-toxic (horses only via Emerald Ripple). Conflicts: minimum 16 C (MBG) vs RHS H1B; humidity (MBG and RHS high, NC State low to medium); light.
- **hoya-carnosa**: MBG summary vs description disagree on native range (the description says India, China and Australia); light conflict (MBG and RHS sun, NC State and UF indirect); minimum temperature spread (NC State and MBG 10 C, UF 7 C, RHS H2), minimum_c 10. NC State files the plant under Asclepiadaceae. The three ASPCA entries Hindu Rope Plant, Porcelain Flower and Wax Plant are for the 'Krinkle Kurl' cultivar; still non-toxic.

## Source gaps

- Penn State has only the Pilea page (genus-level, with a P. peperomioides section); every other guessed slug returned 404.
- UF has pages only for Dieffenbachia, Dracaena marginata, Florida peperomia, Hoya and the corn plant section; several are genus level. UF pages were not used where nothing relevant exists, so many records lean on UMD's general houseplant pages for watering method and pest handling (labelled "UMD's general ...").
- MBG has no page for Pilea peperomioides.
- Human toxicity has no source in several records (marked unknown).

## Concerns (validator and schema)

None found: no rule seemed wrong. Two notes: validate.py's `care.propagation.method` is a closed enum, so "stem or root cuttings" had to be split into entries; and conflicts fields only prefix-match, so a conflict on `taxonomy.name_check` (argyraea) is not tied to any claim.
