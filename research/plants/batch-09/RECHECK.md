# Batch 09: re-check after fix round 1

Checked 2026-12-05 by an independent read-only fact-checker. No record, REPORT.md or VERIFICATION.md was edited, and
nothing was committed. Pages were fetched with `tools/fetch_text.py --refresh` (ASPCA names also through
`tools/aspca_lookup.py`); `RESEARCH_CACHE` was left unset and TLS verification and proxy settings were left alone. The
"Fix round 1" section of REPORT.md was treated as unverified. Each record was compared claim by claim with its
checkpoint version (`git show fb660cd:research/plants/batch-09/<id>.json`). Contrary to the REPORT's closing note, the
folder is a git repository: fix round 1 is commit c3389e2.

## Tool results

- `python3 -I tools/validate.py batch-09/*.json`: `10/10 records valid`
- `python3 -I tools/copycheck.py batch-09/*.json`: `0 copied run(s) of 10+ words`
- `python3 -I tools/copycheck.py --n 7 batch-09/*.json`: `0 copied run(s) of 7+ words`

A script then checked the structure of every claim (UMD pages count as one publisher):

- No `confirmed` claim has fewer than two publishers.
- No `single-source` claim has more than one publisher.
- No `unknown` claim has sources, and no `estimated` claim lacks reasoning.
- Every `conflicting` claim has a conflicts entry at its path.
- Every source id is defined and used.
- Two conflicts entries point at claims that are not `conflicting`: pteris `identification.mature_size_indoors` and
  cyperus `care.watering.check_before_watering` (N5). Entries on non-claim fields (`safety.aspca`, `minimum_c`,
  `taxonomy.family`, `taxonomy.synonyms`) follow the usual convention.
- No record contains a watering schedule.

REPORT.md's latest table (in "Fix round 1") was recounted from the JSON. All ten rows match (c/s/x/e/u):

| Record | c | s | x | e | u |
|---|---|---|---|---|---|
| adiantum | 11 | 59 | 3 | 1 | 8 |
| densiflorus | 13 | 58 | 1 | 1 | 11 |
| setaceus | 19 | 62 | 4 | 1 | 9 |
| asplenium | 15 | 52 | 4 | 0 | 13 |
| cyperus | 12 | 49 | 3 | 0 | 6 |
| nephrolepis | 7 | 76 | 5 | 0 | 15 |
| phlebodium | 2 | 34 | 5 | 0 | 14 |
| platycerium | 9 | 56 | 2 | 0 | 10 |
| pteris | 4 | 38 | 5 | 0 | 16 |
| selaginella | 8 | 44 | 2 | 2 | 6 |

The older table near the top is wrong in every row, and the stale table matters (N17):

- The latest table has no conflicts, sources or confidence columns, so the old table is still the only place those
  appear.
- Its conflicts column is now wrong for six records. Current counts: adiantum 6, densiflorus 3, setaceus 7,
  asplenium 6 (table 4), cyperus 7 (6), nephrolepis 8 (5), phlebodium 5 (4), platycerium 5 (3), pteris 6 (4) and
  selaginella 4.
- The "Per plant" notes and "Concerns" below the table still say, among other things, that no Cyperus care claim is
  `confirmed`.

## What was fetched

All 149 URLs cited in the ten records were fetched fresh and returned 200, and the pages a fix touched were read. That
covers the four UMD pages behind R1–R4, every NC State, MBG and RHS page with an added or changed claim, the Kew rows
for nephrolepis, WFO for P. alcicorne and C. involucratus, and every ASPCA entry the records cite, including the new
ones: Fern Palm, Cycads, Cliff Brake, Paddys Wig, Moss Rose, Rock Moss, Mother-in-Law's Tongue, Umbrella Leaf, Texas
Umbrella Tree, Dwarf Whitman Fern, Celosia Plumosa, Western Sword, Giant Holly Fern, Dallas Fern, Verona Fern, Whitman
Fern, Areca Palm, Foxtail and Fluffy Ruffles.

`aspca_lookup.py` was run on 184 names:

- every scientific name, synonym, common name and cultivar name in the ten records, with any parenthetical split off;
- the new clash names, including "Fern Palm", "Cycads", "Cliff Brake", "Paddys Wig" and "dwarf papyrus grass";
- "papyrus", "Cyperus involucratus", "umbrella", "plumosa", "lace fern", "Verona", "Whitman", "Foxtail",
  "Mother-in-Law", "bird's nest", "brake", "ribbon", "palm fern", "Irish moss", "Japanese moss", "antelope", "elk",
  "roseate", "Pacific" and the genus names.

