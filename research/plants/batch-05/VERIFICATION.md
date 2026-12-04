# Batch 05: independent verification

Checked on 2026-12-04 by a read-only fact-checker. No record was edited. Every cited page (99 URLs) was fetched with
`tools/fetch_text.py` (ASPCA pages through `aspca_lookup.py`) and read; all returned 200. Quotes below come from those
fetched texts. REPORT.md was treated as unverified.

How the checks were run:

- Pet safety first. `aspca_lookup.py` was run for every scientific name, synonym, common name and cultivar name in
  the ten records, and also for "Alocasia", "Caladium hortulanum", "Fittonia verschaffeltii", "Anthurium
  scherzeranum", "prayer plant", "calathea", "zebra plant", "never-never plant", "mosaic plant", "Ctenanthe" and
  "Stromanthe". Every matching ASPCA entry was opened, and `listed`, `match`, `listed_as`, dogs, cats and horses were
  compared with README rule 5. Non-toxic was never carried over from a genus, related-species or other-plant entry;
  toxic was. The synonyms used for a species match (Fittonia verschaffeltii, Caladium hortulanum) were checked in WFO,
  GBIF, NC State, MBG and the RHS. Common-name collisions (elephant ear, taro, caladium, malanga, ape, mosaic plant,
  flamingo flower, never-never plant, prayer plant, calathea) were checked for a conflicts entry.
- Each record was flattened to `path [basis] [sources]: text` and every claim was compared with the cited pages
  (NC State species and genus pages, MBG, RHS, UF, ASPCA, WFO, GBIF and every UMD page). A script listed every
  `confirmed` claim with fewer than two non-UMD publishers, and every claim whose text names a publisher it does not
  cite; both lists were read claim by claim.
- Temperatures: `minimum_c` was recomputed from every cited page (RHS cultivation text and the H code read after the
  H1A to H7 legend, NC State species and genus text, MBG text, UMD) and the degree F conversions were redone.
- Names were compared with `catalogue.json` and `tools/name-decisions.tsv`: scientific name, WFO id, GBIF key,
  authorship, group, family and the `taxonomy_check` and `name_check` flags. WFO matching was tried once each for
  Colocasia esculenta, Anthurium andraeanum, Anthurium clarinervium, Fittonia albivenis, Alocasia amazonica,
  Alocasia × mortfontanensis, Alocasia zebrina and Stromanthe sanguinea. None timed out.
- Confidence was compared with the README table; every record was searched for a watering schedule.
- `python3 -I tools/validate.py batch-05/*.json`: `10/10 records valid`.
- `python3 -I tools/copycheck.py batch-05/*.json`: `0 copied run(s) of 10+ words`.
- `python3 -I tools/copycheck.py --n 7 batch-05/*.json`: `0 copied run(s) of 7+ words`.

Severity: **Critical** = wrong pet-toxicity value, or care advice that could kill the plant or harm a person or pet.
**Important** = unsupported claim, wrong basis, copied text, broken rule. **Minor** = wording or a weak choice.

Result: **0 Critical, 19 Important, 19 Minor** (14 Important and 13 Minor per-record, plus R1 to R5 Important and
R6 to R11 Minor, the shared items, counted once each). No pet-toxicity value (dogs, cats, horses) is wrong in any
record.

## Findings that recur across records

R1 to R5 are Important, R6 to R11 Minor. They are listed once here and not repeated in the per-record counts.

1. **R1. Important. Root-rot signs marked `confirmed` although only UMD gives the signs.**
   `health.diseases[0].signs` reads "UMD's general signs: yellowing, browning and dieback of leaves, brown or black
   soft roots or crown, poor growth and sometimes wilting" and is `confirmed` with UMD plus the species pages. The
   species pages only name root rot or rots (NC State fittonia: "Overwatering can cause root rot"; MBG fittonia:
   "Rots may occur if plant…"); none gives these signs. UMD's general pages count as one publisher, so the exact fact
   has one publisher. Affects fittonia-albivenis (umd-root-rots, ncsu, mbg), anthurium-andraeanum (umd-root-rots, ncsu,
   rhs) and anthurium-clarinervium (umd-root-rots, rhs). https://extension.umd.edu/resource/root-rots-indoor-plants
   Fix: `single-source` (umd-root-rots) for the signs; put "NC State / MBG / the RHS name root rot for this plant" in a
   separate claim with those sources (or in `likely_causes`).
