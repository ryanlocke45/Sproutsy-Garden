# Batch 10: re-check after fix round 1

Checked 2026-12-05 by an independent read-only fact-checker. No record, REPORT.md or VERIFICATION.md was edited, and
nothing was committed. Pages were fetched with `tools/fetch_text.py --refresh`, and ASPCA names were also looked up
with `tools/aspca_lookup.py`. `RESEARCH_CACHE` was left unset, and TLS verification and proxy settings were left alone.
The "Fix round 1" section of REPORT.md was treated as unverified.

Each record was compared claim by claim with its checkpoint version
(`git show d469448:research/plants/batch-10/<id>.json`). The independent check is commit 98b4130, and fix round 1 is
commit 55d4130. Fix round 1 also added the ruling "Which page sets `ideal_c`" to tools/RESEARCHER.md.

## Tool results

- `python3 -I tools/validate.py batch-10/*.json`: `10/10 records valid`
- `python3 -I tools/copycheck.py batch-10/*.json`: `0 copied run(s) of 10+ words`
- `python3 -I tools/copycheck.py --n 7 batch-10/*.json`: `0 copied run(s) of 7+ words`

A script then checked the structure of every claim. UMD pages count as one publisher.

- No `confirmed` claim has fewer than two publishers.
- No `single-source` claim has more than one publisher.
- No `unknown` claim has sources, and every `estimated` claim has reasoning.
- Every `conflicting` claim has a conflicts entry at its path.
- Every source id is defined and used. One cited URL is dead (N2).
- Entries on non-claim fields follow the usual convention: `safety.aspca`, `common_names`, `taxonomy.*`, and the
  `growing_conditions.temperature` entries that explain `minimum_c` and `ideal_c`.
- Three conflicts entries point only at claims that are not `conflicting` (N4):
  - chamaedorea-elegans conflicts[9] (`growing_conditions.humidity`);
  - davallia conflicts[6] (`identification.mature_size_indoors`);
  - howea conflicts[2] (`identification.native_range`), which is new in this round (HF2).
- No record contains a watering schedule.

REPORT.md has no table in "Fix round 1". Its only per-plant table is the original one, and it no longer matches the
JSON in any row. It did match the checkpoint exactly. Recount (c/s/x/e/u, conflicts, sources):

| Record | REPORT table | JSON now | Conflicts | Sources |
|---|---|---|---|---|
| davallia-fejeensis | 14/37/3/0/5 | 11/38/3/0/6 | 7 | 24 |
| microsorum-musifolium | 13/38/4/2/9 | 13/37/4/2/9 | 7 | 17 |
| cyrtomium-falcatum | 16/40/3/0/10 | 16/39/2/0/10 | 5 | 28 |
| chamaedorea-elegans | 13/37/6/0/10 | 15/35/6/0/11 | 10 | 32 |
| chrysalidocarpus-lutescens | 18/40/2/1/10 | 17/39/2/1/10 | 6 | 31 |
| howea-forsteriana | 9/44/5/0/14 | 9/46/4/0/13 | 6 | 25 |
| rhapis-excelsa | 18/39/4/1/15 | 20/40/3/1/14 | 5 | 28 |
| chamaedorea-seifrizii | 16/40/3/0/13 | 15/41/3/0/13 | 6 | 23 |
| phoenix-roebelenii | 7/43/2/0/7 | 8/44/3/0/6 | 5 | 20 |
| livistona-chinensis | 0/31/1/0/6 | 0/28/1/0/7 | 4 | 17 |

See N12.

## What was fetched

All 153 URLs cited in the ten records were fetched fresh:

- 152 returned 200.
- One returned 404: davallia's `aspca-horsehead`, `https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/horsehead`.
  The real page is `.../horsehead-philodendron`, which was fetched (200) and read (N2).

Every page that a fix touched was read:

- the UMD scale, mealybug, temperature, root-rot and fungal leaf-spot pages;
- each NC State, MBG and RHS page with an added or changed claim;
- the GBIF species match and WFO candidates for "Phoenix robellinii".

The new ASPCA sources were each opened and read: Lacy Tree Philodendron, Horsehead Philodendron, Creeping Mahonia,
Bamboo Palm, Miniature Fish Tail, Heavenly Bamboo, Feather Palm, Dwarf Feather Palm, Dieffenbachia, Dumbcane, Giant
Dumb Cane, Butterfly Iris, Fern Palm, Bird of Paradise, Bird of Paradise Flower, Bead Tree and Chinaberry Tree.

`aspca_lookup.py` was run on 235 queries:

- every scientific name, synonym, common name and cultivar name in the ten records;
- every word of every common name, scientific name and synonym (121 words), so "bamboo", "cane", "paradise", "lacy",
  "fish" and "tail", "feather", "palm", "fern", "holly", "butterfly", "Madagascar", "lady", "peace", "ground",
  "rattan", "mountain", "good" and "luck", "ball", "foot", "Chinese", "Japanese", "fountain", "sentry", "thatch",
  "golden", "yellow", "dwarf", "miniature" and the others were all looked up;
- the phrases "fish tail", "fishtail", "fern palm", "good luck", "Oregon holly" and "Phlebodium aureum";
- the misspellings "Phoenix robellinii", "Rhapis flabelliformus" and "robellini", and the genus names, including
  Dypsis, Areca, Caryota and Chamaerops.

Clashes that are still unrecorded are in N5.

## Verdict counts