"Antelope ears", "Australian elk's horn fern", "Common stag's horn fern", "Roseate maidenhair fern" and "Dwarf papyrus
grass" return nothing.

## Verdict counts

45 ids: R1 to R10, AS1 to AS7, AD1, NE1 to NE5, PC1 to PC3, CA1 to CA4, AR1 to AR4, AN1 to AN2, PA1 to PA3 and PB1 to
PB6.

- **38 verified fixed.**
- **6 fix partial:** R3, R6, R8, AS3, NE2 and PA1.
- **1 not fixed:** NE5.
- **0 fix wrong.**

New findings: **1 Critical (N1), 4 Important (N2 to N5), 13 Minor (N6 to N18).**

No pet-toxicity value (dogs, cats, horses), `listed`, `match` or `listed_as` scientific name is wrong in any record.
N1 is care advice that could kill a fern.

## Pet safety (first priority)

All ten ASPCA blocks were re-checked against rule 5 and this batch's rulings:

- No dog, cat or horse value changed in fix round 1.
- No non-toxic value is carried over from a genus, related-species or other-plant entry.
- asparagus-setaceus is toxic only through the A. densiflorus entries (related-species). Each of its seven
  `listed_as` entries now says so, with the right ASPCA scientific name:
  - "Emerald Feather (listed as Asparagus densiflorus, a different species)";
  - the other six "(listed as Asparagus densiflorus cv sprengeri, a different species)", matching the fetched pages.

New or changed clash entries, each checked against its fetched ASPCA page:

| Collision | Record | ASPCA page says | Verdict |
|---|---|---|---|
| Fern Palm, Cycads ("palm fern" in "cabbage palm fern") | phlebodium conflicts[0] | Fern Palm "Scientific Name: Zamia spp. ... Toxic to Dogs, Toxic to Cats, Toxic to Horses ... Cycasin, B-methylamino-l-alanine"; Cycads "Cycas and Zamia species" | verified; placed after the non-toxic Davallia entries (N6) |
| Cliff Brake | pteris conflicts[0] | "Pellaea rotundifolia", non-toxic to all three (lookup) | verified |
| Paddys Wig (Irish moss, Japanese moss) | selaginella conflicts[3] | "Japanese moss ... Irish Moss ... Soleirolia soleirolii", non-toxic to all three | verified |
| Moss Rose, Rock Moss (now cited) | selaginella conflicts[3] | "Portulaca oleracea ... Toxic to Dogs, Toxic to Cats, Toxic to Horses ... Soluble calcium oxalates" | verified |
| Mother-in-Law's Tongue | asplenium conflicts[0] | "Sansevieria trifasciata ... Toxic to Dogs, Toxic to Cats ... Saponins" | verified |
| Umbrella Leaf, Texas Umbrella Tree | cyperus conflicts[6] | "Podophyllum peltatum ... Toxic to Dogs, Toxic to Cats, Toxic to Horses"; "Melia azedarach ... Toxic to Dogs, Toxic to Cats, Toxic to Horses" | verified; placed after the non-toxic Eriogonum (N6) |
| Dwarf Whitman Fern, Celosia Plumosa ("plumosa") | setaceus conflicts[1]; densiflorus conflicts[0] | "Nephrolepsis cordifolia plumosa"; "Celosia plumosa"; both non-toxic | verified in setaceus; densiflorus then calls every named entry toxic (N4) |
| Western Sword, Giant Holly Fern; Dallas, Verona, Whitman Fern; Areca Palm | nephrolepis conflicts[0] | "Ploystichum munitum"; "Nephrolepis biserrata"; "Dypsis lutescens"; all non-toxic | verified |
| Foxtail | nephrolepis conflicts[0] | "Acalypha hispida ... Toxic to Dogs, Toxic to Cats, Toxic to Horses ... Diterpene esters" | added, but the sentence still calls the Foxtail name an asparagus plant (NE2, N6) |
| Fluffy Ruffles | nephrolepis safety.aspca | "Nephrolepsis exalta", non-toxic to dogs, cats and horses | verified (NE1) |
| Dwarf papyrus grass | cyperus conflicts[6] | no ASPCA match | verified |

One clash is still missing. "Lace fern", a common name in both asparagus records, also returns the ASPCA's Verona
Lace Fern, Verona Fern and Whitman Fern (Nephrolepis biserrata, non-toxic) (N15).

## Verdicts by original finding

### Recurring findings

