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
| callisia-repens | ASPCA 5, GBIF 4, Kew, NC State, RHS, UMD 8, WFO 4 | 12 | 47 | 2 | 2 | 13 | 4 | medium |
| cissus-alata | ASPCA 10, GBIF 4, Kew, MBG, NC State, RHS 2, UMD 11, WFO 4 | 27 | 43 | 3 | 2 | 10 | 6 | medium |
| musa-acuminata | ASPCA 6, GBIF 2, Kew, MBG, NC State, RHS 2, UMD 9, WFO | 27 | 40 | 3 | 1 | 9 | 6 | medium |
| oxalis-triangularis | ASPCA 8, GBIF 2, Kew, MBG, NC State, RHS 2, UMD 8, WFO 2 | 15 | 45 | 1 | 1 | 10 | 3 | medium |
| pilea-cadierei | ASPCA 5, GBIF 2, Kew, MBG, NC State, PSU, RHS, UMD 11, WFO | 23 | 43 | 2 | 2 | 14 | 4 | medium |
| pilea-involucrata | ASPCA 2, GBIF 6, MBG, NC State, PSU, RHS 2, UMD 9, WFO 4 | 24 | 38 | 1 | 2 | 10 | 4 | low |
| plectranthus-verticillatus | ASPCA 10, GBIF 5, Kew, RHS 2, UF, UMD 9, WFO 5 | 2 | 54 | 1 | 1 | 9 | 4 | low |
| soleirolia-soleirolii | ASPCA 14, GBIF 3, Kew, MBG, NC State, RHS, UMD 8, WFO 3 | 19 | 38 | 3 | 2 | 11 | 7 | medium |
| strelitzia-nicolai | ASPCA 7, GBIF 3, Kew, NC State, RHS, UF, UMD 10, WFO 3 | 15 | 53 | 6 | 1 | 6 | 8 | medium |
| strelitzia-reginae | ASPCA 7, GBIF 2, Kew, MBG, NC State, RHS 2, UF, UMD 10, WFO 2 | 30 | 49 | 3 | 1 | 9 | 5 | medium |

(The ASPCA count includes entries cited only in a conflict. UMD counts are general shared pages.)

## Per plant: conflicts and oddities

- **strelitzia-reginae**: ASPCA species match, toxic. minimum_c 13. "Bird of paradise" also names Caesalpinia in the ASPCA list; recorded in the safety.aspca conflict.
- **strelitzia-nicolai**: ASPCA related-species match; the toxic result carries over from the S. reginae entries (conflicts entry), plus the Caesalpinia name clash. Synonyms Strelitzia quensonii and Strelitzia alba subsp. nicolai. minimum_c 18, ideal 18 to 29 C.
- **musa-acuminata**: ASPCA species match (Banana, Edible Banana, Musa Paradisiaca), non-toxic. Musa x paradisiaca is its own species in GBIF, so it is a conflicts entry and not a synonym. "Plantain" clashes with the ASPCA's Hosta entries. Eating is mentioned only under safety.people, as the sources state it. minimum_c 16 and ideal 21 to 27 C are UMD's general foliage range, not species figures.
- **cissus-alata**: ASPCA species match through "Grape Ivy (Cissus rhombifolia)", non-toxic. Cissus rhombifolia Vahl is the only synonym; the Rhoicissus names and Cissus rhomboidea could not be verified and are conflicts entries, as are the toxic ivy name clashes. minimum_c 10, ideal null.
- **plectranthus-verticillatus**: low confidence. ASPCA related-species match, toxic to dogs, cats and horses, carried over from the four ASPCA Coleus entries (Coleus, Bread and Butter Plant, Indian Borage, Spanish Thyme: "Coleus ampoinicus", i.e. Coleus amboinicus, formerly Plectranthus amboinicus); principle (essential oils) and signs are labelled as taken from those entries. The non-toxic Plectranthus entries (Swedish Ivy, White Edged Swedish Ivy, Prostrate Coleus, Candle Plant) are for other species and do not override it. P. australis is a misapplied name; UF facts are single-source with a doubt conflict. No NC State page (404). minimum_c 16, ideal 21 to 27 C (UMD general).
- **callisia-repens**: ASPCA has no entry (match "none", all "not-listed"), which is not the same as safe. toxic_principles is unknown; NC State's calcium oxalate principle, its human signs (safety.people) and its pet remarks are in the safety.aspca conflict or safety.people. The "inch plant" name clashes with Tradescantia. Synonyms Hapalanthus repens, Tradescantia repens and Tradescantia callisia are each placed under the species by WFO and GBIF. minimum_c 16, ideal 16 to 27 C.
- **oxalis-triangularis**: ASPCA genus match (Shamrock Plant, Good Luck Plant: Oxalis spp.), toxic carried over with a conflict; the clinical signs are labelled as genus-level. Dormancy is described in seasonal_care only as the sources describe it, with no schedule. Name clashes with Cordyline, Sansevieria (Golden Birds Nest, Snake Plant), Chamaedorea and Rumex. Synonym Oxalis regnellii. minimum_c 16 (UMD general).
- **pilea-cadierei**: ASPCA species match, filed under the misspelling "Pilea cadieri" (Aluminum Plant, Watermelon Pilea), non-toxic. minimum_c 13 and ideal 18 to 24 C come from Penn State's Pilea genus-level range.
- **pilea-involucrata**: low confidence. gbif_key null and name_check "conflict": GBIF 7698424 (Pilea involucrata) is a synonym of Pilea ovalis (5669908), which WFO accepts separately; the RHS name status is "Unresolved"; ruling is provisional. Synonyms Urtica involucrata Sims and Pilea pubescens var. involucrata (WFO and NC State; GBIF places both under P. ovalis). ASPCA species match through Friendship Plant and Panamiga, non-toxic. minimum_c 15 (RHS H1A), ideal 18 to 24 C.
- **soleirolia-soleirolii**: ASPCA species match (Paddys Wig), non-toxic for dogs, cats and horses. Synonym Helxine soleirolii (WFO and GBIF agree); "Soleirolia green" (RHS) is in neither WFO nor GBIF and is a conflicts entry. Name clashes in one safety.aspca conflict, toxic first: Chandelier Plant (Kalanchoe tubiflora, toxic to dogs, cats and horses), Mother of Millions, Devil's Backbone, Mother-In-Law Plant and Kalanchoe spp. (toxic to dogs and cats); then Baby's Tears (Hypoestes, mild vomiting and diarrhoea), Purple Baby Tears, Irish and Japanese Moss (Selaginella), Friendship Plant (Pilea) and Mother of Thousands (Tolmiea), all non-toxic. Temperature from MBG alone (day 60 to 65 F, night 50 to 55 F): ideal 16 to 18 C, minimum_c 10. Flower colour and timing differ between sources (conflict). No indoor size, feeding or repotting source.