There are 33 ids: R1 to R8, DF1 to DF3, CF1 to CF4, MM1 to MM3, PR1 and PR2, CE1 and CE2, CS1 to CS5, CL1, HF1 and
HF2, and RE1 to RE3.

- **27 verified fixed.**
- **5 fix partial:** R3, R8, HF1, HF2 and RE2.
- **1 fix wrong:** MM3.
- **0 not fixed.**

New findings: **0 Critical, 4 Important (N1 to N4), 8 Minor (N5 to N12).**

No pet-toxicity value (dogs, cats, horses), `listed`, `match` or `listed_as` changed in fix round 1, and none is wrong.
Every spray, soap, oil, insecticide or alcohol remedy in the three ferns carries UMD's fern warning.

## Pet safety (first priority)

All ten ASPCA blocks are unchanged from the checkpoint and still agree with the ASPCA pages and README rule 5:

- species matches: davallia, cyrtomium, elegans, chrysalidocarpus (filed as Dypsis lutescens), howea, rhapis (filed as
  R. flabelliformis) and phoenix (filed as "Phoenix robellinii");
- seifrizii: related-species, with all three animals `not-stated`;
- microsorum and livistona: not listed.

`aspca_lookup.py` returns 0 matches for "Chamaedorea seifrizii", "seifrizii", "erumpens", "Meiota campechana",
"Microsorum musifolium", "Livistona chinensis", "Phoenix roebelenii" and "Phlebodium aureum".

New or changed clash entries, each checked against its fetched ASPCA page:

| Clash | Record | ASPCA page says | Verdict |
|---|---|---|---|
| "lacy": Lacy Tree Philodendron | davallia conflicts[0] | "Scientific Name: Philodendron selloum ... Toxic to Dogs, Toxic to Cats, Toxic to Horses" | verified |
| "lacy": Horsehead Philodendron | davallia conflicts[0] | horsehead-philodendron: "Additional Common Names: Horsehead Philodendron, Lacy Tree Philodendron ... Philodendron bipennifolium ... Toxic to Dogs, Toxic to Cats" | text right; cited URL is a 404 (N2) |
| "Rabbit's foot fern" is also Phlebodium aureum | davallia conflicts[0] | phlebodium-aureum.json lists "Rabbit's foot fern"; "Phlebodium aureum" returns 0 ASPCA matches | verified |
| "Oregon holly": Creeping Mahonia | cyrtomium conflicts[0] | "Additional Common Names: Tall Mahonia, Mountain Grape, Oregon Grape, Oregon Holly ... Mahonia aquifolium ... Non-Toxic to Dogs, Non-Toxic to Cats, Non-Toxic to Horses" | verified |
| "Oregon holly" on the Ilex entries | cyrtomium conflicts[0] | American Holly "Additional Common Names: English Holly, European Holly, Oregon Holly, Inkberry, Winterberry ... Toxic to Dogs, Toxic to Cats, Toxic to Horses ... saponins" | verified |
| "fish tail": Bamboo Palm, Miniature Fish Tail | cyrtomium conflicts[0] | Bamboo Palm "Miniature Fish Tail Dwarf Palm ... Chamaedorea elegans ... Non-Toxic to Dogs, Non-Toxic to Cats, Non-Toxic to Horses"; Miniature Fish Tail "Non-Toxic to Dogs, Non-Toxic to Cats" | verified |
| "cane": Dieffenbachia, Dumbcane, Giant Dumb Cane | chrysalidocarpus, rhapis | "Toxic to Dogs, Toxic to Cats ... Insoluble calcium oxalates, proteolytic enzyme" | verified |
| "butterfly": Butterfly Iris | chrysalidocarpus | "Iris spuria ... Toxic to Dogs, Toxic to Cats, Toxic to Horses" | verified |
| "bamboo": Heavenly Bamboo | chrysalidocarpus, rhapis | "Sacred Bamboo, Nandina ... Nandina domestica ... Toxic to Dogs, Toxic to Cats, Toxic to Horses ... Cyanogenic glycosides" | verified |
| "feather": Feather Palm, Dwarf Feather Palm | chrysalidocarpus | "Nephrolepis exaltata" / "Nephrolepis exalta", non-toxic to all three | verified; the toxic "feather" entries are missing (R3) |
| "fern" in "fern rhapis": Fern Palm | rhapis | "Sago Palm, Cycads ... Zamia spp. ... Toxic to Dogs, Toxic to Cats, Toxic to Horses ... Cycasin" | verified |
| "paradise": Bird of Paradise, Bird of Paradise Flower, Bead Tree, Chinaberry Tree | howea | "Caesalpinia gilliesii ... Toxic to Dogs, Toxic to Cats"; "Strelitzia reginae ... Toxic to Dogs, Toxic to Cats, Toxic to Horses"; Melia azedarach "Paradise Tree ... Toxic to Dogs, Toxic to Cats, Toxic to Horses" | verified; the ASPCA's "Poinciana" entry, also named Bird of Paradise, adds horses (N5) |
| "good luck": Oxalis, Snake Plant | removed from seifrizii | seifrizii has no "good luck" name (CS4) | verified |

## Fern spray remedies (the fern-spray ruling)

A script searched every claim and every conflicts text in davallia, cyrtomium and microsorum for spray, soap, oil,
insecticide, systemic, alcohol, neem, pesticide, chemical, miticide and horticultural. Each match was then read.