| # | Verdict | Evidence |
|---|---|---|
| R1 | verified fixed | All nine UMD overwatering claims now read "the main sign of excess moisture as wilting or yellowing of the lower and inner leaves; if the excess continues, scorch, leaf drop or plant death can follow". UMD: "The primary symptom of excess moisture is wilting or yellowing of lower and inner leaves. If excess water continues, plants may show other drought symptoms, such as scorch, leaf drop, and/ or plant death." No UMD-cited claim contains "soggy" or "smell". |
| R2 | verified fixed (scale only) | Every scale `action` is rebuilt from the scale page alone: the removal tools ("fingernail, toothpick, cotton swab, or soft-bristled toothbrush"), the three insecticide kinds, the fern warning in the same claim ("For ferns it cautions that many ingredients can harm them; horticultural oil is the one that can be tolerated, provided the plants stay shaded until the spray has dried"; UMD: "Ferns are sensitive to many ingredients, though horticultural oil can be tolerated if plants are kept shaded while the spray dries"), and quarantine or discard. No scale claim mentions alcohol. The mealybug claims in the same five fern records still recommend a spray with no warning (N1). |
| R3 | **fix partial** | Fixed: asplenium `leaves[1]` (`confirmed`, ncsu + mbg); platycerium `temperature.summary[0]`/`[1]` split; platycerium `look_alikes[0]` cites mbg, rhs ("Platycerium alcicorne misapplied") and wfo-alcicorne; nephrolepis `container_and_drainage[0]`/`[1]` credited separately. Residue: nephrolepis `humidity[2]` (ncsu) and `humidity[3]` (mbg) are one fact in two claims (NC State "Place near kitchens and bathrooms for higher humidity"; MBG "Locations in or near bathrooms or kitchens may have better humidity"). The finding asked for `confirmed` if the wording matched, and it does (N13). |
| R4 | verified fixed | All seven scale entries give soft-scale signs (`signs[0]`) and fern-scale signs (`signs[1]`, "white flecking or snowy flocking ... yellow spotting"), matching the UMD page. platycerium `pests[3]` is merged into `pests[0]`, with NC State's "Fern Scale Insect" in `likely_causes[1]` (ncsu). |
| R5 | verified fixed | Split: nephrolepis diseases (root rot, ncsu; frond rot, rhs), adiantum `disorders[0].signs[0]`/`[1]`, cyperus `disorders[1].signs[0]`/`[1]`, selaginella `summary[0]` (terrariums, `confirmed`) with dish gardens (ncsu) and bottle gardens (rhs) separate, and setaceus `growth_habit[3]` ("weedy in some places", `confirmed`) with birds (ncsu) separate. |
| R6 | **fix partial** | Removed: densiflorus soil/approach overlap, leaf drop and drooping duplicates; nephrolepis `seasonal_care`; adiantum `pruning[1]`; cyperus pairs merged; phlebodium; platycerium black spot (now `humidity[2]` and `diseases[0]` only), `stems_and_roots[1]` and `pests[3]`; selaginella pruning and repotting. Residue: setaceus `stems_and_roots[3]` ("the large tuberous roots can fill a pot quickly") repeats `repotting[1]` ("the tuberous roots can become pot-bound quickly"), both ncsu. A new repeat came in cyperus (N13). |
| R7 | verified fixed | `health.prevention` is `unknown` in adiantum, cyperus, phlebodium, platycerium and pteris; the "no problems" lines moved to `identification.summary`. In nephrolepis the change went past R7: real NC State advice was dropped (N8). |
| R8 | **fix partial** | Every clash named in R8 is now in a safety.aspca conflict, citing its ASPCA page. "Toxic ones first" is not followed in three records (N6). The densiflorus note now contradicts itself (N4). |
| R9 | verified fixed | Light conflicts added: nephrolepis `light[2]` and conflicts[2] (NC State attributes "Dappled Sunlight", "Deep shade" against "bright, indirect light"); asplenium `light[3]` and conflicts[1] ("Partial Shade (Direct sunlight only part of the day, 2-6 hours)" against "Too much sun may turn it yellow"); adiantum (AR2). |
| R10 | verified fixed | densiflorus and phlebodium overwatering signs hold only UMD's sign. Root/crown rot stays in `health.diseases[0]` in both. |

### asparagus-setaceus

