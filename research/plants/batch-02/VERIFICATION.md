# Batch 02: independent verification

Checked on 2026-12-04 by a read-only fact-checker. No record was edited. Every cited page was fetched with
`tools/fetch_text.py` (ASPCA pages with `aspca_lookup.py`) and read; quotes below come from those fetched texts.
REPORT.md was treated as unverified.

How the checks were run:

- Pet safety first. `aspca_lookup.py` was run for each plant, every matching ASPCA entry was opened, and `listed`,
  `match`, `listed_as`, dogs, cats and horses were compared with README rule 5. Non-toxic was never carried over from
  a genus or related-species entry; toxic was.
- Each record was flattened to `path [basis] [sources]: text` and every claim in safety, `care.watering`,
  `growing_conditions`, `taxonomy.synonyms` and `conflicts` was compared with the cited pages, plus other claims per
  record (identification, care, health). Confirmed claims were checked for two different publishers.
- RHS hardiness codes were read from the line after the H1A–H7 legend; `minimum_c` was recomputed from every cited
  source and the °F conversions were redone.
- Kew native ranges were read from the WCVP rows (source "The World Checklist of Vascular Plants") of the GBIF
  distributions endpoint, re-fetched in full.
- Names were compared with `catalogue.json` and `tools/name-decisions.tsv`, including the provisional rulings for
  dracaena-reflexa-var-angustifolia and peperomia-argyraea.
- Own-words check: `copycheck.py` at the default 10 words found nothing. It was re-run with `--n 6` to find
  near-threshold copying; 19 shorter runs, the longest 9 words. The ones that matter are listed below.
- No record contains a watering schedule. The only "daily" hits are misting (dieffenbachia, peperomia-caperata).
- `python3 -I tools/validate.py batch-02/*.json`: `10/10 records valid`.
- `python3 -I tools/copycheck.py batch-02/*.json`: `0 copied run(s) of 10+ words`.

Severity: **Critical** = wrong pet-toxicity value, or care advice that could kill the plant or harm a person or pet.
**Important** = unsupported claim, wrong basis, copied text, broken rule. **Minor** = wording or a weak choice.

Result: **0 Critical, 30 Important, 31 Minor** (30 per-record Minor plus R9, the shared UMD wording, counted once).
No pet-toxicity value (dogs, cats, horses) is wrong in any record.

## Findings that recur across records

These are listed under each record too, so the counts at the end include them (except R9).

1. **R1. Cultivars marked "gives no description" when a cited source describes them.** NC State (and UF) do describe
   them. Affects dieffenbachia, hoya, peperomia-caperata, peperomia-obtusifolia. Some cultivars are also omitted.
2. **R2. `unknown` claims where a cited source does give the information** (flowers, pruning, spider-mite signs),
   and the `research_confidence` reasons repeat "no source" wrongly. Affects dieffenbachia, dracaena-fragrans,
   peperomia-argyraea, peperomia-caperata, pilea.
3. **R3. UMD root-rot action not in the cited page.** "Cut away mushy roots ... repot in fresh sterile mix" is cited
   to `umd-root-rot`, which says avoid excess water, use clean or new pots and sterile media, remove infected plants
   and discard severely infected ones. It does not say "cut away mushy roots". Eight records cite it.
   https://extension.umd.edu/resource/root-rots-indoor-plants
4. **R4. RHS pet statement read as a human one.** The RHS "Pets (dogs, cats, rabbits, rodents): Harmful if eaten" is
   cited as "harmful if eaten" to people (dracaena-fragrans, dracaena-reflexa).
5. **R5. Light or humidity attribute conflicts not recorded** (pilea light; hoya, peperomia-caperata RHS positions;
   pilea and hoya humidity), the README lesson from batch 01.
6. **R6. NC State "on each side" veins/look-alike wording** that NC State does not say (dieffenbachia; same as
   batch-01 A5).
