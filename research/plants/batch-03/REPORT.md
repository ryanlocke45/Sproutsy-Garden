# Batch 03 research report (10 trailing and upright-foliage records)

Status: DONE_WITH_CONCERNS after fix round 2 (all records valid, copycheck clean at 7 and 10 words; concerns below).

Validator output (`python3 -I tools/validate.py batch-03/*.json`):

```
ok   batch-03/ceropegia-linearis-subsp-woodii.json
ok   batch-03/epipremnum-pinnatum.json
ok   batch-03/hoya-kerrii.json
ok   batch-03/rhaphidophora-tetrasperma.json
ok   batch-03/scindapsus-pictus.json
ok   batch-03/senecio-rowleyanus.json
ok   batch-03/syngonium-podophyllum.json
ok   batch-03/tradescantia-fluminensis.json
ok   batch-03/tradescantia-spathacea.json
ok   batch-03/tradescantia-zebrina.json
10/10 records valid
```

`python3 -I tools/copycheck.py batch-03/*.json`: 0 copied run(s) of 10+ words. `python3 -I tools/copycheck.py --n 7 batch-03/*.json`: 0 copied run(s) of 7+ words. Claim counts below were recomputed from the JSON by script after the fix round (587 claims: 167 confirmed, 303 single-source, 37 conflicting, 6 estimated, 74 unknown, after fix round 2).

Every record: last_verified 2026-12-04; provenance human_reviewed false; no fixed watering schedules. Confidence after fix round 1: eight `medium`, two `low` (epipremnum-pinnatum, rhaphidophora-tetrasperma); syngonium-podophyllum moved from `high` to `medium`. Only pages fetched with tools/ scripts are cited, and every cited URL was checked against a fetched page that returned HTTP 200. WFO is cited by its matching-service URL (the wfo-ID pages are blocked by the proxy). The lessons from the batch-2 check were applied to every record: UMD's shared pages were re-read for each plant (the root-rot, mealybug, scale, whitefly, gnat, bacterial and excess-light wording follows what each page says), `unknown` was written only after the cited pages were searched, RHS "Pets" lines are never used as pet values, light and position-attribute conflicts are recorded, and `minimum_c` uses every cited page (UMD's temperature page is now cited for humidity only, in tradescantia-fluminensis, tradescantia-spathacea and scindapsus-pictus; its 16 C night figure sets minimum_c 16 for the first two).

## Per-plant table

Claim counts by basis (c = confirmed, s = single-source, x = conflicting, e = estimated, u = unknown). Publishers: ASPCA, NC State, MBG (Missouri Botanical Garden), RHS, UMD (University of Maryland Extension, general pages), Kew (WCVP via GBIF), WFO, GBIF. No UF or Penn State page covers any of these plants except the UF hoya genus page used for hoya-kerrii.

| Record | Sources used | c | s | x | e | u | Conflicts | Confidence |
|---|---|---|---|---|---|---|---|---|
| hoya-kerrii | ASPCA 2, NC State, RHS, UF, UMD 5, Kew, WFO, GBIF | 14 | 23 | 5 | 0 | 7 | 7 | medium |
| ceropegia-linearis-subsp-woodii | ASPCA, NC State 2, RHS, UMD 6, Kew, WFO 2, GBIF | 21 | 26 | 0 | 1 | 6 | 3 | medium |
| senecio-rowleyanus | ASPCA 3, NC State 2, MBG, RHS, UMD 5, Kew, WFO 3, GBIF | 23 | 23 | 5 | 2 | 6 | 8 | medium |
| tradescantia-zebrina | ASPCA 5, NC State 3, MBG, RHS, UMD 11, WFO, GBIF | 20 | 30 | 4 | 1 | 10 | 8 | medium |
| tradescantia-fluminensis | ASPCA 4, NC State 2, MBG, RHS, UMD 12, Kew, WFO, GBIF | 14 | 40 | 7 | 0 | 11 | 11 | medium |
| tradescantia-spathacea | ASPCA 5, NC State 2, MBG, RHS, UMD 13, Kew, WFO, GBIF | 21 | 31 | 5 | 0 | 9 | 8 | medium |
| syngonium-podophyllum | ASPCA 3, NC State, MBG, RHS, UMD 9, Kew, WFO, GBIF | 24 | 20 | 4 | 0 | 7 | 6 | medium |
| scindapsus-pictus | ASPCA 3, NC State, MBG, RHS 2, UMD 12, Kew, WFO, GBIF | 23 | 25 | 6 | 0 | 5 | 9 | medium |
| epipremnum-pinnatum | ASPCA 5, NC State, RHS, UMD 8, Kew, WFO, GBIF | 3 | 42 | 1 | 0 | 6 | 7 | low |
| rhaphidophora-tetrasperma | ASPCA 2, NC State, RHS 3, UMD 11, Kew, WFO, GBIF | 4 | 43 | 0 | 2 | 7 | 3 | low |

