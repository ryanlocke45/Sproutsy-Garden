# Batch 04 research report (9 upright-foliage records and 1 trailing record)

Status: DONE_WITH_CONCERNS (all records valid, copycheck clean at 7 and 10 words; concerns below).

Validator output (`python3 -I tools/validate.py batch-04/*.json`):

```
ok   batch-04/goeppertia-insignis.json
ok   batch-04/goeppertia-makoyana.json
ok   batch-04/goeppertia-orbifolia.json
ok   batch-04/goeppertia-roseopicta.json
ok   batch-04/goeppertia-zebrina.json
ok   batch-04/maranta-leuconeura.json
ok   batch-04/monstera-adansonii.json
ok   batch-04/philodendron-bipinnatifidum.json
ok   batch-04/philodendron-erubescens.json
ok   batch-04/philodendron-gloriosum.json
10/10 records valid
```

`python3 -I tools/copycheck.py batch-04/*.json`: 0 copied run(s) of 10+ words. `python3 -I tools/copycheck.py --n 7 batch-04/*.json`: 0 copied run(s) of 7+ words. Claim counts below were computed from the JSON by script after the last edit.

Every record: last_verified 2026-12-04; provenance human_reviewed false; no watering schedules. Confidence: nine `medium`, one `low` (philodendron-gloriosum). Only pages fetched with tools/ scripts are cited. WFO is cited by its matching-service URL. The lessons from the batch-3 check (RESEARCHER.md) and the findings of batch-04/VERIFICATION.md (fix round 1) were applied to every record: a claim that has a conflicts entry is `conflicting` (temperature summaries where sources give different minimums, soil, propagation, size, leaves, light); `confirmed` claims have two publishers for the exact fact; cultivar descriptions from NC State alone are `single-source`; NC State's poison wording is only in `safety.people` and never in pet signs; look-alike entries say that the named plant appears on NC State's "often confused with" list (or "similar niche" list for roseopicta) for this plant's page, and each direction was checked against the fetched NC State pages; UMD's general finger-test and container pages were read for exceptions (succulents only), none of which apply to these plants.

## Per-plant table

Claim counts by basis (c = confirmed, s = single-source, x = conflicting, e = estimated, u = unknown). Publishers: ASPCA, NC State, MBG (Missouri Botanical Garden), RHS, Penn State, UMD (University of Maryland Extension, general pages), Kew (WCVP via GBIF), WFO, GBIF.

| Record | Sources used | c | s | x | e | u | Conflicts | Confidence |
|---|---|---|---|---|---|---|---|---|
| monstera-adansonii | ASPCA 5, NC State, Penn State (genus), RHS, UMD 9, Kew, WFO, GBIF | 16 | 30 | 5 | 0 | 7 | 6 | medium |
| philodendron-bipinnatifidum | ASPCA 3, NC State 2, MBG, RHS, UMD 7, WFO, GBIF | 16 | 26 | 6 | 1 | 9 | 9 | medium |
| philodendron-erubescens | ASPCA 4, NC State 2, RHS, UMD 7, Kew, WFO, GBIF | 12 | 32 | 4 | 0 | 5 | 5 | medium |
| philodendron-gloriosum | ASPCA 2, NC State (genus), RHS, UMD 7, Kew, WFO, GBIF | 2 | 13 | 0 | 14 | 9 | 1 | low |
| goeppertia-orbifolia | ASPCA, NC State, RHS, UMD 7, Kew, WFO 2, GBIF | 12 | 30 | 3 | 0 | 10 | 4 | medium |
| goeppertia-insignis | ASPCA 6, NC State, MBG, RHS, UMD 7, Kew, WFO 4, GBIF | 21 | 23 | 3 | 0 | 15 | 6 | medium |
| goeppertia-makoyana | ASPCA 4, NC State, MBG, RHS, UMD 5, Kew, WFO 2, GBIF | 18 | 20 | 2 | 0 | 16 | 4 | medium |
| goeppertia-roseopicta | ASPCA 2, NC State, MBG, RHS, UMD 6, Kew, WFO 2, GBIF | 17 | 27 | 3 | 0 | 11 | 6 | medium |
| goeppertia-zebrina | ASPCA 6, NC State, MBG, RHS, UMD 6, Kew, WFO 2, GBIF | 18 | 24 | 3 | 0 | 13 | 5 | medium |
| maranta-leuconeura | ASPCA 3, NC State, MBG, RHS, UMD 7, Kew, WFO, GBIF | 19 | 21 | 5 | 1 | 25 | 7 | medium |