7. **R7. Near-threshold verbatim runs** (6–9 words) that copycheck cannot see: reflexa pruning (9), 'Mangetsu' (8),
   dieffenbachia `safety.people` (8), peperomia-caperata light (8).
8. **R8. Stale "no source" wording** in `research_confidence` reasons after the claim does have a source.
9. **R9. Shared UMD wording not in the page** (counted once, Minor): mealybug "leaf joints"; leaf spot "often with
   yellow rims"; repotting "slightly larger pot"; fungus-gnat "sticky traps for adults" is monitoring, not control.
   https://extension.umd.edu/resource/mealybugs-indoor-plants

## aspidistra-elatior

Pet safety: correct. One species-level ASPCA entry (Cast Iron Plant): non-toxic to dogs, cats and horses; `listed:
true`, `match: species`. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/cast-iron-plant

- **A1 Important.** `identification.leaves` is `confirmed` (ncsu, mbg, rhs) but only MBG gives a size (24 in x 4 in).
  The record's lower bound "50-60 cm (20-24 in)" is in no source; NC State gives only ">6 in" and "3-6 in".
  https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=282290&isprofile=1&basic=Aspidistra%20elatior
  Fix: single-source (mbg) with the MBG figure, and record NC State's different figures as a conflict.
- **A2 Important.** Root-rot action not in the cited page (R3).
- **A3 Minor.** 'Mangetsu' cultivar text repeats 8 words from the source (R7). Fix: reword.
- **A4 Minor.** The 'China Star' comment says it "looks like an error" with no reasoning. Fix: say why (source and
  spelling) or drop the comment.

## dieffenbachia-seguine

Pet safety: correct. Toxic to dogs, cats and horses. Horses are toxic via the Charming Dieffenbachia entry only, and
that is recorded as a conflict. Match species (synonyms amoena, picta) plus genus entries. No Critical finding.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/charming-dieffenbachia

- **DI1 Important.** Cultivars 'Camille', 'Exotica', 'Tropic Snow' and 'Rudolph Roehrs' are marked "gives no
  description" but NC State describes them; five cultivars are omitted ('Hilo', 'Perfection', 'Superba', 'Tropical
  Tiki', 'Tropic Marianne'). https://plants.ces.ncsu.edu/plants/dieffenbachia-seguine/ Fix: add descriptions and
  the missing cultivars (R1).
- **DI2 Important.** Flowers are `unknown` ("Flowers have no source") but NC State, UF and MBG describe them.
  https://gardeningsolutions.ifas.ufl.edu/plants/houseplants/dieffenbachia/ Fix: fill in with the sources (R2).
- **DI3 Important.** Spider-mite signs and action are `unknown`, but UF describes pale leaves and webbing and gives
  isolation plus a forceful water spray. Same URL as DI2. Fix: fill in, single-source (uf).
- **DI4 Important.** `care.pruning` is `confirmed` (ncsu, rhs) but NC State only says wear gloves, the RHS says no
  pruning, and UF says prune tall forms. https://www.rhs.org.uk/plants/31781/dieffenbachia-seguine/details Fix:
  `conflicting` with a conflicts entry.
- **DI5 Important.** Root-rot action not in the cited page (R3).
- **DI6 Minor.** Synonym 'amoena' is cited to MBG, which mentions only maculata and picta. Fix: cite the ASPCA entry
  or WFO instead.
- **DI7 Minor.** `safety.people` "it may be fatal to pets and livestock" repeats 8 words of the source and states a
  pet claim in the people field (R7).
- **DI8 Minor.** Leaf veins and look-alike text say "on each side", which NC State does not say (R6).
- **DI9 Minor.** Fertilising text and ASPCA `toxic_principles`: some ASPCA entries say only calcium oxalate.
- **DI10 Minor.** Aphids are single-source (ncsu) although MBG and the RHS also list aphids.
- **DI11 Minor.** Disease sources omit the RHS "generally disease-free".

## dracaena-fragrans

