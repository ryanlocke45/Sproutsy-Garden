# Batch 10 report (ferns and palms)

All sources accessed 2026-12-05. Claim counts are by basis (confirmed / single-source / conflicting / estimated / unknown), counted from the JSON.
Every record cites WFO, GBIF, Kew's WCVP rows (via GBIF), UMD's general houseplant pages and the ASPCA. No Penn State or UF page exists for any of these plants (guessed URLs returned 404 or an unrelated palms page). UMD's spider-mite page returns 403, so it is not cited; spider mite signs and control are `unknown` everywhere.

| Plant | Plant-care sources | Confirmed | Single | Conflicting | Estimated | Unknown | Conflicts entries | Sources | Confidence | ASPCA (match) |
|---|---|---|---|---|---|---|---|---|---|---|
| davallia-fejeensis | NC State, MBG, RHS (two RHS pages) | 11 | 38 | 3 | 0 | 6 | 6 | 25 | medium | non-toxic x3 (species) |
| microsorum-musifolium | NC State, MBG, RHS (bare page) | 13 | 37 | 4 | 2 | 9 | 7 | 18 | medium | not-listed x3 (none) |
| cyrtomium-falcatum | NC State, MBG, RHS | 16 | 40 | 2 | 0 | 10 | 5 | 27 | medium | non-toxic x3 (species) |
| chamaedorea-elegans | NC State, MBG, RHS | 15 | 34 | 8 | 0 | 11 | 10 | 30 | medium | non-toxic x3 (species) |
| chrysalidocarpus-lutescens | NC State, MBG (under Dypsis), RHS | 17 | 39 | 2 | 1 | 10 | 6 | 34 | medium | non-toxic x3 (species, filed under Dypsis lutescens) |
| howea-forsteriana | NC State, RHS | 9 | 48 | 4 | 0 | 13 | 5 | 26 | medium | non-toxic x3 (species) |
| rhapis-excelsa | NC State, MBG, RHS | 20 | 41 | 3 | 1 | 14 | 5 | 30 | medium | non-toxic x3 (species, filed under synonym R. flabelliformis) |
| chamaedorea-seifrizii | NC State, MBG, RHS | 15 | 42 | 3 | 0 | 12 | 6 | 23 | medium | not-stated x3 (related-species: C. elegans entries) |
| phoenix-roebelenii | NC State, RHS | 8 | 44 | 3 | 0 | 6 | 5 | 20 | medium | non-toxic x3 (species, misspelled entry; judgment call) |
| livistona-chinensis | RHS only | 0 | 29 | 1 | 0 | 6 | 4 | 16 | low | not-listed x3 (none) |

## Conflicts recorded (field names, from the JSON after fix round 2)
- davallia-fejeensis: safety.aspca, taxonomy.scientific_name, identification.native_range, growing_conditions.light, growing_conditions.humidity, growing_conditions.temperature.
- microsorum-musifolium: safety.aspca, identification.native_range, identification.leaves, identification.mature_size_indoors, growing_conditions.light, growing_conditions.temperature, taxonomy.name_status.
- cyrtomium-falcatum: safety.aspca, taxonomy.family, identification.native_range, identification.mature_size_indoors, growing_conditions.temperature.
- chamaedorea-elegans: safety.aspca, common_names, identification.leaves, identification.mature_size_indoors, identification.native_range, growing_conditions.light, growing_conditions.soil, care.watering.approach, growing_conditions.temperature, growing_conditions.humidity.
- chrysalidocarpus-lutescens: taxonomy.scientific_name, taxonomy.synonyms, safety.aspca, growing_conditions.light, growing_conditions.temperature, identification.flowers.
- howea-forsteriana: safety.aspca, identification.leaves, growing_conditions.light, growing_conditions.temperature, care.fertilising.
- rhapis-excelsa: safety.aspca, identification.flowers, identification.mature_size_indoors, growing_conditions.light, growing_conditions.temperature.
- chamaedorea-seifrizii: safety.aspca, common_names, growing_conditions.temperature, identification.mature_size_indoors, identification.native_range, growing_conditions.light.
- phoenix-roebelenii: safety.aspca, growing_conditions.light, growing_conditions.temperature, identification.flowers, identification.mature_size_indoors.
- livistona-chinensis: safety.aspca, growing_conditions.temperature, identification.native_range, taxonomy.synonyms.