| Record | Path | Remedy | Warning in claim | umd-scale cited |
|---|---|---|---|---|
| davallia | `health.pests[0].action` (scale) | oil, soap or systemic | yes | yes |
| davallia | `health.pests[1].action` (mealybugs) | alcohol swab; insecticidal soap or houseplant spray | yes | yes |
| cyrtomium | `health.pests[0].action` (scale) | oil, soap or systemic | yes | yes |
| cyrtomium | `health.pests[1].action` (mealybugs) | alcohol swab; insecticidal soap or houseplant spray | yes | yes |
| microsorum | `health.pests[0].action` (mealybugs) | alcohol swab; insecticidal soap or houseplant spray | yes | yes |
| microsorum | `health.pests[1].action` (scale) | oil, soap or systemic | yes | yes |

The other matches are "soil". No remedy from a non-UMD publisher exists, so no list split is needed.

The warning the records give is: "UMD's scale page cautions that ferns are sensitive to many spray ingredients, though
horticultural oil is tolerated if the plant stays in shade until the spray has dried". The UMD scale page says: "Ferns
are sensitive to many ingredients, though horticultural oil can be tolerated if plants are kept shaded while the spray
dries." The UMD mealybug page gives the remedy: "spray the plants thoroughly with insecticidal soap for indoor plants or
a registered houseplant spray ... make sure that the plant or pest is on the label", and "Be careful not to get the
alcohol on the leaves". Both are kept. The only defect is that "is tolerated" is firmer than UMD's "can be tolerated"
(N8). **No Critical finding.**

## Verdicts by original finding

### Recurring findings

| # | Verdict | Evidence |
|---|---|---|
| R1 | verified fixed | `care.pruning` is "No pruning is required." (rhs, single-source) in phoenix, seifrizii, chrysalidocarpus, howea and rhapis. Each fetched RHS page has "## Pruning / No pruning required". |
| R2 | verified fixed | phoenix summary is now "A small date palm with a slender trunk and pinnate leaves", and slow growth and grey-green spined leaves are ncsu claims. elegans summary drops "slow-growing, bamboo-like" (`growth_habit[3]` ncsu; bamboo-like is in `stems_and_roots`). howea summary is trimmed (`growth_habit[1]` ncsu). rhapis `light[1]` (mbg) and `flowers[1]` (ncsu) are split out. microsorum "leathery" has moved to ncsu `leaves[1]`. davallia `approach[1]` (mbg) and the `prevention[0]` bundle are gone. davallia `approach[0]` still cites MBG for "moist but well drained", which MBG does not say (N6). |
| R3 | **fix partial** | Every clash R3 named is now recorded and cited: rhapis (Heavenly Bamboo; the Dieffenbachia, Dumbcane and Giant Dumb Cane entries; Fern Palm), chrysalidocarpus (Heavenly Bamboo, Dumb Cane, Butterfly Iris, Feather Palm, Dwarf Feather Palm), howea (paradise), davallia (lacy, phlebodium) and cyrtomium (fish tail, Oregon holly). But "feather", one of the words R3 named, is half done. chrysalidocarpus conflicts[2] records only the non-toxic Feather Palm entries. "feather" also returns the toxic Emerald Feather, Asparagus Fern, Plumosa Fern, Lace Fern, Sprengeri Fern, Shatavari and Racemose asparagus entries (Asparagus densiflorus; Emerald Feather "Toxic to Dogs, Toxic to Cats, Toxic to Horses"), and Feather Geranium and Jerusalem Oak (toxic to dogs and cats). The note's "No ASPCA entry matches 'Madagascar palm'" is true only for the whole phrase: "Madagascar" returns the toxic Madagascar Dragon Tree (Dracaena marginata, toxic to dogs, cats and horses). See N5 for these and the other word clashes. |
| R4 | verified fixed | No `hardiness` slot holds `minimum_c` reasoning. The reasoning is now in a `growing_conditions.temperature` conflict in elegans, seifrizii, chrysalidocarpus, howea, phoenix and livistona; rhapis already had one. The RHS codes match the fetched pages: H1A elegans, chrysalidocarpus and howea; H1B phoenix and rhapis; H1C seifrizii and davallia; H2 livistona; H3 cyrtomium. |
| R5 | verified fixed | Every `health.prevention` now holds only UMD's root-rot advice. UMD: "always carefully inspect newly purchased plant material before placing them with existing plants". The "generally disease-free" and "no serious problems" lines were dropped rather than moved to the summary. R5 allowed either, but batch 9 moved them, so the two batches now differ. |
| R6 | verified fixed | All ten scale `signs` add "white, flecked or snowy" and "yellow spots ... early leaf shed". UMD: "a prominent white flecking or snowy flocking on plant surfaces"; "Moderate infestations cause yellow spotting on foliage and potentially premature leaf shed". All ten `action`s start with "first remove scale by hand ... a nail, a toothpick, a swab or a soft brush". UMD: "Physically remove scale: they should easily flake off with pressure from a fingernail, toothpick, cotton swab, or soft-bristled toothbrush." |
| R7 | verified fixed | phoenix `light[1]` (conflicting) and conflicts[1] give NC State's "Full sun (6 or more hours ...)", "Partial Shade (... 2-6 hours)" and the RHS position "Full sun, Partial shade". chrysalidocarpus `light[1]` and conflicts[3] add NC State's dappled sun, full sun and partial shade attributes and the RHS "Partial shade". howea conflicts[3] adds "can adapt to sunny locations" and the tag "full sun tolerant". |
| R8 | **fix partial** | Removed: davallia `growth_habit[1]`, `approach[1]` and `seasonal_care`; elegans `approach[1]` and `seasonal_care`; seifrizii frost in `temperature.summary[0]` and `seasonal_care`, and `approach[2]`; cyrtomium `pruning[1]` and `approach[1]`; microsorum `approach[1]`; rhapis's 50 °F line in `seasonal_care`; livistona's "stout trunk" in `growth_habit`, and `seasonal_care`. Residue: livistona `temperature.summary[0]` ("The RHS says to grow it under glass or in containers that spend summer outdoors") still repeats `container_and_drainage[0]` ("The RHS says it can be grown in containers that spend the summer outdoors"). See N7. |