(The ASPCA count includes entries cited only in a conflict, such as the Rosary Pea, Prayer Plant, Money Tree and Swiss Cheese Plant entries, which are name collisions and not matches.)

## Per plant: conflicts and oddities

- **hoya-kerrii**: ASPCA species match ("Sweetheart Hoya", Hoya kerrii): non-toxic to dogs, cats and horses. NC State's name "sweetheart plant" is the ASPCA's name for heartleaf philodendron (toxic), recorded as a safety conflict. Conflicts: leaf size, flower colour (NC State pink with red centres, RHS white with purple), light (RHS text says bright light out of hot sun but its position line lists full sun), minimum temperature (NC State 18 C, UF genus page 7 C, RHS H1C; minimum_c 18), and pruning. Human toxicity has no source.
- **ceropegia-linearis-subsp-woodii**: the name carries the provisional ruling in tools/name-decisions.tsv (WFO and the RHS use the subspecies; GBIF and NC State's page title use Ceropegia woodii), recorded as a conflict; name_check is "conflict". The ASPCA has no entry under any name; match "none", all animals "not-listed" (the unrelated Rosary Pea entry is noted in a conflict). minimum_c 10 is the top of the RHS H1C band, the only numeric figure; humidity is unknown.
- **senecio-rowleyanus**: WFO lists Senecio rowleyanus as accepted and also lists Kleinia rowleyana as accepted, with Curio rowleyanus a synonym of Kleinia, while NC State, MBG and the RHS all use Curio. The catalogue name is kept, with Curio and Kleinia as synonyms and a conflict entry. The ASPCA has no entry for the species; match "genus" through three Senecio entries (ragwort, golden ragwort, groundsel), toxic to dogs, cats and horses, carried over for safety; the signs are written about ragwort and the record says so. Conflicts: size, native range, light (NC State indirect, MBG and RHS sun), temperature (minimum_c 13, RHS winter figure), and watering approach (NC State contradicts itself on drying out). Kew has no rows for it.
- **tradescantia-zebrina**: no ASPCA entry; match "related-species" through three T. fluminensis entries and Tahitian Bridal Veil (T. multiflora), toxic. The name "zebra plant" (NC State, GBIF) is also an ASPCA additional name for Prayer Plant (Calathea insignis, non-toxic); "inch plant" and "wandering jew" are shared names. WFO's matching service returns three similar entries; the catalogue's is used. Kew has no rows. minimum_c 18 (NC State 65 F).
- **tradescantia-fluminensis**: ASPCA species match under the misspelling "flumeninsis" (Inch Plant, Variegated Inch Plant, Variegated Laurel), toxic to dogs, cats and horses. The ASPCA's "Giant White Inch Plant" ("Albiflora spp.", no genus) is non-toxic; NC State and the RHS give Tradescantia albiflora as a former name of this plant, so this is a safety conflict resolved toward the toxic species entries (non-toxic never carries over). Conflicts: leaf hairiness and stripes (NC State hairless, RHS densely hairy), flowers (rare indoors vs all year), size, native range (MBG summary), light, soil, diseases. No temperature range or humidity need in any source; minimum_c 16 (UMD's 60 F night figure, now cited for humidity; the RHS H1C top is 10).
- **tradescantia-spathacea**: ASPCA match "related-species" as for zebrina (no entry under Rhoeo, Moses-in-the-cradle, oyster plant or boat lily). The RHS lists "prayer plant" as a name for it; the ASPCA's Prayer Plant entry is Calathea insignis (non-toxic), recorded as a name conflict. Conflicts: light (the RHS text says filtered light while its position field lists full sun), hanging basket (NC State says no, MBG says yes), watering approach, soil, diseases. minimum_c 16 (UMD's 60 F night figure; the RHS H1B top is 15); humidity is UMD's general statement only.
- **syngonium-podophyllum**: ASPCA species match in three entries (Arrow-Head Vine, Nephthytis, Green Gold Naphthysis): toxic to dogs and cats, horses toxic in two (the third lists dogs and cats only). Temperature summary and size are now conflicting; watering signs, pest and disease actions, feeding and repotting come from UMD general pages and the minimum rests on the RHS alone, so the record is "medium" (was "high"). A thrips pest was added from NC State's problem list. minimum_c 15 is the RHS's stated winter minimum; NC State and MBG's USDA zones 10 to 12 are colder and noted in a conflict. Also conflicts on native range (MBG description) and diseases (RHS "generally disease-free").
- **scindapsus-pictus**: ASPCA species match ("Satin Pothos", toxic to dogs, cats, horses). minimum_c 18 (NC State's 65 F), ideal [18, 29] (NC State and MBG's 65 to 85 F); MBG's 60 F damage threshold and the RHS H1C band are recorded as conflicts. The RHS has two pages (a "(v)" page named "silver vine" and the 'Argyraeus' page named "satin pothos"); both say bright filtered light but list full sun as position. Conflicts: light, soil, pruning (RHS says none needed), size, pests and diseases, and the 'Argyraeus' description (silver edges vs spots; NC State also lists it as a former name). Pothos name collision: the ASPCA's Marble Queen entry is golden pothos filed under Scindapsus aureus. Humidity unknown. Confidence is "medium" because light conflicts.
- **epipremnum-pinnatum**: only NC State and the RHS cover it. NC State says golden pothos was long treated as E. pinnatum 'Aureum'; the RHS page uses the name "money plant" and describes heart-shaped leaves, so it may describe golden pothos. After fix round 1 every claim that leaned on the RHS page is single-source (NC State) or unknown, the doubt is a conflict (identification), and confidence is "low" (was medium); four claims stay confirmed. ASPCA has no entry; match "related-species" through four E. aureum entries (toxic; horses via Devils Ivy). Name collisions: "taro vine" (ASPCA's entry is E. aureum), "silver vine" (the RHS's name for Scindapsus pictus), "money plant" (ASPCA Money Tree, non-toxic), "pothos". minimum_c 15 (RHS H1B top).
- **rhaphidophora-tetrasperma**: the RHS profile has no care text (synonyms, family, range, name status only), and its 'Variegata' and "Monstera minima misapplied" pages are equally short. NC State is the only care source, so 42 claims are single-source ('Variegata' included; NC State's human symptoms now sit in safety.people and clinical_signs is unknown) and the record is "low", not for use in the app yet. The ASPCA has no entry (match "none", all "not-listed"); NC State says it is toxic if eaten but that is not an ASPCA finding. The names "mini monstera", "Monstera Ginny" and "Philodendron Ginny" point to genera it does not belong to (NC State says so itself); the ASPCA's Monstera deliciosa and Philodendron hederaceum entries must not be matched to it. minimum_c 18 (NC State's tolerated range).

## Source gaps

- Missouri Botanical Garden has no page for ceropegia, epipremnum-pinnatum or rhaphidophora-tetrasperma (the find_pages search returned no results); the tradescantia-zebrina, hoya-kerrii and senecio pages were used where they exist.
- Penn State returned 404 for every guessed slug for these plants. UF has only a genus-level hoya page, used for hoya-kerrii.
- Kew's checklist (via GBIF) has no distribution rows for tradescantia-zebrina and senecio-rowleyanus.
- UMD's aphid and spider-mite pages returned HTTP 403, so aphid and mite damage and control are `unknown` where no species source describes them; the UMD thrips page is at a different URL and was not used.
- No ASPCA entry exists for ceropegia, tradescantia-zebrina, tradescantia-spathacea, epipremnum-pinnatum or rhaphidophora-tetrasperma under any name searched. Human toxicity has no source for ceropegia and hoya-kerrii.
- No source gives a humidity need for ceropegia, scindapsus-pictus, tradescantia-fluminensis and tradescantia-spathacea, and no source about the plant gives an indoor temperature range for the two tradescantias, epipremnum-pinnatum or ceropegia (the two tradescantias use UMD's general night range of 60 to 68 F, giving minimum_c 16).

## Concerns

1. **Senecio / Curio / Kleinia**: WFO's own index is inconsistent (Senecio rowleyanus and Kleinia rowleyana both accepted). The record keeps the catalogue name and records the others as synonyms; a botanist should decide the genus before the app uses it.
2. **Ceropegia provisional ruling**: follows tools/name-decisions.tsv; a botanist should confirm.
3. **minimum_c from RHS bands**: for ceropegia and epipremnum-pinnatum the only number is the top of an RHS H-band (10 or 15 C); the two tradescantias use 16 C, the low end of UMD's general night range for foliage plants. That follows batch-02's ficus-benjamina and the RESEARCHER.md safety-first rule, but it is a hardiness band or a general range, not a plant-specific indoor minimum.
4. **Name collisions that touch pet safety**: sweetheart plant (hoya vs heartleaf philodendron), rosary vine and rosary pea, inch plant and wandering jew, zebra plant and prayer plant (Calathea, non-toxic), money plant (Pachira, non-toxic), taro vine and pothos (Epipremnum aureum, toxic), silver vine, and mini monstera (Monstera and Philodendron entries). Each is a recorded conflict; the app should look up pet safety by scientific name only.
5. **epipremnum-pinnatum RHS page** may describe golden pothos; the RHS filing and the `money plant` name are unexplained.
6. **ASPCA misspelling and genus-less entries**: "flumeninsis" is treated as T. fluminensis; "Albiflora spp." is not treated as a match and its non-toxic result is not carried over.
7. **Validator notes**: `conflicts` fields only prefix-match claim paths, so the scindapsus cultivar conflict uses the exact path `cultivars[0].description`; the propagation `method` enum is closed, so "leaf-bud cuttings" is described inside the stem-cuttings entry.


## Fix round 1

See the 'Fix round 1' section at the end of batch-03/VERIFICATION.md for every finding. Disagreement: the checker's TS1 (look-alike attribution) is not borne out by the fetched NC State pages; see there.