## Anything odd
- **Phoenix "robellinii".** The ASPCA's only entry is spelled "Phoenix robellinii", which is not an accepted name in WFO or GBIF; GBIF's species match resolves it to Phoenix roebelenii (key 5293153, FUZZY, confidence 92) and WFO lists roebelenii among its candidates. It was treated as a species match because its common names (pygmy date palm, Robellini palm) are this palm's. This is a judgment call, stated in the record's confidence reason and conflicts.
- **"Palm" and the sago palm.** Every palm record lists the toxic Sago Palm and Cycads (cycasin) in its safety.aspca conflicts entry, toxic ones first, with signs and animals. Phoenix roebelenii's NC State page lists Cycas revoluta as a look-alike; that is recorded in look_alikes with the ASPCA's toxic finding.
- **"Bamboo palm" is four plants.** NC State, MBG or the RHS use it for Chrysalidocarpus lutescens, Chamaedorea seifrizii, Rhapis excelsa and Chamaedorea elegans. The ASPCA's Bamboo Palm entry is Chamaedorea elegans and is not carried over to the others. NC State also gives "parlor palm" and "reed palm" for C. seifrizii, while the ASPCA entries with those names are C. elegans. C. seifrizii therefore has a related-species match, and all three animals are not-stated.
- **Chrysalidocarpus naming.** WFO accepts Chrysalidocarpus lutescens; GBIF accepts Dypsis lutescens. GBIF's Kew distribution rows exist only under the synonym key 2735936, so gbif_key is 2735936 and 2735935 is cited too. The ASPCA files the plant under Dypsis lutescens. The RHS lists "Areca lutescens" as a synonym, but WFO places that name under Hyophorbe indica, so it is not recorded as a synonym.
- **Rhapis.** The ASPCA entries are filed under the synonym Rhapis flabelliformis (one misspelled "flabelliformus") and give the family Araceae in error. The same Araceae error is on the ASPCA's Neanthe Bella Palm (C. elegans) entry. NC State spells "Broadleaf" as "Braodleaf".
- **Cyrtomium holly.** "Holly fern" and "Japanese holly" clash with the ASPCA's toxic Ilex hollies (saponins). The ASPCA's Giant Holly Fern is a different fern. Family differs: WFO, GBIF, MBG and RHS say Dryopteridaceae; NC State and the ASPCA say Polypodiaceae. MBG's Cyrtomium text names India, southern Africa and Hawaii, contradicting its own summary line.
- **Microsorum** has no ASPCA entry; NC State's non-toxic tag is noted in a conflicts entry only.
- **Livistona** has no NC State page (404), no MBG page, and no ASPCA entry; every care fact is single-source from the RHS or UMD, hence low confidence.
- **Minimum temperature.** minimum_c is 16 for all ten (the low end of UMD's general foliage-plant night range, the highest minimum any cited page gives); ideal_c is UMD's 21 to 27 C day range except microsorum-musifolium, where it is NC State's own 16 to 24 C range (the ruling "Which page sets ideal_c"; no other record's own pages give a range). Plant pages' own minima (10 to 15 C) and outdoor hardiness ratings are reported in the temperature summary, hardiness field and conflicts.
- **Fern scale advice.** UMD's scale page says ferns are sensitive to many spray ingredients, though horticultural oil can be tolerated if the plant is kept shaded while the spray dries. That warning sits inside the scale action claim and the mealybug action claim of all three ferns (the mealybug claims also cite the UMD scale page).
- **Phoenix roebelenii** has sharp spines; they are recorded in safety.people, worded as NC State words them.

## Fix round 1

