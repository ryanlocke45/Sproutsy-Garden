# Batch 10: independent verification

Checked on 2026-12-05 by a read-only fact-checker. No record was edited. Every cited page (138 URLs) was fetched
fresh with `tools/fetch_text.py` (ASPCA pages through `aspca_lookup.py`) and read; all returned 200. Quotes below come
from those fetched texts. `RESEARCH_CACHE` was left unset. REPORT.md was treated as unverified.

How the checks were run:

- **Pet safety first.**
  - `aspca_lookup.py` was run for every scientific name, synonym, old genus, common name and trade name in the ten
    records. It was also run for word parts: "palm", "bamboo", "cane", "reed", "parlor", "good luck", "fish tail",
    "fishtail", "holly", "fern holly", "Japanese holly", "rabbit", "hare", "lacy", "paradise", "kentia", "sentry",
    "thatch", "butterfly", "feather palm", "fan palm", "fountain", "Chinese", "date palm", "pygmy", "robellini",
    "alligator", "crocodile", "Dypsis", "Chrysalidocarpus", "Areca", "Meiota", "seifrizii", "erumpens", "Rhapis",
    "flabelliformis" and "Livistona".
  - Every matching entry was opened, and `listed`, `match`, `listed_as`, dogs, cats and horses were compared with
    README rule 5. Non-toxic was never accepted as carried over from a genus or related-species entry; toxic was.
  - The two misspelled ASPCA names were checked against GBIF `species/match` (with `verbose=true`) and the WFO
    matching service:
    - "Phoenix robellinii": GBIF gives `5293153 Phoenix roebelenii O'Brien, ACCEPTED, matchType FUZZY, confidence
      92`.
    - "Rhapis flabelliformus": GBIF gives a FUZZY (94) match to `2736756 Rhapis flabelliformis L'Hér.`, a SYNONYM of
      Rhapis excelsa.
- **Claims.** Each record was flattened to `path [basis] [sources]: text` and every claim was compared with the
  cited pages:
  - NC State (text and attributes), MBG, RHS (including the Davallia solida var. fejeensis page), ASPCA, WFO and
    GBIF.
  - Every UMD page, and the Kew (WCVP) rows in GBIF's distribution lists.
  - Every `confirmed` claim was checked for two different publishers stating that exact fact. UMD's pages count as
    one publisher.
  - The two Chamaedorea records were checked so that no fact for one species comes from a page about the other.
- **Fern sprays.** The three ferns were checked against the RESEARCHER.md "Ruling: spray remedies for ferns", which
  the coordinator flagged during this check. A spray remedy for a fern without UMD's fern-sensitivity warning is
  Critical.
- **Temperatures.**
  - `minimum_c` was recomputed from every cited page under the safety-first rule and the day-and-night ruling: UMD
    gives 70–80 °F by day (21–27 °C) and 60–68 °F at night, so its minimum is 16 °C.
  - The °F to °C conversions were redone, and RHS bands and USDA zones were read off the pages.
- **Names.**
  - Each record was compared with `catalogue.json` and `tools/name-decisions.tsv`.
  - Synonyms were compared with GBIF synonym lists, WFO placements, NC State "Previously known as" and RHS
    "Synonyms".
  - Each synonym was checked against every catalogue accepted name (rule 6).
- **Watering.** Every record was searched for a watering schedule ("every", "week", "daily", "days", "interval",
  "soak", "once a", "twice").
- **Tools.**
  - `python3 -I tools/validate.py batch-10/*.json`: `10/10 records valid`.
  - `python3 -I tools/copycheck.py batch-10/*.json`: `0 copied run(s) of 10+ words`.
  - `python3 -I tools/copycheck.py --n 7 batch-10/*.json`: `0 copied run(s) of 7+ words`.

Severity:

- **Critical:** a wrong pet-toxicity value, or care advice that could kill the plant or harm a person or pet. This
  includes a fern spray remedy without UMD's warning, under the new ruling.
- **Important:** an unsupported claim, a wrong basis, copied text or a broken rule.
- **Minor:** wording, or a weak choice.

Result: **3 Critical, 6 Important, 24 Minor**.

- The per-record sections hold 3 Critical, 5 Important and 17 Minor.
- The shared items are counted once each: R1 is Important, and R2 to R8 are Minor.
- No pet-toxicity value (dogs, cats or horses) is wrong in any record.
- The three Critical findings are the same defect in each fern: a mealybug soap spray without the fern warning.

## Findings that recur across records

R1 is Important and R2 to R8 are Minor. They are listed once here and not repeated in the per-record counts. The
Critical fern-spray findings are not shared items: they are DF1, CF1 and MM1, one per fern.

**Note on the Critical fern-spray findings (DF1, CF1, MM1).**

- The ruling says: "Every spray remedy for a fern (insecticidal soap, horticultural oil, a houseplant insecticide,
  'use soaps'), whichever page it comes from and whichever pest it is for, carries UMD's warning that ferns are
  sensitive to many spray ingredients… A spray remedy for a fern without that warning is a Critical finding."
- In all three ferns the scale action already carries the warning, correctly. The mealybug action (umd-mealybugs)
  tells the reader to "spray with insecticidal soap or a houseplant spray" with no warning.
- The UMD mealybug page itself has no fern warning. The warning is on the UMD scale page: "Ferns are sensitive to
  many ingredients, though horticultural oil can be tolerated if plants are kept shaded while the spray dries."
  https://extension.umd.edu/resource/scale-insects-indoor-plants
- No other spray remedy appears in the three ferns.

