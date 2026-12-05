# Batch 12 report (succulents and cacti, ten records)

All ten records pass `validate.py`, `copycheck.py` (10 words) and `copycheck.py --n 7`. No other batch or tool was touched; nothing was committed. Sources were fetched with the repository's own tools and direct WFO/GBIF API calls; no MCP web tool was used. Missouri Botanical Garden has pages only for agave and euphorbia (its search returned 0 results for the rest); Penn State and UF IFAS have no page for any of these plants; NC State has no page for Aeonium arboreum (404).

Claim counts by basis (confirmed / single-source / conflicting / estimated / unknown; total):

| Record | Conf | Single | Confl | Est | Unk | Total | Confidence | ASPCA match; dogs / cats / horses |
|---|---|---|---|---|---|---|---|---|
| kalanchoe-tomentosa | 9 | 45 | 4 | 1 | 10 | 69 | medium | genus; toxic / toxic / toxic |
| kalanchoe-daigremontiana | 9 | 36 | 4 | 0 | 11 | 60 | medium | genus; toxic / toxic / toxic |
| sedum-morganianum | 12 | 40 | 3 | 0 | 13 | 68 | medium | species; non-toxic x3 |
| portulacaria-afra | 1 | 20 | 0 | 0 | 11 | 32 | low | none; not-listed x3 |
| senecio-radicans | 11 | 37 | 3 | 0 | 10 | 61 | medium | genus; toxic x3 |
| graptopetalum-paraguayense | 8 | 27 | 4 | 0 | 12 | 51 | medium | species; non-toxic x3 |
| aeonium-arboreum | 1 | 45 | 1 | 0 | 14 | 61 | low | none; not-listed x3 |
| agave-americana | 16 | 27 | 1 | 0 | 10 | 54 | medium | none; not-listed x3 |
| lithops (genus) | 2 | 30 | 0 | 0 | 12 | 44 | low | related-species; not-stated x3 |
| euphorbia-milii | 21 | 39 | 2 | 0 | 11 | 73 | medium | related-species; toxic x3 |

## Per plant

**kalanchoe-tomentosa.** Sources: WFO, GBIF, Kew (via GBIF), NC State (species and Kalanchoe genus pages), RHS (species, plus cultivar pages), UMD (mealybugs, scale, root rot, potting), ASPCA (Kalanchoe spp genus and the four K. tubiflora entries). Conflicts: ASPCA genus carry-over; panda plant and cactus clashes; "velvet leaf kalanchoe" also names K. beharensis in NC State; Bryophyllum triangulare placed under K. tomentosa by WFO and NC State but under Kalanchoe integra by GBIF; size, light. Odd: the ASPCA genus entry lists only dogs and cats; horses are toxic only through the related-species Chandelier Plant entry.

**kalanchoe-daigremontiana.** Sources as above (NC State under Bryophyllum daigremontianum and Kalanchoe). Conflicts: ASPCA carry-over; "mother of thousands" is the ASPCA's name for the non-toxic piggy back plant (Tolmiea), while its toxic Kalanchoe entries use "mother of millions" and "devil's backbone"; NC State and RHS size. Odd: GBIF treats K. tubiflora as a synonym of K. delagoensis.

**sedum-morganianum.** Sources: WFO, GBIF, Kew, NC State, RHS (species and two cultivar pages), UMD, ASPCA Burro's Tail (species entry). Conflicts: size (NC State against RHS); the look-alike jade plant is toxic; stonecrop, horse's tail and other "tail" clashes (Foxtail and the Anthurium tail-flower entries are toxic). Odd: two RHS cultivar pages returned empty text and were not used for claims.

**portulacaria-afra.** Sources: WFO, GBIF, Kew, RHS (species and two cultivar pages), UMD. Only one publisher has a species page, so one confirmed claim (soil, with UMD). Conflicts: no ASPCA entry; purslane clash (Portulaca oleracea is toxic); light (RHS cultivation note against its position field). Odd: GBIF lists Portulaca afra as a synonym, but WFO places it under Talinum afrum, so it is left out of the synonyms (a Portulaca name could lead to toxic purslane).

**senecio-radicans.** Name rests on the provisional ruling: WFO accepts Senecio radicans, GBIF accepts Curio radicans; Curio radicans is the first synonym and `name_check` is `conflict`. Sources: WFO (four names), GBIF, Kew, NC State, RHS, UMD, ASPCA (Golden Ragwort, Groundsel, Ragwort). Conflicts: genus carry-over (the ASPCA entries describe ragwort and groundsel poisoning in pasture and hay); banana, berry and vine clashes; light; flowering time; stem length. Odd: the Golden Ragwort entry gives only a horse liver-disease sentence, while Groundsel and Ragwort have identical long text, so the signs claim cites those two and the Golden Ragwort sentence is a separate claim.