Fixes for every finding in VERIFICATION.md (3 Critical, 6 Important, 24 Minor). No pet-safety value changed. validate.py (10/10 valid), copycheck.py (0 runs of 10+ words) and copycheck.py --n 7 (0 runs of 7+ words) are all clean. Records were regenerated from the helper scripts, not hand-edited.

All ten: scale insects entry now carries UMD's fern-scale signs (white flecking or snowy look, yellow spotting, early leaf shed) and its first remedy (remove scale by hand); the fern scale action keeps UMD's fern warning. Duplicate facts removed (one claim per fact). "Generally disease-free" / "no serious problems" lines dropped from prevention. The `minimum_c is 16` reasoning was taken out of `hardiness` slots and now sits in a temperature conflict resolution (palms) or the existing one (ferns).

- davallia-fejeensis: DF1 mealybug action now carries UMD's fern-spray warning and cites umd-mealybugs and umd-scale; no other spray, soap, oil or insecticide remedy exists in the three ferns (searched all three records). DF2 botrytis cause split into an MBG claim and a UMD claim. DF3 RHS mix listed as its ingredients only. R2 "water regularly" moved to its own MBG claim. R3 name clash note corrected: "lacy" matches the toxic Lacy Tree Philodendron and Horsehead Philodendron entries (the Horsehead URL was a 404 in round 1 and is corrected in round 2); note that "rabbit's foot fern" is also Phlebodium aureum. R8 duplicates removed (hanging baskets, half-inch check, seasonal care).
- cyrtomium-falcatum: CF1 mealybug action carries the fern warning with umd-scale cited. CF2 own-binomial synonym removed. CF3 spores attributed to MBG in their own claim; naturalisation stays confirmed. CF4 frond length is one confirmed claim, conflict removed. R3 added Oregon holly (Creeping Mahonia) and fish tail (Chamaedorea elegans entries) clashes with ASPCA pages. Pruning duplicate and drought/mealybug duplicate removed.
- microsorum-musifolium: MM1 mealybug action carries the fern warning with umd-scale cited. MM2 disease renamed "Leaf spot" with NC State's fungal or bacterial wording. MM3 ideal_c was set to 21 to 27 in round 1, which was wrong (NC State's own page gives 60 to 75 F); round 2 sets it back to 16 to 24. R2 "glossy, leathery" moved to the NC State leaves claim. Duplicate watering-check and MBG prevention lines removed.
- chamaedorea-elegans: CE1 black fruit is one confirmed claim (ncsu, mbg, rhs). CE2 "no routine pruning" confirmed by MBG and RHS. R2 "slow-growing, bamboo-like" moved to NC State claims. R4, R8 done; temperature conflict added.
- chamaedorea-seifrizii: CS1 "dioecious" removed; NC State's different-plants fact and MBG's separate-inflorescences fact are separate single-source claims. CS2 hardiness split by page. CS3 "arching" dropped. CS4 good-luck clashes (Oxalis, Snake Plant) removed. CS5 RHS height 1.5 to 2.5 m and NC State's 5 to 15 pinnae per side added. R1 pruning from RHS. Frost and root-rot duplicates removed.
- chrysalidocarpus-lutescens: CL1 indoor height is now unknown; stem diameter is a stem fact. R1 pruning from RHS. R3 added Dumb Cane, Butterfly Iris, Heavenly Bamboo, Feather Palm and Dwarf Feather Palm clashes, the "no match" sentence still stood after round 1 and is reworded in round 2. R7 light conflict now includes NC State's full-sun attribute and the RHS position.
- howea-forsteriana: HF1 kentia sun claim rewritten from NC State ("can adapt to sunny locations", "full sun tolerant") and made a light conflict against the RHS; the RHS's "protect from the sun" is its own single-source claim. HF2 native range confirmed (ncsu, rhs); Kew's "Norfolk Is." explained as a region label. R1 pruning from RHS. R2 NC State's slow growth, arching and tough houseplant split out. R3 added Bird of Paradise, Bird of Paradise Flower and Paradise Tree (Bead Tree, Chinaberry) clashes.
- rhapis-excelsa: RE1 division is single-source (ncsu); MBG's rhizome line stays under growth. RE2 segments are one claim, conflict removed. RE3 drought tolerance and slow growth added as confirmed claims. R1 pruning from RHS. R2 "dappled", "may burn in full sun" and "rarely flower" moved to single-source claims. R3 added Heavenly Bamboo, Dumb Cane and Fern Palm clashes. 50 F bring-indoors duplicate removed.
- phoenix-roebelenii: PR1 GBIF species/match (5293153, FUZZY, confidence 92) cited for "Phoenix robellinii". PR2 soil confirmed (ncsu, rhs). R1 pruning from RHS. R2 summary trimmed; slow growth, grey-green and spines are NC State claims. R7 light conflict added (NC State full sun and partial shade; RHS full sun or partial shade).
- livistona-chinensis: R4 hardiness kept to the RHS rating; temperature conflict added. R5 and R8 duplicates removed (stout trunk); a duplicate of the container fact remained after round 1 and is removed in round 2.

