# Batch 02: re-check after fix round 1

Checked 2026-12-04 by an independent read-only fact-checker. No record, REPORT.md or VERIFICATION.md was edited. Pages
were fetched with `tools/fetch_text.py` and `tools/aspca_lookup.py` only.

## Tool results

- `python3 -I tools/validate.py batch-02/*.json`: `10/10 records valid`
- `python3 -I tools/copycheck.py batch-02/*.json`: `0 copied run(s) of 10+ words`
- `python3 -I tools/copycheck.py --n 7 batch-02/*.json`: `0 copied run(s) of 7+ words`

REPORT.md basis counts (c/s/x/e/u) and conflict counts were recounted from the JSON: all ten rows match. One stale
sentence in REPORT.md is logged as N6.

## What was fetched

- All ASPCA entries behind every `safety.aspca` block, with `aspca_lookup.py` re-run for each accepted name, synonym
  and common name:
  - aspidistra: Cast Iron Plant.
  - dieffenbachia: all nine (Dieffenbachia, Dumbcane, Charming, Exotica, Giant Dumb Cane, Spotted Dumb Cane, Tropic
    Snow, Gold, Variable).
  - fragrans: Corn Plant, Cornstalk Plant, Striped, Warneckei, Dracaena, Ribbon Plant, Lance Pleomele.
  - reflexa: Madagascar Dragon Tree, Red-Marginated, Straight-Margined, Malaysian Dracaena, plus Dracaena, Ribbon
    Plant and Lance Pleomele.
  - ficus: Fig, Indian Rubber Plant, Weeping Fig.
  - hoya: Honey Plant, Hindu Rope Plant, Porcelain Flower, Wax Plant.
  - argyraea: Watermelon Begonia, Watermelon Peperomia, Peperomia sandersii.
  - caperata: all five.
  - obtusifolia: all five.
  - pilea: **all 11 Pilea entries** (Aluminum Plant, Artillery Plant, Clearweed, Friendship Plant, Coolwort, Creeping
    Charlie, Creeping Pilea, Panamiga, Pilea Microphylla, Pilea Mucosa, Watermelon Pilea). Every one says non-toxic.
    No entry exists for P. peperomioides or its common names, so `related-species` with all animals `not-stated` is
    right.
- UMD: temperature-and-humidity, root-rots, mealybugs, fungal-leaf-spots, fungus-gnats, potting-and-repotting and
  scale-insects, read against every record's wording.
- For each record, NC State, MBG, RHS and (where cited) UF pages. Penn State's Pilea page was also read.
  RHS hardiness codes were read after the legend.

## Verdicts by original finding

Legend: **verified fixed** = the record now does what the finding asked and the new or changed text is on the cited
page. 61 findings (60 per-record plus R9; R1 to R8 repeat the per-record ones): 59 verified fixed, 2 fixer's
disagreement upheld, 0 not fixed, 0 fix wrong. Residual problems are listed under "New findings", not hidden in the
verdicts.

### Recurring findings