| Id | Verdict | Evidence |
|---|---|---|
| AS1 | verified fixed | See Pet safety; all seven `listed_as` entries say "a different species", with the scientific name each ASPCA page gives. |
| AS2 | verified fixed | conflicts[1] now reads "'Plumosa fern' (NC State) and 'lace fern' (NC State and the RHS)" and "neither NC State nor the RHS gives 'emerald fern'"; NC State lists "Lace Fern, Plumosa Fern". |
| AS3 | **fix partial** | `toxic_principles` is now "Sapogenins." (aspca-shatavari) with no remarks. Three things are wrong: (1) The claim no longer says the principle comes from the Shatavari entry, which is for Asparagus densiflorus, and no other text says so. (2) The Emerald Feather "Toxic Principles: Unknown" remark was dropped instead of moved to the conflict. (3) NC State's own page gives "Poison Toxic Principle: Sapogenins" but is not cited. See N11. |
| AS4 | verified fixed | `safety.people[2]` (ncsu); NC State: "If the berries are ingested, it can cause abdominal pain, vomiting, and diarrhea in humans and pets." |
| AS5 | verified fixed | `stems_and_roots[1]` `confirmed` (ncsu "As the stems mature, they become woody"; MBG "Mature stems become woody over time"). |
| AS6 | verified fixed | `growth_habit[4]` (ncsu): "listed as invasive in Australia, New Zealand, Cuba, and Hawaii. In Florida, it is considered a species of caution". |
| AS7 | verified fixed | `disorders[1].action` is `estimated` with reasoning. |

### asparagus-densiflorus

| Id | Verdict | Evidence |
|---|---|---|
| AD1 | verified fixed | `mature_size_indoors` and conflicts[1] now give MBG's "Height: 2.00 to 3.00 feet" with its "1-3' tall" text, and the RHS Sprengeri page's "to 60cm" against its "Max Height 0.5-1 metres". |

### nephrolepis-exaltata

| Id | Verdict | Evidence |
|---|---|---|
| NE1 | verified fixed | aspca-fluffy-ruffles is cited in `safety.aspca.sources` and `listed_as` ("Fluffy Ruffles (Nephrolepsis exalta)"); the page and lookup give non-toxic to dogs, cats and horses. |
| NE2 | **fix partial** | conflicts[0] adds "(the ASPCA's Foxtail entry is Acalypha hispida, toxic to dogs, cats and horses)" but keeps the sentence it corrects: "the ASPCA's toxic 'fern' entries, such as Asparagus fern and the Foxtail and Plumosa names, are asparagus plants". It now calls Foxtail both an asparagus and Acalypha. The asparagus entries it mentions are not cited. The REPORT's "Foxtail and Plumosa names now point to Acalypha hispida" is wrong for Plumosa (ASPCA Plumosa Fern is "Asparagus densiflorus cv sprengeri"). See N6. |
| NE3 | verified fixed | `stems_and_roots[1]` (ncsu; "Rhizomes are short, suberect, and with slender stolons"); `leaves[2]` `conflicting` (ncsu "2-3 ft long"; RHS "fronds to 2m long"). Frond length is now in two conflicts entries (N9). |
| NE4 | verified fixed | `seasonal_adjustment[0]` `confirmed` "Water less in winter"; `[1]` `conflicting` with conflicts[1] quoting MBG "only a slight reduction" and RHS "Water sparingly in winter". |
| NE5 | **not fixed** | Kew's WCVP row "Hawaii", establishmentMeans empty (native by RESEARCHER.md), is in the fetched distribution list. Neither `identification.native_range` nor conflicts[6] mentions Hawaii; conflicts[6] still says Kew lists "the Americas without a flag". The REPORT says "Hawaii is added to the native range conflict". |

### pteris-cretica

| Id | Verdict | Evidence |
|---|---|---|
| PC1 | verified fixed | `summary[0]`/`[1]` and `leaves[0]`/`[1]` are `conflicting`, with conflicts[1] and [2] (MBG "The fronds are pale green and arching"; RHS "long-stalked erect fronds ... dark green leaflets"). |
| PC2 | verified fixed | `identification.flowers` (mbg): MBG "Bloom Time: Non-flowering". |
| PC3 | verified fixed | Height added (MBG "Height: 1.00 to 2.00 feet"; its "Spread: 1.00 to 2.00 feet" is not, which is minor); `light[0]` `confirmed` "Partial shade to full shade" (MBG "Sun: Part shade to full shade"; RHS "Full shade, Partial shade"). |

### cyperus-alternifolius