### davallia-fejeensis

| Id | Verdict | Evidence |
|---|---|---|
| DF1 | verified fixed | `health.pests[1].action` cites umd-mealybugs and umd-scale and ends with the fern warning (see the fern spray table). |
| DF2 | verified fixed | `diseases[0].likely_causes[0]` (mbg) "botrytis and aerial blights may occur" and `[1]` (umd-botrytis) the conditions, both single-source. |
| DF3 | verified fixed | `soil[2]`: "equal parts of leaf mould, moss, bark, charcoal, pine needles and sharp sand". RHS: "equal parts of coarse leaf mould or similar, sustainably sourced moss, bark, sharp sand, charcoal and pine needles". |

### cyrtomium-falcatum

| Id | Verdict | Evidence |
|---|---|---|
| CF1 | verified fixed | `health.pests[1].action` cites umd-mealybugs and umd-scale and carries the warning. |
| CF2 | verified fixed | `taxonomy.synonyms` holds Polystichum falcatum, Aspidium falcatum and Phanerophlebia falcata. "Cyrtomium falcatum (L.f.) Copel" and the unused gbif-syn source are gone. |
| CF3 | verified fixed | `growth_habit[1]` [ncsu, mbg] "escaped cultivation and naturalised in parts of the south-eastern United States", and `growth_habit[2]` [mbg] "wind carries the spores easily". MBG: "Spores are easily carried by wind, and species plants have escaped gardens and naturalized". |
| CF4 | verified fixed | `leaves[2]` is `confirmed` [ncsu, mbg, rhs] for 30–75 cm fronds, and the leaves conflict is gone. NC State: "fronds that grow to 2' long"; MBG "1-2.5' long"; RHS "fronds to 70cm long". |

### microsorum-musifolium

| Id | Verdict | Evidence |
|---|---|---|
| MM1 | verified fixed | `health.pests[0].action` cites umd-mealybugs and umd-scale and carries the warning. |
| MM2 | verified fixed | The disease is named "Leaf spot". `likely_causes` (ncsu): "fungal or bacterial infections can cause leaf spot". NC State: "Fungal or bacterial infections can lead to leaf spot". The signs say "UMD's general description of fungal leaf spots". |
| MM3 | **fix wrong** | `ideal_c` was changed from [16, 24] to [21, 27]. conflicts[5] now says "ideal_c is UMD's general 21 to 27 C day range, in place of NC State's preferred 16 to 24 C". NC State's species page gives a range: "temperatures between 60 to 75 degrees Fahrenheit". Under the ruling added in the same commit, that page sets `ideal_c`. The first check also called the species range "the better-supported choice". See N1. |

### phoenix-roebelenii

| Id | Verdict | Evidence |
|---|---|---|
| PR1 | verified fixed | gbif-match is cited, and the fetched page gives `"usageKey":5293153,"scientificName":"Phoenix roebelenii O'Brien" ... "confidence":92 ... "matchType":"FUZZY"`. "WFO's matching service lists roebelenii among its candidates" is accurate: WFO returns `"match": null`, with Phoenix robusta first and Phoenix roebelenii second. `research_confidence.reason` still says the name "is not in WFO or GBIF" (N11). |
| PR2 | verified fixed | `soil[0]` is `confirmed` [ncsu, rhs]. NC State: "moist, well-drained potting mix"; RHS "Moist but well–drained". |

### chamaedorea-elegans

| Id | Verdict | Evidence |
|---|---|---|
| CE1 | verified fixed | `flowers[1]` [ncsu, mbg, rhs] "Black fruit may appear". NC State: "Round, fleshy black fruit may occasionally appear"; MBG "Black fruit is attractive when it appears"; RHS colour table "Autumn Yellow Green Black" (columns Stem, Flower, Foliage, Fruit). |
| CE2 | verified fixed | `pruning[0]` [mbg, rhs] "No routine pruning is needed", and `pruning[1]` [mbg] whole fronds only. MBG: "Do not prune unless removing an entire frond or stem"; RHS "No pruning required". |

### chamaedorea-seifrizii

| Id | Verdict | Evidence |
|---|---|---|
| CS1 | verified fixed | `flowers[1]` [ncsu]: "Male and female flowers grow on different plants." `flowers[2]` [mbg]: separate inflorescences. "Dioecious" is gone. `flowers[0]` [ncsu, mbg, rhs] "Small yellow flowers". NC State: "Flowers are golden yellow"; MBG: "Bloom Description: Yellow ... Flower: Insignificant"; RHS: "panicles of small yellow flowers". |
| CS2 | verified fixed | `hardiness[1]` (ncsu, zones 10a–12b) and `[2]` (mbg, zones 10–11) are separate single-source claims. |
| CS3 | verified fixed | The summary ends "topped by pinnate fronds". |
| CS4 | verified fixed | The good-luck text and the aspca-snake-plant and aspca-good-luck-plant sources are removed. |
| CS5 | verified fixed | `mature_size_indoors` gives "a maximum height of 1.5 to 2.5 m" (RHS "Max Height 1.5-2.5 metres"). `leaves[1]` adds "5 to 15 lance-shaped leaflets per side" (NC State "5-15 lanceolate pinnae per side"). The RHS description says "to 2m in height", so the page contradicts its own table. Optional: record that. |

