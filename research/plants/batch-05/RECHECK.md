# Batch 05: re-check after fix round 1

Checked 2026-12-04 by an independent read-only fact-checker. No record, REPORT.md or VERIFICATION.md was edited, and
nothing was committed. Pages were fetched with `tools/fetch_text.py` (every ASPCA entry page was read the same way;
`aspca_lookup.py` was used for the lookups). The fixer's "Fix round 1" section of REPORT.md was treated as unverified.

## Tool results

- `python3 -I tools/validate.py batch-05/*.json`: `10/10 records valid`
- `python3 -I tools/copycheck.py batch-05/*.json`: `0 copied run(s) of 10+ words`
- `python3 -I tools/copycheck.py --n 7 batch-05/*.json`: `0 copied run(s) of 7+ words`

REPORT.md's per-plant table (c/s/x/e/u, conflicts, confidence, and the publisher counts in the "Sources used" column)
was recounted from the JSON by script: all ten rows match. Two scripted structure checks found nothing: no
`confirmed` claim with fewer than two publishers (UMD pages count once), no `single-source` claim with more than one,
no conflicts entry whose field resolves to a claim that is not `conflicting`, no `conflicting` claim without an entry
at its exact path, no `unknown` claim with sources. No record contains a watering schedule; the only intervals are
feeding intervals (RHS "every 2-3 weeks", NC State "weekly") and MBG's "daily foliage mist".

## What was fetched

All 105 cited URLs (99 + the extras added in the fix) returned 200 and were read: NC State species and genus pages,
MBG, RHS, UF, every UMD page, WFO matching pages, GBIF distributions and vernacular names (re-fetched for Kew rows and
for "ape" and "nunca-nunca"), and the ASPCA entries: Alocasia, Flamingo Flower, Oilcloth Flower, Painter's Pallette,
Pigtail Plant, Tail Flower, Caladium, Elephant Ears and Taro (Caladium hortulanum), Elephant Ears, Malanga and Taro
(Colocasia), Nerve Plant, Mosaic Plant, Elephant-Ear Begonia, Prayer Plant, Calathea and the other Calathea/Maranta
entries via the lookup. `aspca_lookup.py` was re-run for every accepted name, synonym and common name in the ten
records, plus "ape", "prayer plant", "calathea", "zebra plant", "peacock plant", "Calathea stromata", "Colocasia
macrorrhizos" and "Xanthosoma".

## Verdict counts

38 ids: **37 verified fixed, 1 not fixed (R6, clarinervium only), 0 fix wrong, 0 disagreement upheld.** Six of the
"verified fixed" carry a residue that is listed under New findings (R2, R3, R7, MC6, AN2, FI1).

New findings: **0 Critical, 6 Important (N1 to N6), 9 Minor (N7 to N15).** No pet-toxicity value is wrong and nothing
in a record is care advice that could kill a plant.

## Verdicts by original finding

### Recurring findings