## Fix round 2

Fixes for RECHECK.md (MM3 wrong, five partial fixes, 4 Important and 8 Minor new findings). No pet-safety value changed. validate.py (10/10 valid), copycheck.py and copycheck.py --n 7 (0 runs each) are clean. The table and conflicts list above were rebuilt from the JSON, and four Fix round 1 statements were corrected in place (Horsehead URL, MM3, the Madagascar sentence, livistona seasonal care).

All three ferns (N8): the fern warning now says horticultural oil "can be tolerated" (UMD's wording) in all six scale and mealybug actions. Under the new name-word ruling, "fern" (head noun) now records the toxic Asparagus Fern entry in davallia, cyrtomium and microsorum.

- davallia-fejeensis: N2 Horsehead Philodendron URL fixed to /horsehead-philodendron (fetched, 200) and named Philodendron bipennifolium. N4 mature_size_indoors entry dropped (ranges overlap, no real conflict). N6 MBG removed from the "moist but well drained" claim (ncsu, rhs). "ball" and "foot" are modifier-only, so no clash note.
- microsorum-musifolium: MM3/N1 ideal_c back to 16-24 (NC State's 60-75 F); UMD's 21-27 stays its own summary claim; conflict text and report line corrected.
- cyrtomium-falcatum: N6 frost-damaged-frond action split (shared claim, RHS spring timing as its own claim). Fish tail clash (modifier-only) removed; Oregon holly kept.
- chamaedorea-elegans: N4 both humidity claims marked conflicting. N6 fertilising split (shared monthly feed, RHS liquid fertiliser as its own claim). Good luck clashes (Oxalis, Snake Plant) removed as modifier-only. Confidence reason updated.
- chamaedorea-seifrizii: N7 overwintering advice moved to seasonal_care (once); container claim now just large containers. Confidence reason updated (pruning).
- chrysalidocarpus-lutescens: R3/N5 "feather" now records the toxic Asparagus densiflorus entries and Feather Geranium before the non-toxic Feather Palm entries; the Madagascar sentence reworded (no entry is named "Madagascar palm"). N9 "unfiltered midday sun" replaced with wording MBG supports. N11 reason updated.
- howea-forsteriana: N3 light[1] deleted (light[0] and its conflict carry the RHS view). N4 native_range conflict entry dropped; Kew's "Norfolk Is." label is its own single-source claim. N5 Poinciana (toxic to horses too) added to the paradise clash. N10 "leathery" (ncsu) and "narrow segments" (rhs) restored; the arching repeat removed. N11 reason updated.
- rhapis-excelsa: RE2/N6 MBG's 18-inch leaf stalks split into their own claim. N5 "peace" now also records Mauna Loa Peace Lily and Peace Begonia. "lady" and "ground" are modifier-only, not recorded. N11 reason updated.
- phoenix-roebelenii: N10 spines repeat removed from leaves. N11 reason corrected (GBIF resolves the ASPCA spelling) and updated for light, temperature and pruning.
- livistona-chinensis: N7 summering outdoors now once, in seasonal_care; container and temperature copies reduced. "Chinese" clash (Chinese Evergreen) removed as modifier-only.
