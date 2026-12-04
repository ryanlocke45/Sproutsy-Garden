# Batch 04: independent verification

Checked on 2026-12-04 by a read-only fact-checker. No record was edited. Every cited page was fetched with
`tools/fetch_text.py` (ASPCA pages through `aspca_lookup.py`) and read; quotes below come from those fetched texts.
REPORT.md was treated as unverified.

How the checks were run:

- Pet safety first. `aspca_lookup.py` was run for every scientific name, synonym and common name in the ten records,
  every matching ASPCA entry was opened, and `listed`, `match`, `listed_as`, dogs, cats and horses were compared with
  README rule 5. Non-toxic was never carried over from a genus, related-species or other-plant entry; toxic was.
  Common-name collisions (peacock plant, zebra plant, prayer plant, cathedral windows, tree philodendron, horsehead
  philodendron, red emerald, red princess) were checked for a conflicts entry.
- Each record was flattened to `path [basis] [sources]: text` and every claim was compared with the cited pages
  (NC State, MBG, RHS, Penn State, ASPCA, WFO, GBIF and every UMD page). A script listed every `confirmed` claim with
  fewer than two non-UMD publishers and the list was read claim by claim.
- Temperatures: `minimum_c` was recomputed from every cited page (RHS cultivation text and the H code after the
  H1A to H7 legend, NC State text, MBG text, genus pages) and the degree F conversions were redone.
- Names were compared with `catalogue.json` and `tools/name-decisions.tsv`: scientific name, WFO id, GBIF key,
  authorship, group, family and the `taxonomy_check` and `name_check` flags match for all ten. No decision row applies.
  Limit: the WFO matching URL for "Philodendron selloum" timed out on every attempt; the selloum finding (BI2) was
  checked with the WFO "selloanum" result and the GBIF species/match endpoint instead.
- Confidence was compared with the README table; no watering schedule was found in any record.
- `python3 -I tools/validate.py batch-04/*.json`: `10/10 records valid`.
- `python3 -I tools/copycheck.py batch-04/*.json`: `0 copied run(s) of 10+ words`.
- `python3 -I tools/copycheck.py --n 7 batch-04/*.json`: `0 copied run(s) of 7+ words`.

Severity: **Critical** = wrong pet-toxicity value, or care advice that could kill the plant or harm a person or pet.
**Important** = unsupported claim, wrong basis, copied text, broken rule. **Minor** = wording or a weak choice.

Result: **0 Critical, 14 Important, 7 Minor** (12 Important and 1 Minor per-record, plus R1 and R2 Important and
R3 to R8 Minor, the shared items, counted once each). No pet-toxicity value (dogs, cats, horses) is wrong in any
record.

## Findings that recur across records

R1 and R2 are Important, R3 to R8 Minor. They are listed once here and not repeated in the per-record counts.

1. **R1. Important. `confirmed` used where the sources give different facts or only one publisher says it.**
   `care.watering.signs_of_underwatering` in goeppertia-roseopicta is `confirmed` (ncsu, mbg, umd-drought), but NC State
   says leaves curl from low humidity or too little water, MBG says they roll or brown in low humidity, and UMD's
   general list (wilting, curling, browning, leaf drop) is a third statement. Two publishers do not give the same
   exact fact. The script found the same shape in the other Calathea records. Fix: `single-source` per claim, or split
   the claim so each part carries only the sources that say it.
2. **R2. Important. `care.seasonal_care` and `care.fertilising` combine two different facts under `confirmed`.**
   goeppertia-roseopicta seasonal_care: "Reduce watering in winter (MBG, RHS) and fertilise only from spring through
   summer (NC State)". Each half has one or two publishers and the halves are different facts. Fertilising has the
   same split (NC State "spring and summer" against the RHS "monthly while in growth"). Fix: split, or mark
   `single-source` / `confirmed` only for the part both publishers state.
3. **R3. Minor. RHS "Generally disease-free" not recorded as a conflict.** Nine of the ten RHS pages say it (all but
   philodendron-gloriosum). None of the ten records has a conflicts entry for it, while NC State and UMD list root rot
   and leaf spot as problems. Batch 03 recorded it in five records. https://www.rhs.org.uk/plants/357231/goeppertia-roseopicta/details
4. **R4. Minor. Size claims marked `confirmed` where the sources differ.** Roseopicta, maranta, bipinnatifidum and
   others record a size conflict yet keep the size claim `confirmed`. A claim with a conflicts entry is `conflicting`.
