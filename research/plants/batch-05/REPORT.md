# Batch 05 research report (9 upright-foliage records and 1 flowering record)

Status: DONE_WITH_CONCERNS (all records valid, copycheck clean at 7 and 10 words; concerns below).

Validator output (`python3 -I tools/validate.py batch-05/*.json`):

```
ok   batch-05/alocasia-macrorrhizos.json
ok   batch-05/alocasia-mortfontanensis.json
ok   batch-05/alocasia-zebrina.json
ok   batch-05/anthurium-andraeanum.json
ok   batch-05/anthurium-clarinervium.json
ok   batch-05/caladium-bicolor.json
ok   batch-05/colocasia-esculenta.json
ok   batch-05/ctenanthe-burle-marxii.json
ok   batch-05/fittonia-albivenis.json
ok   batch-05/stromanthe-thalia.json
10/10 records valid
```

`python3 -I tools/copycheck.py batch-05/*.json`: 0 copied run(s) of 10+ words. `python3 -I tools/copycheck.py --n 7 batch-05/*.json`: 0 copied run(s) of 7+ words. Claim counts below were computed from the JSON by script after the last edit.

Every record: last_verified 2026-12-04; provenance human_reviewed false; no watering schedules. Confidence: 3 `low`, 7 `medium`. Only pages fetched with tools/ scripts are cited; WFO is cited by its matching-service URL in every record (all fetched on 2026-12-04), GBIF and Kew by their API URLs. The batch-04 lessons were applied: a claim with a conflicts entry is `conflicting`; `confirmed` claims have two publishers for the exact fact (the helper that builds claims promotes a claim to `confirmed` only when two different publishers are cited, and the combined statements were reviewed by hand); genus-level pages (NC State's Alocasia and Anthurium pages, UF's elephant-ear page) are labelled genus-level and are never the only support for a species fact; NC State's poison symptoms are about people and sit in `safety.people`; pet toxicity comes from the ASPCA only; the RHS "Generally disease-free" line is not treated as a conflict (it agrees with NC State and MBG "no serious disease problems"; root rot from wet soil is a cultural problem); UMD's temperature page is cited only where no species source gives a figure at or above its 16 C low end. minimum_c is the highest minimum any cited page gives, and the lower figures are recorded as conflicts.

## Per-plant table

Claim counts by basis (c = confirmed, s = single-source, x = conflicting, e = estimated, u = unknown). Publishers: ASPCA, NC State, MBG (Missouri Botanical Garden), RHS, UF, UMD (University of Maryland Extension, general pages), Kew (WCVP via GBIF), WFO, GBIF.

| Record | Sources used | c | s | x | e | u | Conflicts | Confidence |
|---|---|---|---|---|---|---|---|---|
| ctenanthe-burle-marxii | ASPCA 2, GBIF 3, Kew, NC State, RHS 4, UMD 8, WFO | 1 | 34 | 1 | 2 | 3 | 4 | low |
| stromanthe-thalia | ASPCA 2, GBIF 2, Kew, MBG, NC State, RHS 2, UF, UMD 8, WFO | 15 | 22 | 4 | 1 | 5 | 7 | medium |
| alocasia-mortfontanensis | ASPCA 2, GBIF 2, NC State, RHS 2, UMD 6, WFO 2 | 12 | 29 | 4 | 1 | 6 | 7 | medium |
| alocasia-macrorrhizos | ASPCA 3, GBIF 3, Kew, MBG, NC State, RHS, UF, UMD 6, WFO | 14 | 32 | 4 | 1 | 3 | 6 | medium |
| alocasia-zebrina | ASPCA 2, GBIF 2, NC State, RHS, UF, UMD 6, WFO | 5 | 33 | 3 | 1 | 5 | 5 | low |
| colocasia-esculenta | ASPCA 6, GBIF 2, Kew, MBG, NC State, RHS, UF, UMD 6, WFO | 12 | 23 | 5 | 1 | 4 | 7 | medium |
| caladium-bicolor | ASPCA 4, GBIF 3, Kew, MBG, NC State, RHS 2, UMD 7, WFO | 15 | 26 | 2 | 1 | 6 | 5 | medium |
| anthurium-andraeanum | ASPCA 5, GBIF 3, Kew, MBG, NC State 2, RHS, UMD 6, WFO | 20 | 35 | 6 | 6 | 3 | 8 | medium |
| anthurium-clarinervium | ASPCA 5, GBIF 2, Kew, NC State, RHS, UMD 8, WFO | 3 | 36 | 0 | 2 | 2 | 2 | low |
| fittonia-albivenis | ASPCA 2, GBIF 2, Kew, MBG 2, NC State, RHS 2, UMD 6, WFO | 24 | 25 | 5 | 2 | 6 | 8 | medium |