## Main concerns

1. Plectranthus: toxic to dogs, cats and horses by related-species carry-over from Coleus amboinicus (formerly Plectranthus amboinicus); no entry exists for P. verticillatus itself.
2. Pilea involucrata: provisional name ruling (GBIF treats the name as a synonym of Pilea ovalis), no GBIF key, low confidence.
3. Callisia repens: ASPCA not listed, but NC State states calcium oxalate toxicity (recorded in conflicts and safety.people, not in the pet fields).
4. Oxalis and S. nicolai carry toxic results over from genus or related-species level.
5. minimum_c for musa, oxalis, pilea-cadierei and pilea-involucrata comes from general UMD or Penn State figures, not species pages.
6. ASPCA files Pilea cadierei under the misspelling "Pilea cadieri".

## Source gaps

- No NC State page for plectranthus-verticillatus. No UF or Penn State species pages except where listed in the table (UF for the two Strelitzia and Plectranthus; Penn State for the two Pilea, genus-level).
- RHS pages for several records give names and genus text only. Several records rest on UMD's general houseplant pages for fertiliser, container, repotting and low-light advice, labelled as general.

## Fix round 1

Source: batch-08/VERIFICATION.md (1 Critical, 8 Important, 27 Minor). All ten records were rebuilt; validate, copycheck and `copycheck --n 7` were re-run over batch-08/*.json (10/10 valid, 0 runs, 0 runs). The per-plant table above was recomputed after the fixes. The two new pages fetched for the fixes (GBIF 5669805 and WFO Pilea ovalis) and the Coleus, Candle Plant and Pilea ovalis lookups all went through tools/ scripts.

Critical and recurring items:

- **PV1 (Critical)**: plectranthus-verticillatus is now match related-species, dogs, cats and horses toxic. Sources are the four ASPCA Coleus entries plus the three non-toxic Plectranthus entries. Each listed_as entry says which plant it is. toxic_principles (essential oils) and clinical_signs are single-source and say they come from the Coleus amboinicus entries. conflicts[0] is rewritten: it states what the ASPCA lists, the GBIF and WFO evidence for Plectranthus amboinicus being a synonym of Coleus amboinicus, that the non-toxic entries for other Plectranthus species (Swedish Ivy, Prostrate Coleus, Candle Plant) cannot override it, and WFO and GBIF pages for Candle Plant. Confidence reason updated.
- **R1** (bundled `confirmed` claims): split into one claim per publisher fact in callisia (summary, flowers, native range), cissus (fertilising, light, stems), musa (summary), oxalis (pests, native range), pilea-cadierei (leaf-spot causes), pilea-involucrata ('Moon Valley' description), plectranthus (propagation), soleirolia (seasonal care, stems), strelitzia-nicolai (hardiness, light). Where figures differ (cissus feeding, nicolai hardiness and light) the claim is `conflicting` with a conflicts entry.
- **R2** ("generally pest-free/disease-free" recorded as a conflict): removed the conflicts entries and the `conflicting` claims in callisia, cissus, musa, oxalis, pilea-cadierei, pilea-involucrata, plectranthus and soleirolia. Each now has a `confirmed` or `single-source` low-risk claim, and the pests and diseases named by other pages stay as their own entries.
- **R3**: callisia toxic_principles is `unknown`, and NC State's calcium oxalate principle and its pet remarks are in the safety.aspca conflict. Oxalis toxic_principles is `single-source` from the two ASPCA genus entries and says so; NC State's principle moved to safety.people. Strelitzia reginae toxic_principles is `single-source` from the two ASPCA entries; NC State's principle is in safety.people and its pet line is in conflicts[0].
- **R4**: light conflicts (or `conflicting` light claims) added for callisia, cissus, pilea-cadierei, soleirolia and strelitzia-nicolai.
- **R5**: inferred remedies are now `estimated` with reasoning (callisia scorch, cissus leaf drop, pilea-cadierei leggy growth, soleirolia scorch). Callisia's pruning-as-remedy line is removed.
- **R6**: duplicate facts removed (callisia and pilea-cadierei root rot under overwatering signs; cissus seasonal care; musa repeated pests; oxalis dormancy now only in seasonal_care, with its pruning[1] and "leaves die back" entries removed; soleirolia's frost disorder).
- **R7**: listed_as entries are marked as another species or genus entry (strelitzia-nicolai, oxalis, plectranthus).
- **R8**: added Laurel/Mountain Ivy (toxic, with horses), Spider Ivy and Ivy Peperomia to cissus; Chandelier Plant (with horses) and Hardy Baby Tears (dogs and cats only) to soleirolia; Golden Birds Nest (with horses) to oxalis.
- **R9**: "poorly drained mix" removed from the UMD root-rot claims (musa, oxalis, pilea-involucrata, soleirolia, strelitzia-nicolai); the text now says what UMD says (soil fungi, avoid excess water).

Per-record items:

- **CR1**: callisia humidity and check_before_watering are `unknown`, and the text says UMD excludes succulents, which NC State calls this plant. **CR2**: native range now says Peru, Bolivia, Paraguay and northern Argentina, and Mississippi is added as a Kew claim. **CR3**: the leaf-length conflict is removed; NC State's 1 to 3 in attribute is its own claim.
- **CA1**: "sold mostly as Cissus rhombifolia" removed; replaced with "also known as" (NC State, MBG). **CA2**: conflicts[1] corrected (species page lists Cissus rhomboidea; the 'Ellen Danica' page lists Rhoicissus rhomboidea 'Ellen Danica'); rhs-ed is used only for single-source claims about that cultivar. **CA3**: the WFO source title now says the plain match is null and gives the two candidates.
- **MA1**: all four MBG overwintering options are listed. **OT1**: the Alsike Clover remark and source are removed (not a name clash).
- **PC1**: leaves say "elliptic to obovate", as NC State and MBG do, with Penn State's "elliptic" as its own claim. **PC2**: MBG's stem rot is its own entry.
- **PI1**: conflicts[0] rewritten with GBIF 7698424 and 5669908 (and 5669805, WFO Pilea ovalis); `gbif_key` stays null, `name_check` stays "conflict", Pilea ovalis is not a synonym. tools/name-decisions.tsv was not touched. **PI2**: Urtica involucrata and Pilea pubescens var. involucrata are both synonyms (WFO and NC State), with the GBIF placement stated. **PI3**: Penn State's 'Moon Valley' note is split: it files the plant as Pilea mollis and quotes MBG's own sentence about trade labelling. **PI4**: the RHS 'Moon Valley' powdery mildew and propagation lines are added to the cultivar claims.
- **PV2**: minimum_c 16, ideal_c 21 to 27 (UMD general), with UF and RHS as short-term tolerance in the conflict. **PV3**: "baskets" removed from the summary (it is UF's, and stays in growth_habit). **PV4**: the light conflict is removed; the RHS and UF advice are separate claims, and UF's "moderate light year-round" is added.
- **SS1**: the low-light cause is `single-source` (UMD), with MBG's "thrives in low light" as its own claim. **SS2**: both MBG figures are given. **SS3**: NC State's stinging hairs are added. **SS4**: the weed-regrowth line is removed from propagation (it stays in growth_habit). **SS5**: scorch cause is direct sun only.
- **SN1**: the RHS is added to the scale, mealybug and mite claims, with a `confirmed` low-disease claim. **SN2**: the UMD temperature line moved to temperature.summary.
- **SR1**: low pest and disease risk and drought tolerance claims added. **SR2**: NC State's pet line is in conflicts[0].

Not changed, because: the verifier's cissus remark that the RHS species page gives "Full sun, Partial shade" is kept as a `conflicting` claim rather than being dropped (quote: "## Position  Full sun, Partial shade"). Nothing else was refused.

Notes on the fix round:

- The shared helper file in the scratchpad was overwritten by another process during this round, so the builder sources were copied to a private folder and the helper rebuilt from the earlier copy; the output records were regenerated from there and re-validated.
- Not counted in the verifier's list, for the owner: Tradescantia fluminensis and Gibasis geniculata were not checked for a Callisia synonym, as the verifier noted.

## Fix round 2

Source: batch-08/RECHECK.md (3 partial fixes, 13 new findings). All ten records were rebuilt from the helper copy in the scratchpad; validate (10/10 valid), copycheck (0 runs) and `copycheck --n 7` (0 runs) were re-run over batch-08/*.json, and the per-plant table above was recomputed. last_verified is now 2026-12-05 in every record.

- **N1** (cissus): the poor-growth-in-low-light cause is `single-source` (UMD); NC State's heavy-shade tolerance is its own claim beside it.
- **N2** (strelitzia-nicolai): slow flowering is one `confirmed` claim (NC State, RHS); the RHS condition (enough light and feed) is its own claim.
- **N3** (callisia): leaf length stays `confirmed`; NC State's width is its own claim. Also split the "evergreen" bundle: the RHS alone says evergreen.
- **N4** (pilea-involucrata): pinching as a remedy for leggy growth is `estimated`, with reasoning, as in pilea-cadierei.
- **N5** (strelitzia-reginae): drought tolerance is one `confirmed` claim (MBG, UF); MBG's "very little water once established" is a separate single-source detail.
- **N6** (cissus): conflicts[0] now says Ivy Peperomia is non-toxic to dogs, cats and horses (Spider Ivy stays dogs and cats).
- **N7** (cissus): the growing-season watering line is labelled as the RHS advice for 'Ellen Danica' (CA2 residue).
- **N8** (callisia): humidity holds NC State's single-source claim (humidity among the challenges it resists, in the page's words) plus the note that UMD's humidity advice excludes succulents.
- **N9**: removed the duplicates. Callisia's container summary line is gone; musa's overwintering options now cross-refer to the watering and pruning entries instead of repeating them; soleirolia's first pest entry is now "Aphids and whiteflies", with scale only in its own entry.
- **N10** (soleirolia): the Devil's Backbone and Mother-In-Law Plant ASPCA entries are now cited sources in conflicts[0].
- **N11** (plectranthus): Candle Plant is in `listed_as` and in `safety.aspca.sources`, like Prostrate Coleus. The values are unchanged.
- **N12**: confidence reasons rewritten from the current claims for callisia, cissus, pilea-cadierei and strelitzia-nicolai. I also updated soleirolia's, for the same reason (its light claim is `conflicting`).
- **N13**: sources first fetched in fix round 1 or 2 now say `accessed` 2026-12-05 (GBIF 5669805 and 7698424, 5669908, WFO Pilea ovalis, the Coleus amboinicus and Candle Plant name lookups, and the Laurel, Spider Ivy, Ivy Peperomia, Golden Birds Nest, Chandelier Plant, Hardy Baby Tears, Devil's Backbone and Mother-In-Law Plant ASPCA entries). Every other source keeps 2026-12-04, and last_verified is 2026-12-05.

Uncounted notes from the re-check:

- UMD's mealybug warnings now sit in the same claim as the remedy (alcohol damages leaves, very hard to control, discard heavily infested plants), and the UMD scale remedy carries its "read the label, not all houseplants tolerate every pesticide" qualification.
- Penn State's aphid, spider mite and scale lines are added to the pilea-cadierei pest claims (now `confirmed`) and to the pilea-involucrata aphid and spider-mite claims.
- This REPORT.md soleirolia line now names the Chandelier Plant entry (dogs, cats and horses).
- Tradescantia fluminensis, Gibasis geniculata and Tradescantia multiflora were checked on WFO and GBIF. None is placed under Callisia repens: WFO and GBIF both accept T. fluminensis (Austrotradescantia placement in WFO) and Gibasis geniculata as their own species, and WFO places T. multiflora under Tripogandra multiflora while GBIF accepts it. No synonym was added, and they stay out of callisia's `taxonomy.synonyms`.
