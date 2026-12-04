# Batch 07: independent verification

Checked on 2026-12-04 by a read-only fact-checker. No record was edited. Every cited page (107 URLs) was fetched with
`tools/fetch_text.py` (ASPCA pages through `aspca_lookup.py`) and read; all returned 200, and none redirected. A few
extra name lookups (WFO and GBIF for Ficus benjamina Thunb., Ficus retusa Miq., Bombax glabrum, Pachira glabra and
Polyscias scutellaria 'Balfourii') were fetched the same way. Quotes below come from those fetched texts.
`RESEARCH_CACHE` was left unset. REPORT.md was treated as unverified.

How the checks were run:

- Pet safety first. `aspca_lookup.py` was run for every scientific name, synonym, common name and cultivar name in
  the ten records. It was also run for "Ficus", "Weeping Fig", "Polyscias", "Radermachera", "China doll", "aralia",
  "ivy", "money tree", "money plant", "rubber plant", "creeping fig", "Indian laurel", "banyan", "castor oil plant",
  "jade", "Pachira glabra", "Polyscias balfouriana" and "Balfourii". Every matching ASPCA entry was opened, and
  `listed`, `match`, `listed_as`, dogs, cats and horses were compared with README rule 5. Non-toxic was never
  carried over from a genus, related-species or other-plant entry; toxic was. Common-name collisions were checked
  for a conflicts entry.
- Each record was flattened to `path [basis] [sources]: text`, and every claim was compared with the cited pages:
  NC State, MBG, RHS, ASPCA, WFO, GBIF, every UMD page and the Kew rows in GBIF's distribution lists. Every
  `confirmed` claim was checked for two different publishers stating that exact fact. Every claim list was checked
  for repeats, for facts bundled from different publishers, and for remedies inferred but not marked `estimated`.
- pachira-aquatica was checked for facts taken from a Pachira glabra page (none). polyscias-scutellaria was checked
  for P. balfouriana facts (none), and NC State, WFO, GBIF and the RHS were checked for any statement that 'Balfourii'
  is a cultivar or synonym of P. scutellaria (none makes one). hedera-helix was checked for invasiveness stated beyond
  the sources and for outdoor planting advice (none).
- Temperatures: `minimum_c` was recomputed from every cited page under the safety-first rule and the day-and-night
  ruling (RESEARCHER.md). Sources read were the RHS cultivation text and H code, NC State text and attributes, MBG
  text and UMD. The °F to °C conversions were redone.
- Names were compared with `catalogue.json` and `tools/name-decisions.tsv` (no batch-07 rows): scientific name, WFO
  id, GBIF key, authorship, group and family. Synonyms were compared with GBIF synonym lists, WFO, NC State
  "Previously known as" and RHS "Synonyms".
- Every record was searched for a watering schedule. Confidence reasons were compared with the claims.
- `python3 -I tools/validate.py batch-07/*.json`: `10/10 records valid`.
- `python3 -I tools/copycheck.py batch-07/*.json`: `0 copied run(s) of 10+ words`.
- `python3 -I tools/copycheck.py --n 7 batch-07/*.json`: `0 copied run(s) of 7+ words`.

Severity: **Critical** = wrong pet-toxicity value, or care advice that could kill the plant or harm a person or pet.
**Important** = unsupported claim, wrong basis, copied text, broken rule. **Minor** = wording or a weak choice.

Result: **0 Critical, 8 Important, 19 Minor**. That is 6 Important and 14 Minor per record, plus the shared items
counted once each: R1 and R2 Important and R3 to R7 Minor. No pet-toxicity value (dogs, cats, horses) is wrong in any
record.

## Findings that recur across records

R1 and R2 are Important and R3 to R7 Minor. They are listed once here and not repeated in the per-record counts.