| Id | Verdict | Evidence |
|---|---|---|
| CA1 | verified fixed | Merged and `confirmed`, in line with the user's ruling: roots wet (NC State "The roots need to remain wet at all times"; RHS "ample moisture at all times"); tray or standing water (NC State "container on a tray of water ... grow in standing water", RHS "Stand the container in shallow tray of water", MBG "Grows well in both standing water"); division and cut stems (NC State "Division", "Stem Cutting"; RHS "Propagate by division or by inverting a cut stem in water"); no serious problems; self-seeding; frost tender; wet soil. conflicts[0].resolution now follows the ruling and keeps the RHS "misapplied" note in the name conflict. No source is a C. papyrus page. |
| CA2 | verified fixed | From rhs-misapplied: `seasonal_adjustment` "water freely in summer", `humidity[1]` "maintain high humidity", `propagation[2]` "seed at 18 to 21°C in spring in constantly moist seed compost", `pruning[1]` "Cut back dead material in autumn", `common_names` "dwarf papyrus grass". All are on the fetched page. |
| CA3 | verified fixed | `taxonomy.synonyms[0]` "Cyperus involucratus Rottb."; WFO places it at ".../Cyperus/alternifolius/flabelliformis$Cyperus/involucratus", while C. involucratus Poir. sits under C. imbricatus. |
| CA4 | verified fixed | `flowers[0]` `conflicting`, conflicts[1] (NC State "The inflorescence is non-ornamental"; MBG "Flower: Showy"). |

### adiantum-raddianum

| Id | Verdict | Evidence |
|---|---|---|
| AR1 | verified fixed | `pests[0].likely_causes` (ncsu + mbg + rhs) and `pests[1].likely_causes` (ncsu + mbg) are `confirmed`; NC State links "Mealybugs Found on Flowers and Foliage" and "Soft Scale Identification". |
| AR2 | verified fixed | conflicts[3] sets NC State's "Partial Shade (Direct sunlight only part of the day, 2-6 hours)" against MBG's "dislikes direct sun". |
| AR3 | verified fixed | `disorders[0].action` is `estimated` with reasoning. |
| AR4 | verified fixed | "Roseate maidenhair fern" (rhs); RHS "roseate maidenhair fern"; no ASPCA match. |

### asplenium-nidus