**graptopetalum-paraguayense.** Sources: WFO (five names), GBIF, Kew, NC State, RHS, UMD, ASPCA (Ghost Plant and Mother of Pearl). Species match through the synonym Sedum weinbergii (WFO and GBIF agree). Conflicts: flower colour and season; size; minimum temperature (NC State -9 C with protection against RHS H2); clash note for mother of millions (toxic), Pink Pearl (toxic) and Pearl Plant. Odd: the ASPCA spells the synonym "Secum weinbergii" in its Mother of Pearl entry, which has no horses line; and GBIF attaches the synonyms to the subspecies key 7334732 under the accepted species 7334731.

**aeonium-arboreum.** Only the RHS has a species page, and NC State's species page is a 404, so its Aeonium genus page (which lists A. arboreum as a typical member) supplies labelled genus-level claims, each single-source. Sources: WFO, GBIF, Kew, RHS, NC State genus page, UMD, ASPCA (pages cited for the clash words "rose", "houseleek" and "aeonium"; none is this plant). No ASPCA entry, so not-listed. Conflicts: winter watering (RHS: none when dormant; NC State: just enough); minimum temperature. Odd: the catalogue name "tree aeonium" does not appear on any page read, so it is not listed as a common name.

**agave-americana.** Sources: WFO, GBIF, Kew, NC State, MBG, RHS, UMD. No ASPCA entry under Agave, century plant or maguey, so not-listed. The RHS says dogs and cats are harmful if eaten; NC State and MBG describe a sap that irritates people (calcium oxalate crystals, contact dermatitis). These go in `safety.people` and in the `safety.aspca` conflict, not in the pet fields. Conflicts: sizes differ (NC State, MBG and RHS); minimum temperature. Odd: "American aloe" is an Agave, but the ASPCA's Aloe entries are all toxic; the synonym Aloe americana (GBIF and WFO both accept it) could lead there, so the note is in the conflict.

**lithops (genus record).** Says so in the summary and in `research_confidence`. Sources: WFO, GBIF, Kew, NC State genus page, UMD, ASPCA Living Stones. The RHS has only individual species pages and MBG none, so neither is cited. The ASPCA's "Living Stones" entry names Lithops naureeniae, one species; match is related-species and the non-toxic result is not carried over, so every animal is not-stated. Odd: that entry also lists "Kiawe, Mesquite" as other names, which belong to other plants. NC State's watering text gives a fortnightly rhythm in the growing period; it is deliberately left out of the record (no schedules), and only the seasonal pattern is kept.

**euphorbia-milii.** Sources: WFO, GBIF, Kew, NC State, MBG, RHS, UMD, ASPCA (Pencil Cactus and Poinsettia). Related-species match: toxic carried over to dogs, cats and horses; clinical signs and the principle (irritant sap) come from those two entries and the text says so. NC State and MBG poison text, and the RHS irritant note, are in `safety.people`. Conflicts: ASPCA carry-over (NC State's "problem for" tags and the RHS "harmful if eaten" are noted but change no value); leaf description (NC State "not succulent", MBG "fleshy"); cold limit against the RHS rating. minimum_c is 10 (RHS H1B) as the highest minimum. Odd: GBIF and WFO both list Euphorbia splendens as a separate accepted species, though many sources use it for this plant, so it is not a synonym.

## Rulings applied

- ideal_c taken from the plant's own page when it gives a range: only lithops (18 to 27 C, NC State). All others are null, because no page about the plant gives a range and UMD's general pages do not apply to succulents.
- minimum_c is the highest minimum any cited page implies; RHS bands are read at the top (H1B 15, H1C 10, H2 5), see the corrections below.
- Clash notes follow the corrected ruling: head nouns and words that name a plant on their own; generic words (plant, tree, bush, shrub, flower, vine) and modifiers are not searched.
- UMD's general watering, humidity and finger-test pages are not cited for any record; UMD is used only for mealybugs, scale, root rot and the succulent soil note.

## Corrections before the check

- **RHS bands read at the top.** minimum_c is now 10 for aeonium-arboreum, sedum-morganianum and senecio-radicans (H1C); 5 for agave-americana and graptopetalum-paraguayense (H2); 15 for euphorbia-milii and portulacaria-afra (H1B). The temperature summaries, hardiness claims and minimum_c conflicts entries were reworded to match. The kalanchoes stay at 16 and 18 (NC State's preferred ranges are higher than the H1B top of 15), and lithops stays at 4.4 (NC State only).
- **Clash words.** Removed the generic-word clashes: "tree" (aeonium), "bush" (portulacaria), "vine" (senecio), and earlier the modifier-only ones. Added the "tail" clashes to sedum-morganianum (head noun of burro's, horse's, donkey's and lamb's tail), alongside horse's tail (Field Horsetail, Scouring Rush). "Rose" is kept for aeonium (Irish rose). "Plant" is not searched anywhere.
- **Lithops watering.** The fortnightly rhythm stays out; only the seasonal pattern is recorded.
- All three tool checks re-run clean on batch-12/*.json (validate 10/10; copycheck 0 runs at 10 and at 7 words). Nothing committed.