| # | Verdict | Evidence |
|---|---|---|
| R1 | verified fixed | `health.diseases[0].signs` is `single-source` (umd-root-rots) in anthurium-andraeanum, anthurium-clarinervium and fittonia-albivenis, and `likely_causes` holds what the species pages say. UMD: "Symptoms of root rots/crown rots include yellowing, browning, and dieback of the leaves and browning or blackening of the crown and or roots and poor growth. Both may also cause wilting." Fittonia: NC State "Overwatering can cause root rot", MBG "Rots may occur if plants are overwatered" (`likely_causes` confirmed, correct). |
| R2 | verified fixed (residue N4) | Every location the finding listed is split: macrorrhizos and mortfontanensis `growing_conditions.temperature.hardiness` (zones only, single-source); mortfontanensis `identification.flowers` (ncsu only) and `cultivars[0]` ('Polly', now `conflicting`, entry `cultivars[0].description`); fittonia `care.seasonal_care` (mbg), `container_and_drainage` (ncsu: "Roots are shallow so you can keep it in a small pot"), `health.disorders[0].action` (ncsu) plus a separate MBG disorder `[1]`; andraeanum `care.seasonal_care` (mbg), aphids and whitefly as `health.pests[3]` and `[4]`, `care.watering.signs_of_underwatering` (umd-drought), humidity signs in the new disorder `[2]` (ncsu-g: "Leaf tips turn brown if the humidity is too low"). The same defect survives in andraeanum `health.disorders[0]` and `[1]` (N4). |
| R3 | verified fixed as asked (placement problem N1) | The three alocasia `safety.people` claims carry NC State's full list, with death. Zebrina and macrorrhizos: "nausea and diarrhea, vomiting, delirium, and death" (https://plants.ces.ncsu.edu/plants/alocasia/); mortfontanensis: "delirium, and possible death" (https://plants.ces.ncsu.edu/plants/alocasia-x-mortfontanensis/). Caladium `safety.toxic_principles` now says "livestock or pets that eat it may die"; NC State: "Ingestion by livestock or pets may cause death." (https://plants.ces.ncsu.edu/plants/caladium-bicolor/). |
| R4 | verified fixed | Light is `conflicting` with a `growing_conditions.light` entry in fittonia, andraeanum and macrorrhizos. Fittonia: NC State "Leaves will shrivel and fall off in dry air, drafts, or direct sun" against its attribute "Partial Shade (Direct sunlight only part of the day, 2-6 hours)". Andraeanum: scorch is attributed only to NC State; MBG: "avoid full sun". Macrorrhizos: UF "Most prefer full sun" (group), NC State genus page "prefers a shaded site". |
| R5 | verified fixed | Fittonia and macrorrhizos `health.pests[*].signs` (scale) give the fern-scale signs. UMD lists "nerve plant (Fittonia)" and "aroids (Alocasia, Anthurium, ...)" only under fern scale, whose males "create a prominent white flecking or snowy flocking". Both anthuriums give fern scale and soft scale; UMD's soft-scale list names "other aroids (Anthurium, Monstera, ...)". https://extension.umd.edu/resource/scale-insects-indoor-plants |
| R6 | not fixed for anthurium-clarinervium (9 of 10 records done) | See "The two partial fixes" below. |
| R7 | verified fixed (residue N3) | The UMD finger-test claims for colocasia, caladium, stromanthe and fittonia now carry "works for most plants but has exceptions" and the "only a check" note. UMD: "This method works for most plants but there are exceptions like succulents and cacti ..." (https://extension.umd.edu/resource/watering-indoor-plants). Colocasia, caladium and stromanthe have NC State or MBG saying "do not allow soils to dry out"/"intolerant of dry soils"; fittonia has the RHS "keeping just moist". The author also added the same note to anthurium-clarinervium, where no source says that (N3). |
| R8 | verified fixed | The "Rot named for this plant" entries are gone from macrorrhizos, mortfontanensis, zebrina and stromanthe; the page statements survive in `health.diseases[0].likely_causes` (macrorrhizos: "NC State's Alocasia genus page links overwatering to root rot and to leaf spots"; stromanthe: "NC State and MBG both list root and stem rot ..."; MBG: "Mealybugs, root/stem rot and spider mites."). Nothing sourced was lost. |
| R9 | verified fixed | A script found no claim whose text names a publisher that is not in its `sources`, apart from stromanthe `safety.toxic_principles` naming the ASPCA to say it has no entry (harmless). Macrorrhizos `identification.leaves` cites mbg and rhs; mortfontanensis `identification.stems_and_roots` cites ncsu and rhs; caladium `health.disorders[1].action` cites ncsu and mbg; UMD-only pest claims have their own `likely_causes` claim. |
| R10 | verified fixed | Colocasia and caladium lost the generic UMD mealybug and scale entries; ctenanthe lost scale. The remaining sourced pests were kept (colocasia RHS spider mite, aphids, whitefly). |
| R11 | verified fixed | Colocasia, andraeanum, clarinervium and fittonia cite their WFO matching pages. The pages give wfo-0000917419, wfo-0000221364, wfo-0000223197 and wfo-0000691246, all equal to the catalogue's. No record or REPORT.md says the check timed out. |

### alocasia-macrorrhizos

| Id | Verdict | Evidence |
|---|---|---|
| MC1 | verified fixed | `growing_conditions.temperature.minimum_c` 20, `ideal_c` [20, 25]. NC State genus page: "Elephant's Ear grows best where annual daytime temperatures range from 68 to 77 degrees Fahrenheit." The spread (MBG "around 60-65°F", RHS "keep above 15°C") is in `conflicts[2]` and the claim is `conflicting`. |
| MC2 | verified fixed | `care.pruning`: "The RHS says no pruning is required." RHS: "No pruning required". |
| MC3 | verified fixed | `identification.native_range` (confirmed, kew+rhs+mbg) gives MBG's summary "Native Range: Australia, Malesia, Papuasia" and its caveat "it is unclear as to the specific geographic regions where this plant was originally native". The overstated conflict is gone. The Kew rows listed (Bismarck Archipelago, Borneo, Maluku, New Guinea, Philippines, Queensland, Solomon Is., Sulawesi) are the WCVP native rows. |
| MC4 | verified fixed | "ape" is in `conflicts[0]` (safety.aspca, with the ASPCA 'Elephant Ears (Caladium hortulanum)' page cited) and in `conflicts[1]` (common_names). The ASPCA page lists "Caladium, Taro, Pai, Ape, Cape, Via, Via sori, Malanga". |
| MC5 | verified fixed | 'Borneo Giant' is reworded (still the page's order of attributes, but `--n 7` is clean). MBG's two spreads are in `identification.mature_size_indoors` and `conflicts[4]`: "Spread: 6.00 to 8.00 feet" and "with a spread to 6-10' wide". |
| MC6 | verified fixed (residue N5) | `growing_conditions.soil` now says MBG "adds that the plant tolerates wet soil and even periodic flooding" (MBG: "Tolerate: Wet Soil", "Plants will grow in periodically flooded areas"). The claim is still `confirmed` (N5). |

### alocasia-mortfontanensis

| Id | Verdict | Evidence |
|---|---|---|
| MO1 | verified fixed | See "MO1" below. |
| MO2 | verified fixed | `cultivars[1]` 'Bambino' is reworded ("A small selection with shiny, dark green, arrowhead-shaped leaves marked by striking pale green or white veins"; NC State: "dwarf, glossy, arrowhead-shaped, dark green leaves with bold light green or white veins"). Still close in structure, clean at 7 words. |

### alocasia-zebrina

| Id | Verdict | Evidence |
|---|---|---|
| ZB1 | verified fixed | See "ZB1" below. |
| ZB2 | verified fixed | `minimum_c` 20, `ideal_c` [20, 25], genus advice, with `conflicts[2]` (RHS "keep above 15°C"). |
| ZB3 | verified fixed | `cultivars` is empty. 'Sarian' is `identification.look_alikes[0]`, with NC State's "Alocasia 'Sarian' (A. zebrina x A. micholitziana)" entry. No source says it looks like A. zebrina, so its `how_to_tell_apart` is a description, not a comparison (cosmetic). |

### anthurium-andraeanum

| Id | Verdict | Evidence |
|---|---|---|
| AN1 | verified fixed | `conflicts[3]` (care.fertilising) no longer mentions UMD. NC State: "Liquid fertilizer is recommended weekly"; RHS: "apply an orchid fertiliser every 2 weeks from spring to autumn". |
| AN2 | verified fixed (residue N8) | `health.diseases[1].likely_causes` is NC State's "Leaf spots can occur if there is poor air circulation or if the foliage gets wet". The new action is the verifier's own suggestion, but it is labelled `single-source` (ncsu) although no page names it (N8). |
| AN3 | verified fixed | `growing_conditions.container_and_drainage` includes UMD's epiphyte fact: "Epiphytes or air plants (orchids, bromeliads, and anthuriums) don't grow in the ground ... If they are grown in regular potting mix, their roots may rot". |

### anthurium-clarinervium

| Id | Verdict | Evidence |
|---|---|---|
| CL1 | verified fixed | `identification.leaves` cites `ncsu-g`; the genus page entry reads "Anthurium clarinervium: large, glossy, velvety, heart-shaped, dark green leaves with white veins, orange berries" (https://plants.ces.ncsu.edu/plants/anthurium/). The RHS says "deeply lobed", which the `confirmed` claim does not reconcile (N11). |
| CL2 | verified fixed (residue N2) | `health.disorders[0].likely_causes` is now UMD's "strong direct sun on a plant that is adapted to shade", which the page supports ("When shade-loving plants are exposed to full sun, leaf scorch or sunburn can occur."). The `action` beside it is not on the page (N2). |
| CL3 | verified fixed | Same fact as AN3, in `container_and_drainage` (single-source, UMD). |

### caladium-bicolor, colocasia-esculenta

| Id | Verdict | Evidence |
|---|---|---|
| CO1 | verified fixed | The "Generally disease-free" conflict is gone; the RHS line is in `health.pests[1].signs` with NC State and MBG's "No serious insect or disease problems." |
| CO2 | verified fixed (residue N6) | `safety.people` now says NC State: "Poisonous until cooked ..." (attribute) and "All parts of the plant are poisonous unless cooked first", and MBG only "commercially grown as a food crop in Hawaii (poi is made from the tubers)". The neutralisation methods are still reproduced (N6). |

(Caladium has no per-record finding of its own; R3, R7, R9 and R10 are done as above.)

### ctenanthe-burle-marxii

| Id | Verdict | Evidence |
|---|---|---|
| CT1 | verified fixed | `care.pruning` single-source (rhs-cten): "The RHS says no pruning is required." RHS: "No pruning required". |
| CT2 | verified fixed | `conflicts[1]` (safety.aspca) says "prayer plant" and "calathea" name different, non-toxic plants and must not be used for lookup. ASPCA: Prayer Plant and Red Veined Prayer are Calathea insignis, "Non-Toxic to Dogs, Non-Toxic to Cats, Non-Toxic to Horses"; Calathea is Calathea spp. |
| CT3 | verified fixed | `conflicts[0]` mentions the Portuguese "nunca-nunca". GBIF vernacular names for 2762406: "Fishbone Prayer Plant eng", "Nunca-nunca por". |

### fittonia-albivenis

| Id | Verdict | Evidence |
|---|---|---|
| FI1 | verified fixed (residue N10) | `care.pruning` is `conflicting` with `conflicts[5]`. Both RHS pages say "No pruning required"; NC State "Pinching the stems may keep the plant bushy and full"; MBG "Pinch off ends of growing stems". The conflict is not a real disagreement (N10). |
| FI2 | verified fixed (residue N9) | `identification.mature_size_indoors` is `conflicting`; NC State's figure is labelled "In its native habitat, the plant grows ... up to 8 inches tall, and spreads to about 18 inches wide"; MBG's summary gives "Height: 0.25 to 0.50 feet; Spread: 0.50 to 1.00 feet". |
| FI3 | verified fixed | `identification.native_range` is one `confirmed` claim; the conflict is deleted. NC State: "Bolivia, Northern Brazil, Columbia, Peru, and Venezuela" (no Ecuador); Kew via GBIF: Bolivia, Brazil North, Colombia, Ecuador, Peru, Venezuela as native; the rest are introduced. |

### stromanthe-thalia

| Id | Verdict | Evidence |
|---|---|---|
| ST1 | verified fixed | `conflicts[0]` (safety.aspca) covers "calathea 'Triostar'" and "prayer plants". RHS 'Triostar': "The leaves close up at night, hence why these are often called 'Prayer Plants'." Synonyms: "Calathea 'Triostar'". |
| ST2 | verified fixed | `cultivars[0]` is reworded from NC State; clean at 7 words. See N14 for its basis. |

## The two partial fixes

**R6 on anthurium-clarinervium: not fixed.** The record's `safety.toxic_principles` has the RHS line only ("Humans/Pets:
Harmful if eaten; skin/eye irritant"). The NC State Anthurium genus page tags the genus "problem for cats" and "problem
for dogs" (https://plants.ces.ncsu.edu/plants/anthurium/, tags line), and its entry for A. clarinervium sits on that
page. The author's reason, "the genus page is not a species statement", is not applied consistently: macrorrhizos and
zebrina have only the NC State Alocasia genus page, and both record its tags, labelled "NC State's genus page tags
Alocasia a problem for cats, dogs and horses". Severity Minor. Field: `safety.toxic_principles`. Fix: add a clause
"NC State's Anthurium genus page tags the genus a problem for cats and dogs" with `ncsu-g` in `sources` (and see N1 for
where such remarks should live).

**ZB1 on alocasia-zebrina: verified fixed.** `identification.native_range` is `single-source` (rhs): "The RHS gives the
Philippines." RHS: "Plant Range: Philippines". The `kew` source and `conflicts[4]` are gone (the `sources` list has
no GBIF distributions URL). The GBIF page (https://api.gbif.org/v1/species/11344748/distributions?limit=300) has one row,
`"country":"TW","establishmentMeans":"INTRODUCED","source":"The National Checklist of Taiwan (Catalogue of Life in
Taiwan, TaiCOL)"`. It is an introduced row, not a native range, so dropping it is allowed by the finding ("relabel
the source as GBIF/TaiCOL or drop it"); no native-range fact is lost. Residue: REPORT.md's zebrina paragraph still
describes the Taiwan row (N15).

## Checks the task asked for

### ASPCA blocks against README rule 5: all ten correct

| Record | Match | dogs / cats / horses | Check |
|---|---|---|---|
| alocasia-macrorrhizos | genus | toxic / toxic / toxic | Alocasia spp.: "Toxic to Dogs, Toxic to Cats, Toxic to Horses". No entry for the species or its synonyms (including Colocasia macrorrhizos). `conflicts[0]` names elephant ear, taro and ape; the 'Ape' name is on the ASPCA Caladium hortulanum entries. |
| alocasia-mortfontanensis | genus | toxic x3 | As above. `conflicts[1]` names elephant's ear; no other recorded name collides. |
| alocasia-zebrina | genus | toxic x3 | As above. |
| anthurium-andraeanum | related-species | toxic x3 | Five A. scherzeranum entries; horses via Flamingo Flower only. `conflicts[0]` and `[7]` cover flamingo flower, tail flower and painter's palette. |
| anthurium-clarinervium | related-species | toxic x3 | Same entries. `conflicts[0]` covers "flamingo flower". |
| caladium-bicolor | species (synonym C. hortulanum) | toxic x3 | Caladium (all three animals), Elephant Ears and Taro (dogs, cats). Collisions with Colocasia (taro, elephant ears, malanga) recorded. |
| colocasia-esculenta | species | toxic x3 | Elephant Ears (all three), Malanga and Taro (dogs, cats). Caladium collisions recorded. |
| ctenanthe-burle-marxii | none | not-listed x3 | `aspca_lookup` finds nothing for Ctenanthe, C. burle-marxii, "Calathea stromata" or "fishbone prayer plant". `conflicts[1]` covers "prayer plant" (Prayer Plant, Red Veined Prayer, Calathea insignis) and "calathea" (Calathea spp.). Even if the RHS synonym Calathea stromata were read as a genus match, non-toxic would not carry over, so `not-listed` is the safe choice. |
| fittonia-albivenis | species (synonym F. verschaffeltii) | non-toxic x3 | "Nerve Plant", F. verschaffeltii, "Non-Toxic to Dogs, Non-Toxic to Cats, Non-Toxic to Horses". The synonym is on NC State, the RHS Verschaffeltii Group page and GBIF. "Mosaic Plant" (Bertolonia mosaica) shares mosaic plant, jewel plant, silver nerve, nerve plant and silver threads; `conflicts[0]` covers it. |
| stromanthe-thalia | none | not-listed x3 | Nothing for Stromanthe, S. sanguinea or Triostar. `conflicts[0]` now covers "calathea" and "prayer plant". |

No non-toxic value is carried over from a genus, related-species or other-plant entry, and no toxic one is lost.
The `listed_as` names match the ASPCA entry titles and `clinical_signs` match the entry text.

### MO1: which WFO id belongs to which name

The WFO matching service gives, for "Alocasia mortfontanensis" (https://list.worldfloraonline.org/matching_rest.php?input_string=Alocasia%20mortfontanensis):
`"wfo_id": "wfo-0000949596", "full_name_plain": "Alocasia mortfontanensis André", "placement": ""`. For "Alocasia
amazonica" (...input_string=Alocasia%20amazonica): `"wfo_id": "wfo-0000839475", "full_name_plain": "Alocasia
amazonica Reark", "placement": ""`. So wfo-0000839475 is the separate name "Alocasia amazonica Reark" and
wfo-0000949596 is the record's own name. The catalogue entry (`catalogue.json`, input_name "Alocasia amazonica") holds
wfo-0000839475 because it was looked up by the sold name. The record's `taxonomy.wfo_id` is therefore right,
`conflicts[0]` cites both WFO pages and says why, and the catalogue (and README's "Not done yet" note) is what needs
correcting later. Verified fixed. Both names are unplaced in WFO, which `name_check: conflict` and the provisional
ruling already reflect.

### minimum_c recomputed for every record

| Record | minimum_c | ideal_c | Check |
|---|---|---|---|
| alocasia-macrorrhizos | 20 | 20-25 | NC State genus 68-77 °F; MBG 60-65 °F (16-18); RHS above 15. Highest is 20. Correct. |
| alocasia-mortfontanensis | 16 | null | NC State species page "Air temperatures should not drop below 60 degrees Fahrenheit" (15.6); RHS above 15. Correct for the cited pages; see N12. |
| alocasia-zebrina | 20 | 20-25 | NC State genus page; RHS above 15. Correct. |
| anthurium-andraeanum | 18 | 18-27 | NC State 65-80 °F (18-27); RHS "keep above 18°C"; MBG "minimum 60°F in winter" (16); genus page 65-85. Correct. |
| anthurium-clarinervium | 18 | null | RHS "keep above 18°C"; the cited genus page's 65-85 °F gives 18, no change. Correct. |
| caladium-bicolor | 16 | null | UMD night 60-68 °F (16-20), MBG nights rarely below 60 °F; tubers 45 °F (7). Correct. |
| colocasia-esculenta | 21 | null | RHS "Requires 21 degrees minimum to stay evergreen"; MBG tubers 45 °F. Correct, labelled as not a survival limit. |
| ctenanthe-burle-marxii | 16 | null | UMD night 60 °F; the RHS gives H1B only. Correct. |
| fittonia-albivenis | 15 | null | RHS H1A (above 15); MBG "above 55°F" (13). Correct. |
| stromanthe-thalia | 16 | null | UMD 60 °F; MBG 50 °F (10); RHS H1B. Correct. |

All conversions round correctly (60 F = 15.6 to 16, 65 F = 18.3, 80 F = 26.7, 68 F = 20, 77 F = 25). MC1 and ZB2 are
now 20 with ideal 20-25. One honest note: the NC State sentence is a "grows best where annual daytime temperatures
range" statement, not a stated minimum; using it as `minimum_c` is the safety-first reading, and both records say so in
their temperature conflict.

### R3 placement: does it mislead an importer?

Yes, in two cases, and the cause is the shared slot. README's import plan (steps 2 to 4) maps each claim to a care-guide
section, shows `confirmed` claims as fact and conflicts with both views, and keeps source links. `safety.toxic_principles`
therefore becomes the "Toxicity" text, with its basis shown.

1. **Caladium.** `safety.toxic_principles` is `confirmed` with four sources (ASPCA x3 and NC State) and ends "NC State also
   tags the plant a problem for cats, dogs and horses and says livestock or pets that eat it may die." Only NC State
   says death. The importer shows "pets may die" under a confirmed principle, next to ASPCA clinical signs that list
   mouth and stomach signs only.
2. **Stromanthe.** The same field, basis `single-source` (ncsu), reads "No source used here names a toxic principle. NC
   State tags the plant 'pet friendly' ...". For a plant whose ASPCA block is `not-listed`, a "pet friendly" phrase in
   the Toxicity slot is the reassurance README rule 5 warns against ("not-listed is not the same as safe"), even though
   the text says it is not an ASPCA finding.

The other records' remarks (NC State tags, RHS "toxic to pets") agree with the ASPCA, so they mislead nobody, but they
still sit in a field named for the principle.

Least surprising fix inside the schema: keep `safety.toxic_principles` to what it names. The ASPCA principle (and
NC State's or MBG's agreement on calcium oxalate) stays there, `confirmed`. Put every other publisher's pet remark in the
record's existing `conflicts` entry with field `safety.aspca`, which the import plan already shows "with both views" and
which already says "the app must say ...". Caladium: "NC State adds that livestock or pets that eat it may die; the ASPCA
entries list mouth and stomach signs only. The app shows the ASPCA values and may show NC State's remark as NC State's."
Stromanthe: "NC State tags it 'pet friendly'; the ASPCA has no entry, so the status stays not-listed, which is not safe."
Resolution lines say the ASPCA value stands. The RHS and NC State agreeing tags can stay as one sentence in that
entry too. No schema change is needed; a later schema change (a `safety.other_sources` remark list) would be the clean
long-term answer.

## New findings

### Important

- **N1. R3 placement misleads an importer** (caladium-bicolor, stromanthe-thalia). `safety.toxic_principles` (caladium:
  `confirmed`; stromanthe: `single-source`). As above. Fix: caladium keeps the oxalate sentence only, with NC State's
  death remark in `conflicts` (field `safety.aspca`); stromanthe's `toxic_principles` becomes `unknown` ("No source used
  here names a toxic principle") and the "pet friendly" tag moves to a `safety.aspca` conflict that says it is not an
  ASPCA finding and does not make the plant safe. Apply the same split to the macrorrhizos, mortfontanensis, zebrina,
  andraeanum, clarinervium and colocasia tag sentences if the coordinator wants one rule.
- **N2. Unsupported disorder action: "UMD's general advice is to give shade-loving plants less exposure."**
  `anthurium-clarinervium` `health.disorders[0].action` and `ctenanthe-burle-marxii` `health.disorders[0].action`
  (single-source, umd-excess-light). The UMD page (https://extension.umd.edu/resource/excess-light-indoor-plants) names
  signs and causes, and its only remedy is for plants moved outdoors: "To avoid sun scorch on indoor plants, place
  plants in full sun for 2 hours per day initially and gradually increase the length of sun exposure." It never says
  to give shade-lovers less exposure. This was present before the fix and was missed in VERIFICATION. Fix: `unknown`
  ("UMD's page gives no remedy beyond gradual exposure after moving plants outdoors"), or `estimated` with reasoning
  "move it out of strong direct sun".
- **N3. Unsupported premise added in the R7 fix for clarinervium.** `anthurium-clarinervium`
  `care.watering.check_before_watering` (single-source, umd-watering) says "Because this plant wants its mix kept evenly
  moist (see the watering approach)". The only species page (RHS) says "Water freely and apply an orchid fertiliser every
  2 weeks from spring to autumn ... Water sparingly in winter". Nothing says "evenly moist"; R7 never asked for this
  record. Fix: delete the sentence; keep the exceptions note.
- **N4. Bundled `confirmed` claims survive in anthurium-andraeanum disorders** (R2 class). `health.disorders[1].signs`
  ("MBG says foliage may scorch in dry or draughty places; NC State says direct sun can scorch the leaves") and
  `.likely_causes` ("Direct sun, dry air or draughts (NC State, MBG)") join two facts under `confirmed`. MBG: "Foliage
  may scorch in dry or drafty locations"; its sun advice is only "avoid full sun". NC State: "Direct sun can scorch its
  leaves", and nothing about dry air or draughts (its draught remark is in the temperature text, "do not tolerate cold
  drafts"). Also `health.disorders[0].likely_causes` ("Too much shade (MBG) or too little light or nutrients (NC
  State)"). Fix: keep "foliage can scorch" as the confirmed sign; make the causes one single-source claim per
  publisher (sun: ncsu; dry or draughty places: mbg).
- **N5. Macrorrhizos soil is `confirmed` although the sources disagree on drainage.** `alocasia-macrorrhizos`
  `growing_conditions.soil` joins the RHS ("Moisture: Moist but well-drained") and MBG ("Water: Medium to wet",
  "Tolerate: Wet Soil", "Plants will grow in periodically flooded areas"). Colocasia's equivalent claim is `conflicting`
  with `conflicts[5]`. Batch-03 lesson: a claim that needs a "however" is `conflicting`. Fix: mark `conflicting` and add a
  `growing_conditions.soil` conflict (RHS well drained, MBG tolerates wet and flooded), or split into two single-source
  claims.
- **N6. Colocasia `safety.people` still reproduces preparation methods.** The claim says NC State says "the poisons are
  neutralised by thorough drying or cooking, or by steeping in water". NC State's attribute reads "Poisonous until
  cooked. Poisons neutralized by thoroughly drying or cooking the plant or by steeping it in water." REPORT.md says
  the record has "no cooking steps"; "steeping in water" is a method, and a reader could take it as a way to make raw
  taro safe. It is attributed and hedged ("this record is not advice to eat it"), so not Critical. Fix: reduce to "NC
  State says all parts are poisonous unless cooked first"; drop the drying and steeping methods.

### Minor

- **N7. Ctenanthe finger test has no exceptions note.** `ctenanthe-burle-marxii` `care.watering.check_before_watering`
  gives UMD's test with neither "works for most plants but there are exceptions" nor a note that the RHS wants the
  compost kept moist ("Water to keep compost moist in winter"). Batch-04 R6 required the note on every Marantaceae
  record. Fix: add the same sentence as stromanthe's.
- **N8. Remedies inferred from a cause but labelled `single-source`.** `anthurium-andraeanum`
  `health.diseases[1].action` ("which follows from the cause NC State gives"), `health.disorders[2].action` ("Raise the
  humidity: NC State gives 60 to 80 per cent") and `fittonia-albivenis` `health.disorders[0].action` ("Keep it out of
  draughts and direct sun (NC State)"; NC State only says leaves "shrivel and fall off in dry air, drafts, or direct
  sun"). No page gives these as remedies (batch-04 lesson: a remedy no page names comes out). Fix: `estimated` with
  reasoning "follows from the cause the source gives".
- **N9. Fittonia size: an inference stated as MBG's.** `identification.mature_size_indoors` says MBG's summary table is
  "the nearer figure for a cultivated plant". MBG does not say that. Fix: "MBG's text gives up to 8 in tall and a 1.5 ft
  area and its summary table 0.25 to 0.5 ft by 0.5 to 1 ft; neither says it is an indoor size".
- **N10. Fittonia pruning "conflict" is compatible advice.** `care.pruning` and `conflicts[5]`: NC State and MBG say pinch
  the tips to shape; the RHS says "No pruning required". The entry's own resolution says "Pinching is optional shaping,
  not a need". This is the batch-04 MA2 pattern. FI1 asked for it, so FI1 is verified fixed, but the finding overreached.
  Fix: two single-source claims (shaping by pinching: ncsu/mbg, confirmed; the RHS: not required) and drop the conflict.
- **N11. Clarinervium leaves and temperature.** `identification.leaves` is `confirmed` on "velvety dark green leaves
  marked by pale veins", but the RHS says "reflexed, deeply lobed" and NC State's genus entry "heart-shaped"; say so or
  keep the shape claims single-source. The cited genus page's 65-85 °F (18-29 °C) is not mentioned although the page is
  cited; `minimum_c` stays 18, so no risk.
- **N12. Mortfontanensis minimum differs from its siblings.** `growing_conditions.temperature.minimum_c` 16 and
  `ideal_c` null, against 20 and 20-25 for macrorrhizos and zebrina from the NC State Alocasia genus page (which this
  record does not cite although its species page links to it). Correct under "cited pages only", but an importer will
  see three Alocasia records disagree by 4 °C. Fix: cite `ncsu-g` here and use 20 with the same conflict wording, or
  add one sentence to `conflicts[2]` saying the genus figure was not applied.
- **N13. Colocasia conflict cites an uncited page.** `conflicts[6]` (safety.people) says "NC State's genus-wide Alocasia
  page lists contact dermatitis". The page is true to that, but it is not in the record's `sources`. Fix: delete the clause
  or cite it.
- **N14. Stromanthe 'Triostar' bundle.** `cultivars[0].description` (`confirmed`, ncsu + rhs-tri + uf-tri) joins the shared
  colours with NC State's "undersides solid pink to burgundy with pink variegations", the RHS synonym "Tricolour" and the
  NC State trade names. Fix: keep the shared colours as the confirmed claim and move the rest to a single-source claim
  or conflicts line.
- **N15. REPORT.md is stale in two places.** The alocasia-zebrina paragraph still says "GBIF's only distribution row is
  an introduced Taiwan record from TaiCOL, which does not contradict it", while the fix list says the row "is no longer
  mentioned in the record". The colocasia paragraph says edibility is reported "with no cooking steps" while the record
  keeps NC State's neutralisation methods (N6). Fix: edit both sentences.

## What each record still needs

- **alocasia-macrorrhizos:** N5; N1 (optional, tag sentence).
- **alocasia-mortfontanensis:** N12.
- **alocasia-zebrina:** nothing in the record; N15 (REPORT only).
- **anthurium-andraeanum:** N4, N8.
- **anthurium-clarinervium:** R6 (add the NC State genus tags), N2, N3, N11.
- **caladium-bicolor:** N1.
- **colocasia-esculenta:** N6, N13; N15 (REPORT).
- **ctenanthe-burle-marxii:** N2, N7.
- **fittonia-albivenis:** N8, N9, N10.
- **stromanthe-thalia:** N1, N14.
- **REPORT.md:** N15.
- **Not for this batch:** correct `catalogue.json` and regenerate it so alocasia-mortfontanensis carries wfo-0000949596 (README
  already says so).