Pet safety: correct. Toxic to dogs, cats and horses (Corn Plant, Warneckei and Madagascar entries). The Lance
Pleomele entry ("Draceana spp.", non-toxic) is correctly not used and is recorded as an unresolved conflict.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/lance-pleomele

- **DF1 Important.** `safety.people` cites the RHS as saying "harmful if eaten" to people. The RHS line is "Pets
  (dogs, cats, rabbits, rodents): Harmful if eaten". https://www.rhs.org.uk/plants/6093/dracaena-fragrans/details
  Fix: move it to pet signs or drop it (R4).
- **DF2 Important.** Pruning is `unknown`, but the RHS says no pruning, weak stems may be shortened to 15 cm in
  spring. Same URL. Fix: fill in, single-source (rhs) (R2).
- **DF3 Important.** Propagation is single-source (ncsu) although the RHS gives seed, semi-ripe cuttings and stem
  sections; spider mites, mealybugs and scale are single-source although the RHS also lists glasshouse red spider
  mite, thrips, mealybugs and scale. Fix: add the RHS and upgrade to `confirmed`.
- **DF4 Important.** Root-rot action not in the cited page (R3).
- **DF5 Important.** NC State's symptom list mixes cats, dogs and humans and is used as pet signs.
  https://plants.ces.ncsu.edu/plants/dracaena-fragrans/ Fix: use only the ASPCA pet signs; keep NC State's list in
  `people`.
- **DF6 Minor.** Leaf size "40-60 cm x 7-10 cm" mixes sources.
- **DF7 Minor.** `seasonal_care` is `confirmed` for two different facts.
- **DF8 Minor.** Look-alike text says "the narrowest" leaves; MBG says "perhaps the narrowest".
- **DF9 Minor.** Reasoning text repeats 8 words of a source (R7).

## dracaena-reflexa-var-angustifolia

Pet safety: correct. Toxic to dogs, cats and horses (Madagascar Dragon Tree, Red-Marginated, Straight-Margined
entries). Lance Pleomele recorded as an unresolved conflict. Names: provisional ruling note present.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/madagascar-dragon-tree

- **DR1 Important.** `safety.people` cites the RHS as "harmful if eaten" to people; it is the pet line (R4).
  https://www.rhs.org.uk/plants/31916/dracaena-marginata-v/details
- **DR2 Important.** Cultivars 'Bicolor', 'Colorama' and 'Magenta' are `confirmed` by ncsu and rhs, but the RHS page
  does not name them. Fix: single-source (ncsu).
- **DR3 Important.** `care.pruning` copies 9 words from MBG ("be trimmed by removing the crown and rooting it")
  (R7). https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=282199&isprofile=1&basic=Dracaena%20marginata
  Fix: reword.
- **DR4 Minor.** `taxonomy.gbif_key` 10818704 is D. marginata's key; the variety's own key is 5304437.
  https://api.gbif.org/v1/species/5304437
- **DR5 Minor.** The ASPCA "Malaysian Dracaena" entry is cited but left out of `listed_as`, although NC State uses
  "Malaysian Dracaena" for this variety.
- **DR6 Minor.** `seasonal_care` says "keep evenly moist the rest of the year"; MBG says "during the growing season".
- **DR7 Minor.** Look-alike "the narrowest leaves" overstates MBG's "perhaps the narrowest".
- **DR8 Minor.** 'Tricolor' is `confirmed` though NC State, UF and MBG describe it differently.

## ficus-benjamina

Pet safety: correct. Toxic to dogs, cats and horses, match species; the ASPCA conflict wording is accurate.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/weeping-fig

- **FB1 Important.** `minimum_c` 5 comes from the RHS H1C band alone, and the summary says "No source ... gives an
  ideal indoor temperature range". The cited UMD page gives foliage houseplants 70-80 F by day and 60-68 F at night.
  https://extension.umd.edu/resource/temperature-and-humidity-indoor-plants 5 C is a chilling risk for a tropical
  fig. Fix: record the UMD range, take the highest cited minimum, and add the spread as a conflict (R5).