(The ASPCA count includes entries cited only in a conflict. The UMD counts are general shared pages. NC State "(genus)" pages are genus-level.)

## Per plant: conflicts and oddities

- **ctenanthe-burle-marxii**: no ASPCA entry for the species or genus, so match "none" and every animal "not-listed" (not the same as safe); the Calathea and Maranta entries are another genus and are not applied. The RHS profile is the only species page (no NC State, MBG, UF or Penn State page). "Never-never plant", the catalogue's common name, belongs to C. oppenheimiana (NC State and RHS), so it is not recorded; GBIF gives "fishbone prayer plant". Synonyms: Calathea stromata (RHS), var. obscura (GBIF); the RHS lists 'Amagris' under this species and under C. oppenheimiana. minimum_c 16 is UMD's general low end; the RHS gives only band H1B. Confidence low.
- **stromanthe-thalia** (sold as S. sanguinea): NC State, MBG and GBIF treat S. sanguinea as a synonym; the RHS keeps it as the correct name. No ASPCA entry (match "none"); NC State's "pet friendly" tag is not an ASPCA finding. Conflicts: light (NC State's attribute list vs its text, MBG and UF), soil pH, the name 'calathea Triostar' and 'prayer plant' against the ASPCA's non-toxic Calathea and Prayer Plant entries, watering (MBG "never dry out" vs UF "allow to dry between waterings", for 'Triostar'), temperature (minimum_c 16, UMD; MBG 10 C, RHS H1B). 'Triostar' is also sold as 'Tristar' and 'Tricolor'.
- **alocasia-mortfontanensis** (sold as "Alocasia amazonica"): name_check "conflict", following the provisional ruling to use Alocasia x mortfontanensis (GBIF accepts it, NC State uses it, the RHS accepts A. x amazonica). ASPCA genus match through "Alocasia (Elephant's Ear)": toxic to dogs, cats and horses. "Elephant's ear" collides with Colocasia, Caladium, Xanthosoma and the ASPCA's Elephant-Ear Begonia. Conflicts: name, size, light, 'Polly' size, temperature (minimum_c 16, NC State 60 F; RHS 15 C). No native range (garden hybrid). The record's WFO id is wfo-0000949596 (Alocasia mortfontanensis André), not the catalogue's wfo-0000839475 (see concern 4).
- **alocasia-macrorrhizos**: ASPCA genus match, toxic to dogs, cats and horses. NC State has no species page, only an entry on its Alocasia genus page. Conflicts: size (MBG 12 to 15 ft, RHS 1.5 to 2.5 m), light (MBG and RHS part shade vs UF full sun and NC State shade), temperature (minimum_c 20 and ideal_c 20 to 25 from NC State's Alocasia genus page; MBG 16 to 18 C; RHS 15 C). Native range: Kew, the RHS and MBG's summary broadly agree, and MBG's text adds that the exact original range is unclear. The RHS and MBG say it is a tropical food crop that is unsafe uncooked; the record reports this under `safety.people`, with no advice to eat it and no cooking steps.
- **alocasia-zebrina**: ASPCA genus match. WFO returns two homonym authorships (Johnson and Hogg, placed; Koch and Veitch, unplaced), GBIF accepts "Veitch ex J.Dix"; recorded as an authorship conflict. The RHS gives the Philippines (single-source); GBIF's only distribution row is an introduced Taiwan record, which is not a native range and is not used in the record. Stem stripes (RHS black and white, NC State white and green) and light (RHS position vs cultivation text) conflict. minimum_c 20 and ideal_c 20 to 25 are NC State's Alocasia genus-page figures (the RHS says keep above 15 C). 'Sarian' is listed as a look-alike hybrid, not as a cultivar. Confidence low.
- **colocasia-esculenta**: ASPCA species match through three entries ("Elephant Ears (Colocasia esculenta)", "Malanga", "Taro (Colocasia esculenta)"); horses toxic through the first only. "Caladium", "malanga", "taro" and "elephant ears" are collisions, recorded as conflicts; UF says the species is invasive in Florida. NC State says no contact dermatitis, the RHS says skin and eye irritant (conflict, safer reading used). minimum_c 21 is the RHS's level to stay evergreen, not a survival limit; MBG stores tubers at 7 C or more. Edibility is reported only as NC State, MBG and the RHS state it (poisonous raw; edible after proper preparation), with no preparation steps (no cooking, drying or steeping) and no advice to eat it. NC State's boiling and neutralisation methods were deliberately left out. Other conflicts: light, soil drainage. The RHS "Generally disease-free" line sits in the no-serious-problems claim with NC State and MBG, not as a conflict.
- **caladium-bicolor**: ASPCA species match through the synonym Caladium hortulanum (NC State "previously known as", MBG "synonymous with", RHS synonym page, GBIF synonym): "Caladium" (dogs, cats, horses), "Elephant Ears (Caladium hortulanum)" and "Taro (Caladium hortulanum)" (dogs and cats). NC State lists "elephant's ears" and "mother-in-law plant" among its names; these are not recorded. The RHS page has names only; UF's caladium page does not name the species and is not cited. Conflicts: light, temperature (minimum_c 16, UMD low end; tubers stored at 7 C or more).
- **anthurium-andraeanum** (group flowering): no ASPCA entry for the species or genus; match "related-species" through five Anthurium scherzeranum entries (Flamingo Flower, Oilcloth Flower, Painter's Pallette, Pigtail Plant, Tail Flower), toxic to dogs, cats (horses through "Flamingo Flower"). "Flamingo flower" and "tail flower" are also this plant's own names. Conflicts: light (NC State's text vs its attribute list; MBG avoid full sun; RHS partial shade), temperature (minimum_c 18, NC State and RHS; MBG 60 F), watering approach, fertilising interval (NC State weekly vs RHS fortnightly), pot shards (MBG) vs UMD's no-gravel advice, MBG's native-range summary (Venezuelan Antilles and Windward Islands) vs its text. UF's Anthurium page is genus-level and ended up uncited.
- **anthurium-clarinervium**: the RHS is the only species page; NC State has a one-line entry on its genus page. Related-species ASPCA match as above. The catalogue name "velvet cardboard anthurium" has no source and is not recorded; GBIF names are non-English. minimum_c 18 is the RHS's winter figure. Confidence low.
- **fittonia-albivenis**: ASPCA species match through the synonym Fittonia verschaffeltii ("Nerve Plant": non-toxic to dogs, cats and horses). The ASPCA's "Mosaic Plant" is Bertolonia mosaica, a different plant that shares the names "mosaic plant", "silver nerve", "jewel plant" and "silver threads"; it is cited only in a conflict. NC State gives a fixed watering frequency; it is not recorded. Conflicts: light (direct sun scorches per NC State and MBG text; NC State attribute list and RHS aspects allow some), humidity (MBG and RHS high; NC State medium, "too high may wither"), indoor size (NC State's figure is for the wild; MBG's summary is smaller), temperature (minimum_c 15, RHS H1A; MBG 13 C), and the reading of withering leaves. The native-range lists differ in coverage only and are one confirmed claim. The RHS adds grey mould. Old names (F. verschaffeltii, F. argyroneura, F. metallica, Adelaster albivenis) are recorded as synonyms.

## Source gaps

- No NC State, MBG or Penn State species page for ctenanthe-burle-marxii or anthurium-clarinervium; none at all from MBG for alocasia-mortfontanensis or alocasia-zebrina; NC State has only genus-page entries for alocasia-macrorrhizos, alocasia-zebrina and anthurium-clarinervium.
- Every Penn State URL tried returned 404, so Penn State is not cited anywhere. UF has species pages only for 'Triostar' stromanthe; its elephant-ear, anthurium and caladium pages are group-level.
- UMD's aphid and spider-mite pages returned HTTP 403, so pest signs and control are `unknown` where no species source gives them.
- No ASPCA entry names ctenanthe-burle-marxii or stromanthe-thalia; for these, and for human toxicity of ctenanthe, stromanthe and fittonia, toxic principles, clinical signs and people's safety have no source.
- Ideal temperature ranges come only from NC State: its species page for anthurium-andraeanum (18 to 27 C) and its Alocasia genus page for alocasia-macrorrhizos and alocasia-zebrina (20 to 25 C); no other record has one. No species source gives a minimum temperature for ctenanthe, stromanthe or caladium.
- No source describes the flowers of alocasia-zebrina, the stems of anthurium-clarinervium, or houseplant size for colocasia-esculenta and caladium-bicolor.

## Concerns

1. **Elephant-ear name collisions touch pet safety**: Alocasia, Colocasia, Caladium, Xanthosoma and the ASPCA's "Elephant-Ear Begonia" share names; "taro", "malanga" and "caladium" also cross genera. The ASPCA's Colocasia entries list "Caladium" as an extra name, and its Caladium entries list "Taro" and "Malanga". Each is a recorded conflict. The app must look up pet safety by scientific name only.
2. **Pet safety is carried over, not named**: alocasia-mortfontanensis, -macrorrhizos and -zebrina (genus entry) and the two anthuriums (A. scherzeranum entries) rely on the toxic carry-over rule. The app must say the ASPCA lists the genus or a related species, not the plant by name.
3. **Not-listed is not safe**: ctenanthe-burle-marxii and stromanthe-thalia have no ASPCA entry. Fittonia's non-toxic result rests on a synonym, Fittonia verschaffeltii.
4. **Alocasia amazonica: the catalogue's WFO id looks wrong for this record, please correct catalogue.json.** The catalogue gives alocasia-mortfontanensis the WFO id wfo-0000839475, which the WFO matching service returns for the name "Alocasia amazonica Reark" (unplaced, a different name). The record's scientific name is Alocasia x mortfontanensis Andre, whose WFO match is wfo-0000949596 ("Alocasia mortfontanensis Andre", also unplaced). The record keeps wfo-0000949596 and cites both WFO result pages in its name conflict. catalogue.json was not edited. The ruling to use A. x mortfontanensis is still provisional, and the RHS accepts A. x amazonica; a botanist should confirm.
5. **WFO matching service**: it answered on 2026-12-04, and every record now cites its WFO matching-service page. The WFO ids and names agree with catalogue.json for nine records; the exception is concern 4. The earlier wording about an unfinished WFO check has been removed from the records and this report.
6. **minimum_c** values are care guidance, not hardiness limits: 20 (alocasia-macrorrhizos and alocasia-zebrina: NC State's Alocasia genus page, 68 to 77 F, with ideal_c 20 to 25; the lower MBG and RHS figures are recorded as conflicts), 16 (ctenanthe, stromanthe, caladium: UMD's general low end; alocasia-mortfontanensis: NC State 60 F), 15 (fittonia: RHS H1A), 18 (both anthuriums), 21 (colocasia: the RHS's level to stay evergreen).
7. **Low-confidence records**: ctenanthe-burle-marxii, alocasia-zebrina and anthurium-clarinervium rest on one species page each and are not ready for the app.
8. **Source oddities**: NC State's Fittonia page gives a fixed watering frequency (left out); NC State's Colocasia page has cooking instructions (left out); MBG's anthurium native-range summary lists islands that its text and NC State call introduced; NC State's attribute lists allow direct sun for several plants whose text says it scorches.
9. **Validator note**: a conflict about a list item must use the exact path (for example health.diseases[0].signs, health.disorders[0].likely_causes).

## Fix round 1

Response to batch-05/VERIFICATION.md (0 Critical, 19 Important, 19 Minor). One line per finding id. Nothing was skipped; the notes say where a fix is partial.

- **R1** fixed: root-rot signs are `single-source` (UMD) in the two anthuriums and fittonia, and the root-rot disease entries of every record are UMD-only for signs and action. What the species pages say (NC State, MBG, the RHS name root rot or rots) sits in a separate `likely_causes` claim with those sources.
- **R2** fixed: macrorrhizos and mortfontanensis hardiness is the USDA zones only (`single-source`; the RHS band H1A is in the temperature summary); mortfontanensis flowers (NC State) and the 'Polly' cultivar (now `conflicting` for size, with a conflicts entry) are split; fittonia seasonal_care, container_and_drainage and disorders[0].action are split into one claim per publisher (the UMD drainage advice moved into check_before_watering, MBG's humidifier advice into its own disorder); anthurium-andraeanum seasonal_care, pests (aphids and whitefly are now two entries) and underwatering signs are split, the humidity signs moved to a new "Brown leaf tips from low humidity" disorder, and underwatering signs use UMD's drought page. Also split the same way, unasked: andraeanum and fittonia hardiness.
- **R3** fixed: NC State's full poison wording, including death (possible death for the hybrid), is in `safety.people` for the three alocasias; the caladium "livestock or pets may die" sentence from NC State is in `safety.toxic_principles` as a pet-safety remark (sources ASPCA and NC State), and no ASPCA value changed.
- **R4** fixed: light is `conflicting`, with a `growing_conditions.light` conflict, in fittonia, anthurium-andraeanum and alocasia-macrorrhizos; scorching is attributed only to the pages that say it.
- **R5** fixed: fittonia and alocasia-macrorrhizos give UMD's fern-scale signs; both anthuriums give fern scale and soft scale.
- **R6** fixed, partly: NC State's pet tags and the RHS pet lines are added to `safety.toxic_principles` (with their source ids) in the alocasias, both anthuriums, colocasia, caladium, fittonia and stromanthe (where it is the NC State "pet friendly" tag). For anthurium-clarinervium only the RHS line is added, because the NC State genus page is not a species statement.
- **R7** fixed: the UMD finger test now says it works for most plants but has exceptions, and, for colocasia, caladium, stromanthe, fittonia and anthurium-clarinervium, that it is only a check on a mix that should stay moist.
- **R8** fixed: the "Rot named for this plant" entries are merged into the root-rot entry (as `likely_causes`) in the alocasias and stromanthe.
- **R9** fixed: every UMD-only pest and root-rot entry now carries the "named by NC State, MBG or the RHS" statement as its own `likely_causes` claim with those ids; macrorrhizos identification.leaves cites the RHS, macrorrhizos disorders[1].action now names only MBG, mortfontanensis stems_and_roots cites the RHS, caladium disorders[1].action cites MBG.
- **R10** fixed: the generic mealybug and scale entries are removed from colocasia and caladium, and scale from ctenanthe. The RHS "generally disease-free" line is added to colocasia's no-serious-problems claim.
- **R11** fixed: colocasia, both anthuriums and fittonia now cite their WFO matching pages (all four ids equal the catalogue's); the sentence about an unfinished live WFO check is gone from the records and from this report.
- **MC1** fixed: alocasia-macrorrhizos minimum_c 20, ideal_c 20 to 25 (NC State genus page 68 to 77 F), with a temperature conflict for MBG's 16 to 18 C and the RHS's 15 C.
- **MC2** fixed: pruning is "the RHS says no pruning is required".
- **MC3** fixed: native_range is `confirmed` (Kew, the RHS, MBG's summary line) and mentions MBG's caveat; the overstated native-range conflict is deleted.
- **MC4** fixed: "ape" is in the safety.aspca and common_names conflicts, with the ASPCA 'Elephant Ears (Caladium hortulanum)' page cited.
- **MC5** fixed: 'Borneo Giant' is reworded and MBG's two spread figures (6 to 8 ft and 6 to 10 ft) are in the size claim and its conflict.
- **MC6** fixed: soil says MBG reports it tolerates wet soil and periodic flooding.
- **MO1** fixed by keeping the record's id, with the reason stated in concern 4: wfo-0000839475 is the WFO id of the different name "Alocasia amazonica Reark"; the record's name, Alocasia x mortfontanensis Andre, is wfo-0000949596. Both WFO pages are cited in the name conflict. The catalogue needs correcting by the coordinator; catalogue.json was not edited.
- **MO2** fixed: 'Bambino' is reworded.
- **ZB1** fixed: native_range is `single-source` (RHS), the Kew citation and the conflicts entry are deleted. GBIF's introduced Taiwan row is no longer mentioned in the record (it is not a native range).
- **ZB2** fixed: alocasia-zebrina minimum_c 20, ideal_c 20 to 25 (NC State genus page), with a temperature conflict (RHS above 15 C).
- **ZB3** fixed: 'Sarian' is moved from cultivars to look_alikes as a separate hybrid.
- **AN1** fixed: the unsupported UMD sentence is removed from the fertilising conflict.
- **AN2** fixed: the leaf-spot cause is `likely_causes`, and the action is to improve air movement and keep water off the leaves.
- **AN3** fixed: UMD's anthurium potting-mix fact (single-source, umd-repotting) is in container_and_drainage, which already cites that page.
- **CL1** fixed: NC State's genus page is cited for the leaves (now `confirmed` with the RHS).
- **CL2** fixed: the excess-light disorder uses UMD's general cause, and the RHS light advice stays in the light claim.
- **CL3** fixed: UMD's potting-mix fact is in container_and_drainage (single-source UMD).
- **CO1** fixed: the RHS "generally disease-free" conflict is deleted.
- **CO2** fixed: the cooking statement is attributed to NC State only; MBG supports only "grown as a food crop (poi from the tubers)".
- **CT1** fixed: pruning is `single-source` (RHS): no pruning required.
- **CT2** fixed: a safety.aspca conflict says "prayer plant" and "calathea" name different, non-toxic plants and are not used for lookup (ASPCA 'Prayer Plant' and 'Calathea' pages cited).
- **CT3** fixed: the never-never conflict mentions GBIF's Portuguese "nunca-nunca".
- **FI1** fixed in round 1, revised in round 2 (see N10): pinching and the RHS's "no pruning required" are now compatible advice, not a conflict.
- **FI2** fixed: indoor size is `conflicting`; NC State's figure is labelled as for the wild, MBG's summary-table figure is given as the cultivated size.
- **FI3** fixed: native_range is one `confirmed` claim that says the shorter lists differ in coverage; the conflicts entry is deleted.
- **ST1** fixed: a safety.aspca conflict covers "calathea 'Triostar'" and "prayer plants" against the ASPCA's non-toxic Calathea and Prayer Plant entries.
- **ST2** fixed: 'Triostar' is reworded.

## Fix round 2

Response to batch-05/RECHECK.md (37 of 38 fixed; 6 new Important, 9 new Minor) and the "Lessons from the batch-5 re-check" section of tools/RESEARCHER.md. Nothing was skipped. catalogue.json was not edited; the catalogue's WFO id for alocasia-mortfontanensis still needs correcting (concern 4).

- **R6 (anthurium-clarinervium)** fixed: NC State's Anthurium genus-page tag (a problem for cats and dogs) and the RHS line are recorded as genus-level pet remarks in the `safety.aspca` conflicts entry, with `ncsu-g` and `rhs` named; no ASPCA value changed.
- **N1** fixed: in every record `safety.toxic_principles` now holds the principle only. Other publishers' pet remarks (NC State tags, the RHS "toxic to pets" lines, caladium's "livestock or pets that eat it may die", stromanthe's "pet friendly" tag) moved into the `safety.aspca` conflicts entry with the source named and a note that the ASPCA values stand. Stromanthe's principle is `unknown` and it stays not-listed, which is not the same as safe; fittonia's principle is single-source (ASPCA).
- **N2** fixed: the "give shade-loving plants less exposure" action in clarinervium and ctenanthe is now `estimated` ("move it out of strong direct sun"), with reasoning that UMD gives no indoor remedy.
- **N3** fixed: the "wants its mix kept evenly moist" premise is removed from clarinervium's finger-test claim.
- **N4** fixed: andraeanum "Leaf scorch" is split (the confirmed sign "the leaves can scorch", NC State's sun cause, and a new "Scorch in dry or draughty places" disorder from MBG); "Few or no flowers" causes are MBG only (NC State's light and nutrient point stays in its signs claim); the actions are `estimated`.
- **N5** fixed: macrorrhizos soil is `conflicting` (RHS well drained vs MBG medium to wet, tolerates flooding), with a `growing_conditions.soil` conflicts entry.
- **N6** fixed: colocasia `safety.people` no longer gives the drying or steeping methods; it says only that it is toxic raw and edible after proper preparation according to the sources, with no steps.
- **N7** fixed: ctenanthe's finger test carries the exceptions note and the keep-moist note (RHS: keep the compost moist).
- **N8** fixed: the remedies inferred from a cause (andraeanum leaf spot, brown leaf tips, scorch; fittonia withering) are `estimated` with reasoning.
- **N9** fixed: fittonia's size claim no longer says MBG's table is the figure for a cultivated plant; it says neither page says which applies indoors.
- **N10** fixed: the fittonia pruning conflict and its entry are dropped; pinching (NC State, MBG) and "no pruning required" (both RHS pages) are one `confirmed` claim of compatible advice, because the schema has one pruning slot.
- **N11** fixed: clarinervium `leaves` says the RHS and NC State describe the shape differently; the temperature summary now also gives the genus page's 65 to 85 F (minimum_c stays 18).
- **N12** fixed: mortfontanensis cites no page that gives 20 C (its species page says 60 F), so minimum_c stays 16; the temperature summary and conflict say its siblings cite NC State's Alocasia genus page at 20 C.
- **N13** fixed: the uncited NC State Alocasia clause is removed from colocasia's safety.people conflict.
- **N14** fixed: stromanthe 'Triostar' keeps the shared colours as the `confirmed` claim; the trade names, the RHS synonym and NC State's underside detail moved to a `common_names` conflicts entry.
- **N15** fixed: REPORT.md's zebrina and colocasia paragraphs are corrected, and the fittonia pruning conflict is no longer listed.