5. **R5. Minor. NC State's pet remarks (the "non-toxic for cats / dogs / horses" tags) sit only inside a conflicts
   entry, not in a claim.** README rule 5 says other sources' toxicity notes are added as claims. Affects makoyana,
   orbifolia, roseopicta and zebrina. https://plants.ces.ncsu.edu/plants/goeppertia-zebrina/ Fix: add a
   single-source (ncsu) claim; keep the values `not-stated`.
6. **R6. Minor. UMD's 2-inch finger test sits beside NC State's "keep the mix moist" for the Marantaceae.** UMD says
   the test "works for most plants but there are exceptions". For plants NC State says must not dry out, say so in the
   claim. https://extension.umd.edu/resource/watering-indoor-plants
7. **R7. Minor. Cultivar blurbs that track the source's phrasing** (all under 7 words, so copycheck is clean):
   philodendron-erubescens 'Prince of Orange' and 'Tangerine' follow NC State's colour sequence closely. Fix: reword.
8. **R8. Minor. Genus-page support presented as species support.** philodendron-bipinnatifidum propagation, pruning
   and repotting rest on NC State's Philodendron genus page; the record's research_confidence says so, but the claims
   do not. Fix: say "NC State's genus page" in the claim text. https://plants.ces.ncsu.edu/plants/philodendron/

## goeppertia-insignis

Pet safety: correct. The ASPCA has no entry for Goeppertia insignis; its entries filed under Calathea insignis and
Calathea lancifolia (Calathea Lancifolia 2 and 3, Caeroba, Maranta, Prayer Plant, Red Veined Prayer) list dogs, cats
and horses as non-toxic. Because the species is the same plant under its synonyms, those are species matches and
non-toxic is recorded for them. `match`, dogs, cats and horses are right.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/calathea-lancifolia-2

- **IN1 Important.** `safety.aspca.listed_as` names only Calathea Lancifolia 2 and 3. The record cites Caeroba, Maranta,
  Prayer Plant and Red Veined Prayer as sources as well, and they are the entries that carry the colliding common names.
  Fix: list every cited ASPCA entry with the name it is filed under.
  https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/prayer-plant
- **IN2 Important.** `identification.summary` ends "It is sold mostly as Calathea lancifolia", `confirmed`. NC State,
  MBG and the RHS describe the plant; none says what it is mostly sold as. https://plants.ces.ncsu.edu/plants/goeppertia-insignis/
  Fix: delete the sentence, or state that the synonym is in use and cite the catalogue note as the source.

## goeppertia-makoyana

Pet safety: correct. No ASPCA entry for the species. Genus entry Calathea spp. (non-toxic) is not carried over, so
dogs, cats and horses are `not-stated`. The Kaempferia "Peacock Plant" collision is recorded.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/calathea

- **MA1 Important.** `growing_conditions.temperature.summary` is `single-source` (ncsu-mak) with `minimum_c: 18` and
  no temperature conflict. The RHS page the record cites rates it H1A, "under glass all year (>15C)", a different
  figure from NC State's 65 °F (18 °C). A spread between cited pages is a conflict. https://www.rhs.org.uk/plants/357223/goeppertia-makoyana/details
  Fix: add a `growing_conditions.temperature` conflict (18 °C NC State, above 15 °C RHS), make the summary
  `conflicting`, keep 18 as the highest minimum.
- **MA2 (R5, R3).** NC State's non-toxic tags and the RHS "Generally disease-free".

## goeppertia-orbifolia

Pet safety: correct. Genus entry only (Calathea spp.); `not-stated` for all three animals; `match: genus`.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/calathea

- **OR1 Important.** `identification.summary` says "Most trade listings still call it Calathea orbifolia", `confirmed`
  (ncsu-orb, rhs-orb). Neither page says anything about trade listings. https://plants.ces.ncsu.edu/plants/goeppertia-orbifolia/
  Fix: delete the clause.

## goeppertia-roseopicta

Pet safety: correct. Genus entry only; `not-stated`. "Prayer plant" collision recorded.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/calathea

- **RO1 Important.** `growing_conditions.light` is `confirmed` ("no direct sun"), but NC State's attribute list gives
  "Partial Shade (Direct sunlight only part of the day, 2-6 hours)", and MBG says the plant "may take early morning or
  diffused sun". The makoyana record records the same split as a conflict; roseopicta has no light conflict.
  https://plants.ces.ncsu.edu/plants/goeppertia-roseopicta/ Fix: add a light conflict and make the claim `conflicting`.