## hoya-carnosa

Pet safety: correct. Non-toxic to dogs, cats and horses (Honey Plant, Wax Plant, Porcelain Flower, Hindu Rope).
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/wax-plant

- **H1 Important.** 'Krimson Queen' and 'Krimson Princess' are marked "gives no description" but NC State describes
  them. https://plants.ces.ncsu.edu/plants/hoya-carnosa/ (R1)
- **H2 Important.** `mature_size_indoors` is `confirmed` (ncsu, rhs) but NC State says nothing about "trellis or
  hoop" (that is MBG's) and MBG's indoor 2-4 ft is omitted against the RHS 5 m. Fix: `conflicting`.
  https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=276833&isprofile=1&basic=Hoya%20carnosa
- **H3 Important.** Root-rot action not in the cited page (R3).
- **H4 Minor.** Humidity is `confirmed` though NC State says high and the RHS says moderate.
- **H5 Minor.** The light conflict omits the RHS "bright filtered light under glass".

## peperomia-argyraea

Pet safety: correct. Non-toxic to dogs, cats and horses (Watermelon Peperomia, Watermelon Begonia, Peperomia
sandersii). Kew has no WCVP rows for this name, confirmed. Names: provisional ruling note present.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/watermelon-peperomia

- **PA1 Important.** Flowers are `unknown`, but NC State, MBG and the RHS describe them.
  https://plants.ces.ncsu.edu/plants/peperomia-argyraea/ (R2)
- **PA2 Important.** Pruning is `unknown`, but the RHS says no pruning.
  https://www.rhs.org.uk/plants/544570/peperomia-argyraea/details (R2)
- **PA3 Important.** Root-rot action not in the cited page (R3).
- **PA4 Minor.** The reason and conflict say NC State uses "argyreia". The NC State and RHS pages are titled
  "argyraea" and list argyreia as a former name. The same misstatement is in `tools/name-decisions.tsv`, which says
  GBIF, NC State and the ASPCA.
- **PA5 Minor.** Humidity cites the RHS terrarium remark, which is not a humidity requirement.

## peperomia-caperata

Pet safety: correct. Non-toxic to dogs, cats and horses (Emerald Ripple, Green Ripple, Little Fantasy, Metallic,
Silver Heart). https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/emerald-ripple-peperomia

- **PC1 Important.** Six of NC State's 12 cultivars are listed, all marked "no description"; all 12 are described.
  https://plants.ces.ncsu.edu/plants/peperomia-caperata/ (R1)
- **PC2 Important.** Pruning is `unknown`, but MBG says cut back to shape and the RHS says none. Fix: record both as
  a conflict. https://www.rhs.org.uk/plants/12494/peperomia-caperata/details (R2)
- **PC3 Important.** Root-rot action not in the cited page (R3).
- **PC4 Minor.** Leaves, flowers and mature size are single-source although MBG and the RHS also describe them.
- **PC5 Minor.** The light conflict omits the RHS position "Full sun, Partial shade".
- **PC6 Minor.** Light text repeats 8 words of a source (R7).

## peperomia-obtusifolia

Pet safety: correct. Non-toxic to dogs, cats and horses (American Rubber Plant, Baby Rubber Plant, Blunt Leaf
Peperomia, Pepper Face, Rhynchophorum). https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/baby-rubber-plant

- **PO1 Important.** 'Alba', 'Gold Tip' and 'Obtipan Green' are marked "gives no description" but NC State
  describes them; 'Minima', 'Variegata' and 'Marble' are described by UF; NC State's 'USA' is omitted.
  https://plants.ces.ncsu.edu/plants/peperomia-obtusifolia/ (R1)
- **PO2 Important.** Root-rot action not in the cited page (R3).
- **PO3 Minor.** `growth_habit` "30-60 cm" conflicts with the record's own size conflict.

## pilea-peperomioides