1. **R1. Important. Bundled claims: several facts from different publishers under one `confirmed`.**
   - ficus-pumila `identification.summary` (ncsu + mbg + rhs): "hardly resembles a fig" is MBG only.
   - ficus-pumila `identification.growth_habit[0]`: the trellis, hanging basket and shelf are MBG only.
     `growth_habit[1]` joins MBG's "may spread rapidly" outdoors to NC State's cementing to porous surfaces: two
     different facts, one publisher each.
   - ficus-pumila `growing_conditions.container_and_drainage[0]` (rhs + mbg): the RHS patio and container use and
     MBG's hanging baskets are two facts.
   - ficus-pumila `health.disorders[0].likely_causes` (umd-overwatered + mbg): MBG says only "avoid overwatering"; it
     does not name root rot or oxygen loss.
   - ficus-microcarpa `identification.growth_habit` (ncsu + rhs): "The Chinese Banyan has a rounded dense crown" is NC
     State only; the RHS gives "Habit Bushy" and "A bushy evergreen shrub to 4m when grown in a container". NC
     State's 40 ft and the RHS's over 12 m are different figures. https://plants.ces.ncsu.edu/plants/ficus-microcarpa/
   - ficus-benghalensis `care.watering.approach` (ncsu + rhs): NC State "Water it well, insure good drainage" and the
     RHS "Water moderately in growth" are different instructions, one publisher each.
     https://www.rhs.org.uk/plants/7196/ficus-benghalensis/details
   - ficus-benghalensis `health.prevention[1]` (ncsu + rhs): thrips and honey fungus are RHS only.
   - polyscias-fruticosa `growing_conditions.temperature.summary` (mbg + ncsu): MBG's "Minimum indoor temperature for
     this plant is 60°F" and NC State's "warm air temperatures" are two facts.
   - polyscias-fruticosa `identification.growth_habit[1]` (ncsu + rhs): NC State's "grows up to 25 feet tall in its
     native habitat" is joined to the RHS genus line "evergreen shrubs and small trees".
   - polyscias-fruticosa `health.disorders[1].likely_causes` (umd-excesslight + mbg): MBG says "avoid direct full sun
     indoors"; it does not mention scorch.
   - radermachera-sinica `identification.growth_habit[1]` (mbg + rhs): the 25 to 30 ft in frost-free gardens is MBG
     only; the RHS supports only the wild height ("Reaching 30m in its natural environment").
   - radermachera-sinica `identification.leaves` (mbg + rhs): the 30 in leaf and 2 in leaflet sizes are MBG only, and
     "glossy dark green" is MBG's wording; the RHS says "glossy, mid-green foliage". That is a hidden conflict under
     `confirmed`. https://www.rhs.org.uk/plants/106221/radermachera-sinica/details
   - radermachera-sinica `growing_conditions.temperature.summary[0]` (mbg + rhs): the day and night ranges are MBG
     only ("70-75 degrees F. temperatures during the day and 60-65 degrees F. temperatures at night"); the RHS says
     only "in a warm environment".
   Fix: split each into one claim per fact, `single-source` where only one publisher says it, and `conflicting` where
   figures or descriptive words differ.
2. **R2. Important. ASPCA common-name collisions are not recorded.** A lookup by these names can land on a different
   ASPCA plant:
   - fatsia-japonica: `common_names[9]` "Castor oil plant" (from the RHS) is an alternative name of the ASPCA's Castor
     Bean Plant: "Castor Bean Plant (Castor Oil Plant, Mole Bean Plant, African Wonder Tree, Castor Bean) | Ricinus
     communis", toxic to dogs, cats and horses. This is the most serious gap in the batch: a search for "castor oil
     plant" that lands on this non-toxic record would hide a highly toxic plant. The record has no conflict for it.
     https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/castor-bean-plant
   - fatsia-japonica, polyscias-fruticosa, polyscias-scutellaria: "aralia" also matches Angelica Tree and Hercules'
     Club (Aralia spinosa, toxic to dogs, cats and horses). Fatsia's conflicts[5] also omits False Aralia
     (Dizygotheca, non-toxic). polyscias-fruticosa's synonyms Aralia fruticosa and Aralia deleauana make the Aralia
     genus collision direct. REPORT.md says Aralia spinosa "is a conflict where it concerns a record"; no record
     names it. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/angelica-tree
   - hedera-helix: conflicts[5] names Devils Ivy, Swedish Ivy and Grape Ivy only. "Ivy" also matches Poison Ivy
     ("Toxicodendron species", listed non-toxic for dogs, cats and horses), Australian Ivy Palm (toxic), Spider Ivy,
     Kenilworth Ivy and Ivy Peperomia (non-toxic).
     https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/poison-ivy
   Fix: add each collision to the record's `common_names` or `safety.aspca` conflict, and say the app must look pet
   safety up by record id, never by that name. For fatsia, consider dropping "Castor oil plant" from `common_names`
   or flagging it as a name shared with Ricinus communis.
