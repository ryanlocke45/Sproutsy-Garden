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

Every record: last_verified 2026-12-04; provenance human_reviewed false; no watering schedules. Confidence: 3 `low`, 7 `medium`. Only pages fetched with tools/ scripts are cited; WFO is cited by its matching-service URL where it was fetched (see concern 5), GBIF and Kew by their API URLs. The batch-04 lessons were applied: a claim with a conflicts entry is `conflicting`; `confirmed` claims have two publishers for the exact fact (the helper that builds claims promotes a claim to `confirmed` only when two different publishers are cited, and the combined statements were reviewed by hand); genus-level pages (NC State's Alocasia and Anthurium pages, UF's elephant-ear page) are labelled genus-level and are never the only support for a species fact; NC State's poison symptoms are about people and sit in `safety.people`; pet toxicity comes from the ASPCA only; RHS "Generally disease-free" is recorded as a conflict against the root-rot findings; UMD's temperature page is cited only where no species source gives a figure at or above its 16 C low end.

## Per-plant table

Claim counts by basis (c = confirmed, s = single-source, x = conflicting, e = estimated, u = unknown). Publishers: ASPCA, NC State, MBG (Missouri Botanical Garden), RHS, UF, UMD (University of Maryland Extension, general pages), Kew (WCVP via GBIF), WFO, GBIF.

| Record | Sources used | c | s | x | e | u | Conflicts | Confidence |
|---|---|---|---|---|---|---|---|---|
| ctenanthe-burle-marxii | GBIF 3, Kew, NC State, RHS 4, UMD 9, WFO | 1 | 34 | 2 | 1 | 4 | 4 | low |
| stromanthe-thalia | GBIF 2, Kew, MBG, NC State, RHS 2, UF, UMD 8, WFO | 15 | 21 | 5 | 1 | 6 | 6 | medium |
| alocasia-mortfontanensis | ASPCA 2, GBIF 2, NC State, RHS 2, UMD 6, WFO | 13 | 26 | 4 | 1 | 6 | 7 | medium |
| alocasia-macrorrhizos | ASPCA 2, GBIF 3, Kew, MBG, NC State, RHS, UF, UMD 6, WFO | 14 | 29 | 4 | 1 | 3 | 6 | medium |
| alocasia-zebrina | ASPCA 2, GBIF 2, Kew, NC State, RHS, UF, UMD 6, WFO | 5 | 30 | 4 | 1 | 5 | 6 | low |
| colocasia-esculenta | ASPCA 6, GBIF 2, Kew, MBG, NC State, RHS, UF, UMD 9 | 13 | 28 | 7 | 1 | 4 | 9 | medium |
| caladium-bicolor | ASPCA 4, GBIF 3, Kew, MBG, NC State, RHS 2, UMD 9, WFO | 14 | 31 | 2 | 1 | 6 | 5 | medium |
| anthurium-andraeanum | ASPCA 5, GBIF 3, Kew, MBG, NC State 2, RHS, UMD 5 | 25 | 25 | 5 | 1 | 2 | 7 | medium |
| anthurium-clarinervium | ASPCA 5, GBIF 2, Kew, RHS, UMD 8 | 2 | 35 | 0 | 1 | 2 | 2 | low |
| fittonia-albivenis | ASPCA 2, GBIF 2, Kew, MBG 2, NC State, RHS 2, UMD 6 | 26 | 19 | 4 | 1 | 6 | 7 | medium |

(The ASPCA count includes entries cited only in a conflict. The UMD counts are general shared pages. NC State "(genus)" pages are genus-level.)

## Per plant: conflicts and oddities