Pet safety: correct. `listed: true`, `match: related-species`, all animals `not-stated`, with a conflict entry. The
related-species non-toxic entries (aluminum plant, artillery plant, clearweed, friendship plant) are not carried
over. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/friendship-plant

- **PI1 Important.** Light is `confirmed` with no conflict. NC State's attribute is "Partial Shade (2-6 hours direct
  sun)" and "Dappled"; the RHS position is partial shade with an east or south aspect.
  https://plants.ces.ncsu.edu/plants/pilea-peperomioides/ Fix: `conflicting` with an entry (R5).
- **PI2 Important.** Pruning is `unknown`, but the RHS says no pruning required.
  https://www.rhs.org.uk/plants/13015/pilea-peperomioides/details (R2)
- **PI3 Important.** Root-rot action not in the cited page (R3).
- **PI4 Minor.** Only four of the 11 ASPCA Pilea entries are cited.
- **PI5 Minor.** The ASPCA "Friendship Plant" entry is P. involucrata, but "friendship plant" is also this plant's
  common name per NC State. Add the risk that the app shows it as non-toxic to the conflict text; "no entry under its
  common names" is slightly inaccurate.
- **PI6 Minor.** Leaves "bright green and slightly domed" are unsupported: NC State says dark green, the RHS mid-green.
- **PI7 Minor.** `safety.people` is `unknown` although NC State says "safe for pets and children".
- **PI8 Minor.** Humidity is `confirmed` although NC State says moderate and tolerant and the RHS says it requires high.

## Counts per record

| Record | Critical | Important | Minor |
|---|---|---|---|
| aspidistra-elatior | 0 | 2 | 2 |
| dieffenbachia-seguine | 0 | 5 | 6 |
| dracaena-fragrans | 0 | 5 | 4 |
| dracaena-reflexa-var-angustifolia | 0 | 3 | 5 |
| ficus-benjamina | 0 | 1 | 0 |
| hoya-carnosa | 0 | 3 | 2 |
| peperomia-argyraea | 0 | 3 | 2 |
| peperomia-caperata | 0 | 3 | 3 |
| peperomia-obtusifolia | 0 | 2 | 1 |
| pilea-peperomioides | 0 | 3 | 5 |
| Recurring R9 (counted once) | 0 | 0 | 1 |
| **Total** | **0** | **30** | **31** |


## Checked and correct

- **ASPCA values and match types**: every dog, cat and horse value in all ten records matches the entries and README
  rule 5. Non-toxic was never carried over from genus or related-species; all matching entries are cited; the Lance
  Pleomele non-toxic entry did not override a toxic result; pilea is related-species with all animals not-stated.
- **RHS codes**: H1A dieffenbachia; H1B fragrans, reflexa, argyraea, caperata, obtusifolia; H1C ficus, pilea; H3
  aspidistra; H2 hoya.
- **minimum_c and conversions**: 15 dieffenbachia; 10 fragrans, reflexa, aspidistra, hoya, argyraea, obtusifolia; 5
  ficus (see FB1 for the missed UMD range); 16 caperata; 13 pilea. Conversions from F are right.
- **Kew native ranges**: dieffenbachia, fragrans, reflexa, aspidistra (Japan native, China introduced), hoya,
  caperata, obtusifolia, ficus, pilea. Peperomia-argyraea has no WCVP rows.
- **Watering**: no schedule anywhere.
- **Basis**: no `confirmed` claim has fewer than two publishers by the mechanical check (the wrong-basis cases above
  are content, not count).
- **Names**: keys, ids, groups and authorship match `catalogue.json`; provisional notes are present in the reflexa
  and argyraea reasons.
- **Scale-insect signs** (soft versus armoured) are correct.
- **NC State human poison** is kept in `people` and not used as pet signs, except DF5.
- **Confidence**: medium everywhere, consistent with the README table.
- **validate.py** and **copycheck.py**: clean (above).

## Fix round 1