| # | Verdict | Reason (URL) |
|---|---|---|
| R1 | verified fixed | The cultivars are described from NC State or UF in dieffenbachia (9), hoya, caperata (12 of 12) and obtusifolia (https://plants.ces.ncsu.edu/plants/dieffenbachia-seguine/, .../hoya-carnosa/, .../peperomia-caperata/, .../peperomia-obtusifolia/). |
| R2 | verified fixed | Flowers, pruning and spider-mite signs are now filled in from pages that give them. Examples: UF for mites (https://gardeningsolutions.ifas.ufl.edu/plants/houseplants/dieffenbachia/), RHS "No pruning required" for fragrans, argyraea and pilea. Confidence reasons updated. |
| R3 | verified fixed | All eight records now say only what UMD says: avoid excess water, clean or new pots, sterile mix, separate infected plants, throw away severely infected ones (https://extension.umd.edu/resource/root-rots-indoor-plants). "Cut away mushy roots" is gone. |
| R4 | verified fixed | The RHS pet line is no longer used as a people claim in fragrans or reflexa (https://www.rhs.org.uk/plants/6093/dracaena-fragrans/details). |
| R5 | verified fixed | Light, humidity and temperature conflicts now exist for pilea, hoya, caperata, ficus and the others, and their pages show the attributes they cite (NC State "Partial Shade ... 2-6 hours", RHS Position). |
| R6 | verified fixed | "On each side" is gone. The look-alike now follows NC State: Aglaonema 5-8 main veins, Dieffenbachia more than 8, 20-30 (https://plants.ces.ncsu.edu/plants/dieffenbachia-seguine/). |
| R7 | verified fixed | `--n 7` reports 0. |
| R8 | verified fixed | The `research_confidence` reasons no longer say "no source" for filled-in facts. |
| R9 | verified fixed, except N1 | Mealybugs: no "leaf joints" ("stems in flowers" and pot surface are on the page). Leaf spot: no "yellow rims". Gnats: sticky traps monitor, Bti and drying control (https://extension.umd.edu/resource/fungus-gnats). Repotting: shard, an inch or two below the rim, cut circling roots and remove dead roots (https://extension.umd.edu/resource/potting-and-repotting-indoor-plants). One new repotting phrase is not on that page (N1). |

### aspidistra-elatior

| Id | Verdict | Reason (URL) |
|---|---|---|
| A1 | disagreement upheld | NC State's description says the "entire leaf often reaches 20"-24" long" with petioles 7-12 in, so the 20-24 in (50-60 cm) bound is on the page. The MBG figure is 24 in long and 4 in wide. The record cites ncsu and mbg only (RHS dropped) and gives each source's own figure with its scope, so there is no real conflict. The first check's "in no source" was wrong. Nuance: NC State's own attribute table says leaf length "> 6 inches" and width 3-6 in, a blade measure that is not repeated, so a reader could still compare unlike things. That is not a conflict, so no entry is needed. https://plants.ces.ncsu.edu/plants/aspidistra-elatior/, https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=282290&isprofile=1&basic=Aspidistra%20elatior |
| A2 | verified fixed | R3. |
| A3 | verified fixed | 'Mangetsu' reworded; page text "green and white striped leaves with white speckles". |
| A4 | verified fixed | The 'China Star' note gives its reason: NC State's "8 to 10' long by 2.5' wide" is several times the 20-24 in it gives for the species on the same page. |

### dieffenbachia-seguine

| Id | Verdict | Reason (URL) |
|---|---|---|
| DI1 | verified fixed | All nine NC State cultivars are present with descriptions that match the page (Camille, Exotica/Arvida, Hilo, Perfection, Rudolph Roehrs, Superba, Tropical Tiki, Tropic Marianne, Tropic Snow). https://plants.ces.ncsu.edu/plants/dieffenbachia-seguine/ |
| DI2 | verified fixed | Flowers: NC State spadix and spathe, MBG "calla-type flowers followed by red berries rarely appear", UF "seldom flower indoors, not showy". https://gardeningsolutions.ifas.ufl.edu/plants/houseplants/dieffenbachia/ |
| DI3 | verified fixed | UF: pale leaves and webby material under the leaves, isolate, forceful water spray, labelled pesticides may be needed. |
| DI4 | verified fixed | Pruning is `conflicting` with a conflicts entry. The RHS says "No pruning required"; UF says taller forms should be pruned back occasionally (https://www.rhs.org.uk/plants/31781/dieffenbachia-seguine/details). |
| DI5 | verified fixed | R3. |
| DI6 | verified fixed | 'amoena' cites NC State's "Previously known as" and the ASPCA Charming Dieffenbachia entry (Dieffenbachia amoena). |
| DI7 | verified fixed | The pet sentence is out of `safety.people`. The NC State line "It may be fatal to pets and livestock" is on the page and is recorded as a `safety.people` conflict. |
| DI8 | verified fixed | R6. |
| DI9 | verified fixed, with N3 | All nine ASPCA entries are cited. Calcium oxalate is in all nine, and Gold and Variable lack the enzyme. The record says "six" entries name the enzyme; it is seven (N3). |
| DI10 | verified fixed | Aphids cite NC State ("scale, whiteflies, fungus gnats, and aphids"), MBG and the RHS "susceptible to aphids". |
| DI11 | verified fixed | The RHS "Generally disease-free" is on its page and recorded as a conflict on both disease claims. |

### dracaena-fragrans

| Id | Verdict | Reason (URL) |
|---|---|---|
| DF1 | verified fixed | `safety.people` is now NC State only. The RHS says "Pets (dogs, cats, rabbits, rodents): Harmful if eaten" (https://www.rhs.org.uk/plants/6093/dracaena-fragrans/details). |
| DF2 | verified fixed | Pruning: the RHS says no pruning, weak stems may be shortened to 15 cm in spring. |
| DF3 | verified fixed | Propagation (ncsu, rhs) is confirmed; the RHS lists seed and semi-ripe cuttings and stem sections. The RHS also lists scale, glasshouse red spider mite, thrips and mealybugs. |
| DF4 | verified fixed | R3. |
| DF5 | verified fixed | Pet signs are ASPCA only (vomiting sometimes with blood, depression, anorexia, hypersalivation, dilated pupils in cats). NC State's "cats, dogs, and humans" list is in `people`, flagged as worded for all three (https://plants.ces.ncsu.edu/plants/dracaena-fragrans/). |
| DF6 | verified fixed | Leaf size is given per source: MBG 2 ft x 3 in, RHS 40 cm, NC State attribute above 6 in and 3-6 in. |
| DF7 | verified fixed | `seasonal_care` is a single fact (less water in winter). |
| DF8 | verified fixed | "perhaps the narrowest" (https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=282199&isprofile=1&basic=Dracaena%20marginata). |
| DF9 | verified fixed | `--n 7` is clean. |

### dracaena-reflexa-var-angustifolia

| Id | Verdict | Reason (URL) |
|---|---|---|
| DR1 | verified fixed | `safety.people` is NC State only (https://www.rhs.org.uk/plants/31916/dracaena-marginata-v/details). |
| DR2 | verified fixed | 'Bicolor', 'Colorama' and 'Magenta' are single-source (ncsu); the RHS page does not name them. |
| DR3 | verified fixed | Pruning reworded. MBG: "removing the crown and rooting it". |
| DR4 | disagreement upheld (residual Minor, N8) | Kept as the catalogue's key. `catalogue.json` gives `gbif.usage_key` and `accepted_usage_key` 10818704 for the input name D. marginata, and `name_check: unmatched` comes from there too. The variety's own key, 5304437, is cited as `gbif-var`, used for the Kew range, and explained in the confidence reason. Both GBIF pages were fetched: 10818704 is Dracaena marginata Lem. (SPECIES) and 5304437 is D. reflexa var. angustifolia Baker (VARIETY, issue NAME_PARENT_MISMATCH). https://api.gbif.org/v1/species/10818704, https://api.gbif.org/v1/species/5304437 |
| DR5 | verified fixed | "Malaysian Dracaena (listed as Dracaena reflexa)" is in `listed_as` and in `sources`. The ASPCA entry is Dracaena reflexa, toxic to dogs, cats and horses (https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/malaysian-dracaena). |
| DR6 | verified fixed | MBG says "uniformly moist during the growing season, but reduce watering from fall to late winter". The seasonal claim no longer says "rest of the year". |
| DR7 | verified fixed | "perhaps the narrowest". |
| DR8 | verified fixed | 'Tricolor' is `conflicting`; NC State, UF ("white leaves edged in pink") and MBG ("thin yellow stripe") all match the pages. |

### ficus-benjamina

| Id | Verdict | Reason (URL) |
|---|---|---|
| FB1 | verified fixed | `minimum_c` 16 and `ideal_c` [21, 27] match UMD: "In general, foliage indoor plants grow best between 70 and 80 F during the day and from 60 to 68 F at night". 60 F is 15.6 C, which rounds to 16. The UMD page is general houseplant guidance. The summary says "UMD's general advice for foliage houseplants", the conflict resolution says "UMD's range is general houseplant advice, not specific to this fig", and the confidence reason repeats it. The RHS H1C band (5-10 C) is kept in `hardiness` and in a conflicts entry. The humidity claim (pebble tray, grouping, humidifier) is on the same page. Caveat in N5. https://extension.umd.edu/resource/temperature-and-humidity-indoor-plants |

### hoya-carnosa

| Id | Verdict | Reason (URL) |
|---|---|---|
| H1 | verified fixed | 'Krimson Queen', 'Krimson Princess' and 'Compacta'/'Krinkle Kurl' match NC State. 'Exotica' and 'Variegata' match UF's cultivar sentence. https://plants.ces.ncsu.edu/plants/hoya-carnosa/ |
| H2 | verified fixed | `conflicting`: MBG "grows 2-4' indoors" against RHS "climber to 5m"; "trellis or hoop" is gone. https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=276833&isprofile=1&basic=Hoya%20carnosa |
| H3 | verified fixed | R3. |
| H4 | verified fixed | NC State "loves high humidity" against RHS "Maintain moderate humidity"; conflicts entry present. |
| H5 | verified fixed | The RHS "bright filtered light" under glass is in the light conflict (https://www.rhs.org.uk/plants/8852/hoya-carnosa/details). |

### peperomia-argyraea

| Id | Verdict | Reason (URL) |
|---|---|---|
| PA1 | verified fixed, with N2 | Flowers are filled in from NC State, MBG and the RHS, but the spike length is wrong (N2). https://plants.ces.ncsu.edu/plants/peperomia-argyraea/ |
| PA2 | verified fixed | RHS "No pruning required" (https://www.rhs.org.uk/plants/544570/peperomia-argyraea/details). |
| PA3 | verified fixed | R3. |
| PA4 | verified fixed | NC State and RHS pages are argyraea, with "Previously known as: Peperomia argyreia"; the MBG page is titled argyreia. The tsv text now reads correctly too. |
| PA5 | verified fixed | Humidity is MBG only ("Likes high humidity in summer"): https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=285109&isprofile=1&basic=Peperomia%20argyreia |

### peperomia-caperata

| Id | Verdict | Reason (URL) |
|---|---|---|
| PC1 | verified fixed | All 12 NC State cultivars are present with matching descriptions. https://plants.ces.ncsu.edu/plants/peperomia-caperata/ |
| PC2 | verified fixed | `conflicting`: MBG "Cut back foliage as needed" against RHS "No pruning required" (https://www.rhs.org.uk/plants/12494/peperomia-caperata/details). |
| PC3 | verified fixed | R3. |
| PC4 | verified fixed | Leaves, flowers and size cite NC State, MBG and RHS, and the figures match (MBG leaves to 1.5 in, RHS to 5 cm, 20 cm tall). |
| PC5 | verified fixed | The RHS position "Full sun, Partial shade" is in the light conflict. |
| PC6 | verified fixed | Light text reworded. |

### peperomia-obtusifolia

| Id | Verdict | Reason (URL) |
|---|---|---|
| PO1 | verified fixed | 'Alba', 'Gold Tip', 'Minima', 'Obtipan Green', 'USA', 'Variegata' match NC State. 'Marble', 'Minima' and 'Variegata' match UF. https://plants.ces.ncsu.edu/plants/peperomia-obtusifolia/, https://gardeningsolutions.ifas.ufl.edu/plants/houseplants/florida-peperomia/ |
| PO2 | verified fixed | R3. |
| PO3 | verified fixed | `growth_habit` no longer gives a height. |

### pilea-peperomioides

| Id | Verdict | Reason (URL) |
|---|---|---|
| PI1 | verified fixed | `conflicting`. NC State: "Dappled Sunlight" and "Partial Shade (... 2-6 hours)"; RHS position "Partial shade", aspect east or south. https://plants.ces.ncsu.edu/plants/pilea-peperomioides/, https://www.rhs.org.uk/plants/13015/pilea-peperomioides/details |
| PI2 | verified fixed | RHS "No pruning required". |
| PI3 | verified fixed | R3. |
| PI4 | verified fixed | All 11 ASPCA Pilea entries are fetched and cited; all are non-toxic and are not carried over. |
| PI5 | verified fixed | The conflict now warns that NC State uses "Friendship Plant" for this plant while the ASPCA entry of that name is Pilea involucrata. |
| PI6 | verified fixed | NC State "dark green", RHS "mid-green". |
| PI7 | verified fixed | NC State: "bonus of being safe for pets and children"; recorded as NC State's own, unverified statement. |
| PI8 | verified fixed | NC State "moderate to high humidity ... tolerant of average home" against RHS "Requires high humidity"; conflicts entry present. |

## Checks on the new text

- **Safety and ASPCA (README rule 5).** On all ten blocks the animal values match the fetched entries. Toxic values
  carry over; non-toxic values come only from species-level entries. Pilea is the only `genus`/`related-species`
  case, and it is not-stated throughout. Lance Pleomele (non-toxic) never overrides a toxic result.
- **minimum_c.** Each is the highest cited figure. Ficus 16 (UMD), caperata 16 (MBG "Minimum recommended winter
  temperature is 60 degrees F"), pilea 13 (PSU "higher than 55oF"), dieffenbachia 15 (RHS H1A), 10 elsewhere. °F to
  °C conversions are right.
- **New cultivars** (dieffenbachia 5, caperata 6, obtusifolia 'USA' and 'Marble', hoya 'Compacta') are each on the
  cited page. No invented cultivar was found.
- **New conflicts** (dieffenbachia pruning and diseases, hoya size and humidity, ficus temperature, pilea light and
  humidity) are each backed by the cited pages.
- **Filled-in `unknown`s** are on the pages cited, apart from the figures in N2.

## New findings

### Critical

None. No wrong pet-toxicity value was found, and no advice that could harm a plant, person or pet.

### Important

- **N1. peperomia-argyraea `care.repotting`:**
  - The text says "UMD's general steps: go up one pot size and loosen circling roots".
  - The UMD page names no pot size. It says place the plant "into the new pot" (https://extension.umd.edu/resource/potting-and-repotting-indoor-plants). This is the same kind of slip as R9's "slightly larger pot".
  - "Thrives slightly pot-bound" adds "slightly", which NC State does not say ("thrive being pot-bound").
  - The basis is `confirmed` (ncsu, umd), but the two publishers state different facts.
  - Fix: drop "go up one pot size", drop "slightly", and make it `single-source` or split the claim.
- **N2. peperomia-argyraea `identification.flowers`:**
  - It says spikes "about 3-4 in long" and cites ncsu, mbg and rhs as confirming it.
  - NC State says the inflorescence is "2-4 inches in size", MBG says "spikes (to 3” long)", and the RHS gives no length (https://plants.ces.ncsu.edu/plants/peperomia-argyraea/).
  - Fix: "up to about 3 in (NC State 2-4 in)".
- **N4. pilea-peperomioides `care.repotting`:**
  - The claim is `confirmed` (psu-pilea, umd-repot), but Penn State gives a pot size ("roughly 2 inches bigger") and UMD gives different steps (loosen circling roots, water well).
  - They do not agree on any one fact, so the basis is wrong.
  - Fix: `single-source` for each fact.

### Minor

- **N3. dieffenbachia `safety.toxic_principles`:**
  - It says six entries "also name a proteolytic enzyme". Seven do: Dieffenbachia, Dumbcane, Charming, Exotica, Giant, Spotted and Tropic Snow. Only Gold and Variable lack it.
  - It is not a toxicity value.
  - See https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/gold-dieffenbachia.
- **N5. ficus-benjamina `minimum_c` 16:**
  - It comes from the lower end of UMD's night range of "grow best" temperatures, not from a stated minimum. The resolution says "the highest minimum any cited page gives".
  - It errs on the safe side and is clearly labelled as general guidance, but "highest figure UMD recommends for night" would be more exact.
  - `ideal_c` [21, 27] is UMD's day range only.
- **N6. REPORT.md, reflexa line:** it still says the Malaysian Dracaena entry is "cited in a conflict but not in listed_as". The record now lists it (DR5).
- **N7. Basis nits that were not in the first check:**
  - aspidistra `diseases[0].likely_causes` is `confirmed` (mbg, rhs), but only MBG mentions root rot.
  - reflexa leaf spot (NC State) does not mention the RHS "generally disease-free", which dieffenbachia now records.
  - hoya and pilea `seasonal_care` and `soil` claims are `confirmed` on partly different facts.
- **N8. DR4 residue:** `taxonomy.rank` is "variety" and `scientific_name` is the variety, but `gbif_key` is the species D. marginata, and only `research_confidence.reason` explains this. The fixer's choice is defensible and follows the catalogue, but the coordinator should decide whether the catalogue key should follow the WFO ruling.

## Needs another fix

peperomia-argyraea (N1, N2) and pilea-peperomioides (N4). N3, N5 to N8 are optional tidying: dieffenbachia (N3), ficus-benjamina (N5), REPORT.md (N6) and the other records in N7.

## Fix round 2

Applied 2026-12-04. `validate.py batch-02/*.json`: 10/10 records valid; `copycheck.py`: 0 copied runs at 10 words;
`copycheck.py --n 7`: 0 at 7 words. REPORT.md counts were recomputed from the JSON.

- **N1 fixed.** peperomia-argyraea `care.repotting` is now single-source (NC State): it rarely needs repotting because it thrives pot-bound. "Go up one pot size" and "slightly" are gone, and the UMD citation was dropped.
- **N2 fixed.** Flower spikes read "up to 3 in per Missouri Botanical Garden, 2-4 in per NC State". The ranges overlap, so no conflict entry.
- **N4 fixed.** pilea-peperomioides `care.repotting` is single-source (Penn State, pot about 2 in larger); the UMD steps were dropped. The pilea `soil` claim was restated as the shared fact (well-drained), with NC State's "moist" attributed to NC State.
- **N3 fixed.** dieffenbachia says seven entries name the enzyme.
- **N5 fixed.** ficus-benjamina summary and conflict now say 16 C is the low end of UMD's night "grow best" range (60-68 F), that UMD states no minimum, and that the range is not a minimum; kept under the safety-first rule. `ideal_c` [21, 27] is UMD's day range.
- **N6 fixed.** REPORT.md no longer says the Malaysian Dracaena entry is outside `listed_as`.
- **N7 fixed.** aspidistra root-rot causes are `conflicting` (MBG root rot vs RHS generally disease-free) with a conflicts entry. The reflexa leaf-spot cause now includes the RHS "generally disease-free" as `conflicting` with an entry. hoya `seasonal_care` is one fact (winter nights to about 10 C, NC State and MBG), and hoya `soil` is the shared fact (well-draining).
- **N8 fixed.** reflexa has a conflicts entry on `taxonomy.gbif_key` explaining the two GBIF keys (10818704 species key from the catalogue, 5304437 variety key); the key itself is unchanged.