### chrysalidocarpus-lutescens

| Id | Verdict | Evidence |
|---|---|---|
| CL1 | verified fixed | `mature_size_indoors[0]` is `unknown` ("No cited page gives an indoor height"). `stems_and_roots[1]` (ncsu): "2 to 3 inches (5 to 8 cm) across if grown outdoors, and smaller as a houseplant". NC State: "2-3 inches in diameter if grown outdoors. Smaller as a house plant." |

### howea-forsteriana

| Id | Verdict | Evidence |
|---|---|---|
| HF1 | **fix partial** | `light[0]` (conflicting) now gives NC State's "can adapt to sunny locations" and "full sun tolerant", and conflicts[3] records both views. But `light[1]` is now "The RHS says to protect it from the sun", marked `single-source`. NC State, which the record cites, contradicts it, so under README rule 3 it is not single-source. It also repeats the RHS half of `light[0]`. The first check's wording ("make it single-source (rhs)") invited this. See N3. |
| HF2 | **fix partial** | `native_range` is `confirmed` [ncsu, rhs] "Endemic to Lord Howe Island, Australia". NC State: "Kentia palm is endemic to Lord Howe Island, Australia". conflicts[2] stays, with the resolution "No publisher disagrees". It now points at a `confirmed` claim (N4). kew-wcvp is no longer cited by any claim, only by that entry. |

### rhapis-excelsa

| Id | Verdict | Evidence |
|---|---|---|
| RE1 | verified fixed | `propagation[0].how` (ncsu): "propagated by dividing the rhizome". MBG's "Spreads by rhizome offshoots" is in `growth_habit[0]`. |
| RE2 | **fix partial** | The segment conflict is gone. `leaves[1]` is `confirmed` [ncsu, mbg]: "about 3 to 10 segments (NC State, usually 5 to 7; MBG 5 to 8), on leaf stalks up to 18 inches (45 cm) long". The leaf-stalk length is MBG's alone ("Leaf stalks to 18” long"). NC State gives "petiole at least as long as blade". So the fix made a new bundled `confirmed` claim (N6). |
| RE3 | verified fixed | `growth_habit[2]` [ncsu, rhs] slow-growing: NC State "Growth Rate: Slow"; RHS "A small, slow-growing evergreen palm". `approach[1]` [ncsu, mbg] drought: MBG "Established plants have some drought tolerance"; NC State tag "drought tolerant". |

### livistona-chinensis

No record-specific id. On its shared items: R4 and R5 are verified, and R8 is partial (N7).

## Names

Ids, authorship, rank, group, family, WFO ids and GBIF keys are unchanged and agree with `catalogue.json` and
`tools/name-decisions.tsv` (chrysalidocarpus follows the Dypsis ruling). The only synonym change is CF2. No synonym is
another catalogue species' accepted name.

## Temperatures and the `ideal_c` ruling

`minimum_c` is 16 in all ten, and that is right. It is the highest minimum any cited page gives:

- UMD: "foliage indoor plants grow best between 70° and 80°F during the day and from 60° to 68°F at night";
- MBG for areca: "Houseplants dislike temperatures that drop below 60 degrees F";
- NC State's microsorum range starts at 60 °F.

Each of these is 16 °C after rounding.

Every NC State, MBG and RHS page cited was searched for a temperature range for the plant itself (degrees, °F, °C,
"temperat", "warm", "cool"):

| Record | `ideal_c` | What the plant's own pages give | Complies? |
|---|---|---|---|
| microsorum-musifolium | 21–27 | NC State: "temperatures between 60 to 75 degrees Fahrenheit" (16–24 °C), a range | **No (N1)** |
| rhapis-excelsa | 21–27 | MBG: "Plants thrive in 70°F temperatures in summer but prefer somewhat cooler temperatures (above 55°F) in winter": one figure and a floor, not a range | yes; 70 °F is UMD's low end |
| davallia-fejeensis | 21–27 | NC State: "temperatures above 55 degrees Fahrenheit": a floor only | yes |
| chrysalidocarpus-lutescens | 21–27 | MBG "below 60 degrees F" (floor); NC State "a warm to average room" (no figure) | yes |
| howea-forsteriana | 21–27 | NC State: "temperatures that are comfortable for people" (no figure) | yes |
| chamaedorea-elegans | 21–27 | MBG: "controlled temperatures" (no figure) | yes |
| chamaedorea-seifrizii, cyrtomium-falcatum, phoenix-roebelenii, livistona-chinensis | 21–27 | No range; the only figures are hardiness zones, RHS codes and seed-sowing temperatures | yes |

Only microsorum breaks the ruling.

## Fields that were sourced at d469448 and are now `unknown`

