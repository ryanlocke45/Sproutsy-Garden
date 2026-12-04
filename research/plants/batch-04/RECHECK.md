# Batch 04: re-check after fix round 1

Checked 2026-12-04 by an independent read-only fact-checker. No record, REPORT.md or VERIFICATION.md was edited. Pages
were fetched with `tools/fetch_text.py` and `tools/aspca_lookup.py` only. The fixer's "Fix round 1" notes were treated
as unverified.

## Tool results

- `python3 -I tools/validate.py batch-04/*.json`: `10/10 records valid`
- `python3 -I tools/copycheck.py batch-04/*.json`: `0 copied run(s) of 10+ words`
- `python3 -I tools/copycheck.py --n 7 batch-04/*.json`: `0 copied run(s) of 7+ words`

REPORT.md basis counts (c/s/x/e/u) and conflict counts were recounted from the JSON by script: all ten rows match.

## What was fetched

- RHS, NC State, Missouri Botanical Garden (MBG) and, where cited, Penn State pages for all ten plants, read against
  every record. NC State's Philodendron genus page and UMD's watering page were re-read.
- ASPCA, with `aspca_lookup.py` re-run for every accepted name, synonym and common name:
  - goeppertia-insignis: all six entries (Calathea Lancifolia 2, Calathea Lancifolia 3, Caeroba, Maranta, Prayer Plant,
    Red Veined Prayer), plus the genus entry Calathea spp.
  - maranta: Prayer Plant, Maranta, Red Veined Prayer.
  - bipinnatifidum: Lacy Tree Philodendron, Tree Philodendron, Horsehead Philodendron.
  - erubescens and gloriosum: Philodendron Pertusum, Variegated Philodendron, Red Emerald, Red Princess.
  - monstera: Ceriman, Cutleaf Philodendron, Swiss Cheese Plant; the other Monstera deliciosa entries were listed.
  - Calathea (genus), Peacock Plant, Zebra Plant and the other name collisions.
- Kew via GBIF distributions for maranta, roseopicta, zebrina, orbifolia and makoyana.
- Not reachable: the WFO matching URL for "Philodendron selloum" still times out (checked again), so it was not used.

## Verdicts by original finding

Legend: **verified fixed** = the record now does what the finding asked and the changed text is on the cited page.
25 ids (17 per-record, R1 to R8): 24 verified fixed (R1, R2 and R3 with the residue listed under New findings), 1
disagreement upheld (BI2), 0 not fixed, 0 fix wrong.

### Recurring findings

