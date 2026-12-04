# Batch 07: re-check after fix round 2

Checked 2026-12-04 by an independent read-only fact-checker. No record, REPORT.md or VERIFICATION.md was edited, and
nothing was committed. Pages were fetched with `tools/fetch_text.py` (ASPCA entries also through
`tools/aspca_lookup.py`); `RESEARCH_CACHE` was left unset. The "Fix round 2" section of REPORT.md was treated as
unverified.

## Tool results

- `python3 -I tools/validate.py batch-07/*.json`: `10/10 records valid`
- `python3 -I tools/copycheck.py batch-07/*.json`: `0 copied run(s) of 10+ words`
- `python3 -I tools/copycheck.py --n 7 batch-07/*.json`: `0 copied run(s) of 7+ words`

REPORT.md's per-plant table (c/s/x/e/u, conflicts, confidence level, source counts) was recounted from the JSON by
script: all ten rows match. A scripted structure check found no `confirmed` claim with fewer than two publishers (UMD
pages count once), no `single-source` claim with more than one, no `conflicting` claim without a conflicts entry at its
path, no conflicts entry pointing at a non-conflicting claim, and no `unknown` claim with sources. No record contains a
watering schedule.

## What was fetched

All 122 cited URLs (the 107 of round 1 plus those added in round 2) returned 200 and were read: NC State, MBG, RHS,
every UMD page, WFO matching pages, GBIF synonym, distribution and vernacular lists (Kew rows re-read), and every ASPCA
entry the records cite. `aspca_lookup.py` was re-run for every scientific name, synonym, common name and cultivar in
the ten records plus "castor oil plant", "aralia", "False Aralia", "ivy", "poison ivy", "creeping rubber plant",
"rubber plant", "jade", "money plant", "money tree" and "Balfourii".

## Verdict counts

27 ids (R1 to R7, FJ1 to FJ3, FB1, FM1 to FM4, FP1, HH1 to HH5, PA1 to PA5, RS1): **26 verified fixed, 1 fix wrong
(PA2), 0 not fixed, 0 disagreement upheld.** Several "verified fixed" carry a small residue that is listed under New
findings.

New findings: **0 Critical, 1 Important (N1), 10 Minor (N2 to N11).** No pet-toxicity value is wrong in any record,
and no record contains advice that could kill a plant or harm a person or pet.

## Pet safety (first priority)

All ten ASPCA blocks were re-checked against rule 5. Match type, listed name and dog/cat/horse values agree with the
ASPCA pages; no non-toxic value is carried over from a genus, related-species or other-plant entry, and toxic values
are carried over where the rule says so. Each collision cites its ASPCA page and the page says what the record says:

| Collision | Record path | ASPCA page (fetched) | Page says | Verdict |
|---|---|---|---|---|
| Castor oil plant / Ricinus communis | fatsia-japonica `safety.aspca` conflict; `common_names` | castor-bean-plant | "Scientific Name: Ricinus communis ... Toxicity: Toxic to Dogs, Toxic to Cats, Toxic to Horses" | verified |
| Aralia spinosa (Angelica Tree, Hercules' Club) | fatsia-japonica, polyscias-fruticosa, polyscias-scutellaria `safety.aspca` conflicts | angelica-tree, hercules-club | "Scientific Name: Aralia spinosa ... Toxic to Dogs, Toxic to Cats, Toxic to Horses" | verified |
| False Aralia | the same three records | false-aralia | "Scientific Name: Dizygotheca elegantissima ... Non-Toxic to Dogs, Non-Toxic to Cats, Non-Toxic to Horses" | verified, non-toxic not carried over |
| Poison Ivy | hedera-helix `safety.aspca` conflict | poison-ivy | "Scientific Name: Toxicodendron species ... Non-Toxic to Dogs, Non-Toxic to Cats, Non-Toxic to Horses" | verified, non-toxic not carried over |
| Australian Ivy Palm | hedera-helix conflict | australian-ivy-palm | "Brassaia actinophylla ... Toxic to Dogs, Toxic to Cats, Toxic to Horses" | verified |
| Spider Ivy, Kenilworth Ivy, Ivy Peperomia | hedera-helix conflict | spider-ivy, kenilworth-ivy, ivy-peperomia | each listed non-toxic; not used for the hedera value | verified |
| Creeping rubber plant (ficus-pumila) | ficus-pumila `common_names` and conflict | jade-plant, american-rubber-plant | Jade Plant "Crassula argentea ... Toxic to Dogs, Toxic to Cats, Toxic to Horses"; American Rubber Plant "Peperomia obtusifolia ... Non-Toxic" | verified |

Ficus clinical signs are from the ASPCA Fig entry (Ficus benjamina) and now say so (R7).

## Verdicts by original finding

### Recurring findings

| # | Verdict | Evidence |
|---|---|---|
| R1 | verified fixed | Bundled claims are split in ficus-pumila (summary, growth_habit, container_and_drainage, root-rot cause), ficus-microcarpa (growth_habit), ficus-benghalensis (watering approach, thrips and honey fungus), polyscias-fruticosa (temperature summary, growth_habit, sunburn cause) and radermachera-sinica (growth_habit, leaves, temperature summary). Radermachera leaf colour is `conflicting` with an entry (MBG dark green, RHS mid-green). Residue: radermachera `care.watering.approach` is still `confirmed` but carries MBG-only "never let it dry out" (N10). |
| R2 | verified fixed | See the pet-safety table; every collision is in a conflicts entry citing the ASPCA page. Residue: duplicated aralia and ivy conflicts (N9). |
| R3 | verified fixed | `growing_conditions.temperature.ideal_c` is [21, 27] in ficus-altissima, ficus-pumila, hedera-helix, polyscias-scutellaria, polyscias-fruticosa and ficus-microcarpa, matching UMD's day range 70-80 F; `minimum_c` unchanged (16, 16, 16, 16, 16, 20). |
| R4 | verified fixed | Pest and disease lists moved to `health.pests` / `health.diseases` in the eight records; remaining `prevention` claims are advice or honest `unknown`. |
| R5 | verified fixed | Duplicates removed in fatsia (fertilising), microcarpa (watering, overwatering), pumila (seasonal care), fruticosa (approach) and radermachera (soil, overwatering signs, seasonal care). |
| R6 | verified fixed | benghalensis winter-moist conflict gone; radermachera light is `confirmed` ("Bright indirect light for indoor plants" and "Outdoors, full sun to partial shade", mbg + rhs); pachira people describes NC State's two seed statements and MBG's separately. |
| R7 | verified fixed | The four Ficus `safety.clinical_signs` say the signs come from the ASPCA Fig entry (Ficus benjamina). The ASPCA Fig page reads "Clinical Signs: Gastrointestinal and dermal irritation". |

### fatsia-japonica

| Id | Verdict | Evidence |
|---|---|---|
| FJ1 | verified fixed | "Tropical look" credited to NC State only; `growing_conditions.soil[0]` keeps "humus-rich" (ncsu + mbg), with NC State's "well-drained" as its own claim. |
| FJ2 | verified fixed | MBG's siting remedy in `health.disorders[1].action` is `estimated`. |
| FJ3 | verified fixed | The RHS "leaf spot and honey fungus" are `health.diseases` entries citing rhs. |

### ficus-benghalensis

| Id | Verdict | Evidence |
|---|---|---|
| FB1 | verified fixed | Andaman Islands dropped from the native list; `identification.native_range` is `conflicting` with a conflicts entry (NC State native, Kew introduced), checked against the GBIF distribution rows. |

### ficus-microcarpa

| Id | Verdict | Evidence |
|---|---|---|
| FM1 | verified fixed | `taxonomy.synonyms[1]` is "Ficus retusa Miq." with `sources: ['gbif-syn']` only; "Ficus benjamina Thunb." is not in synonyms and sits in conflicts[3]: "GBIF lists Ficus retusa Miq. (key 12268961) and Ficus benjamina Thunb. (key 12269825) as heterotypic synonyms of Ficus microcarpa. WFO's matching service has neither name ... Ficus benjamina Thunb. is not the weeping fig." Its resolution says WFO does not list Ficus retusa Miq. |
| FM2 | verified fixed | conflicts[2] quotes both NC State lines (mislabelled as F. retusa; "Previously known as" lists Ficus retusa) and the RHS 'Ginseng' synonym. |
| FM3 | verified fixed | `identification.leaves[1]` uses NC State's and the RHS's own words. |
| FM4 | verified fixed (residue N6) | `health.pests[0].likely_causes` now says "NC State's list names fern scale, an armoured scale, so UMD's soft-scale signs are general". |

### ficus-pumila

| Id | Verdict | Evidence |
|---|---|---|
| FP1 | verified fixed | "Ficus stipulata" (RHS, GBIF) is in `taxonomy.synonyms`; "creeping rubber plant" and the RHS size and leaf figures are recorded. |

### hedera-helix

| Id | Verdict | Evidence |
|---|---|---|
| HH1 | verified fixed | Gloves are credited to the RHS only; `safety.people[0]` keeps the shared harm/skin-irritation fact. |
| HH2 | verified fixed | The MBG 'Baltica' clause is gone from `cultivars[1]`. |
| HH3 | verified fixed | The mites remark is MBG's alone. |
| HH4 | verified fixed (residue N4) | MBG's summary line is in the size conflict; `identification.growth_habit[1]` is `conflicting`, but the sources agree on the substance, so the basis is too strong (N4). |
| HH5 | verified fixed | The confidence reason says the RHS cultivar page is a second publisher only where it states the same thing. |

### pachira-aquatica

| Id | Verdict | Evidence |
|---|---|---|
| PA1 | verified fixed | `taxonomy.synonyms` holds only Bombax aquaticum and Bombax macrocarpum; Bombax glabrum is out. conflicts[1] states the WFO ids (wfo-0000568413, wfo-0001215002), GBIF accepted key 4073899 under Pachira glabra, and NC State's "Previously known as" list ("Bombax glabrum", fetched). |
| PA2 | **fix wrong** | The original finding was itself wrong. NC State says: "The trees will produce flowers when planted outdoors in 4 to 5 years; however, it will not flower indoors or if braided." MBG says: "it is often grown indoors as a foliage houseplant (rarely flowers)". The record's `identification.flowers[2]` ("Houseplants are unlikely to flower", `confirmed`, ncsu + mbg) is supported by NC State's other sentence ("houseplants are unlikely to flower") and MBG's "rarely flowers", but the stronger NC State statement ("will not flower indoors or if braided") was dropped when the conflict was deleted. See N1. |
| PA3 | verified fixed | `identification.flowers[4]` is `conflicting` with an entry for NC State's 12 in text against its 5.5 in attribute. |
| PA4 | verified fixed | "flexible" is credited to NC State ("The trunks of these trees are so flexible that they can be braided together"). |
| PA5 | verified fixed | conflicts[0] adds the ASPCA Jade Plant entry (toxic) to the money-plant collision. |

### radermachera-sinica

| Id | Verdict | Evidence |
|---|---|---|
| RS1 | verified fixed | A humidity conflicts entry sets MBG's misting against UMD's doubt about misting. |

## Names

- Every synonym was compared with `catalogue.json` (no synonym is another catalogue species' accepted name), GBIF and WFO.
- "Ficus benjamina Thunb." is in a conflicts entry only. "Ficus retusa Miq." is a GBIF-only synonym and the note says WFO does not list it. Bombax glabrum is gone from the Pachira synonyms and the trade confusion is a conflict quoting NC State.
- Taxonomy ids, authorship, group and family agree with `catalogue.json` for all ten records.

## Temperatures

`minimum_c` recomputed for each record (highest minimum given by any cited page; UMD night low end 16 C where nothing
higher): fatsia 16, altissima 16, benghalensis 18, microcarpa 20, pumila 16, hedera 16, pachira 18 (NC State 65 F),
fruticosa 16 (MBG 60 F), scutellaria 16, radermachera 16. All match the JSON. `ideal_c` is filled from UMD's day range
where UMD is the cited figure (R3).

## Unknown claims

The remaining `unknown` claims in `health.prevention` and in pest/disease `signs` and `action` fields were each checked
against the cited pages. None of the pages gives the missing fact, so each is honest.

## New findings

**N1. Important. pachira-aquatica `identification.flowers[2]`: the stronger NC State statement is dropped.** The PA2
fix removed a conflict that was accurate. NC State says "it will not flower indoors or if braided" and MBG says "rarely
flowers". Fix: keep `confirmed` for "unlikely to flower indoors" but add one `single-source` (ncsu) claim that NC State
says braided or indoor plants will not flower, and record MBG's "rarely" as the softer wording; or make the claim
`conflicting` with an entry that quotes both. (Fixes PA2.)

**N2. Minor. pachira-aquatica `research_confidence.reason` is stale** (still describes the removed flowering conflict
and the old conflict count). Fix: reword to match the current conflicts.

**N3. Minor. radermachera-sinica `research_confidence.reason` is stale** after the leaf-colour and temperature changes.
Fix: reword to match the current claims.

**N4. Minor. hedera-helix `identification.growth_habit[1]` is `conflicting` though the sources agree** on the substance;
only the numbers differ. Fix: `single-source` per publisher, or keep one conflict entry with both figures.

**N5. Minor. hedera-helix ivy collision list omits Laurel ("Mountain Ivy").** The ASPCA lists names containing "ivy"
beyond those recorded. Fix: add the entry, with its ASPCA page and value.

**N6. Minor. ficus-microcarpa fern-scale signs.** NC State names fern scale; UMD's fern-scale signs (white flecking)
are not given in `health.pests[0].signs`. Fix: add the fern-scale signs as `single-source` (umd-scale).

**N7. Minor. polyscias-scutellaria refers to "Aralia rotunda"** in text, but that name is not in its synonyms. Fix:
add it to synonyms with its source, or remove the mention.

**N8. Minor. fatsia-japonica dropped a sourced fact:** the "March to September" growing-season wording. Fix: restore it
in `care.fertilising[0]` as a single-source claim.

**N9. Minor. Duplicated conflicts.** The aralia and ivy collisions are stated twice in the same record (a
`safety.aspca` conflict and a `common_names` conflict). Fix: keep one entry per collision.

**N10. Minor. radermachera-sinica `care.watering.approach` (`confirmed`, mbg + rhs)** contains "never let it dry out",
which only MBG says. Fix: split it into a confirmed claim ("consistently moist but not wet") and an MBG-only claim.

**N11. Minor. pachira-aquatica small overlaps:** the "chestnut" wording overlaps between claims, and the NC State
statement that money plant is also another plant is recorded but "money plant = pothos" (a trade usage) is not. Fix:
remove the overlap, and record the pothos usage if a cited page states it.

## What still needs fixing, by record

- fatsia-japonica: N8, N9.
- ficus-altissima: nothing.
- ficus-benghalensis: nothing.
- ficus-microcarpa: N6.
- ficus-pumila: N9 if its creeping-rubber-plant conflict is duplicated.
- hedera-helix: N4, N5, N9.
- pachira-aquatica: N1, N2, N11.
- polyscias-fruticosa: N9.
- polyscias-scutellaria: N7, N9.
- radermachera-sinica: N3, N10.