| Record and field | Fact removed | Where it went | Was removing it right? |
|---|---|---|---|
| chamaedorea-elegans `care.seasonal_care` | MBG "reduce watering and stop fertilising in winter" | `care.watering.seasonal_adjustment` [mbg, rhs] "Water less in winter" and `care.fertilising[0]` [ncsu, mbg] "Feed in the growing season and not in winter". MBG: "Reduce water applications and stop fertilization in winter." | Yes. The fact is kept in full, and R8 asked for the duplicate to go. The `unknown` text speaks of winter only. MBG also gives summer advice no field holds: "Protect indoor plants from full sun and dry air (especially if moving containers outside for summer)". That could fill `seasonal_care` (N7). |
| chamaedorea-seifrizii `care.seasonal_care` | MBG frost damages fronds, so container plants spend winter inside or in a heated greenhouse | Frost damage: `health.disorders[0].signs` (mbg). Overwintering: `growing_conditions.container_and_drainage[0]` (mbg), "large containers work in colder climates if the plant spends winter inside or in a heated greenhouse". MBG: "Can also be grown in colder climates in large containers and overwintered indoors or in a heated greenhouse"; "fronds can be damaged by frost". | The facts are kept, but this is a weak choice. Overwintering indoors is seasonal care, and the copy that should have stayed is `seasonal_care`, not the container slot (N7). |
| davallia-fejeensis `care.seasonal_care` | NC State: cannot take cold, so a houseplant below zone 10 | `growing_conditions.temperature.summary[0]` (ncsu), "calls it intolerant of cold, so it is a houseplant below USDA zone 10". NC State: "This fern is intolerant of cold weather; therefore, it is grown as a houseplant in hardiness zones below 10." | Yes. It is a temperature fact, and it was a true duplicate. |
| livistona-chinensis `care.seasonal_care` | RHS: containers that spend summer outdoors, with less water in winter | `container_and_drainage[0]` and `temperature.summary[0]` (both rhs, the same fact twice), and `care.watering.seasonal_adjustment` (rhs). RHS: "Under glass or in containers for summering outdoors ... Water freely in the growing season and more sparingly in the winter." | The facts are kept, but this is a weak choice. Summering outdoors is seasonal care, and a duplicate remains (R8 residue, N7). |
| chrysalidocarpus-lutescens `identification.mature_size_indoors[0]` | "houseplant stems are smaller than the 10 to 30 ft" | The stem fact is now in `stems_and_roots[1]`, and the 10–30 ft is now `mature_size_indoors[1]` (ncsu). | Yes (CL1). |

## New findings

**N1. Important. microsorum-musifolium `ideal_c` breaks the ruling "Which page sets `ideal_c`" (MM3 fix wrong).**
- Path: `growing_conditions.temperature.ideal_c` is [21, 27], and conflicts[5].resolution says "ideal_c is UMD's
  general 21 to 27 C day range, in place of NC State's preferred 16 to 24 C".
- NC State's crocodile fern page: "It thrives in environments with high humidity and temperatures between 60 to 75
  degrees Fahrenheit". 60–75 °F is 15.6–23.9 °C, which rounds to 16–24 °C.
- The ruling: "`ideal_c` comes from the plant's own page when one gives a range ... UMD's general day range fills
  `ideal_c` only when no page about this plant gives one."
- No other record breaks the ruling (see the temperature table).
- Fix:
  - Set `ideal_c` to [16, 24].
  - Rewrite conflicts[5].resolution: `ideal_c` is NC State's 16–24 °C species range; UMD's general 21–27 °C day range
    is recorded in `temperature.summary[2]`; `minimum_c` stays 16.
  - Correct the REPORT's MM3 line.

**N2. Important. davallia-fejeensis cites an ASPCA page that returns 404.**
- Source `aspca-horsehead`, cited in `conflicts[0].sources`, has the URL
  `https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/horsehead`. The fetch returned
  `STATUS 404`.
- `aspca_lookup.py "lacy"` gives the real page:
  `https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/horsehead-philodendron`. It says
  "Additional Common Names: Horsehead Philodendron, Lacy Tree Philodendron, Selloum, Violin Philodendron, and Fiddle
  Leaf Philodendron ... Scientific Name: Philodendron bipennifolium ... Toxicity: Toxic to Dogs, Toxic to Cats".
- RESEARCHER.md says to cite only pages you fetched and read, and never a page that refused you. The REPORT says the
  entry is "cited".
- Fix:
  - Change the URL to the horsehead-philodendron page.
  - Give the title its scientific name ("Horsehead Philodendron (Philodendron bipennifolium; also lists Lacy Tree
    Philodendron)").
  - Add "(Philodendron bipennifolium)" to the conflicts[0] sentence.

**N3. Important. howea-forsteriana `growing_conditions.light[1]` has the wrong basis (HF1 residue).**
- The claim is "The RHS says to protect it from the sun.", marked `single-source`.
- NC State, cited in the same record, says the opposite: "it can adapt to sunny locations", with the tag "full sun
  tolerant". README rule 3: `single-source` means "no other source used contradicts it".
- The fact is also already in `light[0]` (conflicting): "the RHS says bright light with protection from the sun".
- Fix: delete `light[1]`, since `light[0]` and conflicts[3] carry it. Alternatively, mark it `conflicting` and end it
  "See conflicts".

**N4. Important. Conflicts entries point at claims that are not `conflicting`.**
- chamaedorea-elegans conflicts[9] (`growing_conditions.humidity`) records a real disagreement. NC State says it
  thrives in "dry air" with "low to medium humidity levels"; MBG says "Protect indoor plants from full sun and dry
  air". Yet `humidity[0]` (ncsu) and `humidity[1]` (mbg) are both `single-source`. This was missed by the first check
  and breaks the batch-3 lesson.
- davallia conflicts[6] (`identification.mature_size_indoors`) points at `[0]` (mbg) and `[1]` (rhs), which are both
  `single-source`. This is the same defect as batch 9's pteris N5, and it was also missed by the first check.
- Minor, same check: howea conflicts[2] (`identification.native_range`) now points at a `confirmed` claim, and its own
  resolution says "No publisher disagrees". This is new in this round (HF2).
