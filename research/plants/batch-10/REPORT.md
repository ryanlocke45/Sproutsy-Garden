# Batch 10 report (ferns and palms)

All sources accessed 2026-12-05. Claim counts are by basis (confirmed / single-source / conflicting / estimated / unknown), counted from the JSON.
Every record cites WFO, GBIF, Kew's WCVP rows (via GBIF), UMD's general houseplant pages and the ASPCA. No Penn State or UF page exists for any of these plants (guessed URLs returned 404 or an unrelated palms page). UMD's spider-mite page returns 403, so it is not cited; spider mite signs and control are `unknown` everywhere.

| Plant | Plant-care sources | Confirmed | Single | Conflicting | Estimated | Unknown | Confidence | ASPCA (match) |
|---|---|---|---|---|---|---|---|---|
| davallia-fejeensis | NC State, MBG, RHS (two RHS pages) | 14 | 37 | 3 | 0 | 5 | medium | non-toxic x3 (species) |
| microsorum-musifolium | NC State, MBG, RHS (bare page) | 13 | 38 | 4 | 2 | 9 | medium | not-listed x3 (none) |
| cyrtomium-falcatum | NC State, MBG, RHS | 16 | 40 | 3 | 0 | 10 | medium | non-toxic x3 (species) |
| chamaedorea-elegans | NC State, MBG, RHS | 13 | 37 | 6 | 0 | 10 | medium | non-toxic x3 (species) |
| chrysalidocarpus-lutescens | NC State, MBG (under Dypsis), RHS | 18 | 40 | 2 | 1 | 10 | medium | non-toxic x3 (species, filed under Dypsis lutescens) |
| howea-forsteriana | NC State, RHS | 9 | 44 | 5 | 0 | 14 | medium | non-toxic x3 (species) |
| rhapis-excelsa | NC State, MBG, RHS | 18 | 39 | 4 | 1 | 15 | medium | non-toxic x3 (species, filed under synonym R. flabelliformis) |
| chamaedorea-seifrizii | NC State, MBG, RHS | 16 | 40 | 3 | 0 | 13 | medium | not-stated x3 (related-species: C. elegans entries) |
| phoenix-roebelenii | NC State, RHS | 7 | 43 | 2 | 0 | 7 | medium | non-toxic x3 (species, misspelled entry; judgment call) |
| livistona-chinensis | RHS only | 0 | 31 | 1 | 0 | 6 | low | not-listed x3 (none) |

## Conflicts recorded (field names)
- davallia-fejeensis: safety.aspca, taxonomy.scientific_name (the RHS accepts Davallia solida var. fejeensis; family Davalliaceae vs NC State's Polypodiaceae), identification.native_range, growing_conditions.light, humidity, temperature, identification.mature_size_indoors.
- microsorum-musifolium: safety.aspca, native_range, leaves (netted veins vs scaly texture), mature_size_indoors, light, temperature, taxonomy.name_status (RHS says "Unresolved").
- cyrtomium-falcatum: safety.aspca (toxic Ilex hollies), taxonomy.family (Polypodiaceae vs Dryopteridaceae), native_range (MBG's text contradicts its own summary line), leaves, mature_size_indoors, temperature.
- chamaedorea-elegans: safety.aspca, common_names, leaves, mature_size_indoors, native_range, light, soil, watering approach, humidity.
- chamaedorea-seifrizii: safety.aspca, common_names, mature_size_indoors, native_range, light.
- chrysalidocarpus-lutescens: taxonomy.scientific_name, taxonomy.synonyms (RHS's "Areca lutescens"), safety.aspca, light, flowers (fruit colour).
- howea-forsteriana: safety.aspca, leaves, native_range ("Norfolk Is." in Kew vs Lord Howe Island), light, fertilising.
- rhapis-excelsa: safety.aspca, leaves (segment counts), flowers (spring vs summer), mature_size_indoors, light, temperature.
- phoenix-roebelenii: safety.aspca, flowers (fruit colour), mature_size_indoors.
- livistona-chinensis: safety.aspca, native_range (Vietnam native per RHS, introduced per Kew), taxonomy.synonyms (Latania borbonica).

## Anything odd
- **Phoenix "robellinii".** The ASPCA's only entry is spelled "Phoenix robellinii", which is not a name in WFO or GBIF (WFO lists roebelenii among its nearest candidates). It was treated as a species match because its common names (pygmy date palm, Robellini palm) are this palm's. This is a judgment call, stated in the record's confidence reason and conflicts.
- **"Palm" and the sago palm.** Every palm record lists the toxic Sago Palm and Cycads (cycasin) in its safety.aspca conflicts entry, toxic ones first, with signs and animals. Phoenix roebelenii's NC State page lists Cycas revoluta as a look-alike; that is recorded in look_alikes with the ASPCA's toxic finding.
- **"Bamboo palm" is four plants.** NC State, MBG or the RHS use it for Chrysalidocarpus lutescens, Chamaedorea seifrizii, Rhapis excelsa and Chamaedorea elegans. The ASPCA's Bamboo Palm entry is Chamaedorea elegans and is not carried over to the others. NC State also gives "parlor palm" and "reed palm" for C. seifrizii, while the ASPCA entries with those names are C. elegans. C. seifrizii therefore has a related-species match, and all three animals are not-stated.
- **Chrysalidocarpus naming.** WFO accepts Chrysalidocarpus lutescens; GBIF accepts Dypsis lutescens. GBIF's Kew distribution rows exist only under the synonym key 2735936, so gbif_key is 2735936 and 2735935 is cited too. The ASPCA files the plant under Dypsis lutescens. The RHS lists "Areca lutescens" as a synonym, but WFO places that name under Hyophorbe indica, so it is not recorded as a synonym.
- **Rhapis.** The ASPCA entries are filed under the synonym Rhapis flabelliformis (one misspelled "flabelliformus") and give the family Araceae in error. The same Araceae error is on the ASPCA's Neanthe Bella Palm (C. elegans) entry. NC State spells "Broadleaf" as "Braodleaf".
- **Cyrtomium holly.** "Holly fern" and "Japanese holly" clash with the ASPCA's toxic Ilex hollies (saponins). The ASPCA's Giant Holly Fern is a different fern. Family differs: WFO, GBIF, MBG and RHS say Dryopteridaceae; NC State and the ASPCA say Polypodiaceae. MBG's Cyrtomium text names India, southern Africa and Hawaii, contradicting its own summary line.
- **Microsorum** has no ASPCA entry; NC State's non-toxic tag is noted in a conflicts entry only.
- **Livistona** has no NC State page (404), no MBG page, and no ASPCA entry; every care fact is single-source from the RHS or UMD, hence low confidence.
- **Minimum temperature.** minimum_c is 16 for all ten (the low end of UMD's general foliage-plant night range, the highest minimum any cited page gives); ideal_c is UMD's 21 to 27 C day range. Plant pages' own minima (10 to 15 C) and outdoor hardiness ratings are reported in the temperature summary, hardiness field and conflicts.
- **Fern scale advice.** UMD's scale page says ferns are sensitive to many spray ingredients, though horticultural oil is tolerated if the plant is kept shaded while it dries. That warning sits inside the scale action claim of all three ferns.
- **Phoenix roebelenii** has sharp spines; they are recorded in safety.people, worded as NC State words them.