| # | Verdict | Reason (URL) |
|---|---|---|
| R1 | verified fixed, except N2 | The six `signs_of_underwatering` claims are now NC State only and match its text, for example "leaves can curl from lack of water or low humidity" (https://plants.ces.ncsu.edu/plants/goeppertia-orbifolia/). The five Goeppertia `signs_of_overwatering` claims are NC State only. Residue: seven other claims still join a confirmed fact to a different UMD fact (N2), though the fix report says they were cut. |
| R2 | verified fixed, except N4 | Roseopicta, zebrina, insignis, makoyana and orbifolia `seasonal_care` and `fertilising` now state only what the cited publishers both say, for example "Reduce watering and fertilization in winter" in NC State and MBG for insignis (https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=244436&isprofile=1&basic=Calathea%20lancifolia). The maranta winter fertiliser cut-back was dropped without a replacement (N4). |
| R3 | verified fixed as asked; premise rejected (N3) | All nine RHS pages say "Generally disease-free" and each record carries the conflict (https://www.rhs.org.uk/plants/357231/goeppertia-roseopicta/details). gloriosum's RHS page has no such line, so it is correctly exempt (https://www.rhs.org.uk/plants/12678/philodendron-gloriosum/details). The finding itself was a misreading: see N3. |
| R4 | verified fixed | A script found no conflicts entry whose field resolves to a claim that is not `conflicting`. |
| R5 | verified fixed | NC State's tags are exactly as recorded: orbifolia and roseopicta "non-toxic for cats" and "non-toxic for dogs"; makoyana and zebrina add horses. The claims say it is not an ASPCA finding and the ASPCA values stay `not-stated`. https://plants.ces.ncsu.edu/plants/goeppertia-zebrina/ |
| R6 | verified fixed | All six Marantaceae `check_before_watering` claims carry the exception note. UMD says "works for most plants but there are exceptions like succulents and cacti ... peace lily will wilt" (https://extension.umd.edu/resource/watering-indoor-plants). The note is accurate. |
| R7 | verified fixed | 'Prince of Orange' and 'Tangerine' are reworded. The colour sequence is still the source's, but the wording is not, and `--n 7` reports 0. https://plants.ces.ncsu.edu/plants/philodendron-erubescens/ |
| R8 | verified fixed | The bipinnatifidum pruning, repotting and propagation claims say "NC State's genus page"; the page does give those three facts. https://plants.ces.ncsu.edu/plants/philodendron/ |

### goeppertia-insignis

| Id | Verdict | Reason (URL) |
|---|---|---|
| IN1 | verified fixed | `listed_as` and `sources` hold all six entries. I opened each. Calathea Lancifolia 2 is filed under Maranta insignis; Calathea Lancifolia 3, Caeroba, Maranta, Prayer Plant and Red Veined Prayer under Calathea insignis. All say non-toxic to dogs, cats and horses. The four are marked "not counted for the match". https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/prayer-plant |
| IN2 | verified fixed | "Sold mostly as Calathea lancifolia" is gone from the summary. |

### goeppertia-makoyana

| Id | Verdict | Reason (URL) |
|---|---|---|
| MA1 | verified fixed | New `growing_conditions.temperature` conflict: NC State 65 to 75 F against the RHS H1A (above 15 C). `minimum_c` 18 is the highest figure. https://www.rhs.org.uk/plants/357223/goeppertia-makoyana/details |
| MA2 | verified fixed | The NC State tags and the RHS "Generally disease-free" are recorded (R3, R5). The pruning "conflict" was not one: the RHS says "No pruning required" and NC State is silent, so the record now states it as the RHS's single-source claim. |

### goeppertia-orbifolia

| Id | Verdict | Reason (URL) |
|---|---|---|
| OR1 | verified fixed | The trade-listings clause is gone. https://plants.ces.ncsu.edu/plants/goeppertia-orbifolia/ |

### goeppertia-roseopicta

| Id | Verdict | Reason (URL) |
|---|---|---|
| RO1 | verified fixed | Light is `conflicting` with an entry. NC State's attribute list reads "Partial Shade (Direct sunlight only part of the day, 2-6 hours)" and MBG says "Tolerates some early morning sun or diffused sun". https://plants.ces.ncsu.edu/plants/goeppertia-roseopicta/ |
| RO2 | verified fixed, except N4 | Pruning now reads "The RHS says no pruning is required", which matches "No pruning required". The NC State dust remark was dropped altogether (N4). |
| RO3 | verified fixed | R1 to R5 as above. |

### goeppertia-zebrina

| Id | Verdict | Reason (URL) |
|---|---|---|
| ZE1 | verified fixed | Light is `conflicting` with an entry, matching the NC State attribute list and MBG's "Tolerates some early morning sun". https://plants.ces.ncsu.edu/plants/goeppertia-zebrina/ |
| ZE2 | verified fixed | Repotting is NC State only ("Repot the plant every 2 years"). The invented UMD "one size larger" sentence is gone. |

### maranta-leuconeura

| Id | Verdict | Reason (URL) |
|---|---|---|
| MR1 | verified fixed | I read the NC State attribute list. "Country Or Region Of Origin: Brazil" and "Distribution: Columbia and parts of Mexico." Kew via GBIF lists Brazil Northeast, Southeast and West-Central as native and Colombia and Mexico Gulf as INTRODUCED. The `confirmed` claim and its note are right, and the false conflict is gone. The real propagation inconsistency stays recorded: the attribute list says "Recommended Propagation Strategy: Root Cutting" and the text says "Propagate by rhizomatous division". https://plants.ces.ncsu.edu/plants/maranta-leuconeura/ |

### monstera-adansonii

| Id | Verdict | Reason (URL) |
|---|---|---|
| MO1 | verified fixed | `listed_as` now includes Philodendron Pertusum (filed under Philodendron spp) and says it is used only in a conflict. See N7 for a small inconsistency. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/philodendron-pertusum |

### philodendron-bipinnatifidum

| Id | Verdict | Reason (URL) |
|---|---|---|
| BI1 | verified fixed | The NC State genus page says "The ideal temperature for philodendrons is between 65 and 85 degrees F". `minimum_c` is 18, labelled as genus advice, and the species pages' 60 F (16 C) is in the conflict. https://plants.ces.ncsu.edu/plants/philodendron/ |
| BI2 | disagreement upheld | The RHS page's Synonyms line reads "Philodendron selloum". The ASPCA's Lacy Tree Philodendron and Tree Philodendron are filed under Philodendron selloum, so `species` via that synonym is what rule 5 describes. The record says plainly that the synonym is RHS-only, that NC State gives selloanum, and that no WFO page for selloum was cited. The toxic values carry over under any match, so keeping `species` is safe. https://www.rhs.org.uk/plants/12672/philodendron-bipinnatifidum/details |
| BI3 | verified fixed | R4 and R8. |

### philodendron-erubescens

| Id | Verdict | Reason (URL) |
|---|---|---|
| ER1 | verified fixed | NC State's cultivars are Green Emerald, Pink Princess, Prince of Orange, Red Emerald, Tangerine and White Princess; there is no Red Princess, and the RHS page names no cultivar. The conflict says so. The ASPCA Red Emerald and Red Princess entries are filed under P. bipennifolium (toxic to dogs and cats). https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/red-princess |
| ER2 | verified fixed | R7. |

## Checks on the fixer's wider changes

### ASPCA blocks (README rule 5): all ten correct

| Record | Match | Values | Check |
|---|---|---|---|
| insignis | species | all non-toxic | Two entries filed under synonyms Maranta insignis and Calathea insignis. Non-toxic is allowed. |
| makoyana, orbifolia, roseopicta, zebrina | genus | all `not-stated` | Calathea spp. is non-toxic and is not carried over. |
| maranta | related-species | all `not-stated` | The entries are filed under Calathea insignis, a different species. Nothing is carried over. |
| monstera-adansonii | related-species | toxic (dogs, cats, horses) | Ceriman says horses toxic; the others dogs and cats. |
| bipinnatifidum | species via RHS synonym | toxic (dogs, cats, horses) | Lacy Tree: all three; Tree Philodendron: dogs and cats. |
| erubescens, gloriosum | genus | toxic (dogs, cats, horses) | Philodendron Pertusum: all three; Variegated: dogs and cats. |

No non-toxic value is carried over from a genus, related-species or other-plant entry, and no toxic one is lost.

### Sample of the "cut to one fact" claims

Eleven were checked against the pages. Nothing true and sourced that only one publisher gives was lost, except in N4.

- All six `signs_of_underwatering` claims: the MBG "roll or brown in low humidity" clause moved into the confirmed
  `health.disorders[0]` claims, so it survives.
- The five Goeppertia `signs_of_overwatering` claims: NC State is the only page that gives them, so nothing is lost.
- zebrina `repotting`: the NC State interval survives alone.
- bipinnatifidum `container_and_drainage` and the salt-flush action survive as single-source claims.
- monstera `check_before_watering` (Penn State) and the leggy-growth action (UMD) survive.
- erubescens leaf-spot signs (UMD), cause and action (NC State) survive.
- makoyana: the NC State winter "stop fertilizing" survives in `fertilising`.

### The two dropped remarks

- **Maranta, MBG winter fertiliser cut-back: should come back.** MBG says "reduce soil moisture and substantially
  reduce fertilizer applications from autumn to late winter"
  (https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=292048&isprofile=1&basic=Maranta%20leuconeura). It is
  true, sourced, and the only winter-feeding advice for the plant. The watering half is already confirmed in
  `care.watering.seasonal_adjustment`. Field: make `care.seasonal_care` a `single-source` (mbg) claim about the
  fertiliser cut-back. `care.fertilising` stays `confirmed` for the monthly feed.
- **Roseopicta and makoyana, NC State dust-wiping: should come back.** NC State says dust slows photosynthesis and to
  wipe the leaves with a damp cloth: https://plants.ces.ncsu.edu/plants/goeppertia-roseopicta/ and
  https://plants.ces.ncsu.edu/plants/goeppertia-makoyana/. It is care advice, not a pruning fact, so the fixer was right
  that it does not belong in `care.pruning`. But it was dropped, while insignis, orbifolia and monstera keep the same remark.
  Field: `health.prevention`, attributed to NC State.

### "Generally disease-free" against root rot: a misreading, not a real disagreement

The sources themselves treat root rot as a care problem alongside "no serious disease problems":

- NC State makoyana: "No serious insect pests or diseases ... Overwatering can cause root rot."
- NC State maranta: "No serious insect or disease problems ... Root rot may occur with poorly drained soils."
- NC State orbifolia: "No serious insect or disease problems ... Overwatering can cause root rot."
- MBG bipinnatifidum: "No serious insect or disease problems ... Root rot in overly moist soils."

The RHS line agrees with them. Overwatering root rot is not an inherent susceptibility. See N3.

## New findings

### Critical

None. No wrong pet-toxicity value was found, and no advice that could kill the plant or harm a person or pet.

### Important

- **N1. maranta-leuconeura `health.disorders[1]` (leaf burn and brown tips) is unsupported.**
  - `signs` is `confirmed` (ncsu, mbg): "Leaves burn, or tips brown and leaves roll". NC State says leaves burn with fluoride or over-fertilisation. MBG says tip browning may occur. Neither says the leaves roll.
  - `likely_causes` is `confirmed`: "low humidity (Missouri Botanical Garden)". The MBG page gives no cause for tip browning.
  - `action` is `confirmed` (ncsu, mbg): "Raise the humidity and avoid heavy fertiliser". MBG says nothing about heavy fertiliser (it says to feed monthly) and neither page gives humidity as the remedy for burn.
  - Fix: signs and cause single-source NC State (burn from high fluoride or over-fertilisation); MBG's tip browning as its own single-source sign with no cause. Delete "roll" and the MBG humidity cause. https://plants.ces.ncsu.edu/plants/maranta-leuconeura/
- **N2. R1 residue: seven claims still `confirmed` while joining a confirmed fact to a different UMD fact.** The fix report says these were cut. They were not.
  - maranta `signs_of_overwatering` (ncsu, mbg and umd-overwatered).
  - monstera `signs_of_overwatering` (ncsu, psu and umd-overwatered).
  - bipinnatifidum `signs_of_overwatering` (the same shape).
  - bipinnatifidum `signs_of_underwatering`: "does not tolerate drought" (NC State, MBG) is not a sign, and UMD's list is a different fact.
  - bipinnatifidum `health.prevention`: the salt flush is NC State only, and `umd-watering` is cited.
  - makoyana and orbifolia `care.watering.approach`: the "moist" fact is NC State and MBG or the RHS, but the UMD "mineral-free water" sentence is a different fact carried under `confirmed` with `umd-watering` as a source.
  - Fix: keep the two-publisher fact and drop the UMD source and sentence, or make the claim `single-source`.
- **N3. The nine "Generally disease-free" conflicts record a disagreement that does not exist (wrong basis).**
  - `health.diseases[0].likely_causes` is `conflicting` in all nine records (every record except gloriosum). Each has a conflicts entry with the same boilerplate.
  - The evidence under "Checks" shows NC State and MBG themselves say "no serious ... disease problems" next to root rot. The RHS agrees with them.
  - The boilerplate also mentions MBG and UMD, which are not in the entry's sources, and says "for some plants".
  - Effect: the claim shows the app a false disagreement. This errs on the cautious side, and batch 02 and 03 did the same. It is still the wrong basis.
  - Fix: set `likely_causes` to `confirmed` where two publishers give the cause (bipinnatifidum: NC State and MBG; maranta: NC State and MBG; monstera: NC State and Penn State) and `single-source` elsewhere. Add the RHS "generally disease-free" as a sentence. Delete the nine conflicts entries.
- **N4. Dropped sourced facts (see "The two dropped remarks").** maranta (MBG winter fertiliser cut-back); roseopicta and makoyana (NC State dust-wiping). Fix as stated above.

### Minor

- **N5. `hardiness` is `confirmed` on different facts** in roseopicta, zebrina and maranta: the RHS H code against MBG or NC State USDA zones are different scales. Make each single-source or split. The `health.prevention` claims in insignis, orbifolia and monstera also carry an NC State-only or Penn State-only dust clause under `confirmed`.
- **N6. maranta `growing_conditions.light` is `confirmed`.** NC State says "tolerates low to medium light" and the RHS Position field says "Full shade, Partial shade", against "bright, indirect" in MBG and the RHS text. Batch lessons ask for a conflict in this case.
- **N7. ASPCA tidiness.**
  - insignis: the conflict says the four other entries "carry the common names of other plants". Caeroba and Prayer Plant also list "Rattle Snake Plant", this plant's own name (https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/caeroba). `listed_as` holds four entries "not counted for the match", which sits uneasily with the batch-1 lesson that `listed_as` is only for entries that name the plant.
  - monstera: `listed_as` has four entries but `aspca.sources` has three. erubescens leaves its Red Emerald and Red Princess entries out of `listed_as`, so the treatment differs between records. None changes a value.
- **N8. monstera wording.**
  - Conflict 5 says "Two of three say no winter feeding". The RHS says nothing about winter feeding, so only UMD says none.
  - `identification.growth_habit` ends "about 2 m..".
  - The RHS common name "Mexican breadfruit plant" collides with the ASPCA's "Mexican Breadfruit" (a Monstera deliciosa entry). It is not in the conflicts.
- **N9. Small dropped facts.**
  - UMD's general under-watering signs (wilting, curling, leaf drop) are no longer cited in the six Marantaceae records.
  - monstera lost UMD's lift-the-pot test.
  - monstera's NC State "hardy in USDA Zones 10 to 12" is not recorded.
- **N10. maranta `signs_of_underwatering`** says NC State finds the plant "intolerant of low humidity". That is a humidity statement, not a watering sign.

## Needs another fix

- maranta-leuconeura: N1, N2, N3, N4, N5, N6, N10.
- goeppertia-makoyana: N2, N3, N4.
- goeppertia-roseopicta: N3, N4, N5.
- goeppertia-orbifolia: N2, N3.
- monstera-adansonii: N2, N3, N7, N8.
- philodendron-bipinnatifidum: N2, N3.
- goeppertia-insignis, goeppertia-zebrina, philodendron-erubescens: N3 (plus N5 or N7 tidying).
- philodendron-gloriosum: nothing required.