- Fix:
  - elegans: mark `humidity[0]` and `[1]` `conflicting`, ending "See conflicts".
  - davallia: mark both size claims `conflicting`, as cyrtomium and microsorum do. If the overlapping ranges are not
    a real disagreement (as CF4 ruled for cyrtomium's fronds), drop the entry instead.
  - howea: drop conflicts[2]. Keep Kew's label as its own claim, for example a kew-wcvp `single-source` claim in
    `native_range` saying Kew files the native row under its region "Norfolk Is." (TDWG NFK).

**N5. Minor. Word clashes are still unrecorded (R3 residue and gaps missed by the first check).** Each was found with
`aspca_lookup.py` on single words. Toxic ones are listed first.
- Words the record's note already discusses, but incompletely:
  - chrysalidocarpus "feather" (in "Golden feather palm") also returns the toxic Asparagus densiflorus entries
    (Emerald Feather, Asparagus Fern, Plumosa Fern, Lace Fern, Sprengeri Fern, Shatavari, Racemose asparagus; toxic to
    dogs and cats, horses on most), and Feather Geranium and Jerusalem Oak (Ambrosia mexicana, toxic to dogs and cats).
    This is the R3 residue.
  - livistona "Chinese": the note says "'Chinese' matches the TOXIC Chinese Evergreen". It also returns Jade Plant
    ("Chinese rubber plant"; Crassula argentea, toxic to dogs, cats and horses) and Chinese Jade, Silver Jade Plant
    and Silver Dollar (Crassula arborescens, toxic).
  - rhapis "peace": Peace Begonia (Begonia rex 'Peace', toxic to dogs, cats and horses) is missing. The Mauna Loa
    Peace Lily entry (Spathiphyllum) adds horses, which the note's "toxic to dogs and cats" leaves out.
  - howea "paradise": the ASPCA's Poinciana entry (Caesalpinia gilliessi; other names include Bird of Paradise) is
    toxic to dogs, cats and horses. The note gives Bird of Paradise as dogs and cats only.
  - elegans "good luck": Baby Doll Ti Plant ("Good-Luck Plant"; Cordyline terminalis, toxic to dogs, cats and horses)
    is missing.
  - elegans "fish tail": the non-toxic Fish Tail Fern and Aspidium falcatum entries (Cyrtomium falcatum, a catalogue
    species) are not mentioned. cyrtomium now has the matching note.
- Distinctive words with no note:
  - chrysalidocarpus "Madagascar": Madagascar Dragon Tree (Dracaena marginata, toxic to dogs, cats and horses). The
    sentence "No ASPCA entry matches 'Madagascar palm'" should say so.
  - davallia "ball": Bead Tree, Chinaberry Tree, Pride-of-India and Texas Umbrella Tree, all listing "China Ball Tree"
    (Melia azedarach, toxic to dogs, cats and horses).
  - davallia "foot": Mayapple, American Mandrake, Indian Apple and Umbrella Leaf, all listing "Duck's Foot"
    (Podophyllum peltatum, toxic to all three). Also "Elephant-foot Tree" (Beaucarnea recurvata, non-toxic, a
    catalogue species).
  - rhapis "lady": Lady-of-the-night, Brunfelsia and related entries (Brunfelsia, toxic to all three), and Naked Lady
    and Amaryllis (Amaryllis spp., toxic to all three).
  - rhapis "ground": Ground Apple, Chamomile, Garden Chamomile and Roman Chamomile (Anthemis nobilis, toxic to all
    three).
  - elegans "mountain" (in "Dwarf mountain palm"): Laurel, Mountain Laurel and Sheepkill (Kalmia latifolia, toxic).
  - elegans "tail": Foxtail (Acalypha hispida) and the Tail Flower entries (Anthurium scherzeranum), all toxic.
  - livistona "fountain": Fairy Fountain (Celosia cristata, non-toxic).
- Generic qualifiers that need a coordinator ruling:
  - "Japanese" (cyrtomium, rhapis): Japanese Yew (Taxus, toxic to all three) and Japanese Show Lily (Lilium
    speciosum, toxic to cats).
  - "dwarf" (phoenix, elegans): Dwarf Poinciana (toxic).
  - "golden" and "yellow" (chrysalidocarpus): Golden Pothos and Yellow Oleander (toxic).
  - "leaf" (howea "Thatch-leaf palm"): many toxic aroids.
  - The batch-10 lesson says every word, but the first check and this one treated colour, size and nationality words
    differently from plant-name words.
- Fix:
  - Add each toxic distinctive-word clash to the record's safety.aspca note, toxic ones first, citing one ASPCA page
    per plant.
  - Reword the "no match" and "'Chinese' matches" sentences so they don't imply the list is complete.
  - Ask the coordinator whether generic qualifiers must be recorded too.

**N6. Minor. Bundled one-publisher facts in `confirmed` claims, and one weak citation.**
- rhapis `identification.leaves[1]` [ncsu, mbg]: the 18-inch leaf stalks are MBG's only. This was introduced by the
  RE2 fix.
- cyrtomium `health.disorders[0].action` [ncsu, rhs]: "the RHS says to do it in spring" is RHS-only ("frost-damaged
  fronds can be removed in spring"). The first check missed it, and the R8 fix kept this copy.
- elegans `care.fertilising[1]` [mbg, rhs]: "the RHS says a balanced liquid fertiliser" is RHS-only. Missed by the
  first check.
- davallia `care.watering.approach[0]` [ncsu, mbg, rhs] "Keep the mix moist but well drained": the MBG page says only
  "Water: Medium" and "Water regularly in growing season". NC State ("keep the potting mixture moist", "Good Drainage")
  and the RHS ("Moist but well–drained") carry the claim without MBG.
- Fix:
  - Split each one-publisher part into its own `single-source` claim.
  - Drop mbg from the davallia claim; it stays `confirmed` on ncsu and rhs.

**N7. Minor. Seasonal care and the R8 residue in livistona and seifrizii.**
- livistona `temperature.summary[0]` and `container_and_drainage[0]` give the same RHS fact (containers summering
  outdoors), and `care.seasonal_care` is `unknown`.
- seifrizii: MBG's overwintering advice sits in `container_and_drainage[0]`, and `seasonal_care` is `unknown`.
- elegans: MBG's "especially if moving containers outside for summer" is in no field.
- Fix:
  - livistona: keep one claim, in `care.seasonal_care` ("the RHS says it can spend summer outdoors in a container"),
    and drop the other copy.
  - seifrizii: move the overwintering advice to `seasonal_care`, and leave containers with "grows in large
    containers".
  - elegans: optionally add MBG's summer line to `seasonal_care`.
  - In every case, word the `unknown` texts to match what remains.

**N8. Minor. The fern warning is firmer than UMD's wording.**
- All six fern scale and mealybug actions say horticultural oil "is tolerated". UMD says it "can be tolerated if plants
  are kept shaded while the spray dries".
- Fix: write "can be tolerated" in all six.

**N9. Minor. chrysalidocarpus `growing_conditions.light[1]` adds a premise.**
- It says MBG warns that "unfiltered midday sun inside can burn the leaves". MBG says: "Direct full sun indoors may
  scorch the foliage." "Unfiltered" and "midday" are not on the page. This was missed by the first check.
- Fix: "direct full sun indoors may scorch the leaves".

**N10. Minor. A fact was dropped and two facts are repeated in the R2 splits.**
- howea: `leaves[0]` is now "Dark green pinnate fronds". It lost NC State's leaf-texture attribute "Leathery" and the
  RHS's "pinnately divided into several narrow segments".
- howea: "arching" is now in both `growth_habit[1]` and `leaves[1]` (both ncsu).
- phoenix: the spines are in both `leaves[1]` ("lowest leaflets are modified into sharp spines") and `leaves[2]` ("the
  lowest reduced to spines"), both ncsu.
- Fix: restore "leathery" (ncsu) and "narrow segments" (rhs) as their own claims, and keep one copy of each repeated
  fact.

**N11. Minor. Stale `research_confidence.reason`.**
- chrysalidocarpus, howea and rhapis say pruning "is not described". RHS pruning is now recorded.
- cyrtomium lists a "frond length" conflict, which CF4 removed.
- rhapis lists "leaf ... details" among the conflicts, which RE2 removed.
- phoenix says the ASPCA spelling "is not in WFO or GBIF", which PR1 corrected (GBIF resolves it at confidence 92). It
  calls light "mostly single-source", but light is now `confirmed` plus a light conflict, and it omits the light and
  temperature conflicts.
- Fix: reword each reason to match the record.

**N12. Minor. REPORT.md is stale, and "Fix round 1" claims things that are not so.**
- The only per-plant table is the pre-fix one, wrong in all ten rows (see Tool results). It also has no conflicts or
  sources columns.
- "Conflicts recorded" still lists cyrtomium leaves and rhapis leaves. It omits the new temperature conflicts (six
  palms), the light conflicts for phoenix and howea, and elegans humidity.
- "Anything odd" still says "Phoenix robellinii ... is not a name in WFO or GBIF". It says the fern warning "sits
  inside the scale action claim of all three ferns" (it is now in the mealybug actions too). It gives `ideal_c` as
  UMD's 21–27 for all ten.
- Fix round 1 says:
  - davallia's Horsehead entry is "cited": the URL is a 404 (N2);
  - MM3 "ideal_c now 21 to 27 (UMD day range)": this breaks the ruling the same commit added (N1);
  - chrysalidocarpus "fixed the 'no match' sentence": the Madagascar sentence still stands (N5);
  - livistona "R8 duplicates removed (... seasonal care)": one duplicate remains (N7).
- Fix: replace the table with current counts plus conflicts, sources and confidence columns. Update the conflicts list
  and the "Anything odd" notes, and correct the four statements.

## What still needs fixing, by record

- chamaedorea-elegans: N4 (humidity), N5 (good luck, fish tail, mountain, tail), N6 (fertilising), N7 (optional).
- chamaedorea-seifrizii: N7.
- chrysalidocarpus-lutescens: R3/N5 (feather, Madagascar), N9, N11.
- cyrtomium-falcatum: N6 (frost action), N11.
- davallia-fejeensis: N2, N4 (size), N5 (ball, foot), N6 (approach mbg), N8.
- howea-forsteriana: N3 (HF1), N4 (HF2), N5 (paradise horses), N10, N11.
- livistona-chinensis: N5 (Chinese, fountain), N7 (R8).
- microsorum-musifolium: N1 (MM3), N8.
- phoenix-roebelenii: N10, N11.
- rhapis-excelsa: N5 (peace, lady, ground), N6 (RE2), N11.
- cyrtomium, davallia and microsorum: N8 (wording only; the fern warning itself is present everywhere).
- REPORT.md: N12.
- Coordinator: a ruling on generic qualifier words in name clashes (N5).