| Id | Verdict | Evidence |
|---|---|---|
| AN1 | verified fixed | `humidity[2]` `conflicting`, conflicts[2] (MBG "Fairly high humidity is needed"; RHS "occasionally misting the fronds for moderate humidity"). |
| AN2 | verified fixed | `leaves[2]` `confirmed` (ncsu + mbg; NC State "Fronds can grow to 4-5 feet long and 8 inches wide"; MBG "Mature fronds on outdoor plants grow to as much as 4-5' long with a spread to 8" wide"), `leaves[3]` MBG indoor 1.5 to 2 ft, `leaves[4]` RHS "to 1.5m long". |

### phlebodium-aureum

| Id | Verdict | Evidence |
|---|---|---|
| PA1 | **fix partial** | `light[0]`/`[1]` are `conflicting` with conflicts[3], which quotes NC State and the RHS correctly. Its resolution, "The app should say bright indirect or filtered light", gives advice that neither cited page states (N3). |
| PA2 | verified fixed | conflicts[4]: NC State "Acid (<6.0)" and "acid pH" against RHS "pH Neutral". |
| PA3 | verified fixed | The watering conflict is gone; `approach[0]` and `[1]` are plain single-source claims. |

### platycerium-bifurcatum

| Id | Verdict | Evidence |
|---|---|---|
| PB1 | verified fixed | `propagation[0].how` (rhs, "Sow spores when ripe or detach plantlets"); division `propagation[1]` (ncsu, "Large plants can be divided"). |
| PB2 | verified fixed | Black spot is out of the overwatering signs. |
| PB3 | verified fixed | `approach[1]`: "an occasional soak ... for several minutes ... The page gives no interval"; MBG "Occasionally immerse entire root ball (not the fertile fronds) in water for several minutes and then drain." |
| PB4 | verified fixed | `approach[2]` `conflicting`, conflicts[2] (RHS "Drought Resistance Yes"; MBG "Roots must never be allowed to dry out"; NC State "never letting them dry out completely"). |
| PB5 | verified fixed | `signs_of_underwatering` holds only UMD's signs. |
| PB6 | verified fixed | RHS names added (no ASPCA match), pH conflict[3], MBG fertile fronds "to as much as 3' long". That figure and the RHS 90 cm are now two single-source claims for one fact (N10). |

### selaginella-kraussiana

No record-specific id; its shared items (R5, R6, R8) are verified above.

## Names

Taxonomy ids, authorship, rank, group and family are unchanged from the checkpoint and agree with `catalogue.json`. No
synonym is another catalogue species' accepted name. "Cyperus involucratus Rottb." (CA3) is placed by WFO within C.
alternifolius. NC State lists "Cyperus involucratus" under "Previously known as". The RHS "misapplied" note stays in
conflicts[0].

## Temperatures

No `minimum_c`, `ideal_c` or hardiness value changed in fix round 1, and the values the first check confirmed still
stand: setaceus 13; nephrolepis and asplenium 16 (preferred range); the other seven 16 with `ideal_c` 21 to 27 from
UMD's day and night ranges.

## Fields that were sourced at fb660cd and are now `unknown`

| Record and field | Where the sourced fact went | Verdict |
|---|---|---|
| adiantum `care.seasonal_care` | MBG "May be grown as a houseplant year around, but sometimes benefits from a winter rest" now sits only in `care.watering.seasonal_adjustment[1]` ("it can live indoors year-round, though a rest over winter can help"). MBG does not tie the rest to watering. | Mis-filed. `seasonal_care` should hold it (N7). |
| nephrolepis `care.seasonal_care` | MBG "Frond tips may brown up in winter conditions where humidity is low" is in `health.disorders[0].signs`. NC State's winter watering is in `seasonal_adjustment[0]`/`[1]` and `signs_of_overwatering[0]`. | Kept; the `unknown` text is accurate. |
| asplenium `care.seasonal_care` | MBG winter humidity is in `humidity[1]`; NC State heat and drafts are in `temperature.summary[1]` and `disorders[1].action`. | Kept. |
| nephrolepis `health.diseases[0].action` (root rot) | The old bundled action was dropped. NC State's "In the winter, reduce watering as the plant is dormant and overwatering can lead to root rot" is direct advice. | Weakened (N8). |
| nephrolepis `health.prevention` | Not part of R7. The NC State text it drew on ("Scales or spider mites can be a problem if the air around the plant is too dry" and "Place near kitchens and bathrooms ... or set on a tray of wet pebbles") survives in pieces, but the prevention link is gone. | Weakened (N8). |
| adiantum, cyperus, phlebodium, platycerium, pteris `health.prevention` | The "no problems" lines are in `identification.summary`. | R7 as asked. |

## New findings

**N1. Critical. Spray remedies for ferns have no fern warning (the user's fern-spray ruling).**
- Records and paths: adiantum, asplenium, nephrolepis, platycerium and pteris, each at `health.pests[1].action`
  (umd-mealybugs).
- Each says: "for heavy ones use insecticidal soap or a houseplant spray, repeating as needed".
- The UMD mealybug page says: "For heavy infestations, spray the plants thoroughly with insecticidal soap for indoor
  plants or a registered houseplant spray ... make sure that the plant or pest is on the label".
- The UMD scale page warns: "Ferns are sensitive to many ingredients, though horticultural oil can be tolerated if
  plants are kept shaded while the spray dries."
- RESEARCHER.md says a fern remedy without that warning "could kill it".
- asplenium `health.disorders[0].action` (mbg), "use soaps if a treatment is necessary", is also a spray remedy without
  the warning. MBG itself says "Chemical insecticides will damage plants (use soaps if necessary)".
- Fix: add UMD's fern-sensitivity warning to each of these claims, citing umd-scale beside umd-mealybugs (UMD counts
  once, so the basis stays `single-source`). Also keep UMD's "make sure that the plant or pest is on the label". In
  asplenium, put the warning in the MBG soap claim, or record MBG's soap advice against UMD's warning as a conflict.

**N2. Important. nephrolepis `health.pests[0].likely_causes[2]` names a publisher it does not cite.**
- The claim cites umd-scale only, but its text says "and NC State names fern scale insect as a common problem for this
  plant".
- This breaks the batch-9 lesson "Name only the publishers a claim cites".
- Fix: cut the NC State clause and add a separate claim, "NC State names the fern scale insect among common insect
  problems" (ncsu), as platycerium `likely_causes[1]` does.

**N3. Important. The resolution of phlebodium conflicts[3] gives unsupported light advice.**
- The resolution says "The app should say bright indirect or filtered light".
- NC State says "Ideal growing conditions include partial sun", with attributes Dappled Sunlight, Deep shade and
  Partial Shade. The RHS says "Best grown out of direct sunlight", "Partial shade". Neither says bright, indirect or
  filtered.
- Fix: base the resolution on the cited pages, for example partial shade out of direct sun (RHS) with NC State's
  partial sun reported. Alternatively, mark any app wording as `estimated` general guidance with reasoning. (Fixes
  PA1.)

**N4. Important. asparagus-densiflorus conflicts[0] makes a false statement about pet safety.**
- The note now adds "'Plumosa' also appears in two non-toxic entries ... Dwarf Whitman Fern ... and Celosia Plumosa".
- The very next sentence is unchanged: "All of the entries named in this note are toxic".
- Fix: change it to "All of the asparagus entries named here are toxic; Dwarf Whitman Fern and Celosia Plumosa are
  non-toxic and are different plants." Put the toxic entries first.

**N5. Important. A conflicts entry points at claims that are not `conflicting`.**
- pteris conflicts[5] (`identification.mature_size_indoors`, MBG 18 to 24 in against the RHS table) points at
  `mature_size_indoors[0]` (mbg) and `[1]` (rhs), which are both `single-source`.
- This breaks the batch-3 lesson. The adiantum and nephrolepis size claims, by contrast, are `conflicting`.
- Fix: mark both claims `conflicting`, ending "See conflicts".
- Minor, same check: cyperus conflicts[5] points at `care.watering.check_before_watering`, which is `unknown`. Move
  the UMD-against-plant note into that claim's text, or retarget the entry to `care.watering.approach` and drop it from
  conflicts.

**N6. Minor. The safety.aspca clash notes are out of order or contradict themselves (residue of R8 and NE2).**
- nephrolepis conflicts[0]: the Foxtail sentence contradicts itself (NE2). The note opens with the non-toxic Sword
  Fern entry before reaching "The toxic entries first:". It cites aspca-foxtail but not the asparagus entries it
  mentions.
- cyperus conflicts[6] puts the toxic Umbrella Leaf and Texas Umbrella Tree after the non-toxic Eriogonum.
- phlebodium conflicts[0] puts the toxic Fern Palm and Cycads after the non-toxic Davallia entries. Its sources list
  them first.
- Fix:
  - Reorder each note to toxic first.
  - In nephrolepis, write "the ASPCA's toxic Asparagus Fern and Plumosa Fern entries are Asparagus densiflorus; its
    toxic Foxtail entry is Acalypha hispida", and cite aspca-asparagus-fern and aspca-plumosa-fern.

**N7. Minor. adiantum `care.seasonal_care` is `unknown` while a cited page covers it.**
- MBG's "May be grown as a houseplant year around, but sometimes benefits from a winter rest" is seasonal care. It now
  sits in `care.watering.seasonal_adjustment[1]`, though MBG does not say the rest means less water.
- Fix: move it to `care.seasonal_care` (mbg, single-source) and leave `seasonal_adjustment` with the RHS "Water
  sparingly in winter".

**N8. Minor. nephrolepis root-rot action and prevention are weakened.**
- `health.diseases[0].action` is `unknown`, but NC State says "In the winter, reduce watering as the plant is dormant
  and overwatering can lead to root rot". That is a single-source (ncsu) action.
- `health.prevention` dropped NC State's dry-air advice. NC State: "Scales or spider mites can be a problem if the air
  around the plant is too dry"; "Place near kitchens and bathrooms for higher humidity or set on a tray of wet
  pebbles".
- Fix: restore the root-rot action from NC State. Restore prevention as `estimated` ("keep the air humid to discourage
  scale and mites"), with reasoning citing ncsu.

**N9. Minor. nephrolepis frond length is in two conflicts entries.**
- conflicts[3] (`identification.leaves`) and conflicts[5] (`mature_size_indoors`, its last sentence) both give NC
  State's 2 to 3 ft against the RHS's 2 m.
- Fix: keep it only in conflicts[3].

**N10. Minor. platycerium fertile-frond length is one fact in two claims.**
- `mature_size_indoors[2]` (mbg, "fertile fronds grow to as much as 3 feet (90 cm)") and `[3]` (rhs, "fertile fronds to
  90 cm"). MBG says "to as much as 3' long" and the RHS "fertile fronds to 90cm in length".
- Fix: one `confirmed` claim (mbg + rhs) for fertile fronds to about 90 cm. Keep the RHS height, spread and time to
  maturity as their own rhs claim. Add NC State's "grow up to 4 feet, though are usually only 2 to 3 feet in cultivated
  environments" as an ncsu claim if wanted.

**N11. Minor. asparagus-setaceus `safety.toxic_principles` (AS3 residue).**
- The claim is "Sapogenins." citing aspca-shatavari only. It does not say the entry is for Asparagus densiflorus, and
  the Emerald Feather "Toxic Principles: Unknown" remark is gone rather than moved.
- Fix: "Sapogenins (ASPCA Shatavari entry, which is for Asparagus densiflorus; NC State's poison section also gives
  sapogenins)". Cite ncsu as well and mark it `confirmed`. Move the Emerald Feather "Unknown" remark into the
  safety.aspca conflicts[0] description.

**N12. Minor. asparagus-densiflorus `care.seasonal_care[1]` ends in a broken fragment.**
- The text reads "...appreciates a rest with less water,." because the leaf-drop clause was cut and the comma left.
- Fix: end the sentence after "less water".

**N13. Minor. Repeats and a split fact.**
- cyperus `growing_conditions.container_and_drainage[0]` (ncsu + rhs, "container standing in a tray of water, or in
  standing water") repeats `care.watering.approach[1]` (ncsu + rhs + mbg). This repeat is new in this round.
- setaceus `stems_and_roots[3]` repeats `repotting[1]` (R6 residue).
- nephrolepis `humidity[2]`/`[3]` should be one `confirmed` claim (R3 residue).
- Fix: keep one entry for each fact and cite all its publishers there.

**N14. Minor. Conflicting claims name a publisher they do not cite.**
- adiantum `light[1]` (ncsu) and asplenium `light[3]` (ncsu) compare with "Missouri Botanical Garden", and asplenium
  `humidity[2]` (rhs) compares with "Missouri Botanical Garden's fairly high humidity".
- The conflicts entries cite both, but the claims do not.
- Fix: drop the comparison from the claim text and leave it to the conflicts entry. Alternatively, cite mbg; the basis
  stays `conflicting`.

**N15. Minor. The "lace fern" clash is missing.**
- "Lace fern" is a common name in both asparagus records, and `aspca_lookup.py "Lace fern"` also returns Verona Fern,
  Verona Lace Fern and Whitman Fern (Nephrolepis biserrata, non-toxic to dogs, cats and horses).
- nephrolepis's 'Verona' clash cites Verona Fern but not the Verona Lace Fern entry.
- Fix: add the non-toxic Verona Lace Fern line to the setaceus and densiflorus safety.aspca conflicts, after the toxic
  entries, and cite aspca-verona-lace-fern in nephrolepis.

**N16. Minor. Stale `research_confidence.reason`.**
- cyperus: says "pests, diseases and seasonal watering are not described", but `seasonal_adjustment` now has the RHS
  summer watering. It also uses "coordinator's ruling" (and conflicts[0].resolution says "Following the coordinator's
  ruling"). With watering, soil and container confirmed and the name ruled, consider `medium`, since light is the
  conflicting core claim.
- nephrolepis: says "three entries naming this species"; there are now four, with Fluffy Ruffles.
- phlebodium: names only the size conflict; light and pH are now conflicts.
- pteris: lists "high humidity, scale, native range" as the two-source facts; shade is now `confirmed`, and frond
  colour and habit are a conflict.
- asplenium: names only native range and hardiness; light and humidity are now conflicts.
- Fix: reword each reason to match the record, in plain terms.

**N17. Minor. REPORT.md is stale and claims fixes that were not made.**
- The top per-plant table is wrong in every row (see Tool results). The "Per plant" notes and "Concerns" still say
  Cyperus has no `confirmed` care claim (concern 4: "no care claim is `confirmed` for it").
- Fix round 1 claims these, which are wrong:
  - "Hawaii is added to the native range conflict": it is not (NE5).
  - "Foxtail and Plumosa names now point to Acalypha hispida": Plumosa does not.
  - "this folder is not a git repository": it is.
- The R8 bullet lists "Plumosa and Celosia" among the nephrolepis clashes; they are in the asparagus records.
- Fix: replace the top table with current counts, including the conflicts and sources columns. Update the per-plant
  notes and concerns. Correct the three statements and the R8 bullet.

**N18. Minor. Advice or inference sits in the wrong slot (missed by the first check; not introduced by the fixes).**
- asplenium `signs_of_overwatering[0]` (rhs, "avoid soggy compost") and `signs_of_underwatering[0]` (ncsu, "does not
  tolerate dry conditions") are advice and a habitat remark, not signs. This is the same issue as PB5.
- nephrolepis `health.disorders[0].action` (mbg, "prefers high humidity and may like a tray of wet pebbles") links
  MBG's siting advice to the brown-tips disorder, which MBG does not. This is the same issue as AR3.
- Fix: move the asplenium lines to `care.watering.approach`. Mark the nephrolepis action `estimated` with reasoning.

## What still needs fixing, by record

- adiantum-raddianum: N1, N7, N14.
- asparagus-densiflorus: N4, N12, N15.
- asparagus-setaceus: N11 (AS3), N13 (R6 residue), N15.
- asplenium-nidus: N1 (mealybug action and MBG soap action), N14, N16, N18.
- cyperus-alternifolius: N5 (check_before_watering), N6, N13, N16.
- nephrolepis-exaltata: NE5; N1, N2, N6 (NE2), N8, N9, N13 (R3 residue), N15, N16, N18.
- phlebodium-aureum: N3 (PA1), N6, N16.
- platycerium-bifurcatum: N1, N10.
- pteris-cretica: N1, N5, N16.
- selaginella-kraussiana: nothing.
- REPORT.md: N17.