- **RO2 Important.** `care.pruning` says "No pruning is described" (single-source, ncsu-ros). The cited RHS page says
  "No pruning required". The claim denies what a cited source says. https://www.rhs.org.uk/plants/357231/goeppertia-roseopicta/details
  Fix: "The RHS says no pruning is required; NC State recommends wiping dust from the leaves", basis `confirmed` only if
  both say the same thing, otherwise record both single-source.
- **RO3 (R1, R2, R3, R4, R5).**

## goeppertia-zebrina

Pet safety: correct. Genus entry only; `not-stated`. Collisions with Saffron Spike Zebra, Pheasant Plant, Caeroba and
Prayer Plant recorded. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/saffron-spike-zebra

- **ZE1 Important.** `growing_conditions.light` `confirmed`; NC State's attributes give partial shade with 2 to 6 hours
  of direct sun, which the claim ("out of direct sun") omits. No light conflict. https://plants.ces.ncsu.edu/plants/goeppertia-zebrina/
  Fix: as RO1.
- **ZE2 Important.** `care.repotting` is `confirmed` (ncsu-zeb, umd-repotting): "UMD's general advice is to move to a
  pot one size larger when roots fill the container". The UMD page says nothing like that; it gives steps (drainage
  shard, cut circling roots, trim dead roots, tamp the mix) and no size rule. NC State's "every 2 years" is a different
  fact. https://extension.umd.edu/resource/potting-and-repotting-indoor-plants Fix: `single-source` for NC State's
  interval, and describe only what UMD says.

## maranta-leuconeura

Pet safety: correct. The ASPCA has no entry for Maranta leuconeura. The entries Prayer Plant, Maranta and Red Veined
Prayer are filed under Calathea insignis, a different species, so non-toxic is not carried over and all animals are
`not-stated`; the record says so. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/maranta

- **MR1 Important.** `identification.native_range` is `conflicting` and conflict 4 says NC State gives "Columbia and
  parts of Mexico". NC State's attribute list has two fields: "Country Or Region Of Origin: Brazil" and "Distribution:
  Columbia and parts of Mexico". The origin field agrees with MBG and Kew (Brazil native; Colombia and Mexico
  introduced). There is no native-range conflict. https://plants.ces.ncsu.edu/plants/maranta-leuconeura/ Fix: make the
  claim `confirmed` (Kew, MBG, NC State origin), and say NC State's distribution field lists the introduced range.

## monstera-adansonii

Pet safety: correct. Entries Ceriman, Cutleaf Philodendron, Philodendron Pertusum and Swiss Cheese Plant checked; toxic
values for dogs, cats and horses match. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/swiss-cheese-plant

- **MO1 Minor.** `safety.aspca.listed_as` does not list every ASPCA entry the record cites. Fix: add them with the
  name each is filed under.

## philodendron-bipinnatifidum

Pet safety: correct. Toxic to dogs, cats and horses from the Lacy Tree Philodendron entry (filed under Philodendron
selloum) and dogs and cats from Tree Philodendron. The Horsehead Philodendron collision (P. bipennifolium) is recorded.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/lacy-tree-philodendron

- **BI1 Important.** `minimum_c: 16` and `temperature.summary` say 16 °C (60 °F). The NC State genus page the record
  cites gives "The ideal temperature for philodendrons is between 65 and 85 degrees F", so 65 °F (18 °C) is a higher
  minimum. `minimum_c` is the highest minimum any cited page gives. https://plants.ces.ncsu.edu/plants/philodendron/
  Fix: use 18 and record the 16 against 18 spread, labelling 18 as genus advice, or drop the genus page from the
  temperature sources.
- **BI2 Important.** The ASPCA species match depends on Philodendron selloum being a synonym, which only the RHS
  supplies (`single-source`). GBIF splits the plant to Thaumatophyllum, and WFO returns a second candidate. The
  record's conflict says a botanist should check this. The toxic value is safe either way (toxic carries over), but the
  `species` match type is stated without a second publisher. https://www.rhs.org.uk/plants/12672/philodendron-bipinnatifidum/details
  Fix: record the match as `species via a synonym given only by the RHS` or lower it to `related-species`.
- **BI3 (R4, R8).**

## philodendron-erubescens

Pet safety: correct. Genus entries Philodendron Pertusum (dogs, cats, horses toxic) and Variegated Philodendron (dogs,
cats toxic) are genus matches; Red Emerald and Red Princess are filed under P. bipennifolium and are not used.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/red-princess