- **ctenanthe-burle-marxii**: no ASPCA entry for the species or genus, so match "none" and every animal "not-listed" (not the same as safe); the Calathea and Maranta entries are another genus and are not applied. The RHS profile is the only species page (no NC State, MBG, UF or Penn State page). "Never-never plant", the catalogue's common name, belongs to C. oppenheimiana (NC State and RHS), so it is not recorded; GBIF gives "fishbone prayer plant". Synonyms: Calathea stromata (RHS), var. obscura (GBIF); the RHS lists 'Amagris' under this species and under C. oppenheimiana. minimum_c 16 is UMD's general low end; the RHS gives only band H1B. Confidence low.
- **stromanthe-thalia** (sold as S. sanguinea): NC State, MBG and GBIF treat S. sanguinea as a synonym; the RHS keeps it as the correct name. No ASPCA entry (match "none"); NC State's "pet friendly" tag is not an ASPCA finding. Conflicts: light (NC State's attribute list vs its text, MBG and UF), soil pH, watering (MBG "never dry out" vs UF "allow to dry between waterings", for 'Triostar'), temperature (minimum_c 16, UMD; MBG 10 C, RHS H1B), RHS "disease-free" vs NC State root rot. 'Triostar' is also sold as 'Tristar' and 'Tricolor'.
- **alocasia-mortfontanensis** (sold as "Alocasia amazonica"): name_check "conflict", following the provisional ruling to use Alocasia x mortfontanensis (GBIF accepts it, NC State uses it, the RHS accepts A. x amazonica). ASPCA genus match through "Alocasia (Elephant's Ear)": toxic to dogs, cats and horses. "Elephant's ear" collides with Colocasia, Caladium, Xanthosoma and the ASPCA's Elephant-Ear Begonia. Conflicts: name, size, light, temperature (minimum_c 16, NC State 60 F; RHS 15 C). No native range (garden hybrid).
- **alocasia-macrorrhizos**: ASPCA genus match, toxic to dogs, cats and horses. NC State has no species page, only an entry on its Alocasia genus page. Conflicts: size (MBG 12 to 15 ft, RHS 1.5 to 2.5 m), native range (Kew rows vs MBG "unclear"), temperature (minimum_c 16, MBG's 60 F; RHS 15 C), RHS "disease-free". The RHS and MBG say it is a tropical food crop that is unsafe uncooked; the record reports this under `safety.people`, with no advice to eat it and no cooking steps.
- **alocasia-zebrina**: ASPCA genus match. WFO returns two homonym authorships (Johnson and Hogg, placed; Koch and Veitch, unplaced), GBIF accepts "Veitch ex J.Dix"; recorded as an authorship conflict. Kew has no native rows (only an introduced Taiwan row); the RHS gives the Philippines. Stem stripes (RHS black and white, NC State white and green) and light (RHS position vs cultivation text) conflict. minimum_c 15 is the RHS's own "keep above 15 C"; UMD's temperature page was not cited. Confidence low.
- **colocasia-esculenta**: ASPCA species match through three entries ("Elephant Ears (Colocasia esculenta)", "Malanga", "Taro (Colocasia esculenta)"); horses toxic through the first only. "Caladium", "malanga", "taro" and "elephant ears" are collisions, recorded as conflicts; UF says the species is invasive in Florida. NC State says no contact dermatitis, the RHS says skin and eye irritant (conflict, safer reading used). minimum_c 21 is the RHS's level to stay evergreen, not a survival limit; MBG stores tubers at 7 C or more. Edibility is reported only as NC State, MBG and the RHS state it (poisonous raw; a staple food crop once cooked), with no cooking steps and no advice to eat it. NC State's boiling instructions were deliberately left out. Other conflicts: light, soil drainage, pests (RHS lists some, NC State and MBG say none serious).
- **caladium-bicolor**: ASPCA species match through the synonym Caladium hortulanum (NC State "previously known as", MBG "synonymous with", RHS synonym page, GBIF synonym): "Caladium" (dogs, cats, horses), "Elephant Ears (Caladium hortulanum)" and "Taro (Caladium hortulanum)" (dogs and cats). NC State lists "elephant's ears" and "mother-in-law plant" among its names; these are not recorded. The RHS page has names only; UF's caladium page does not name the species and is not cited. Conflicts: light, temperature (minimum_c 16, UMD low end; tubers stored at 7 C or more).
- **anthurium-andraeanum** (group flowering): no ASPCA entry for the species or genus; match "related-species" through five Anthurium scherzeranum entries (Flamingo Flower, Oilcloth Flower, Painter's Pallette, Pigtail Plant, Tail Flower), toxic to dogs, cats (horses through "Flamingo Flower"). "Flamingo flower" and "tail flower" are also this plant's own names. Conflicts: temperature (minimum_c 18, NC State and RHS; MBG 60 F), watering approach, fertilising interval (NC State weekly vs RHS fortnightly), pot shards (MBG) vs UMD's no-gravel advice, MBG's native-range summary (Venezuelan Antilles and Windward Islands) vs its text. UF's Anthurium page is genus-level and ended up uncited.
- **anthurium-clarinervium**: the RHS is the only species page; NC State has a one-line entry on its genus page. Related-species ASPCA match as above. The catalogue name "velvet cardboard anthurium" has no source and is not recorded; GBIF names are non-English. minimum_c 18 is the RHS's winter figure. Confidence low.
- **fittonia-albivenis**: ASPCA species match through the synonym Fittonia verschaffeltii ("Nerve Plant": non-toxic to dogs, cats and horses). The ASPCA's "Mosaic Plant" is Bertolonia mosaica, a different plant that shares the names "mosaic plant", "silver nerve", "jewel plant" and "silver threads"; it is cited only in a conflict. NC State gives a fixed watering frequency; it is not recorded. Conflicts: humidity (MBG and RHS high; NC State medium, "too high may wither"), temperature (minimum_c 15, RHS H1A; MBG 13 C), native range, and the reading of withering leaves. The RHS adds grey mould. Old names (F. verschaffeltii, F. argyroneura, F. metallica, Adelaster albivenis) are recorded as synonyms.

## Source gaps

- No NC State, MBG or Penn State species page for ctenanthe-burle-marxii or anthurium-clarinervium; none at all from MBG for alocasia-mortfontanensis or alocasia-zebrina; NC State has only genus-page entries for alocasia-macrorrhizos, alocasia-zebrina and anthurium-clarinervium.
- Every Penn State URL tried returned 404, so Penn State is not cited anywhere. UF has species pages only for 'Triostar' stromanthe; its elephant-ear, anthurium and caladium pages are group-level.
- UMD's aphid and spider-mite pages returned HTTP 403, so pest signs and control are `unknown` where no species source gives them.
- No ASPCA entry names ctenanthe-burle-marxii or stromanthe-thalia; for these, and for human toxicity of ctenanthe, stromanthe and fittonia, toxic principles, clinical signs and people's safety have no source.
- No source gives an ideal temperature range except NC State for anthurium-andraeanum; no species source gives a minimum temperature for ctenanthe, stromanthe or caladium.
- No source describes the flowers of alocasia-zebrina, the stems of anthurium-clarinervium, or houseplant size for colocasia-esculenta and caladium-bicolor.

## Concerns

1. **Elephant-ear name collisions touch pet safety**: Alocasia, Colocasia, Caladium, Xanthosoma and the ASPCA's "Elephant-Ear Begonia" share names; "taro", "malanga" and "caladium" also cross genera. The ASPCA's Colocasia entries list "Caladium" as an extra name, and its Caladium entries list "Taro" and "Malanga". Each is a recorded conflict. The app must look up pet safety by scientific name only.
2. **Pet safety is carried over, not named**: alocasia-mortfontanensis, -macrorrhizos and -zebrina (genus entry) and the two anthuriums (A. scherzeranum entries) rely on the toxic carry-over rule. The app must say the ASPCA lists the genus or a related species, not the plant by name.
3. **Not-listed is not safe**: ctenanthe-burle-marxii and stromanthe-thalia have no ASPCA entry. Fittonia's non-toxic result rests on a synonym, Fittonia verschaffeltii.
4. **Alocasia amazonica ruling**: the record follows the provisional ruling; WFO's matching result for A. mortfontanensis has no placement and the RHS accepts A. x amazonica. A botanist should confirm. The WFO result for the name "Alocasia amazonica" itself could not be fetched, because the WFO matching service timed out repeatedly.
5. **WFO matching service**: it timed out for many requests. WFO pages are cited only for ctenanthe, stromanthe, the three alocasias and caladium (responses that succeeded). For colocasia-esculenta, both anthuriums and fittonia-albivenis the WFO id and name come from catalogue.json, no WFO URL is cited, and each record's research_confidence.reason says the live WFO check timed out.
6. **minimum_c** values are care guidance, not hardiness limits: 16 (ctenanthe, stromanthe, caladium: UMD's general low end; alocasia-mortfontanensis and -macrorrhizos: NC State and MBG 60 F), 15 (zebrina, fittonia: RHS), 18 (both anthuriums), 21 (colocasia: the RHS's level to stay evergreen).
7. **Low-confidence records**: ctenanthe-burle-marxii, alocasia-zebrina and anthurium-clarinervium rest on one species page each and are not ready for the app.
8. **Source oddities**: NC State's Fittonia page gives a fixed watering frequency (left out); NC State's Colocasia page has cooking instructions (left out); MBG's anthurium native-range summary lists islands that its text and NC State call introduced; NC State's attribute lists allow direct sun for several plants whose text says it scorches; the RHS "Generally disease-free" line conflicts with root-rot findings in six records.
9. **Validator note**: a conflict about a list item must use the exact path (for example health.diseases[0].signs, health.disorders[0].likely_causes).