2. **R2. Important. Bundled claims: two different facts from different publishers under one `confirmed`.**
   - alocasia-macrorrhizos `growing_conditions.temperature.hardiness`: "USDA zones 9 to 11 (MBG); RHS band H1A".
     https://www.rhs.org.uk/plants/197177/alocasia-macrorrhizos/details
   - alocasia-mortfontanensis `growing_conditions.temperature.hardiness`: "USDA zones 10 to 12 (NC State); RHS band
     H1A".
   - alocasia-mortfontanensis `identification.flowers`: NC State's "cream-white spadix inside a light green spathe"
     and the RHS 'Polly' page's "yellow spathe flowers" are different facts about different plants; and
     `cultivars[0]` ('Polly', `confirmed`) joins NC State's "about 2 ft" to the RHS's "10 to 50 cm", which disagree.
   - fittonia-albivenis `care.seasonal_care`: "The RHS says to keep it barely moist in winter; MBG says room
     temperature should stay above 55 °F"; `growing_conditions.container_and_drainage`: NC State's shallow roots plus
     UMD's drainage advice; `health.disorders[0].action`: NC State's draughts and sun plus MBG's humidifier.
   - anthurium-andraeanum `care.seasonal_care`: MBG (no dormancy, bright winter light) plus the RHS (above 18 °C,
     water sparingly); `health.pests[3].signs`: "NC State lists aphids and MBG lists whitefly"; and
     `care.watering.signs_of_underwatering` (mbg, ncsu-g): MBG's "foliage may scorch in dry or draughty places" and
     the genus page's "leaf tips turn brown if humidity is too low". Both are about air, not soil; neither page gives
     them as signs of underwatering.
   Fix: split each into one claim per publisher, `single-source`, or `conflicting` where the figures differ. Move the
   anthurium humidity signs to a low-humidity disorder, and mark underwatering signs `unknown` unless a cited page
   gives them (UMD's drought page is not cited in that record).
3. **R3. Important. NC State's poison symptoms are shortened, and the most serious item is dropped.**
   - alocasia-mortfontanensis `safety.people` ends the list at "delirium". NC State: "difficulty speaking, nausea,
     diarrhea, vomiting, delirium, and possible death". https://plants.ces.ncsu.edu/plants/alocasia-x-mortfontanensis/
   - alocasia-macrorrhizos and alocasia-zebrina `safety.people` cite the genus page but give only mouth and throat
     irritation, nausea, vomiting and diarrhoea. The page says "difficulty of speaking; nausea and diarrhea,
     vomiting, delirium, and death". https://plants.ces.ncsu.edu/plants/alocasia/
   - caladium-bicolor: NC State's "Ingestion by livestock or pets may cause death." appears in no claim.
     https://plants.ces.ncsu.edu/plants/caladium-bicolor/
   Fix: give the full NC State list, including death, in `safety.people` (people text only), and add the caladium
   livestock and pets sentence as a single-source (ncsu) claim beside the ASPCA values.
4. **R4. Important. Light `confirmed` with no conflict although a cited page gives some direct sun.**
   - fittonia-albivenis `growing_conditions.light` ("direct sun scorches or shrivels the leaves"). NC State's
     attribute list gives "Partial Shade (Direct sunlight only part of the day, 2-6 hours)" while its text says
     "Leaves will shrivel and fall off in dry air, drafts, or direct sun". The RHS Verschaffeltii and Argyroneura
     Group pages give "Aspect: East–facing or South–facing or West–facing". https://plants.ces.ncsu.edu/plants/fittonia-albivenis/
   - anthurium-andraeanum `growing_conditions.light` ("direct sun scorches the leaves (NC State, MBG)"). NC State's
     attribute list gives the same "Partial Shade (Direct sunlight only part of the day, 2-6 hours)" while its text
     says "Direct sun can scorch its leaves". MBG says "part or diffused sun in summer, but avoid full sun", not
     that sun scorches. The RHS gives "Position: Partial shade". https://plants.ces.ncsu.edu/plants/anthurium-andraeanum/
   - alocasia-macrorrhizos `growing_conditions.light` (mbg, rhs) has no light conflict, while the cited UF page says
     "Most prefer full sun" (for elephant ears as a group) and the cited NC State genus page says "prefers a shaded
     site". https://gardeningsolutions.ifas.ufl.edu/plants/ornamentals/elephant-ears/
   Fix: add a `growing_conditions.light` conflict to each and make the claim `conflicting`, as for RO1 and ZE1 in
   batch 04. Attribute "scorch" only to the pages that say it.
5. **R5. Important. Scale signs name the wrong kind of scale.** UMD's scale page lists Fittonia and Alocasia only under
   fern scale, an armoured scale: "nerve plant (Fittonia)" and "aroids (Alocasia, Anthurium, Monstera, Philodendron,
   Rhaphidophora)". Its signs are "a prominent white flecking or snowy flocking on plant surfaces" and yellow spotting.
   Anthurium is listed under both soft scale and fern scale. The records give only the soft-scale sign ("the main
   sign of soft scale is honeydew"): fittonia-albivenis `health.pests[1].signs`, alocasia-macrorrhizos
   `health.pests[2].signs`, anthurium-andraeanum `health.pests[1].signs` and anthurium-clarinervium
   `health.pests[1].signs`. https://extension.umd.edu/resource/scale-insects-indoor-plants
   Fix: fittonia and alocasia give the fern-scale signs (white flecking, yellow spotting) and name fern scale; the
   anthuriums give both kinds.
6. **R6. Minor. Other sources' pet remarks are not recorded as claims.** NC State's tags ("Problem for Cats", "Problem
   for Dogs" on the aroid pages; "Non-Toxic for Cats/Dogs/Horses" on fittonia; stromanthe's "pet friendly" appears only
   in `research_confidence.reason`) and the RHS lines ("TOXIC to pets" on the alocasia pages; "Humans/Pets: Harmful if
   eaten" on colocasia and the anthuriums) are not claims in any record. README rule 5 says they are added as claims.
   Fix: add single-source claims for each; leave the ASPCA values as they are.
7. **R7. Minor. UMD's 2-inch finger test sits beside "never let it dry out".** colocasia-esculenta, caladium-bicolor
   and stromanthe-thalia (NC State and MBG: keep evenly moist) and fittonia-albivenis (RHS: just moist) give UMD's test
   without UMD's own caveat that it "works for most plants but there are exceptions".
   https://extension.umd.edu/resource/watering-indoor-plants Fix: say in the claim that the species pages want the mix
   kept moist, so the test is only a check, not a trigger to let the mix dry 2 inches down.
8. **R8. Minor. A second disease entry, "Rot named for this plant", duplicates root rot** in alocasia-macrorrhizos,
   alocasia-mortfontanensis, alocasia-zebrina and stromanthe-thalia. Fix: merge it into the root-rot entry and cite the
   species page there.
9. **R9. Minor. Claim text names a publisher the claim does not cite.** UMD-only pest claims add "NC State, MBG and
   the RHS name X as a pest of this plant" with only the UMD id in `sources` (andraeanum, clarinervium, ctenanthe,
   fittonia, macrorrhizos, mortfontanensis, stromanthe, zebrina). Also: alocasia-macrorrhizos `identification.leaves`
   (RHS figures, sources mbg) and `health.disorders[1].action` ("(MBG, RHS)", sources mbg); alocasia-mortfontanensis
   `identification.stems_and_roots` ("(RHS, NC State)", sources ncsu); caladium-bicolor `health.disorders[1].action`
   ("(NC State, MBG)", sources ncsu). The pages do say these things; the `sources` lists are incomplete. Fix: add the
   ids, or split the claim.
10. **R10. Minor. Generic UMD pest entries for pests no cited page names.** colocasia-esculenta (mealybugs, scale),
    caladium-bicolor (mealybugs, scale; the claim itself says "No source used here names scale as a pest of this
    species") and ctenanthe-burle-marxii (scale). NC State and MBG say "No serious insect or disease problems" for
    colocasia and caladium. Fix: drop them, or move them to a general note labelled as UMD's houseplant list.
11. **R11. Minor. "The live WFO check timed out" cannot be reproduced.** `research_confidence.reason` says it in
    colocasia-esculenta, anthurium-andraeanum, anthurium-clarinervium and fittonia-albivenis, and REPORT.md repeats it.
    On 2026-12-04 each matching URL returned 200 in under a second: Colocasia esculenta wfo-0000917419, Anthurium
    andraeanum wfo-0000221364, Anthurium clarinervium wfo-0000223197, Fittonia albivenis wfo-0000691246 (all placed).
    The fetch cache already held a successful Anthurium andraeanum response at 18:16 on the day the batch was written.
    https://list.worldfloraonline.org/matching_rest.php?input_string=Colocasia%20esculenta Fix: cite the WFO matching
    URL in each and delete the timeout sentence.

## alocasia-macrorrhizos

Pet safety: correct. No ASPCA entry names the species; "Alocasia (Elephant's Ear)", Alocasia spp., lists dogs, cats
and horses as toxic, and the toxic findings carry over at `match: genus`. The elephant-ear, taro and Elephant-Ear Begonia
collisions are recorded. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/alocasia

- **MC1 Important.** `growing_conditions.temperature.minimum_c` is 16, and `ideal_c` is null. The record cites NC State's
  Alocasia genus page (ncsu-g), which says "Elephant's Ear grows best where annual daytime temperatures range from 68 to
  77 degrees Fahrenheit" (20 to 25 °C). Under the safety-first rule, and the batch-04 BI1 precedent, the highest
  minimum from a cited page is 20. REPORT.md's "No source gives an ideal temperature range except NC State for
  anthurium-andraeanum" is wrong. https://plants.ces.ncsu.edu/plants/alocasia/ Fix: `minimum_c: 20`, `ideal_c` 20 to
  25, both labelled as genus advice; record the spread (genus page 20, MBG 60 to 65 °F, about 16 to 18, RHS above 15)
  in the temperature conflict.
- **MC2 Important.** `care.pruning` says "The RHS gives no pruning advice for this species" (single-source, rhs). The
  RHS page says "No pruning required". The claim denies what the cited source says (batch-04 RO2).
  https://www.rhs.org.uk/plants/197177/alocasia-macrorrhizos/details Fix: "The RHS says no pruning is required."
- **MC3 Important.** `identification.native_range` reports MBG only as saying the native region "is unclear". MBG's
  summary line says "Native Range: Australia, Malesia, Papuasia". The text says "it is unclear as to the specific
  geographic regions where this plant was originally native". The guide asks for both, and with the summary included,
  MBG agrees broadly with Kew and the RHS. The conflicts[4] entry ("MBG says the original native region is unclear")
  overstates the disagreement.
  https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=276573&isprofile=1&basic=Alocasia%20macrorrhizos
  Fix: report MBG's summary range and its caveat, and reword or drop the conflict.
- **MC4 Minor.** `common_names` includes "ape" (gbif-vern). The ASPCA's "Elephant Ears (Caladium hortulanum)" and "Taro
  (Caladium hortulanum)" entries list "Ape" as another name. The safety.aspca conflict names elephant ear and taro but
  not ape. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/elephant-ears-caladium-hortulanum
  Fix: add "ape" to the collision list.
- **MC5 Minor.** `cultivars[0]` ('Borneo Giant') follows the NC State genus page's sequence of attributes closely.
  MBG's spread is 6 to 8 ft in its summary but "6-10' wide" in its text, and the record does not note the difference.
  Fix: reword the blurb; note MBG's two figures.
- **MC6 Minor.** `growing_conditions.soil` (`confirmed`) stresses "well drained"; MBG gives "Water: Medium to wet" and
  "Tolerate: Wet Soil". Fix: say MBG says the plant tolerates wet soil.

## alocasia-mortfontanensis

Pet safety: correct. Genus entry Alocasia spp., toxic for dogs, cats and horses, carried over at `match: genus`;
collisions recorded. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/alocasia

- **MO1 Important.** `taxonomy.wfo_id` is wfo-0000949596 ("Alocasia mortfontanensis André", unplaced), but
  `catalogue.json` gives wfo-0000839475 ("Alocasia amazonica Reark", unplaced), and the record does not say why it
  departs. The `name-decisions.tsv` row (provisional, "WFO holds 'amazonica' unplaced") refers to the catalogue's id.
  REPORT.md says the WFO "Alocasia amazonica" result could not be fetched; it returned 200 today: wfo-0000839475,
  placement empty. https://list.worldfloraonline.org/matching_rest.php?input_string=Alocasia%20amazonica
  Fix: use the catalogue's id, or record a taxonomy conflict that cites both WFO results and says which is used.
- **MO2 Minor.** `cultivars[1]` ('Bambino') tracks NC State's wording ("dwarf, glossy, arrowhead-shaped, dark green
  leaves with bold light green or white veins"). Fix: reword.
- R2 (hardiness, flowers, 'Polly') and R3 ("possible death") also apply.

## alocasia-zebrina

Pet safety: correct. Genus entry Alocasia spp. (toxic for dogs, cats and horses); `match: genus`. No ASPCA entry uses
"zebra alocasia"; the ASPCA "zebra plant" entries (Calathea, Haworthia, Cryptanthus) are a different name.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/alocasia

Names: the record follows the catalogue (wfo-0000950431, "G.W.Johnson & R.Hogg") and records the authorship conflict
(WFO also holds an unplaced "K.Koch & Veitch" name; GBIF gives "Veitch ex J.Dix"). That is correct.

- **ZB1 Important.** `identification.native_range` (`conflicting`, rhs and kew) and conflicts[4] say "Kew's
  checklist (via GBIF) has no native rows… the only row is an introduced record for Taiwan". The cited GBIF
  distribution page has one row, and it is not Kew's: "INTRODUCED","source":"The National Checklist of Taiwan
  (Catalogue of Life in Taiwan, TaiCOL)". No WCVP row exists, so "kew" cites nothing, and a missing record does not
  contradict the RHS's "Philippines" (batch-04 MR1: a false native-range conflict).
  https://api.gbif.org/v1/species/11344748/distributions?limit=300
  Fix: make `native_range` `single-source` (rhs), relabel the source as GBIF/TaiCOL or drop it, and delete conflicts[4].
- **ZB2 Important.** `minimum_c` is 15 (RHS) and `ideal_c` is null. The record cites the NC State genus page (ncsu-g),
  which gives 68 to 77 °F (20 to 25 °C), as in MC1. https://plants.ces.ncsu.edu/plants/alocasia/ Fix: `minimum_c: 20`
  labelled as genus advice, with `ideal_c` 20 to 25 and a temperature conflict (RHS above 15 °C).
- **ZB3 Minor.** `cultivars[0]` is 'Sarian', described in the record itself as "a hybrid with A. micholitziana… it is
  not this species". Fix: move it to a note or a "related hybrids" line.
- R3 also applies.

## anthurium-andraeanum

Pet safety: correct. No ASPCA entry for the species or the genus; the five Anthurium scherzeranum entries are toxic
(Flamingo Flower: "Toxic to Dogs, Toxic to Cats, Toxic to Horses"; the other four, dogs and cats). Toxic carries over at
`match: related-species`, and the flamingo-flower collision is recorded.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/flamingo-flower

Temperature: `minimum_c` 18 with ideal 18 to 27 is right (NC State 65 to 80 °F; the RHS above 18 °C; MBG 60 °F, 16 °C;
the NC genus page 65 to 85 °F).

- **AN1 Important.** conflicts[3] (care.fertilising) resolution: "UMD's general guidance is lighter feeding". No UMD
  fertiliser page is cited in this record (its UMD sources are root rots, low light, repotting, mealybugs and scale),
  and none of those pages gives feeding advice. Fix: delete the sentence, or cite the UMD page that says it.
- **AN2 Minor.** `health.diseases[1].action` (leaf spot) is "NC State says it occurs when air circulation is poor or the
  foliage gets wet": a cause, not an action. Fix: move it to a cause, and make the action "improve air movement and keep
  water off the leaves".
- **AN3 Minor.** The cited UMD repotting page says "Epiphytes or air plants (orchids, bromeliads, and anthuriums)…
  If they are grown in regular potting mix, their roots may rot", and conflicts[4] already draws on that page; no soil
  or container claim uses the fact. https://extension.umd.edu/resource/potting-and-repotting-indoor-plants Fix: add it
  to `growing_conditions.soil` (single-source, umd-repotting).
- R1, R2 (seasonal_care, aphids and whitefly, underwatering signs), R4, R5 and R11 also apply.

## anthurium-clarinervium

Pet safety: correct, as for anthurium-andraeanum (related-species; toxic for dogs, cats and horses).
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/flamingo-flower

Temperature: `minimum_c` 18 matches the RHS ("keep above 18°C").

- **CL1 Important.** `identification.leaves` (single-source, rhs) says "NC State's genus page describes the species as
  having large, glossy, velvety, heart-shaped dark green leaves with white veins". NC State is not among the record's
  sources (the 17 sources are UMD, the RHS, GBIF and the ASPCA). The genus page does say "large, glossy, velvety,
  heart-shaped, dark green leaves with white veins, orange berries". https://plants.ces.ncsu.edu/plants/anthurium/
  Fix: add the genus page as a source (labelled genus page) and cite it on the claim. Then re-check the temperature
  against it: its 65 to 85 °F gives 18 °C, the same as now.
- **CL2 Important.** `health.disorders[0].likely_causes` reads "The RHS recommends bright, indirect light for this
  plant" with sources umd-excess-light. The text is not a cause, and the source does not say it. Fix: cause = "too much
  direct sun (UMD general)"; put the RHS light advice in the light claim with the rhs id.
- **CL3 Minor.** UMD's anthurium potting-mix fact (see AN3) is not used, although umd-repotting is cited. Fix: as AN3.
- R1, R5, R7 and R11 also apply.

## caladium-bicolor

Pet safety: correct. The ASPCA lists the plant under Caladium hortulanum. WFO places both "Caladium hortulanum"
candidates as "…Caladium/bicolor$Caladium/hortulanum"; GBIF lists "Caladium ×hortulanum Birdsey SYNONYM"; NC State
gives it as a previous name, MBG says "Synonymous with C. x hortulanum", and the RHS marks the hortulanum page as a
synonym. So `match: species` is right. The entries are 'Caladium' (dogs, cats and horses toxic), 'Elephant Ears
(Caladium hortulanum)' and 'Taro (Caladium hortulanum)' (dogs and cats). The elephant ears, taro and malanga collisions
are recorded. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/caladium

Temperature: `minimum_c` 16 is right (MBG nights 60 °F; UMD 60 °F).

No per-record findings. R3 (NC State's "Ingestion by livestock or pets may cause death"), R7, R9 and R10 apply.

## colocasia-esculenta

Pet safety: correct. Species match through three entries: 'Elephant Ears (Colocasia esculenta)' (dogs, cats and
horses), 'Malanga' and 'Taro (Colocasia esculenta)' (dogs and cats). The Caladium hortulanum entries, which share
"elephant ears", "taro", "caladium" and "malanga", are recorded as a collision.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/elephant-ears-colocasia-esculenta

Temperature: `minimum_c` 21 is right. The RHS says "Requires 21 degrees minimum to stay evergreen"; MBG's 45 °F (7 °C)
and the RHS H1B are lower.

- **CO1 Important.** conflicts[0] (health.diseases[0].signs) sets the RHS "Generally disease-free" against UMD's root
  rot. RESEARCHER.md (batch-04 lesson) says this is not a conflict: the RHS line is a general statement, not a denial
  of root rot from wet compost. https://www.rhs.org.uk/plants/4248/colocasia-esculenta/details Fix: delete conflicts[0]
  and keep the root-rot claim with its own basis.
- **CO2 Important.** `safety.people` says cooking makes the plant safe and attributes this to NC State and MBG. NC
  State says "Poisonous until cooked. Poisons neutralized by thoroughly drying or cooking the plant or by steeping it in
  water". MBG says nothing about poison or cooking; it says only that the plant is "commercially grown as a food crop in
  Hawaii (poi is made from the tubers)".
  https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=276338&isprofile=1&basic=Colocasia%20esculenta
  Fix: attribute the cooking statement to NC State only; MBG supports only "grown as a food crop".
- R6 (RHS "Humans/Pets"), R7, R10 and R11 also apply. The NC State "Causes Contact Dermatitis: No" against the RHS
  "skin/eye irritant" conflict is real and correctly recorded.

## ctenanthe-burle-marxii

Pet safety: correct. No ASPCA entry for Ctenanthe, C. burle-marxii, its synonym or any of its names; `listed: false`,
`match: none`, all three `not-listed`. The non-toxic Calathea and Maranta entries are not carried over.

Temperature: `minimum_c` 16 is right (UMD night 60 to 68 °F; the RHS H1B is lower).

- **CT1 Important.** `care.pruning` is `unknown` ("No source used here gives pruning advice for this plant"). The
  cited RHS page says "No pruning required". `unknown` is only for facts no cited page covers.
  https://www.rhs.org.uk/plants/5026/ctenanthe-burle-marxii/details Fix: single-source (rhs) "The RHS says no pruning
  is required."
- **CT2 Important.** The only common name, "Fishbone prayer plant" (gbif-vern), collides with the ASPCA's "Prayer
  Plant" and "Red Veined Prayer" entries (Calathea insignis, non-toxic). The record has no safety.aspca conflict; the
  collision appears only indirectly in `safety.toxic_principles` ("calathea and maranta entries… are not applied").
  https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/prayer-plant Fix: add a safety.aspca
  conflict saying that "prayer plant" names a different, non-toxic plant and must not be used for lookup.
- **CT3 Minor.** conflicts[0] says GBIF gives "fishbone prayer plant" for C. burle-marxii; GBIF's vernacular list also
  has Portuguese "Nunca-nunca" (never-never) for this species, which bears on the never-never plant conflict.
  https://api.gbif.org/v1/species/2762406/vernacularNames?limit=100 Fix: mention it in the conflict.
- R9 and R10 also apply.

## fittonia-albivenis

Pet safety: correct. The ASPCA "Nerve Plant" entry is Fittonia verschaffeltii, non-toxic for dogs, cats and horses.
That name is a synonym: WFO wfo-0000691250 is placed "…Fittonia/albivenis$Fittonia/verschaffeltii"; GBIF lists
"Fittonia verschaffeltii (Lem.) Van Houtte SYNONYM"; NC State gives it as a previous name; and the RHS Verschaffeltii
Group page gives "Synonyms: Fittonia verschaffeltii". So the species match, and the non-toxic values, are valid. The
Mosaic Plant (Bertolonia mosaica) collision is recorded.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/nerve-plant

Temperature: `minimum_c` 15 is right (the RHS H1A above 15 °C; MBG 55 °F, 13 °C). NC State's "Recommend watering two
times a week" was correctly left out.

- **FI1 Minor.** `care.pruning` (`confirmed`, ncsu and mbg: pinch the tips) does not mention that both cited RHS pages
  say "No pruning required". https://www.rhs.org.uk/plants/84077/fittonia-albivenis-argyroneura-group/details Fix: add
  the RHS line and a pruning conflict.
- **FI2 Minor.** `identification.mature_size_indoors` (`confirmed`, ncsu and mbg) gives "up to about 8 in tall and
  1.5 ft wide", which is NC State's native-habitat figure ("In its native habitat… up to 8 inches tall, and spreads to
  about 18 inches wide"). MBG's summary gives "Height: 0.25 to 0.50 feet; Spread: 0.50 to 1.00 feet". Fix: say the NC
  State figure is for the wild and give MBG's as the cultivated size, `conflicting`.
- **FI3 Minor.** The native-range "conflict" consists of shorter lists (NC State omits Ecuador, MBG gives two countries,
  the RHS one). These are subsets, not contradictions. Fix: give Kew's list `single-source` and drop the conflict, or
  call it a difference in coverage.
- R1, R2 (seasonal_care, container_and_drainage, disorders[0].action), R4, R5, R6, R7 and R11 also apply. The
  withering conflict (NC State: dry air; MBG: humidity too high) is real and correctly recorded.

## stromanthe-thalia

Pet safety: correct. No ASPCA entry for Stromanthe, S. thalia, S. sanguinea or any of its names; `not-listed` for all
three. Names: WFO and GBIF treat S. sanguinea as a synonym of S. thalia, while the RHS treats it as "Correct"; this is
recorded. Temperature: `minimum_c` 16 is right (UMD 16 °C; MBG 50 °F, 10 °C; RHS H1B).

- **ST1 Important.** `common_names[2]` is "calathea 'Triostar'" (RHS 'Triostar' page, synonym "Calathea 'Triostar'"),
  and the same page says "hence why these are often called 'Prayer Plants'". Both names collide with ASPCA entries:
  "Calathea" (Calathea spp.) and "Prayer Plant" (Calathea insignis), both non-toxic. The record has no safety.aspca
  conflict, and the lookup was run with the parenthetical in the name ("calathea 'Triostar' (RHS name for the
  cultivar)", 0 matches). https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/calathea
  Fix: add a safety.aspca conflict saying "calathea" and "prayer plant" name different, non-toxic plants, and that the
  non-toxic status does not carry over.
- **ST2 Minor.** `cultivars[0]` ('Triostar') tracks NC State ("undersides solid pink to burgundy with pink
  variegation"). Fix: reword.
- R6 (NC State "pet friendly" appears only in `research_confidence.reason`), R7 and R8 also apply.

## Counts per record

| Record | Critical | Important | Minor |
|---|---|---|---|
| alocasia-macrorrhizos | 0 | 3 | 3 |
| alocasia-mortfontanensis | 0 | 1 | 1 |
| alocasia-zebrina | 0 | 2 | 1 |
| anthurium-andraeanum | 0 | 1 | 2 |
| anthurium-clarinervium | 0 | 2 | 1 |
| caladium-bicolor | 0 | 0 | 0 |
| colocasia-esculenta | 0 | 2 | 0 |
| ctenanthe-burle-marxii | 0 | 2 | 1 |
| fittonia-albivenis | 0 | 0 | 3 |
| stromanthe-thalia | 0 | 1 | 1 |
| Shared (R1 to R11) | 0 | 5 | 6 |
| **Total** | **0** | **19** | **19** |

## Checked and correct

- Pet safety for all ten records: `listed`, `match`, dogs, cats and horses agree with the ASPCA pages and README
  rule 5. Fittonia's non-toxic values come from a true species match through the synonym Fittonia verschaffeltii. No
  non-toxic value is carried over from a genus, related-species or other-plant entry. Toxic findings are carried over
  for the alocasias (genus) and the anthuriums (related species, A. scherzeranum). Ctenanthe and stromanthe are correctly
  `not-listed`. The elephant ear, taro, caladium, malanga, mosaic plant, flamingo flower and never-never plant
  collisions are recorded; the prayer plant, calathea and ape collisions are not (CT2, ST1, MC4).
- Names, GBIF keys, authorship, group and family match `catalogue.json` for all ten. WFO ids match for nine
  (alocasia-mortfontanensis differs, MO1). The stromanthe sanguinea/thalia split and the zebrina authorship conflict are
  recorded correctly.
- WFO retries: all eight matching URLs answered 200 (see R11 and MO1).
- No record contains a watering schedule. The only intervals are feeding intervals (allowed) and MBG's daily misting
  for humidity.
- `minimum_c` and the °F to °C conversions are right for eight records: ctenanthe 16, stromanthe 16, mortfontanensis 16
  (NC State 60 °F = 15.6), colocasia 21, caladium 16, andraeanum 18, clarinervium 18 and fittonia 15. The two that
  cite the NC State Alocasia genus page are wrong (MC1, ZB2).
- Copycheck at 10 and 7 words: nothing copied.
- REPORT.md statements found to be wrong: no ideal range except anthurium (MC1, ZB2); WFO timed out (R11); WFO
  "Alocasia amazonica" could not be fetched (MO1).

## What each record needs

- **alocasia-macrorrhizos:** MC1, MC2, MC3, MC4, MC5, MC6; shared R2 (hardiness), R3, R4, R5, R8, R9.
- **alocasia-mortfontanensis:** MO1, MO2; shared R2 (hardiness, flowers, 'Polly'), R3, R8, R9.
- **alocasia-zebrina:** ZB1, ZB2, ZB3; shared R3, R8, R9.
- **anthurium-andraeanum:** AN1, AN2, AN3; shared R1, R2 (seasonal_care, pests[3], signs_of_underwatering), R4, R5,
  R6, R9, R11.
- **anthurium-clarinervium:** CL1, CL2, CL3; shared R1, R5, R6, R7, R9, R11.
- **caladium-bicolor:** no own findings; shared R3 (livestock or pets may cause death), R6, R7, R9, R10.
- **colocasia-esculenta:** CO1, CO2; shared R6, R7, R10, R11.
- **ctenanthe-burle-marxii:** CT1, CT2, CT3; shared R9, R10.
- **fittonia-albivenis:** FI1, FI2, FI3; shared R1, R2 (seasonal_care, container_and_drainage, disorders[0].action),
  R4, R5, R6, R7, R9, R11.
- **stromanthe-thalia:** ST1, ST2; shared R6, R7, R8, R9.