- **ER1 Important.** The ASPCA conflict says the names 'Red Emerald' and 'Red Princess' are "names NC State and the RHS
  use for cultivars of this species". NC State lists 'Red Emerald' but not 'Red Princess' (its list: Green Emerald,
  Pink Princess, Prince of Orange, Red Emerald, Tangerine, White Princess), and the RHS page names no cultivar; it
  gives "red-leaf philodendron" as the common name. https://plants.ces.ncsu.edu/plants/philodendron-erubescens/
  Fix: attribute only 'Red Emerald' to NC State; say 'Red Princess' is an ASPCA name that could be confused with
  'Pink Princess'.
- **ER2 (R7).**

## philodendron-gloriosum

Pet safety: correct. Genus entries Philodendron Pertusum and Variegated Philodendron, toxic; no non-toxic value
carried. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/variegated-philodendron

No per-record findings. The RHS page for this species does not say "Generally disease-free" (R3 does not apply).

## Counts per record

| Record | Critical | Important | Minor |
|---|---|---|---|
| goeppertia-insignis | 0 | 2 | 0 |
| goeppertia-makoyana | 0 | 1 | 0 |
| goeppertia-orbifolia | 0 | 1 | 0 |
| goeppertia-roseopicta | 0 | 2 | 0 |
| goeppertia-zebrina | 0 | 2 | 0 |
| maranta-leuconeura | 0 | 1 | 0 |
| monstera-adansonii | 0 | 0 | 1 |
| philodendron-bipinnatifidum | 0 | 2 | 0 |
| philodendron-erubescens | 0 | 1 | 0 |
| philodendron-gloriosum | 0 | 0 | 0 |
| Shared (R1 to R8) | 0 | 2 | 6 |
| **Total** | **0** | **14** | **7** |

## Checked and correct

- Pet safety for all ten records: `listed`, `match`, dogs, cats and horses agree with the ASPCA pages and README
  rule 5. No non-toxic value is carried over from a genus, related-species or other-plant entry. Toxic findings are
  carried over for the philodendrons. Every common-name collision found by the lookup has a conflicts entry.
- Names, WFO ids, GBIF keys, authorship, group and family match `catalogue.json`; no `name-decisions.tsv` row applies.
- Confidence levels are consistent with the README table and the conflicts recorded.
- No record contains a watering schedule.
- Temperature: for the Calathea records `minimum_c` 18 is the highest minimum given (NC State 65 °F, the RHS 16 °C),
  with the spread recorded as a conflict in roseopicta, zebrina, orbifolia and insignis. Maranta uses 16 (MBG 60 °F)
  and says why.
- Copycheck at 10 and 7 words: nothing copied.

## Fix round 1

Applied after the checker's report, by the researcher. Only batch-04/ was changed; no commits. After the fixes:
`python3 -I tools/validate.py batch-04/*.json` reports `10/10 records valid`; `python3 -I tools/copycheck.py batch-04/*.json`
reports `0 copied run(s) of 10+ words`; `python3 -I tools/copycheck.py --n 7 batch-04/*.json` reports
`0 copied run(s) of 7+ words`. REPORT.md was updated and its claim counts recomputed from the JSON.

Recurring findings