1. **R1. Important. The RHS "No pruning required" is dropped, and `care.pruning` is `unknown`.**
   - Affected records:
     - phoenix-roebelenii: RHS 12771.
     - chamaedorea-seifrizii: RHS 46437.
     - chrysalidocarpus-lutescens: RHS 59390.
     - howea-forsteriana: RHS 8845.
     - rhapis-excelsa: RHS 14466.
   - Each record cites its RHS page, and each page has the section "## Pruning / No pruning required". Each record
     still says "No source used describes pruning this palm." That drops a sourced fact behind a false `unknown`
     (like PC2 in batch 9).
   - The other records get this right: davallia ("No pruning required", rhs) and livistona ("Pruning is generally
     unnecessary", rhs).
   - Fix: make `care.pruning` a `single-source` claim citing the RHS page.
2. **R2. Minor. Bundled claims: one publisher's fact inside a `confirmed` claim.**
   - phoenix `identification.summary` [ncsu, rhs]: "slow-growing", "grey-green" and the spines come from NC State
     only. The RHS gives "A dwarf palm with a slender trunk… pinnately-divided leaves".
   - chamaedorea-elegans `identification.summary` [ncsu, mbg]: "slow-growing, bamboo-like" is NC State's wording.
   - howea `identification.summary` [ncsu, rhs]: "slow-growing" (NC "Growth Rate: Slow"), "arching" and "tough
     houseplant" come from NC State only. The RHS gives "A single-stemmed evergreen palm… with dark green leaves".
   - rhapis:
     - `growing_conditions.light[0]` [ncsu, mbg]: "dappled" and "may burn in full sun" are MBG only ("Best in
       dappled sun/part shade locations… Leaves may burn in full sun").
     - `identification.flowers[0]` [ncsu, mbg, rhs]: "interior plants rarely flower" is NC State only.
   - microsorum `identification.summary` [ncsu, mbg]: "glossy, leathery" is NC State only. MBG says "Elongated,
     entire, strap-like blades".
   - davallia:
     - `care.watering.approach[0]` [ncsu, mbg, rhs]: "water regularly while the plant is growing" is MBG's line.
     - `health.prevention[0]` [rhs, ncsu] joins the RHS "Generally pest-free"/"Generally disease-free" to NC State's
       "No significant problems, but monitor for common houseplant pests such as spider mites, mealybugs and scale
       insects".
   - Fix: keep the shared fact `confirmed`, and move each one-publisher fact to its own `single-source` claim.
3. **R3. Minor. Name clashes not recorded.** Toxic ones first:
   - rhapis:
     - "Bamboo palm" also returns Heavenly Bamboo, Nandina and Sacred Bamboo (Nandina domestica; toxic to dogs, cats
       and horses).
     - "Ground rattan cane" contains "cane", which returns the Dieffenbachia, Dumbcane and Giant Dumb Cane entries
       (toxic to dogs and cats).
     - "Fern rhapis" partly matches Fern Palm (Zamia spp., toxic to dogs, cats and horses).
     - https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/heavenly-bamboo
   - chrysalidocarpus:
     - "Bamboo palm" also returns Heavenly Bamboo (as above).
     - "Cane palm" and "Golden cane palm" also return the Dieffenbachia (Dumb Cane) entries, which are toxic.
     - "Butterfly palm" partly matches Butterfly Iris (Iris spuria; toxic to dogs, cats and horses).
     - "Golden feather palm" also returns Feather Palm and Dwarf Feather Palm (Nephrolepis exaltata, non-toxic).
     - conflicts[2] says "No ASPCA entry matches 'Madagascar palm' or 'butterfly palm' beyond these Dypsis
       entries". The full phrase is true, but "butterfly" returns the toxic Butterfly Iris.
   - howea: "Paradise palm" also returns these toxic entries:
     - Bird of Paradise (Caesalpinia/Poinciana gilliesii; toxic to dogs and cats).
     - Bird of Paradise Flower (Strelitzia reginae; toxic to dogs, cats and horses).
     - Paradise Tree, in the Bead Tree and Chinaberry Tree entries (Melia azedarach; toxic to dogs, cats and
       horses).
   - davallia:
     - "Lacy paw" and "Lacy hare's foot" contain "lacy", which returns Lacy Tree Philodendron (Philodendron selloum;
       toxic to dogs, cats and horses) and Horsehead Philodendron ("Lacy Tree Philodendron"; toxic to dogs and
       cats). conflicts[0] says every name "matched only Davallia entries and no toxic ASPCA plant", which is wrong
       for "lacy".
     - "Rabbit's foot fern" is also a common name on the catalogue's phlebodium-aureum (batch 9), which is not
       listed. Note it so the app does not apply this record's non-toxic finding to that fern.
   - cyrtomium:
     - "Fish tail" also returns five Chamaedorea elegans entries ("Miniature Fish Tail Dwarf Palm"; non-toxic), a
       catalogue species.
     - "Oregon holly" is also an alternative name in the Creeping Mahonia entry (Mahonia aquifolium, non-toxic). The
       Ilex clash itself is recorded correctly.
   - Fix: add each to the record's safety.aspca name conflict, toxic ones first, citing the ASPCA page.
4. **R4. Minor. A `hardiness` slot holds the record's own `minimum_c` reasoning.**
   - Affected records: elegans, seifrizii, chrysalidocarpus, howea, phoenix and rhapis (`hardiness[2]`), and
     livistona (`hardiness[1]`). Each reads "minimum_c is 16: …", cited to umd-temp.
   - UMD states no hardiness rating and says nothing about these palms. In chrysalidocarpus the slot is even marked
     `confirmed` [mbg, umd-temp].
   - Fix: delete the claim, and keep the reasoning in the temperature conflict's resolution, where the records
     already state it.
5. **R5. Minor. "Generally disease-free" or "no serious problems" filed as prevention.**
   - Affected records: seifrizii, chrysalidocarpus (MBG and RHS), cyrtomium, davallia (`confirmed`, see R2), howea,
     livistona, microsorum (MBG "No serious insect or disease problems") and rhapis (NC State "relatively disease
     resistant"; RHS).
   - These describe the plant; they are not prevention advice.
   - Fix: move them to the summary or drop them, and keep only real prevention advice (the UMD root-rot line).
6. **R6. Minor. UMD's scale page is shortened in all ten records.**
   - The signs omit fern scale's own symptoms: "a prominent white flecking or snowy flocking on plant surfaces" and
     "Moderate infestations cause yellow spotting on foliage and potentially premature leaf shed". These matter,
     since UMD names "ferns, palms" among its hosts.
   - The action drops UMD's first remedy: "Physically remove scale: they should easily flake off with pressure from a
     fingernail, toothpick, cotton swab, or soft-bristled toothbrush."
   - Fix: add both.
7. **R7. Minor. NC State's (and the RHS's) light attributes against the record's light advice are not recorded.**
   - phoenix: the light claim is `confirmed` bright, indirect light. NC State's attributes are "Full sun (6 or more
     hours of direct sunlight a day)" and "Partial Shade (Direct sunlight only part of the day, 2-6 hours)". The RHS
     Position is "Full sun, Partial shade".
   - chrysalidocarpus: NC State's light attributes include full sun.
   - howea: NC State's attributes are "Dappled Sunlight" and "Partial Shade (… 2-6 hours)", and its tags include
     "full sun tolerant" (see HF1).
   - Fix: add a light conflict in each record.
8. **R8. Minor. The same fact appears twice.**
   - davallia:
     - `growth_habit[1]` repeats `container_and_drainage[0]` (hanging baskets).
     - `care.watering.approach[1]` repeats `check_before_watering` (NC's half inch).
     - `seasonal_care` repeats `temperature.summary[0]`.
   - elegans:
     - `care.watering.approach[1]` repeats `container_and_drainage[0]` (NC "overwatering can be a problem").
     - `seasonal_care` repeats `seasonal_adjustment` and `fertilising`.
   - seifrizii:
     - The frost fact appears three times (`temperature.summary[0]`, `seasonal_care`, `disorders[0]`).
     - `approach[2]` repeats the root-rot entry.
   - cyrtomium:
     - `care.pruning[1]` repeats `health.disorders[0].action`.
     - NC State's "Mealybugs and mites will attack when the plant has been weakened by drought" is in `approach[1]`
       and in two `likely_causes`.
   - microsorum: `care.watering.approach[1]` repeats `check_before_watering[0]`.
   - rhapis: `temperature.summary[0]` and `seasonal_care` both give NC's 50 °F bring-indoors line.
   - livistona:
     - `stems_and_roots` repeats `growth_habit` ("stout trunk").
     - `seasonal_care` repeats `container_and_drainage[0]` and `seasonal_adjustment`.
   - Fix: keep one claim per fact.

## davallia-fejeensis

Pet safety: correct. A species match.

- Dainty Rabbits-Foot Fern: "Scientific Name: Davallia fejeensis… Non-Toxic to Dogs, Non-Toxic to Cats, Non-Toxic to
  Horses".
- Ball Fern, Hare Fern and Rabbits Foot Fern are "Davallia spp." entries. They are annotated as such in `listed_as`
  and add nothing that is carried over.
- `toxic_principles` and `clinical_signs` are `unknown`, correctly.
- https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/dainty-rabbits-foot

Findings:

- **DF1 Critical.** `health.pests[1].action` (umd-mealybugs): "for heavy infestations spray with insecticidal soap or
  a houseplant spray…", with no fern warning. This breaks the fern-spray ruling.
  - UMD scale page: "Ferns are sensitive to many ingredients, though horticultural oil can be tolerated if plants are
    kept shaded while the spray dries."
  - Fix: put that warning in the same claim, and cite umd-scale beside umd-mealybugs. Both are UMD pages, so the
    basis stays `single-source`.
- **DF2 Important.** `health.diseases[0].likely_causes` is `confirmed` [mbg, umd-botrytis], but it holds two different
  facts from two publishers.
  - MBG: "Watch for scale. Botrytis and aerial blights may occur."
  - UMD gives gray mould's conditions.
  - No two publishers state the same fact, so the basis is wrong.
  - Fix: split it into an MBG `single-source` claim (botrytis and blights may occur) and a UMD `single-source` claim
    (the conditions).
- **DF3 Minor.** `growing_conditions.soil[2]` (rhs) calls the RHS mix "an open, gritty blend". The RHS says "equal
  parts of coarse leaf mould or similar, sustainably sourced moss, bark, sharp sand, charcoal and pine needles". It
  never says "open" or "gritty".
  - Fix: list the ingredients without the added description.

Shared: R2 (`approach[0]`, `prevention[0]`), R3 (lacy, phlebodium), R5, R6, R8.

Checked and correct:

- The scale action carries the fern warning.
- The RHS name conflict:
  - The fejeensis page has "Name Status Synonym".
  - The Davallia solida var. fejeensis page has "Name Status Correct" and lists "Davallia fejeensis" under Synonyms.
  - WFO and GBIF accept D. fejeensis, as the catalogue does.
- `minimum_c` 16 (UMD night low). This is the highest of:
  - NC State "temperatures above 55 degrees Fahrenheit" (13 °C);
  - RHS H1C;
  - MBG zones 10–12.
- `ideal_c` 21–27 (UMD day range).
- The NC/MBG humidity conflict is genuine:
  - NC State: "more tolerant of low humidity than other ferns but looks better when grown in high humidity".
  - MBG: "Plants can be difficult to grow in low-humidity".
- The light conflict with NC State's "Dappled Sunlight" and "Partial Shade" attributes is recorded.
- Native range: Kew rows Caroline Is., Fiji and Tubuai Is. (native), Hawaii (introduced). MBG's "Colombia" is
  recorded as a conflict.
- The rest:
  - 'Dwarf Ripple';
  - RHS division ("Divide rhizomes in spring, ensuring each division has roots");
  - pruning (RHS);
  - the people field (`unknown`).

## cyrtomium-falcatum

Pet safety: correct. A species match through five entries, all "Cyrtomium falcatum": Aspidium falcatum (dogs, cats,
horses), Fish Tail Fern, Holly Fern, Japanese Holly Fern and Polystichum Falcatum (dogs and cats).

- The Ilex clash is recorded with its pages, toxic first. American Holly: "Toxic to Dogs, Toxic to Cats, Toxic to
  Horses… saponins… Vomiting (not in horses), diarrhea and depression".
- The non-toxic Giant Holly Fern ("Ploystichum munitum") is correctly not carried over.
- https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/american-holly

Findings:

- **CF1 Critical.** `health.pests[1].action` (umd-mealybugs) recommends "spray with insecticidal soap or a houseplant
  spray" for a fern, with no fern warning.
  - Evidence and fix are as for DF1: add UMD's scale-page warning to the same claim and cite umd-scale.
- **CF2 Minor.** `taxonomy.synonyms[3]` "Cyrtomium falcatum (L.f.) Copel" (gbif-syn; GBIF 11297254) is this record's
  own binomial with a different author string, not a different name. The app searches synonyms, so it adds nothing
  but noise.
  - Fix: drop it. GBIF's list has only two entries: "Aspidium falcatum var. genuinum Makino" and this one.
- **CF3 Minor.** `identification.growth_habit[1]` [ncsu, mbg] says "NC State says it can self-spread from spores".
  - NC State says only: "It has escaped cultivation and naturalized in some areas of the southeastern USA."
  - The spores are MBG's: "Spores are easily carried by wind, and species plants have escaped gardens and naturalized
    in certain areas of the southeastern U.S."
  - Fix: keep naturalisation `confirmed`, and attribute the spores to MBG in their own claim.
- **CF4 Minor.** `identification.leaves[2]` and conflicts[3] record frond length as conflicting. MBG gives "fronds
  (1-2.5' long)" and the RHS "fronds to 70cm long". Up to 70 cm lies inside 30–76 cm; NC State's "grow to 2' long"
  also fits.
  - Fix: one claim giving the ranges, with no conflict.

Shared: R3 (fish tail, Oregon holly), R5, R6, R8.

Checked and correct:

- The scale action carries the fern warning.
- Family conflict: NC State "Polypodiaceae"; ASPCA "Polypodaceae" and "Polypodiaceae"; MBG, RHS and WFO
  "Dryopteridaceae".
- Synonyms:
  - WFO places Polystichum falcatum (L.f.) Diels, Aspidium falcatum (L.f.) Sw. and Phanerophlebia falcata (L.f.)
    Copel. (wfo-0001122497) under Cyrtomium falcatum.
  - The homonyms "Polystichum falcatum Fée" and "Aspidium falcatum C.B.Clarke" belong to other species. Keeping the
    authorship in the sources is right.
- The native-range conflict:
  - MBG's text: "native to eastern Asia, India, southern Africa and Hawaii".
  - MBG's summary: "China, Japan, North and South Korea, Taiwan, Vietnam".
  - The Kew native rows are China North-Central, China Southeast, Japan, Kazan-retto, Korea, Manchuria,
    Nansei-shoto, Ogasawara-shoto, Taiwan and Vietnam. Hawaii and the Cape Provinces are introduced.
- `minimum_c` 16 (UMD night low) is above every cited figure: RHS H3, NC 7a–10b and MBG 6–10.
- `ideal_c` 21–27.
- Pruning `confirmed`:
  - NC State: "requires no pruning, however, fronds damaged by frost can be removed".
  - RHS: "No pruning required but frost-damaged fronds can be removed in spring".
- Spores at 16 °C (RHS).
- Sizes: NC "1 ft. 5 in. - 2 ft. 0 in." = 43–61 cm.

## microsorum-musifolium

Pet safety: correct.

- Not listed. `listed` false, `match` none, and all three animals `not-listed`.
- Nothing matches Microsorum, musifolium, Polypodium, Drynaria, Pleopeltis, crocodile or "alligator fern".
- "Alligator" matches only Avocado ("Alligator Pear", Persea americana, toxic to horses), which is recorded.
- NC State's "non-toxic for cats / non-toxic for dogs" tags are kept out of the ASPCA values, correctly.

Findings:

- **MM1 Critical.** `health.pests[0].action` (umd-mealybugs) recommends "spray with insecticidal soap or a houseplant
  spray" for this fern, with no fern warning.
  - Fix: as DF1.
- **MM2 Minor.** `health.diseases[1]` is named "Fungal leaf spot", but NC State says "Fungal or bacterial infections
  can lead to leaf spot which is the result of poor air circulation or allowing the leaves to get wet."
  - Fix: name it "Leaf spot", and say NC State names fungal or bacterial causes. The UMD fungal-leaf-spot signs then
    apply only to the fungal kind.
- **MM3 Minor.** `ideal_c` is 16–24, from NC State's "temperatures between 60 to 75 degrees Fahrenheit" (15.6–23.9
  °C). The record also cites UMD's day range of 21–27 °C, and the day-and-night ruling takes `ideal_c` from the day
  range. conflicts[5] explains `minimum_c` but not `ideal_c`.
  - Fix: say in conflicts[5] that `ideal_c` uses the species page's range in place of UMD's general day range, or
    switch to 21–27. The species range is the better-supported choice.

Shared: R2 (summary), R5, R6, R8.

Checked and correct:

- The scale action carries the fern warning.
- `minimum_c` 16: NC State's 60 °F low end (15.6 °C, rounding to 16) and UMD's night low agree. NC State and MBG's 50
  °F (10 °C) "avoid" limits are lower.
- `temperature.summary[1]` is `confirmed`:
  - NC State: "Avoid exposure to temperatures below 50 degrees Fahrenheit".
  - MBG: "Plants generally dislike temperatures that dip below 50 degrees F".
- Feeding monthly is `confirmed`:
  - NC State: "half strength balanced liquid fertilizer… once a month during the spring and summer".
  - MBG: "Fertilize monthly or use slow release formula".
- Division is `confirmed`, and spores come from MBG.
- The frond-texture conflict:
  - NC State: "resembles crocodile skin, but it is actually prominent netted-like dark green veins".
  - MBG: "Frond texture (clathrate scales)".
- The light conflict (NC State's text against its "Partial Shade… 2-6 hours" attribute) is recorded.
- The RHS "Unresolved" name-status conflict.
- Kew rows: Borneo, Lesser Sunda Is., Myanmar, New Guinea, Sumatera and Thailand.
- The `estimated` remedies are marked with reasoning.

## phoenix-roebelenii

Pet safety: correct. A species match.

- The only entry reads: "Miniature Date Palm… Additional Common Names: Pygmy Date Palm, Robellini Palm… Scientific
  Name: Phoenix robellinii… Non-Toxic to Dogs, Non-Toxic to Cats, Non-Toxic to Horses".
- The misspelling is unambiguous:
  - GBIF matches "Phoenix robellinii" to 5293153 Phoenix roebelenii O'Brien (FUZZY, 92). Its only alternative is
    "Phoenix roebelenii Royle" (DOUBTFUL).
  - GBIF's vernacular names for 5293153 include "Pygmy Date Palm" and "miniature date palm".
- The separate Dwarf Date Palm (Phoenix acaulis) and Canary Date Palm (P. canariensis) entries are correctly not
  used.
- `safety.people` words the spines as NC State does: "like all date palms, the lower leaflets are modified into very
  sharp spines. Use caution when handling the leaves."

Findings:

- **PR1 Minor.** conflicts[0] says 'Phoenix robellinii' "is not a name in WFO or GBIF… (WFO lists roebelenii among
  its closest candidates)".
  - WFO's first candidate is "Phoenix robusta (Becc.) Hook.f."; roebelenii is second.
  - GBIF does resolve the name: `species/match?name=Phoenix%20robellinii&verbose=true` returns usageKey 5293153,
    "Phoenix roebelenii O'Brien", FUZZY, confidence 92.
  - Fix: cite the GBIF match and say so. That is stronger evidence for the species match the record already makes.
- **PR2 Minor.** `growing_conditions.soil[0]` is `single-source` (ncsu: "moist, well-drained potting mix"), although
  the RHS page also gives "Moisture: Moist but well–drained".
  - Fix: mark it `confirmed` [ncsu, rhs].

Shared: R1, R2 (summary), R4, R6, R7.

Checked and correct:

- `minimum_c` 16 (UMD night low) is above RHS H1B (10–15 °C) and NC zones 10a–11b. `ideal_c` 21–27.
- Light `confirmed` for shade from hot sun:
  - NC State: "protection from the hot afternoon sun… medium to high light".
  - RHS: "bright indirect light with shade from hot sun".
  - The attribute conflict is R7.
- The fruit conflict: NC State "red-brown to dark purple" against RHS "small edible black fruit".
- The height conflict: NC State "Outdoors it grows to 6.5 feet high… As an indoor plant, it typically reaches only 5
  to 6 feet tall"; RHS 1.5–2.5 m.
- Kew rows: China South-Central, Laos, Myanmar, Thailand and Vietnam (native).
- The sago-palm look-alike is noted, as NC State lists it.

## chamaedorea-elegans

Pet safety: correct. A species match through nine entries, all "Scientific Name: Chamaedorea elegans". All are
non-toxic to dogs and cats; only Bamboo Palm also lists horses.

These clashes are recorded with their pages, toxic first:

- Sago Palm: "Cycasin… Vomiting, melena, icterus, increased thirst, hemorrhagic gastroenteritis, bruising,
  coagulopathy, liver damage, liver failure, death".
- Cycads.
- Oxalis ("Soluble calcium oxylates").
- Snake Plant (saponins; "Nausea, vomiting, diarrhea").
- Heavenly Bamboo (cyanogenic glycosides).
- Bamboo (Phyllostachys aurea, non-toxic).

`safety.people` is NC State's text, kept out of the pet fields: "low severity"; "Juice from the fruit may cause skin
irritation"; toxic principle unknown.

Findings:

- **CE1 Minor.** The black fruit is split into two `single-source` claims: `flowers[1]` (ncsu) and `flowers[2]`
  (rhs).
  - NC State: "Round, fleshy black fruit may occasionally appear".
  - MBG: "Black fruit is attractive when it appears".
  - RHS: autumn fruit colour "Black".
  - Fix: one `confirmed` claim [ncsu, mbg, rhs].
- **CE2 Minor.** `care.pruning` cites MBG only ("Do not prune unless removing an entire frond or stem"). The cited
  RHS page also says "No pruning required".
  - Fix: add the RHS line as its own claim, or confirm "no routine pruning" with both pages.

Shared: R2 (summary), R4, R6, R8.

Checked and correct:

- `minimum_c` 16 (UMD night low; RHS H1A ">15"). MBG gives no figure. `ideal_c` 21–27.
- Dioecious is `confirmed` correctly:
  - NC State: "This palm is dioecious, meaning male and female flowers are on separate plants".
  - MBG: "Plants are dioecious".
- Repotting: NC State says repot only when needed, about every other year. This is not a watering schedule.
- Kew rows (Belize, Guatemala, Honduras, five Mexican regions).
- MBG: "Reduce water applications and stop fertilization in winter".
- RHS: "Propagate by sowing seed in spring at 25°C", and "False smut may attack leaves".
- No page about C. seifrizii is cited.

## chamaedorea-seifrizii

Pet safety: correct. Related-species, with all animals `not-stated`.

- `aspca_lookup.py` returns 0 matches for "seifrizii", "seifritzii", "erumpens", "donnell", "Meiota", "campechana",
  "smithii" and "Chamaedorea seifrizii".
- The only Chamaedorea entries name C. elegans. Their non-toxic finding is correctly not carried over.
- `listed_as` marks each as "entry for Chamaedorea elegans, not this species".
- `safety.people` matches NC State: "The fruit's flesh is irritating to the skin if handled by sensitive people";
  principle "Oxalic acid".

Findings:

- **CS1 Important.** `identification.flowers[0]` is `confirmed` [ncsu, mbg]: "the sexes on different plants
  (dioecious)". Only NC State says that: "Male and female flowers grow on different plants." MBG's seifrizii page
  says something else: "Male and female flowers are borne on separate inflorescences."
  - "Dioecious" is the wording of MBG's elegans page ("Plants are dioecious"). The two species' facts have been
    mixed.
  - Fix: make the different-plants fact `single-source` (ncsu), and give MBG's separate-inflorescence fact as its own
    claim.
- **CS2 Minor.** `growing_conditions.temperature.hardiness[1]` is `confirmed` for different zones: NC State "10a to
  12b" and MBG "10 to 11".
  - Fix: one claim per page, or `conflicting`.
- **CS3 Minor.** `identification.summary` says "arching pinnate fronds". Neither NC State nor MBG says arching (MBG:
  "pinnate fronds with linear leaflets"; "upright to leaning stems").
  - Fix: drop "arching".
- **CS4 Minor.** conflicts[0] brings in the 'good luck' clashes (Oxalis, Snake Plant). This record carries no
  good-luck name: NC State's names are only Bamboo Palm, Parlor Palm and Reed Palm.
  - Fix: drop them, or say they belong to C. elegans.
- **CS5 Minor.** Sourced size facts are dropped:
  - The RHS gives a max height of 1.5–2.5 m, but `mature_size_indoors` says "the RHS gives up to 2 m".
  - NC State's "5-15 lanceolate pinnae per side" is omitted.
  - Fix: give the RHS range.

Shared: R1, R4, R5, R6, R8.

Checked and correct:

- `minimum_c` 16 (UMD night low; RHS H1C; MBG zones 10–11). `ideal_c` 21–27.
- The synonyms are placed by WFO under seifrizii, and GBIF agrees:
  - C. erumpens;
  - C. donnell-smithii (wfo-0000837939);
  - Meiota campechana (wfo-0000239368).
- Kew rows: Belize, Guatemala, Honduras and Mexico Southeast (native); Florida (introduced).
- The habitat conflict: NC State seasonally dry forest; MBG "rainforest understories".
- No page about C. elegans is cited for a fact about this species.

## chrysalidocarpus-lutescens

Pet safety: correct. A species match through the four Dypsis lutescens entries.

- Areca Palm: dogs, cats and horses non-toxic.
- Cane Palm: "Dypsis lutescens, chrysalidocarpus lutescens (alternate scientific name)"; dogs and cats.
- Golden Butterfly Palm and Yellow Palm: dogs and cats.
- `listed_as` names Dypsis on each.
- "Madagascar palm" returns nothing.
- `safety.people` matches NC State: "The heart-of-palm… are cyanogenic and should not be consumed. Symptoms include
  nausea and vomiting."

Findings:

- **CL1 Important.** `identification.mature_size_indoors[0]` says "NC State says houseplant stems are smaller than the
  10 to 30 ft (3 to 9 m) of outdoor plants". NC State's line is about stem thickness: "Bamboo-like stems, erect,
  clustered, smooth and ringed. 2-3 inches in diameter if grown outdoors. Smaller as a house plant."
  - Nothing on the page gives a smaller indoor height.
  - Fix: say no cited page gives an indoor height, and give the stem diameter as a stem fact.

Shared: R1, R3 (bamboo, cane, butterfly, golden feather), R4 (marked `confirmed`), R5, R6, R7.

Checked and correct:

- Names:
  - The ruling row in `name-decisions.tsv` ("use chrysalidocarpus-lutescens… WFO follows it, GBIF still uses Dypsis")
    is followed.
  - `gbif_key` 2735936 is right. It is "Chrysalidocarpus lutescens H.Wendl.", SYNONYM of accepted 2735935, and it
    matches the catalogue's `usage_key`.
  - The Kew rows sit under 2735936 (14 WCVP rows: Madagascar native, the rest introduced). 2735935 has 32
    distribution rows, none from WCVP.
- "Areca lutescens" was rightly left out:
  - WFO places "Areca lutescens Bory" (wfo-0000262695) under Hyophorbe indica.
  - GBIF 2735605 is also a synonym of Hyophorbe indica.
- C. glaucescens (wfo-0000853035) and Areca flavescens (wfo-0000262249) are placed by WFO under C. lutescens.
- `minimum_c` 16:
  - MBG: "Houseplants dislike temperatures that drop below 60 degrees F" (15.6 °C, rounding to 16).
  - RHS H1A.
  - `ideal_c` 21–27.
- The fruit conflict: NC State "dark golden yellow-orange"; MBG "mature to nearly black".
- RHS: "Water freely when in growth and apply a balanced liquid fertiliser two or three times during the growing
  season. Water sparingly in winter."
- NC State: "Repot every 2 or 3 years". This is not a watering schedule.

## howea-forsteriana

Pet safety: correct. A species match.

- Forster Sentry Palm: dogs, cats and horses.
- Kentia Palm and Paradise Palm: dogs and cats.
- All three are "Howea forsteriana".
- The non-toxic Belmore Sentry Palm (H. belmoreana) is correctly not used.

Findings:

- **HF1 Important.** `growing_conditions.light[1]` is `confirmed` [ncsu, rhs]: "Keep it out of direct sun (NC State:
  heat is tolerated only if direct sunlight is avoided…)". NC State's sentence is about outdoor heat, and NC State
  says the opposite about light: "requires little light; however, it can adapt to sunny locations… As long as direct
  sunlight is avoided, it can withstand outdoor temperatures up to 100 degrees Fahrenheit."
  - Its tags include "full sun tolerant".
  - Only the RHS says to protect it from sun: "in bright light but with protection from the sun".
  - Fix: make it `single-source` (rhs), and add NC State's "can adapt to sunny locations" and the "full sun tolerant"
    tag to the light conflict (see R7).
- **HF2 Minor.** `identification.native_range` is marked `conflicting` because Kew's only native row is "Norfolk Is.
  TDWG:NFK". That is a region label in Kew's scheme, not a statement that the palm is native to Norfolk Island. The
  record's own text says so, and no publisher disagrees with "endemic to Lord Howe Island".
  - Fix: mark the claim `confirmed` [ncsu, rhs], and explain Kew's region label in a note or in conflicts[2].
  - Optional: add the Dominican Republic row (introduced).

Shared: R1, R2 (summary), R3 (paradise), R4, R5, R6, R7.

Checked and correct:

- `minimum_c` 16 (UMD night low). NC State gives no floor ("temperatures that are comfortable for people"), and the
  RHS gives H1A. `ideal_c` 21–27.
- The light conflict in `light[0]`:
  - NC State: "requires little light… Indoors, it requires moderate light".
  - RHS: "bright light but with protection from the sun".
- The fertilising conflict is a real difference, not compatible advice: NC State says "infrequently", with an
  encapsulated slow-release product; the RHS says "a liquid fertiliser monthly during the summer".
- NC State's potassium, manganese and boron deficiency entries.
- Seed "at not less than 19°C".
- Synonyms: WFO places Grisebachia forsteriana (wfo-0000975565) and Denea forsteriana (wfo-0000941805) under Howea
  forsteriana.

## rhapis-excelsa

Pet safety: correct. A species match through the synonym.

- Fan Tufted Palm: "Rhapis flabelliformis", family given as "Araceae"; dogs, cats and horses non-toxic.
- Lady Palm: "Rhapis flabelliformus"; dogs and cats.
- WFO places "Rhapis flabelliformis L'Hér." (wfo-0000296170) under R. excelsa.
- GBIF 2736756 is a SYNONYM (EXACT) of 2736747. The misspelling fuzzy-matches the same name (94).
- `listed_as` marks the synonym and the misspelling.
- The Peace Lily clash ("Japanese peace palm") is recorded with its page.

Findings:

- **RE1 Important.** `care.propagation[0].how` is `confirmed` [ncsu, mbg]: "Divide the rhizome (NC State); MBG says it
  spreads by rhizome offshoots."
  - MBG's "Spreads by rhizome offshoots" describes growth, not a propagation method. Only NC State gives division:
    "Plants can be propagated by division of the rhizome."
  - Fix: `single-source` (ncsu).
- **RE2 Minor.** `identification.leaves[1]` and conflicts[1] record the segment counts as conflicting: NC State "3-10
  segments" ("usually 5 to 7") and MBG "5-8 finger-like… segments". MBG's range lies inside NC State's.
  - Fix: one claim giving both ranges, with no conflict.
- **RE3 Minor.** Two facts that two publishers state are dropped:
  - Drought tolerance:
    - MBG: "Established plants have some drought tolerance".
    - MBG attribute: "Tolerate: Drought".
    - NC State: tag "drought tolerant"; "Resistance To Challenges: Drought".
  - Slow growth:
    - NC State: "Growth Rate: Slow".
    - RHS: "A small, slow-growing evergreen palm".
  - Fix: add both as `confirmed` claims.

Shared: R1, R2 (`light[0]`, `flowers[0]`), R3 (bamboo palm and Nandina, ground rattan cane and Dumb Cane, fern
rhapis), R4, R5, R6, R8.

Checked and correct:

- `minimum_c` 16 (UMD night low). It is above:
  - NC State's "below 50 degrees Fahrenheit" (10 °C);
  - MBG's "above 55°F in winter" (12.8 °C);
  - RHS H1B.
- `ideal_c` 21–27; MBG's "70°F temperatures in summer" is 21 °C.
- Humidity, soil, watering and winter reduction are `confirmed` with matching lines from NC State and MBG (and the
  RHS's "Water sparingly in winter").
- Fertiliser:
  - NC State: "balanced slow-release fertilizer during the growing season".
  - RHS: "apply a balanced liquid fertiliser monthly".
- MBG dioecious: "Plants are dioecious (male and female flowers on separate plants)". This is this species' own page.
- The flowering-season conflict: NC State "spring"; RHS "summer".
- RHS seed "at not less than 27°C".
- Kew rows: China Southeast, Hainan and Vietnam (native).
- The light conflict (RHS cultivation text against Position "Partial shade").
- NC State's misspelling "Braodleaf Lady Palm" is corrected to "Broadleaf lady palm", which is acceptable.

## livistona-chinensis

Pet safety: correct.

- Not listed. All three animals are `not-listed`.
- Nothing matches Livistona, Latania, Saribus, "Chinese fan palm" or "fountain palm".
- "Fan palm" returns only the Rhapis Fan Tufted Palm, which is recorded as not carried over.
- The toxic Sago Palm, Cycads and Chinese Evergreen clashes are recorded with their pages.

No record-specific finding. Shared: R4, R5, R6, R8.

Checked and correct:

- Every care claim matches the RHS page:
  - "in full or bright indirect light";
  - "Water freely in the growing season and more sparingly in the winter";
  - "Apply a balanced liquid fertiliser once a month during the growing period";
  - "Propagate by seed sown in containers at 23C (73F) in the spring";
  - "Pruning is generally unnecessary";
  - "May be susceptible to glasshouse red spider mite and scale insect".
- `minimum_c` 16 (UMD night low; RHS H2). `ideal_c` 21–27.
- The native-range conflict:
  - Kew native rows: China Southeast, Hainan, Japan, Nansei-shoto and Taiwan; Vietnam introduced.
  - RHS: "S China to Vietnam, Temp. E Asia".
- Synonyms: WFO places Latania chinensis (wfo-0000224057), Saribus chinensis (wfo-0000303906) and Livistona sinensis
  (wfo-0000230453) under L. chinensis.
- The Latania borbonica conflict:
  - GBIF lists "Latania borbonica hort." as a synonym.
  - WFO places "Latania borbonica Lam." under Latania lontaroides.
  - Leaving it out is right.
- NC State's livistona-chinensis URL returns STATUS 404, as the record says.
- MBG's "has no page" could not be re-checked: its search returned 500.

## Counts per record

| Record | Critical | Important | Minor |
|---|---|---|---|
| chamaedorea-elegans | 0 | 0 | 2 |
| chamaedorea-seifrizii | 0 | 1 | 4 |
| chrysalidocarpus-lutescens | 0 | 1 | 0 |
| cyrtomium-falcatum | 1 | 0 | 3 |
| davallia-fejeensis | 1 | 1 | 1 |
| howea-forsteriana | 0 | 1 | 1 |
| livistona-chinensis | 0 | 0 | 0 |
| microsorum-musifolium | 1 | 0 | 2 |
| phoenix-roebelenii | 0 | 0 | 2 |
| rhapis-excelsa | 0 | 1 | 2 |
| Shared (R1 to R8) | 0 | 1 | 7 |
| **Total** | **3** | **6** | **24** |

## Checked and correct

- Pet-toxicity values are right in all ten records. `listed`, `match`, dogs, cats and horses agree with the ASPCA
  pages and README rule 5.
  - Species matches:
    - davallia (Dainty Rabbits-Foot Fern);
    - cyrtomium (five entries);
    - phoenix (the "Phoenix robellinii" entry);
    - elegans (nine entries);
    - chrysalidocarpus (four Dypsis lutescens entries);
    - howea (three entries);
    - rhapis (two R. flabelliformis entries, one misspelled).
  - Related-species: seifrizii. The C. elegans non-toxic finding is not carried over, and all animals are
    `not-stated`. No ASPCA entry names C. seifrizii or its synonyms.
  - Not listed: microsorum and livistona.
- Name clashes:
  - The sago palm and cycad clashes are recorded on all seven palms.
  - The Ilex holly clash is recorded on cyrtomium.
  - Heavenly Bamboo is recorded on elegans and seifrizii.
  - Chinese Evergreen is recorded on livistona.
  - Peace Lily is recorded on rhapis.
  - Avocado is recorded on microsorum.
  - Missing clashes are listed in R3.
- `toxic_principles` and `clinical_signs` hold only principles and signs, or are `unknown` for non-toxic and
  not-listed plants.
- NC State's poison text about people (elegans, seifrizii, chrysalidocarpus) and Phoenix's spines are in
  `safety.people` only.
- Names, WFO ids, GBIF keys, authorship, group and family match `catalogue.json` for all ten.
- No synonym in the batch is another catalogue species' accepted name (rule 6). The only hit is cyrtomium's own
  binomial (CF2).
- Shared common names are recorded where they matter:
  - "Bamboo palm" appears on elegans, seifrizii, chrysalidocarpus and rhapis. The last three say the ASPCA entry is
    C. elegans.
  - "Parlor palm" and "Reed palm" appear on both Chamaedorea records.
- No record contains a watering schedule. The only intervals are NC State's repotting intervals (elegans,
  chrysalidocarpus) and monthly feeding.
- °F to °C conversions are right throughout.
- `minimum_c` is 16 in all ten, and right in all ten:
  - It is UMD's night low, or for microsorum NC State's 60 °F low end, which rounds to the same 16.
  - No cited species page gives a higher minimum: the highest are MBG areca "below 60 degrees F" (15.6 °C) and NC
    State microsorum 60 °F.
  - `ideal_c` is filled in all ten; see MM3 for microsorum.
- RHS bands and USDA zones match the pages. Kew native rows match GBIF's WCVP rows in every record; see HF2 for
  howea's basis.
- No UMD page is paraphrased with another publisher's words. No publisher is named without being cited.
- Copycheck at 10 and 7 words finds nothing copied.
- REPORT.md statements checked:
  - "UMD spider-mite page returns 403" is confirmed: STATUS 403 on 2026-12-05.
  - "minimum_c of 16 everywhere" is confirmed.
  - The fern scale warning is present in all three ferns. The report does not mention the unwarned mealybug sprays
    (DF1, CF1, MM1).

## What each record needs

- **chamaedorea-elegans:** CE1, CE2; shared R2 (summary), R4, R6, R8.
- **chamaedorea-seifrizii:** CS1, CS2, CS3, CS4, CS5; shared R1, R4, R5, R6, R8.
- **chrysalidocarpus-lutescens:** CL1; shared R1, R3 (bamboo, cane, butterfly, golden feather), R4, R5, R6, R7.
- **cyrtomium-falcatum:** CF1 (Critical), CF2, CF3, CF4; shared R3 (fish tail, Oregon holly), R5, R6, R8.
- **davallia-fejeensis:** DF1 (Critical), DF2, DF3; shared R2 (`approach[0]`, `prevention[0]`), R3 (lacy,
  phlebodium), R5, R6, R8.
- **howea-forsteriana:** HF1, HF2; shared R1, R2 (summary), R3 (paradise), R4, R5, R6, R7.
- **livistona-chinensis:** shared R4, R5, R6, R8.
- **microsorum-musifolium:** MM1 (Critical), MM2, MM3; shared R2 (summary), R5, R6, R8.
- **phoenix-roebelenii:** PR1, PR2; shared R1, R2 (summary), R4, R6, R7.
- **rhapis-excelsa:** RE1, RE2, RE3; shared R1, R2 (`light[0]`, `flowers[0]`), R3 (bamboo palm, ground rattan cane,
  fern rhapis), R4, R5, R6, R8.