(The ASPCA count includes entries cited only in a conflict, such as the Caeroba, Prayer Plant, Peacock Plant, Saffron Spike Zebra and Pheasant Plant entries, which are name collisions and not matches. The UMD counts are general shared pages. Kew has no distribution rows for philodendron-bipinnatifidum.)

## Per plant: conflicts and oddities

- **monstera-adansonii**: no ASPCA entry for the species or the genus Monstera; match "related-species" through three Monstera deliciosa entries (Ceriman, Cutleaf Philodendron, Swiss Cheese Plant), toxic to dogs, cats and horses. "Philodendron Pertusum" is noted only in a conflict. Conflicts: native range, light, temperature (minimum_c 16), soil, fertilising. Penn State's page is genus-level.
- **philodendron-bipinnatifidum**: ASPCA species match through the synonym P. selloum (RHS), in the Lacy Tree and Tree Philodendron entries: toxic. NC State gives P. selloanum and Thaumatophyllum bipinnatifidum as synonyms; the genus placement is a conflict. WFO's matching service returns two homonym candidates. Conflicts also cover growth habit, size, native range, light, humidity and the horsehead, heartleaf and panda name collisions. Kew has no distribution rows. minimum_c 18 (65 F, from NC State's Philodendron genus page; the species pages give 60 F / 16 C). The species match rests on a synonym stated only by the RHS (single-source); NC State's own synonym is P. selloanum, and no WFO page for "selloum" was fetched, so none is cited. WFO and GBIF place the plant in Philodendron, NC State in Thaumatophyllum (recorded as a conflict).
- **philodendron-erubescens**: ASPCA genus match through Philodendron spp (Philodendron Pertusum, Variegated Philodendron): toxic, carried over. The Red Emerald and Red Princess entries are cited only in a conflict: 'Red Emerald' is in NC State's cultivar list, 'Red Princess' is in neither NC State's list nor the RHS page. Cultivars from NC State are single-source. Conflicts: light, temperature (minimum_c 18), size, soil.
- **philodendron-gloriosum**: the RHS page has almost no text, and there is no NC State, MBG or Penn State page for the species, so care claims are `estimated` from NC State's Philodendron genus page and the record is "low". ASPCA genus match, toxic. The catalogue name "velvet philodendron" has no cited source and is not recorded.
- **goeppertia-orbifolia**: ASPCA genus match through "Calathea spp." (non-toxic); not carried over, so all animals "not-stated". NC State's "non-toxic" tag is recorded in a conflict. Conflicts: light, temperature (minimum_c 18), division timing (spring vs summer).
- **goeppertia-insignis** (sold as Calathea lancifolia): ASPCA species match through "Maranta insignis" and "Calathea insignis" entries: non-toxic to dogs, cats and horses. The four other entries filed under Calathea insignis (Caeroba, Maranta, Prayer Plant, Red Veined Prayer) are now listed in listed_as and sources, marked as not counted for the match because their common names are shared with other plants. WFO finds "Calathea insignis" ambiguous (two Petersen entries sit under Calathea crotalifera). Conflicts: light, temperature (minimum_c 18), soil (peaty vs peat-free). Cultivars: 'Fun Star', 'Saint Paul', 'Silver Lance'.
- **goeppertia-makoyana**: ASPCA genus match ("Calathea spp."), all "not-stated". "Peacock plant" collides with the ASPCA's Kaempferia entry and is also NC State's name for G. zebrina; "cathedral windows" is also a Maranta leuconeura name. Conflicts: light (NC State says low light is not tolerated, the RHS says it is) and temperature (NC State 18 C, the RHS H1A above 15 C; minimum_c 18).
- **goeppertia-roseopicta**: ASPCA genus match, all "not-stated". MBG's page lists the common name as "goeppertia" and "jungle velvet or calathea" and says "prayer plant" is sometimes used; "prayer plant" is not recorded as a name. NC State's attribute list calls it a biennial against its text and tags. Conflicts: light (NC State's attribute list and MBG allow some direct or early sun), size (25 cm to 60 cm), temperature (NC State and MBG 65 F, RHS 16 C; minimum_c 18).
- **goeppertia-zebrina**: ASPCA genus match, all "not-stated". "Zebra plant" is also the ASPCA name of Aphelandra squarrosa ("Saffron Spike Zebra"), an additional name in the Pheasant Plant (Cryptanthus zonatus), Caeroba and Prayer Plant entries; "peacock plant" (NC State) collides with G. makoyana and Kaempferia. The RHS describes the leaf colours the other way round (light green marked with dark green). Conflicts: leaves, light (NC State's attribute list and MBG allow some direct or early sun), temperature (minimum_c 18; NC State's 60 F outdoor limit and the RHS 16 C are the lower figures).
- **maranta-leuconeura**: no ASPCA entry; its common names ("Prayer Plant", "Maranta", "Red Veined Prayer") are filed under Calathea insignis, so match "related-species" and every animal "not-stated". The native range is now `confirmed` (Kew, MBG and NC State's origin field all say Brazil); NC State's separate distribution field lists Colombia and Mexico, which is Kew's introduced range, so there is no conflict. NC State's attribute list does give root cuttings as the propagation method while its text says division. Leaf-vein colour (red, white or silver) and size differ among sources, and light is a conflict (NC State and the RHS position field accept low light). MBG's summary height (0.5 to 1 ft) contradicts its description (12 to 15 in). minimum_c 16 (MBG, 60 F); no source gives an ideal range, so ideal_c is null. Penn State's guessed page returned 404.

## Source gaps

- No MBG or Penn State page covers philodendron-gloriosum, philodendron-erubescens or goeppertia-orbifolia; Penn State's monstera page is genus-level and its prayer-plant slug returned 404.
- The RHS gloriosum page has no care text.
- UMD's aphid and spider-mite pages returned HTTP 403 earlier (as in batch 03), so pest damage and control are `unknown` where no species source describes them.
- No ASPCA species entry exists for monstera-adansonii, philodendron-erubescens, philodendron-gloriosum, the five Goeppertia species other than insignis, or maranta-leuconeura. Toxic principles, clinical signs and human toxicity for the five Goeppertia and Maranta records have no source.
- No source gives an ideal temperature range for maranta-leuconeura.

## Concerns

1. **Calathea non-toxic is not carried over**: for orbifolia, makoyana, roseopicta and zebrina the only ASPCA entry is the genus "Calathea spp.", so every animal is "not-stated". The app must say the ASPCA lists the genus as non-toxic but has no entry for the species. NC State's non-toxic tags are noted in conflicts only.
2. **Rattlesnake plant / prayer plant ambiguity**: the ASPCA's Caeroba, Maranta, Prayer Plant and Red Veined Prayer entries are all filed under Calathea insignis, and list "peacock plant" and "zebra plant" as extra names. They are used as species entries only for goeppertia-insignis, where the scientific name matches; they are not used for Maranta leuconeura, the Prayer Plant of NC State and MBG.
3. **Name collisions that touch pet safety**: zebra plant (Aphelandra, Cryptanthus, Goeppertia zebrina), prayer plant (Maranta and Calathea), peacock plant (Kaempferia and G. makoyana, G. zebrina), cathedral windows, and the horsehead, heartleaf and panda philodendron names. Each is a recorded conflict; the app should look up pet safety by scientific name only.
4. **P. bipinnatifidum synonymy**: the ASPCA species match depends on P. selloum being a synonym, which only the RHS states. NC State also places the plant in Thaumatophyllum, and WFO returns two homonym candidates; a botanist should confirm the name before the app uses it.
5. **minimum_c**: makoyana, roseopicta, zebrina, orbifolia and insignis use 18 C, the lower end of NC State's recommended range (the RHS figures are lower); bipinnatifidum uses 18 C from NC State's genus page, not the species pages; maranta uses MBG's 60 F. These are care guidance, not hardiness limits.
6. **philodendron-gloriosum** is "low" and not ready for the app: care is estimated from a genus page.
7. **Source oddities**: NC State's attribute list for maranta (propagation) contradicts its text; NC State lists G. roseopicta as a biennial; MBG's maranta summary height contradicts its text; MBG's roseopicta common names are odd; Kew's WCVP has no distribution rows for P. bipinnatifidum.
8. **Validator note**: conflicts about a list item must use the exact path (care.propagation[0].how, care.propagation[1].how).

## Fix round 2

Applied after batch-04/RECHECK.md. Philodendron-gloriosum was left alone (its JSON is unchanged). Counts above were recomputed from the JSON after the last edit; validate reports 10/10, copycheck 0 runs at 10 words and 0 at 7 words.

- **N1**: fixed. maranta `health.disorders`: "Leaf burn" is now NC State only (burn from fluoride or over-fertilising; the action is `estimated` from those causes); "Brown leaf tips" is a separate MBG single-source entry with no cause. "Roll", the MBG humidity cause and the MBG fertiliser advice were removed.
- **N2**: fixed. Checked by hand with a script that lists every `confirmed` claim citing a UMD page: only monstera `check_before_watering` remains (Penn State and UMD both say to wait until the upper inch or two has dried, one shared fact). maranta, monstera and bipinnatifidum `signs_of_overwatering` keep only the root-rot fact two publishers state, with UMD's wilting and yellowing signs in their own single-source "Overwatering (general advice)" entry; bipinnatifidum `signs_of_underwatering` is UMD's single-source signs; bipinnatifidum `prevention` lost the salt-flush clause (it stays in the salt build-up disorder); makoyana and orbifolia `watering.approach` lost the UMD mineral-free-water sentence, which is now a single-source disorder entry.
- **N3**: fixed. The nine "generally disease-free" conflicts entries were deleted and the `likely_causes` bases are back to what the sources support (`confirmed` for maranta, monstera and bipinnatifidum, `single-source` elsewhere). Conflict counts changed accordingly.
- **N4**: fixed. maranta `care.seasonal_care` is MBG's winter moisture and fertiliser cut-back (single-source); the NC State dust-wiping remark is in `health.prevention` for roseopicta and makoyana (now single-source, NC State).
- **N5**: fixed. `hardiness` is the RHS code only (single-source) in roseopicta, zebrina and maranta, with the USDA zones moved into the temperature summary; the prevention claims in insignis, orbifolia and monstera that carry a single-publisher dust remark are single-source (NC State, NC State, Penn State). Monstera's NC State zones 10 to 12 are in the temperature summary.
- **N6**: fixed. maranta `growing_conditions.light` is `conflicting` with a conflicts entry.
- **N7**: fixed. insignis conflict wording now says Caeroba and Prayer Plant also list "Rattle Snake Plant", the plant's own name; monstera `aspca.sources` now includes the Pertusum entry that `listed_as` names; erubescens `listed_as` names Red Emerald and Red Princess as cited-only entries. No value changed. `listed_as` for insignis still names the four extra entries (marked not counted), which I kept because round 1's IN1 asked for every cited entry.
- **N8**: fixed. monstera: the "Two of three" wording now says only UMD gives no winter feeding; "about 2 m.." corrected; the RHS name "Mexican breadfruit plant" collision with the ASPCA "Mexican Breadfruit" entry (filed under Monstera deliciosa, toxic to dogs and cats) is in the `safety.aspca` conflict, citing the ASPCA page already fetched earlier in this task.
- **N9**: partly fixed. UMD's general under-watering signs are back as a single-source "Underwatering (general advice)" entry in the six Marantaceae records, and monstera's NC State zones are recorded. Skipped: UMD's lift-the-pot test for monstera, because only UMD gives it and `check_before_watering` is now a two-publisher claim on the finger-depth test, so adding it would bundle two facts again.
- **N10**: fixed. maranta `signs_of_underwatering` is `unknown`, with a note that NC State says only that the plant is intolerant of low humidity.
- **N3 follow-up**: the RHS line "Generally disease-free" is kept. Each of the nine records now has an "Overall disease outlook" entry in `health.diseases`; it is `confirmed` with the NC State or MBG "no serious disease problems" statement in orbifolia, makoyana, maranta (NC State) and bipinnatifidum (MBG), and `single-source` (RHS) in the other five. No conflicts entry was added; the table counts above were recomputed afterwards.