- **R1: fixed.** `signs_of_underwatering` is now `single-source` (NC State) in insignis, makoyana, orbifolia, roseopicta,
  zebrina and maranta, with the UMD and MBG clauses removed. The same shape in other fields was removed too: every
  `confirmed` claim that joined a species-page fact to a different UMD fact (the six `signs_of_overwatering` claims,
  orbifolia's brown-leaf cause, monstera's `check_before_watering` and low-light action, bipinnatifidum's container
  claim and salt-flush action, erubescens' leaf-spot signs, cause and action) now keeps one fact and one publisher. A script
  found no `confirmed` claim left with fewer than two non-UMD publishers.
- **R2: fixed.** `seasonal_care` and `fertilising` were split or narrowed: roseopicta, zebrina, makoyana, maranta,
  insignis and orbifolia state only what two publishers both say; bipinnatifidum fertilising and erubescens
  fertilising and seasonal_care are `single-source` (RHS); monstera seasonal_care is `single-source` (RHS). The winter
  fertiliser cut-back (MBG only, maranta) is no longer recorded.
- **R3: fixed.** The RHS line "Generally disease-free" is a conflict in the nine records whose RHS page says it
  (`health.diseases[0].likely_causes`, now `conflicting`, with the RHS added as a source). gloriosum is exempt.
- **R4: fixed.** A conflict whose field resolves to a `confirmed` claim now turns that claim `conflicting` (soil in
  insignis, erubescens and monstera; propagation in orbifolia and maranta; temperature summaries; size claims).
- **R5: fixed.** orbifolia and roseopicta (NC State: non-toxic for cats and dogs) and makoyana and zebrina (cats, dogs and
  horses) carry a `single-source` (NC State) claim in `safety.toxic_principles`, saying it is not an ASPCA finding. The
  ASPCA values stay `not-stated`.
- **R6: fixed.** `check_before_watering` in the six Marantaceae records says UMD's test has exceptions and that the plant's
  own sources ask for an evenly moist mix.
- **R7: fixed.** erubescens 'Prince of Orange' and 'Tangerine' were reworded.
- **R8: fixed (already so worded).** The three bipinnatifidum claims that rest on NC State's Philodendron genus page already
  say "genus page" in their text; the confidence reason says so as well. No change was needed beyond keeping them
  `single-source`.

goeppertia-insignis

- **IN1: fixed.** `safety.aspca.listed_as` and `sources` now list all six entries; the four filed under Calathea insignis
  with other plants' common names are marked as not counted for the match.
- **IN2: fixed.** "It is sold mostly as Calathea lancifolia" was deleted. No fetched page says it.

goeppertia-makoyana

- **MA1: fixed.** New `growing_conditions.temperature` conflict (NC State 18 C against the RHS H1A, above 15 C); the summary
  is `conflicting`; `minimum_c` stays 18.
- **MA2: fixed** (R5 and R3 above). Also: the pruning "conflict" was not a disagreement, so it was removed and pruning
  is the RHS's single-source statement.

goeppertia-orbifolia

- **OR1: fixed.** The trade-listings clause was deleted.

goeppertia-roseopicta

- **RO1: fixed.** New light conflict and `conflicting` claim (NC State's attribute list allows 2 to 6 hours of direct sun;
  MBG tolerates some early-morning or diffused sun).
- **RO2: fixed.** Pruning now says "The RHS says no pruning is required" (`single-source`, RHS). NC State's dust-wiping
  remark is no longer recorded, since it is not a pruning fact.
- **RO3: fixed** (R1 to R5).

goeppertia-zebrina

- **ZE1: fixed.** New light conflict, claim `conflicting`, as RO1.
- **ZE2: fixed.** Repotting is `single-source` (NC State, every 2 years); the unsupported UMD "one size larger" sentence was
  removed.

maranta-leuconeura

- **MR1: fixed.** I re-read NC State's attribute list: "Country Or Region Of Origin: Brazil" and "Distribution: Columbia and
  parts of Mexico". The native-range claim is now `confirmed` (Kew, MBG, NC State origin field) and says the distribution
  field matches Kew's introduced range; the false conflict was deleted, and the confidence reason and report were
  corrected. The real propagation inconsistency (NC State's attribute list: root cuttings, against its text: division)
  stays a conflict.

monstera-adansonii

- **MO1: fixed.** `listed_as` now includes the Philodendron Pertusum entry that the record cites, marked as a genus entry used
  only in a conflict.

philodendron-bipinnatifidum

- **BI1: fixed.** `minimum_c` is 18 (NC State's genus page, 65 to 85 F, labelled as genus advice); the species pages' 16 C is
  recorded in the temperature conflict, and the genus page is cited on the summary.
- **BI2: fixed, with one point of disagreement.** I re-read the RHS page: its "Synonyms" line reads "Philodendron selloum", so
  the species match through that synonym stands. The conflicts, `listed_as` and confidence reason now say plainly that the
  synonym is single-source (RHS only), that NC State's own synonym is P. selloanum, and that WFO and GBIF place the plant in
  Philodendron while NC State places it in Thaumatophyllum. No WFO page for "selloum" is cited, since none was fetched. I did
  not lower the match to `related-species`: the checker's own fix allowed either, and the toxic values carry over regardless.
- **BI3: fixed** (R4, R8).

philodendron-erubescens

- **ER1: fixed.** I re-read both pages: NC State lists 'Red Emerald' but no 'Red Princess' (it has 'Pink Princess' and
  'White Princess'), and the RHS page names no cultivar. The conflict now says so.
- **ER2: fixed** (R7).

philodendron-gloriosum

- No findings; unchanged apart from the shared `fixes` (minimum_c unchanged).