3. **R3. Minor. `ideal_c` is null although UMD's day range is the cited figure.** RESEARCHER.md: "When a page gives
   separate day and night temperatures (UMD's general pages…), `minimum_c` comes from the night range's low end (16 °C)
   and `ideal_c` from the day range." Batch-06 hypoestes took `ideal_c` 21 to 27 this way. ficus-altissima,
   ficus-pumila, hedera-helix and polyscias-scutellaria cite only UMD for temperature and leave `ideal_c` null.
   ficus-microcarpa (NC State minimum 20) and polyscias-fruticosa (MBG minimum 16) cite UMD's day range too and also
   leave it null. https://extension.umd.edu/resource/temperature-and-humidity-indoor-plants Fix: `ideal_c` 21 to 27
   (UMD day range), said to be UMD's general figure, or state why it is left null and apply that across batches.
4. **R4. Minor. Pest and disease lists are filed under `health.prevention`.** fatsia `prevention[1]`, microcarpa
   `prevention[0]` and `[1]`, benghalensis `prevention[1]`, pumila `prevention[0]`, hedera `prevention[0]` to `[2]`,
   pachira `prevention[0]`, polyscias-fruticosa `prevention` and radermachera `prevention[0]` are lists of pests or
   diseases, not prevention advice. Fix: move them to `health.pests` or `health.diseases` (single-source per
   publisher), and leave `prevention` for advice the pages give.
5. **R5. Minor. The same fact is given twice, in a list or across fields.**
   - fatsia-japonica `care.fertilising[1]` and `[2]` both give "no winter feeding".
   - ficus-microcarpa `care.watering.approach[0]` ("Moist but well-drained soil") repeats the soil claim, and
     `signs_of_overwatering[0]` (root rot) repeats `health.disorders[0]`.
   - ficus-pumila `care.seasonal_care` is word for word `care.watering.seasonal_adjustment`.
   - polyscias-fruticosa `care.watering.approach[1]` repeats `approach[0]`.
   - radermachera-sinica `growing_conditions.soil[0]` repeats the watering approach ("consistently moist but not
     wet"); `signs_of_overwatering[0]` repeats `health.disorders[0].likely_causes` (root rot, which is a disease, not
     a sign); `care.seasonal_care[1]` repeats `health.prevention[1]` (leaf drop after moving the plant).
   Fix: keep each fact once, in the field it belongs to.
6. **R6. Minor. Compatible advice is recorded as a conflict.**
   - ficus-benghalensis conflicts[3]: the RHS "keep moist over winter" is the only seasonal advice; no page disagrees.
   - radermachera-sinica `growing_conditions.light` and conflicts[2]: MBG also gives "Sun: Full sun to part shade"
     for outdoor plants, and the RHS cultivation text also says "bright, indirect light". Both pages give the same
     pair: full sun to part shade outdoors, bright indirect light indoors.
   - pachira-aquatica `safety.people[1]` and conflicts[7]: NC State itself says "The seeds or nuts are eaten raw,
     fried, or roasted" and also "Some sources state that the seeds are potentially toxic". The disagreement is
     inside NC State's page, not between NC State and MBG.
   Fix: make these `confirmed` or `single-source` and keep the detail in the text; for pachira, describe NC State's
   own two statements.
7. **R7. Minor. Ficus clinical signs come from a different species' entry without saying so.** In ficus-altissima,
   ficus-benghalensis, ficus-microcarpa and ficus-pumila, `safety.clinical_signs` cites aspca-fig, the ASPCA's Fig
   entry for Ficus benjamina ("Clinical Signs: Gastrointestinal and dermal irritation"). The genus-level Weeping Fig
   entry (Ficus sp.) that sets `match: genus` has no clinical-signs line. The value is fine under rule 5, but the
   claim text reads as if it were for this plant. Fix: say "From the ASPCA's Fig entry, which is Ficus benjamina".

Not counted: `research/plants/aspca-index.json` is still in the repository (342,403 bytes, 21:14, byte-identical to
the cache copy). It predates the batch-07 records (21:34 to 21:37) and is git-ignored, so it is batch-06 R4 carried
over, not a batch-07 finding.

## fatsia-japonica

Pet safety: correct. A species match: Japanese Aralia and Figleaf Palm ("Scientific Name: Fatsia japonica") are
non-toxic for dogs, cats and horses ("Toxic Principles: Non-toxic"). NC State's non-toxic tags are in the conflict.
Collisions: see R2 (Castor oil plant, Aralia spinosa, False Aralia).
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/japanese-aralia

- **FJ1 Minor.** `identification.summary` (`confirmed`, ncsu + mbg) says the leaves "give a tropical look"; only NC
  State says so ("has the appearance of tropical foliage"). `growing_conditions.soil[0]` (`confirmed`, ncsu + mbg)
  says "humus-rich, well-drained"; MBG gives only "Easily grown in a humusy potting mix".
  https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=276608&isprofile=1&basic=Fatsia%20japonica Fix:
  credit "tropical look" and "well-drained" to NC State.
- **FJ2 Minor.** `health.disorders[1].action` gives MBG's general siting advice ("Site in part shade to shade, with
  no prolonged summer sun") as the remedy for NC State's browned leaves. MBG does not link it to browning. Fix: mark
  it `estimated`, or say it is MBG's siting advice applied by the researcher.
- **FJ3 Minor.** The RHS diseases line "May be susceptible to a leaf spot and honey fungus" is not cited anywhere.
  https://www.rhs.org.uk/plants/7147/fatsia-japonica/details Fix: add both as RHS single-source disease entries.

Shared: R2, R4 (`prevention[1]`), R5 (fertilising).

Checked and correct: `minimum_c` 16 and `ideal_c` 16 to 21 (MBG "Likes cool temperatures (60-70°F)"; UMD night
60 °F); RHS H5; MBG's "Native Range: Japan, Korea" summary line; RHS "Pets: Fruit are ornamental - not to be eaten";
pruning group, semi-hardwood cuttings and pests as the RHS gives them.

## ficus-altissima

Pet safety: correct. A genus match through Weeping Fig ("Scientific Name: Ficus sp.", toxic to dogs, cats and horses;
"Proteolytic enzyme (ficin), psoralen (ficusin)"). The ASPCA has no other Ficus entry except Fig and Indian Rubber
Plant (both Ficus benjamina), which are explained, not listed. "Ficus altissima", "council tree", "false banyan" and
"lofty fig" return nothing. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/weeping-fig

No record-specific finding. Shared: R3, R7.

Checked and correct: the RHS page is bare (common names council tree, false banyan, lofty fig; genus description;
"Plant Range China, Tropical Asia"; no harm line), as the record says; `minimum_c` 16 (UMD); the UMD whitefly claims;
Kew native rows.

## ficus-benghalensis

Pet safety: correct. A genus match through Weeping Fig (Ficus sp.), toxic to dogs, cats and horses. "Banyan" and
"Indian laurel" return nothing. NC State's "If ingested by pets or humans…" symptoms are in `safety.people[1]`, which
is acceptable because the sentence covers people; gloves are confirmed by NC State and the RHS.

- **FB1 Important.** `identification.native_range` (`confirmed`, kew + ncsu) says Kew's checklist lists "the Andaman
  Islands as native". Kew's WCVP row is "Andaman Is. INTRODUCED". Kew's native rows are Assam, Bangladesh, East
  Himalaya, India, Laccadive Is., Maldives, Nepal, Pakistan and Sri Lanka. NC State does list it ("Native: Andaman
  Islands, Assam, Bangladesh…"). https://api.gbif.org/v1/species/5361919/distributions?limit=300 (the record's kew
  URL) Fix: drop the Andaman Islands from the Kew list, mark the claim `conflicting`, and add a conflicts entry (NC
  State native, Kew introduced).

Shared: R1 (`care.watering.approach`, `prevention[1]`), R4, R6 (conflicts[3]), R7.

Checked and correct: `minimum_c` 18 and `ideal_c` 18 to 27 (NC State 65 to 80 °F; RHS "minimum temperature 15°C";
UMD 16); RHS H1A; propagation by seed and semi-ripe cuttings as the RHS says; other common names.

## ficus-microcarpa

Pet safety: correct. A genus match through Weeping Fig (Ficus sp.), toxic to dogs, cats and horses. "Ficus
microcarpa", "Indian laurel", "Chinese banyan" and "ginseng ficus" return nothing. NC State has no poison section;
the RHS "Skin allergen" note is reported correctly.

- **FM1 Important.** `taxonomy.synonyms[1]` "Ficus retusa Miq." and `[2]` "Ficus benjamina Thunb." rest on GBIF only
  (keys 12268961 and 12269825, HETEROTYPIC_SYNONYM). WFO has neither name: its matching service returns "Ficus retusa
  L." (wfo-0000690044) and "Ficus benjamina L." (wfo-0000687511), both placed as accepted species, as the only
  candidates. Ficus benjamina is the accepted name of batch-02 record ficus-benjamina, so a search for it would now
  find two records. That breaks README rule 6 ("No duplicates from alternative names"). The name fields also carry
  commentary ("(GBIF heterotypic synonym; a different usage…)").
  https://list.worldfloraonline.org/matching_rest.php?input_string=Ficus%20benjamina%20Thunb. Fix: remove both
  from `taxonomy.synonyms`; record them in a taxonomy conflicts entry with the GBIF keys and the WFO result.
- **FM2 Minor.** conflicts[2] says NC State calls F. retusa "another plant" but omits that the same 'Ginseng' page
  says "Previously known as: Ficus retusa". https://plants.ces.ncsu.edu/plants/ficus-microcarpa-ginseng/ Fix: quote
  both NC State lines in the conflict.
- **FM3 Minor.** `identification.leaves[1]` is single-source (ncsu) but adds that "the RHS describes them as oval";
  the RHS says "ovate". `stems_and_roots[1]` says "young stems that turn mustard-yellow where cut"; NC State says
  "Khaki colored stems that turn mustard colored when cut". Fix: quote the descriptive words as the pages give them
  and cite the RHS where it is used.
- **FM4 Minor.** NC State's insect list names "Fern Scale Insect" (an armoured scale), but only UMD's soft-scale signs
  are given. `health.prevention[1]` cites ncsu only but includes the RHS honey fungus ("May be susceptible to honey
  fungus"). Fix: note the scale type, and cite rhs for honey fungus.

Shared: R1 (growth_habit), R3, R4, R5, R7.

Checked and correct: `minimum_c` 20 (NC State "suitable for temperatures above 68 degrees F all year long"); the RHS
'Ginseng' synonym and "Maylay banyan" as the page spells it; Urostigma microcarpum (NC State, GBIF); Kew rows.

## ficus-pumila

Pet safety: correct. A genus match through Weeping Fig (Ficus sp.), toxic to dogs, cats and horses. "Creeping fig"
and "Ficus pumila" return nothing. NC State tags it a problem for cats, dogs and horses; it has no poison section.

- **FP1 Minor.** RHS facts are dropped: the synonym "Ficus stipulata" (also a GBIF synonym), "An evergreen
  self-clinging climber or trailer to 3m", "Max Height 2.5-4 metres", "Max Spread 1.5-2.5 metres" and leaves "2-5cm in
  length on climbing shoots". The RHS's other common name "creeping rubber plant" also touches the ASPCA "rubber
  plant" names (Jade Plant, toxic), though the record does not use it.
  https://www.rhs.org.uk/plants/7210/ficus-pumila/details Fix: add Ficus stipulata to `taxonomy.synonyms`, and the
  RHS size and leaf figures as single-source claims.

Shared: R1 (summary, growth_habit[0] and [1], container_and_drainage[0], disorders[0].likely_causes), R3, R4, R5, R7.

Checked and correct: `minimum_c` 16 (UMD; NC State gives no figure); NC State look-alikes; the light conflict, which
gives the RHS Position "Full sun" and its "full or filtered light" under glass as the page says.

## hedera-helix

Pet safety: correct. A species match through seven ASPCA entries (English Ivy and others), all toxic, with
"Triterpenoid saponins (hederagenin)" and "Vomiting, abdominal pain, hypersalivation, diarrhea. Foliage is more
toxic than berries". California Ivy lists dogs and cats only; horses come from the others. NC State's poison symptoms
are in `safety.people[1]`. Invasiveness is given only as NC State and MBG state it, and NC State's "plant it in a
patio container" and MBG's "should not be planted in Midwestern gardens" are correctly left out. Collisions: see R2.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/english-ivy

- **HH1 Important.** `safety.people[0]` (`confirmed`, ncsu + rhs-glacier) says "both advise protective gloves". The
  NC State page has no mention of gloves; only the RHS says "Wear gloves". https://plants.ces.ncsu.edu/plants/hedera-helix/
  Fix: credit gloves to the RHS only.
- **HH2 Important.** `cultivars[1]` ('Baltica') says "Missouri Botanical Garden also lists it, as var. baltica". The
  MBG page has no 'Baltica' or "baltica". Only NC State lists 'Baltica' (and "Baltic Ivy"). Fix: delete the MBG
  clause.
- **HH3 Minor.** `health.prevention[0]` says NC State and MBG "both say mites can be a significant problem". NC State
  says only "English ivy is subject to aphids, mealybugs, caterpillars, mites, loopers and scale"; MBG says "Mites can
  be significant problem". Fix: credit the remark to MBG.
- **HH4 Minor.** conflicts[1] (mature size) gives MBG as "50 to 100 feet when climbing" but omits MBG's summary line
  "Height: 20.00 to 80.00 feet", which matches NC State. `identification.growth_habit[1]` is `confirmed` while
  conflicts[2] names it. Fix: add MBG's summary line; mark growth_habit[1] `conflicting`, or remove the conflict if
  the pages agree.
- **HH5 Minor.** `research_confidence.reason` says the RHS 'Glacier' claims are "single-source at most", but several
  `confirmed` claims use rhs-glacier as a confirming publisher (soil, propagation, `safety.people[0]`, diseases,
  prevention). Fix: make the reason match the claims, or make those claims single-source.

Shared: R2 (ivy), R3, R4.

Checked and correct: `minimum_c` 16 (UMD; no species page gives a figure); the 'Glacier' leaf-margin split; Kew rows.

## pachira-aquatica

Pet safety: correct. A species match: Money Tree (Money Plant), "Scientific Name: Pachira aquatica", non-toxic for
dogs, cats and horses ("Toxic Principles: None"; "Clinical Signs: Nausea, vomiting and loose stool"). NC State's
"Problem for Cats" tag and its cat symptoms are in the `safety.aspca` conflict. "Money plant" and "money tree" each
return only this entry. No Pachira glabra fact is used.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/money-tree

- **PA1 Important.** `taxonomy.synonyms[2]` "Bombax glabrum" (NC State "Previously known as") is not a synonym of
  this plant in either name list. WFO places "Bombax glabrum (Pasq.) A.Robyns" (wfo-0000568413) under
  ".../Pachira/glabra$Bombax/glabrum", a synonym of Pachira glabra. GBIF's match gives usageKey 4073225, status
  SYNONYM, acceptedUsageKey 4073899 (Pachira glabra). GBIF's synonym list for P. aquatica (3152235) does not include
  it. conflicts[1] says only that WFO and GBIF accept Pachira glabra; it does not say where Bombax glabrum belongs.
  A search for it would land on P. aquatica. https://list.worldfloraonline.org/matching_rest.php?input_string=Bombax%20glabrum
  Fix: remove it from `taxonomy.synonyms`, and state the WFO and GBIF placement in conflicts[1].
- **PA2 Important.** `identification.flowers[2]` (`conflicting`) and conflicts[4] say NC State says it "will not
  flower indoors or when braided". NC State says "houseplants are unlikely to flower" and "Houseplants are not likely
  to flower"; nothing about braiding. That agrees with MBG's "rarely flowers".
  https://plants.ces.ncsu.edu/plants/pachira-aquatica/ Fix: `confirmed` (ncsu + mbg), "houseplants seldom flower";
  delete conflicts[4].
- **PA3 Minor.** `identification.flowers[3]` (`confirmed`) gives the fruit as up to 12 in, which NC State's text and
  MBG ("to 12" long") say. NC State's fruit attribute says "It measures up to 5.5 inches long and 3.5 inches wide".
  Fix: record NC State's internal disagreement as a conflict.
- **PA4 Minor.** `identification.stems_and_roots[0]` (`confirmed`, ncsu + mbg): "flexible" is NC State only ("The
  trunks of these trees are so flexible that they can be braided"); MBG says only that it is often grown "in a braided"
  form. Fix: credit "flexible" to NC State.
- **PA5 Minor.** conflicts[0] (money plant) cites NC State's Crassula ovata page but does not say that the ASPCA
  lists jade (Jade Plant, Crassula argentea) as toxic to dogs, cats and horses. A jade owner who searches "money
  plant" lands on this non-toxic record. Fix: add the ASPCA jade entry to the conflict.

Shared: R4, R6 (`safety.people[1]`).

Checked and correct: `minimum_c` 18 and `ideal_c` 18 to 24 (NC State 65 to 75 °F; 45 °F is 7 °C; RHS H1B; UMD 16);
`safety.people[0]` (NC State "Poison Severity: Low", "possible carcinogen if seeds ingested by humans", "Houseplants
never produce seeds"); no advice on eating the seeds; the stamen-colour conflict; Kew rows.

## polyscias-fruticosa

Pet safety: correct. A related-species match through the three Polyscias guilfoylei entries (Coffee Tree,
Geranium-Leaf Aralia, Wild Coffee), toxic to dogs, cats and horses ("Saponin"; "Contact dermatitis, vomiting,
anorexia, depression"). False Aralia (non-toxic) is not carried over. `safety.people` is correctly `unknown`: NC
State has no poison section, only the tags problem for cats and dogs. Collisions: see R2.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/geranium-leaf-aralia

No record-specific finding. Shared: R1 (temperature.summary, growth_habit[1], disorders[1].likely_causes), R2, R3,
R4, R5.

Checked and correct: `minimum_c` 16 (MBG "Minimum indoor temperature for this plant is 60°F"); the RHS synonyms
(Aralia deleauana, Polyscias 'Deleauana'); NC State's 6 to 8 ft indoors and 25 ft native height; Kew rows.

## polyscias-scutellaria

Pet safety: correct. A related-species match through the same three P. guilfoylei entries, toxic for dogs, cats and
horses. "Polyscias scutellaria", "shield aralia", "Polyscias balfouriana" and "Balfourii" return nothing. Collisions:
see R2.

No record-specific finding. The P. balfouriana page is quoted "for reference only" in conflicts[1], and no
balfouriana fact is applied. No source makes 'Balfourii' a cultivar or synonym of P. scutellaria:
- NC State's P. balfouriana page gives "Previously known as: Aralia balfouriana, Panax balfourii" and never mentions
  scutellaria.
- WFO returns no match for "Polyscias scutellaria Balfourii" or "Polyscias scutellaria 'Balfourii'"; its only
  candidate is P. scutellaria (wfo-0000280144). "Polyscias balfourii" has no WFO entry. P. balfouriana (André)
  L.H.Bailey (wfo-0000280007) is accepted.
- GBIF's 20 synonyms of 3035778 include no Balfourii; GBIF has no Balfourii cultivar; P. balfouriana (3035891) is
  ACCEPTED.
- The RHS page gives only family, genus description and "Plant Range Malesia to SW Pacific".

Shared: R2, R3.

Checked and correct: Kew native rows (Maluku, New Guinea, Santa Cruz Is., Solomon Is., Vanuatu) and introduced rows
as recorded; `native_range[0]` `confirmed` with the RHS range; GBIF vernacular "Shield Aralia"; `minimum_c` 16 (UMD).

## radermachera-sinica

Pet safety: correct. No ASPCA entry for "Radermachera", "China doll", "serpent tree", "emerald tree" or "Asian bell
tree": `listed: false`, `match: none`, and all three animals `not-listed`. `safety.people` is correctly `unknown`:
neither MBG nor the RHS has a harm line.

- **RS1 Minor.** `growing_conditions.humidity[0]` gives MBG's "appreciates regular misting of the foliage", and
  `humidity[1]` gives UMD's doubt that misting does much. That disagreement has no conflicts entry. Fix: add one, or
  say in `humidity[1]` that MBG recommends misting.

Shared: R1 (growth_habit[1], leaves, temperature.summary[0]), R4, R5, R6 (light).

Checked and correct:
- Temperature: `minimum_c` 16 is the low end of MBG's night range ("60-65 degrees F. temperatures at night"), and
  `ideal_c` 21 to 24 comes from its day range ("70-75 degrees F. temperatures during the day"), per the day-and-night
  ruling. The RHS H1B band (10 to 15) and UMD's 16 are lower.
- Hardiness: RHS H1B; MBG zones 10 to 12.
- Size: the conflict (MBG 4 to 6 ft indoors; RHS "Max Height 1.5-2.5 metres", "unlikely to exceeed 2m").
- Native range: MBG "southern China and Taiwan" with "Native Range: Southern and eastern Asia"; RHS genus text; Kew
  native rows Assam, China South-Central, China Southeast, East Himalaya, Myanmar, Taiwan and Vietnam, and Gulf
  States INTRODUCED.
- Synonym Stereospermum sinicum (MBG "Synonymous with and formerly known as", GBIF); GBIF vernacular "China doll
  plant".
- Pruning, propagation and seasonal care as MBG and the RHS give them.

## Counts per record

| Record | Critical | Important | Minor |
|---|---|---|---|
| fatsia-japonica | 0 | 0 | 3 |
| ficus-altissima | 0 | 0 | 0 |
| ficus-benghalensis | 0 | 1 | 0 |
| ficus-microcarpa | 0 | 1 | 3 |
| ficus-pumila | 0 | 0 | 1 |
| hedera-helix | 0 | 2 | 3 |
| pachira-aquatica | 0 | 2 | 3 |
| polyscias-fruticosa | 0 | 0 | 0 |
| polyscias-scutellaria | 0 | 0 | 0 |
| radermachera-sinica | 0 | 0 | 1 |
| Shared (R1 to R7) | 0 | 2 | 5 |
| **Total** | **0** | **8** | **19** |

## Checked and correct

- Pet safety for all ten records: `listed`, `match`, dogs, cats and horses agree with the ASPCA pages and README rule
  5.
  - Species matches: fatsia (Japanese Aralia, Figleaf Palm), hedera (seven entries) and pachira (Money Tree).
  - Genus carry-over of toxic findings: the four Ficus records, through Weeping Fig, which is a genus-level entry
    ("Scientific Name: Ficus sp."). The ASPCA's only other Ficus entries, Fig and Indian Rubber Plant, are Ficus
    benjamina and are explained in conflicts, not listed. Ficus elastica, lyrata, retusa, microcarpa, pumila,
    benghalensis and altissima return nothing.
  - Related-species carry-over of toxic findings: both Polyscias records, through the three P. guilfoylei entries.
  - radermachera is correctly `not-listed` for all three animals.
  - No non-toxic value is carried over from another plant's entry (False Aralia, Japanese Aralia for the Polyscias
    records, Swedish Ivy, Grape Ivy).
  - Collisions are missing in four records (R2), and pachira's jade note is incomplete (PA5).
- Names, WFO ids, GBIF keys, authorship, group and family match `catalogue.json` for all ten. Synonyms are wrong in
  ficus-microcarpa (FM1) and pachira-aquatica (PA1), and one is missing in ficus-pumila (FP1).
- No record contains a watering schedule.
- °F to °C conversions are right throughout. `minimum_c` is right for all ten records: fatsia 16, altissima 16,
  benghalensis 18, microcarpa 20, pumila 16, hedera 16, pachira 18, fruticosa 16, scutellaria 16 and radermachera 16
  (MBG night range). `ideal_c` is missing in six (R3).
- RHS bands (H1A, H1B, H5) and USDA zones match the pages. Kew native-range rows match GBIF's WCVP rows in every
  record except benghalensis (FB1).
- hedera-helix gives invasiveness only as the sources state it, with no outdoor planting advice. pachira-aquatica
  uses no P. glabra fact. polyscias-scutellaria uses no P. balfouriana fact.
- Copycheck at 10 and 7 words: nothing copied.
- REPORT.md statements found to be wrong: the "aralia" collisions, including Aralia spinosa, are "a conflict where
  it concerns a record" (no record names Aralia spinosa, R2); "Confirmed claims re-read against both pages" (R1,
  HH1, HH3, PA4); and, by implication, the pachira flowering conflict (PA2).

## What each record needs

- **fatsia-japonica:** FJ1, FJ2, FJ3; shared R2 (castor oil plant, Aralia spinosa, False Aralia), R4, R5.
- **ficus-altissima:** shared R3, R7.
- **ficus-benghalensis:** FB1; shared R1 (watering.approach, prevention[1]), R4, R6 (conflicts[3]), R7.
- **ficus-microcarpa:** FM1, FM2, FM3, FM4; shared R1 (growth_habit), R3, R4, R5, R7.
- **ficus-pumila:** FP1; shared R1 (summary, growth_habit[0] and [1], container_and_drainage[0],
  disorders[0].likely_causes), R3, R4, R5, R7.
- **hedera-helix:** HH1, HH2, HH3, HH4, HH5; shared R2 (ivy), R3, R4.
- **pachira-aquatica:** PA1, PA2, PA3, PA4, PA5; shared R4, R6 (safety.people[1]).
- **polyscias-fruticosa:** shared R1 (temperature.summary, growth_habit[1], disorders[1].likely_causes), R2 (Aralia
  spinosa), R3, R4, R5.
- **polyscias-scutellaria:** shared R2 (Aralia spinosa), R3.
- **radermachera-sinica:** RS1; shared R1 (growth_habit[1], leaves, temperature.summary[0]), R4, R5, R6 (light).