Applied by the researcher on 2026-12-04. Every page re-read for these fixes was fetched again with
`tools/fetch_text.py` (UMD root-rot, mealybug, fungus-gnat, leaf-spot, repotting and temperature pages; the NC State,
UF, MBG and RHS pages named below). Results: `python3 -I tools/validate.py batch-02/*.json` gives `10/10 records valid`;
`python3 -I tools/copycheck.py batch-02/*.json` gives 0 copied runs at 10 words, and `--n 7` gives 0 at 7 words.
REPORT.md counts were recomputed from the JSON.

Shared fixes. R3/R9: the UMD root-rot, mealybug, leaf-spot, fungus-gnat and repotting wording was rewritten to say only
what each page says (root-rot management: avoid excess water, clean or new pots, sterile mix, separate infected plants,
discard severely infected ones; mealybugs: no "leaf joints"; leaf spot: no "yellow rims"; repotting: shard, circling and
dead roots, no "slightly larger pot"; gnats: dry the mix, Bti drench, sticky traps monitor). R4/R1/R2/R5/R6/R7/R8 are
fixed per record below.

| Id | Result |
|---|---|
| A1 | Fixed, but not as proposed. NC State does give a size: "the entire leaf often reaches 20"-24" long" (leaf with its petiole), blade over 6 in, 3-6 in wide. The claim now cites ncsu and mbg only (RHS dropped, it gives no leaf size) and reports both figures. No conflict entry, because 20-24 in and MBG's 24 in agree. |
| A2 | Fixed (R3). |
| A3 | Fixed: 'Mangetsu' reworded. |
| A4 | Fixed: 'China Star' comment now gives the reason (8 to 10 ft against 20-24 in for the species on the same NC State page). |
| DI1 | Fixed: all nine NC State cultivars described (added 'Hilo', 'Perfection', 'Superba', 'Tropical Tiki', 'Tropic Marianne'). |
| DI2 | Fixed: flowers claim from NC State, MBG and UF (white spadix in a pale spathe, rare indoors). |
| DI3 | Fixed: spider-mite signs and action from UF (pale leaves, web-like film; isolate, water jet). |
| DI4 | Fixed: pruning is `conflicting` (RHS none, UF cut tall forms, NC State gloves only) with a conflicts entry. |
| DI5 | Fixed (R3). |
| DI6 | Fixed: 'amoena' cites NC State and the ASPCA Charming Dieffenbachia entry. |
| DI7 | Fixed: pet statement removed from `safety.people`, wording changed; the NC State pet remark is recorded as a conflict (`safety.people`). |
| DI8 | Fixed: "per side" wording removed (R6). |
| DI9 | Fixed: toxic principles cite all nine entries and say calcium oxalate in all, with the enzyme in six; signs cite the Gold entry too. |
| DI10 | Fixed: aphids cite NC State, MBG and RHS. |
| DI11 | Fixed: RHS "generally disease-free" added, recorded as conflicts on both disease claims. |
| DF1 | Fixed (R4): the RHS pet line removed from `people`. |
| DF2 | Fixed: pruning from the RHS. |
| DF3 | Fixed: propagation (ncsu, rhs stem cuttings; rhs seed) and pests now cite the RHS, upgraded to confirmed where two publishers list them. |
| DF4 | Fixed (R3). |
| DF5 | Fixed: `people` is NC State's "poisonous to humans" list, flagged as worded for cats, dogs and humans together; pet signs stay ASPCA only. |
| DF6 | Fixed: leaf size reported per source. |
| DF7 | Fixed: `seasonal_care` now one fact (reduce watering). |
| DF8 | Fixed: "perhaps the narrowest". |
| DF9 | Fixed: reasoning reworded (found at --n 7). |
| DR1 | Fixed (R4). |
| DR2 | Fixed: 'Bicolor', 'Colorama', 'Magenta' cite NC State only (single-source). |
| DR3 | Fixed: pruning reworded. |
| DR4 | Not fixed. `gbif_key` stays 10818704 (D. marginata) because that is the key in catalogue.json, which the checker confirmed matches and which this folder cannot change; the variety's own key 5304437 is cited as a source and used for the native range, and the reason now says so. Source: https://api.gbif.org/v1/species/5304437. The coordinator can say if the key should change. |
| DR5 | Fixed: "Malaysian Dracaena (listed as Dracaena reflexa)" added to `listed_as` and to the common names. |
| DR6 | Fixed: `seasonal_care` no longer says "evenly moist the rest of the year". |
| DR7 | Fixed. |
| DR8 | Fixed: 'Tricolor' is `conflicting` (NC State, UF, MBG describe it differently) with a conflicts entry. |
| FB1 | Fixed: `minimum_c` 16 (UMD night 60 F), `ideal_c` [21, 27] (UMD day 70-80 F, general houseplant advice), summary `conflicting` with the RHS H1C band, conflicts entry added. A short run found at --n 7 was reworded. |
| H1 | Fixed: 'Krimson Queen', 'Krimson Princess' and 'Compacta' described from NC State. |
| H2 | Fixed: `mature_size_indoors` is `conflicting` (MBG 2-4 ft indoors, RHS to 5 m; "trellis or hoop" removed) with a conflicts entry. |
| H3 | Fixed (R3). |
| H4 | Fixed: humidity `conflicting` (NC State high, RHS moderate) with a conflicts entry. |
| H5 | Fixed: the light conflict now mentions the RHS "bright filtered light" under glass. |
| PA1 | Fixed: flowers from NC State, MBG and RHS. |
| PA2 | Fixed: pruning from the RHS. |
| PA3 | Fixed (R3). |
| PA4 | Fixed in the record (NC State and RHS titles are argyraea; argyreia is their former name). `tools/name-decisions.tsv` has the same slip but is outside batch-02, so it is not edited; it is noted in REPORT.md. |
| PA5 | Fixed: the RHS terrarium remark removed from humidity; the claim is MBG only. |
| PC1 | Fixed: all 12 NC State cultivars described. |
| PC2 | Fixed: pruning `conflicting` (MBG cut back, RHS none) with a conflicts entry. |
| PC3 | Fixed (R3). |
| PC4 | Fixed: leaves, flowers and size now cite NC State, MBG and RHS. |
| PC5 | Fixed: the RHS position (full sun, partial shade) added to the light conflict. |
| PC6 | Fixed: light text reworded. |
| PO1 | Fixed: 'Alba', 'Gold Tip', 'Minima', 'Obtipan Green', 'USA', 'Variegata' described from NC State, and 'Marble', 'Minima', 'Variegata' from UF. |
| PO2 | Fixed (R3). |
| PO3 | Fixed: `growth_habit` no longer gives a height; heights stay in the size claim and its conflict. |
| PI1 | Fixed: light `conflicting` (Penn State and NC State text vs NC State attribute and RHS position) with a conflicts entry. |
| PI2 | Fixed: pruning from the RHS. |
| PI3 | Fixed (R3). |
| PI4 | Fixed: all 11 ASPCA Pilea entries are cited (seven more fetched: Coolwort, Creeping Charlie, Creeping Pilea, Panamiga, Pilea Microphylla, Pilea Mucosa, Watermelon Pilea); all non-toxic, so `match` stays related-species and all animals stay not-stated. |
| PI5 | Fixed: the conflict now warns that "friendship plant" is also an NC State common name for this plant while the ASPCA entry of that name is P. involucrata. |
| PI6 | Fixed: leaf colour reworded to match NC State (green) and the RHS (mid-green). |
| PI7 | Fixed: `people` records NC State's "safe for children (and pets)" as NC State's own unverified statement. |
| PI8 | Fixed: humidity `conflicting` with a conflicts entry. |
| R9 | Fixed (shared UMD wording, see above). |

Findings I disagree with: none outright. A1 was fixed differently, because the 20-24 in figure is in the NC State page.
