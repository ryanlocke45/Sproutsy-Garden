# Batch 09: independent verification

Checked on 2026-12-05 by a read-only fact-checker. No record was edited. Every cited page (131 URLs) was fetched
fresh with `tools/fetch_text.py` (ASPCA pages through `aspca_lookup.py`) and read; all returned 200. Quotes below come
from those fetched texts. `RESEARCH_CACHE` was left unset. REPORT.md was treated as unverified.

How the checks were run:

- Pet safety first. `aspca_lookup.py` was run for every scientific name, synonym, common name and cultivar name in
  the ten records. It was also run for "Asparagus", "plumosa", "foxtail", "emerald", "maidenhair", "Adiantum",
  "Pacific", "rabbit's foot", "rabbit", "hare's foot", "hare", "foot fern", "palm fern", "cabbage", "blue star",
  "polypody", "Phlebodium", "Polypodium", "umbrella", "papyrus", "sedge", "Cyperus", "bird's nest", "Asplenium",
  "Mother-in-Law", "brake", "ribbon", "Pteris", "sword", "feather palm", "Fluffy", "Dallas", "Verona", "Whitman",
  "staghorn", "elkhorn", "elk", "antelope", "Platycerium", "Selaginella", "spike", "spikemoss", "club", "club moss"
  and "moss". Every matching entry was opened, and `listed`, `match`, `listed_as`, dogs, cats and horses were compared
  with README rule 5. Non-toxic was never accepted as carried over from a genus, related-species or other-plant entry;
  toxic was. Name clashes were checked for a conflicts entry, toxic ones first.
- Each record was flattened to `path [basis] [sources]: text`, and every claim was compared with the cited pages:
  NC State (text and attributes), MBG, RHS (every RHS page cited, including the Cyperus "misapplied" page), ASPCA,
  WFO, GBIF, every UMD page, and the Kew (WCVP) rows in GBIF's distribution lists. Every `confirmed` claim was checked
  for two different publishers stating that exact fact (UMD's general pages count as one publisher). Every claim list
  was checked for repeats, bundles, dropped sourced facts, unsupported premises, inferred remedies not marked
  `estimated`, misreadings recorded as conflicts and compatible advice recorded as a conflict.
- cyperus-alternifolius was checked against the user's ruling: a C. involucratus page is about this plant, the RHS
  "misapplied" note belongs in a name conflict, and no fact may come from a C. papyrus page (none does).
- Temperatures: `minimum_c` was recomputed from every cited page under the safety-first rule and the day-and-night
  ruling (UMD day 70–80 °F = 21–27 °C, night 60–68 °F, minimum 16 °C). The °F to °C conversions were redone.
- Names were compared with `catalogue.json` and `tools/name-decisions.tsv` (no batch-09 rows): scientific name, WFO
  id, GBIF key, authorship, group and family. Synonyms were compared with GBIF synonym lists, WFO, NC State
  "Previously known as" and RHS "Synonyms". No synonym in the batch is another catalogue species' accepted name
  (rule 6).
- Every record was searched for a watering schedule ("every", "week", "daily", "days", "interval", "soak").
- `python3 -I tools/validate.py batch-09/*.json`: `10/10 records valid`.
- `python3 -I tools/copycheck.py batch-09/*.json`: `0 copied run(s) of 10+ words`.
- `python3 -I tools/copycheck.py --n 7 batch-09/*.json`: `0 copied run(s) of 7+ words`.

Severity: **Critical** = wrong pet-toxicity value, or care advice that could kill the plant or harm a person or pet.
**Important** = unsupported claim, wrong basis, copied text, broken rule. **Minor** = wording or a weak choice.

Result: **0 Critical, 12 Important, 33 Minor**. That is 9 Important and 26 Minor in the per-record sections, plus the
shared items counted once each: R1 to R3 Important and R4 to R10 Minor. No pet-toxicity value (dogs, cats, horses) is
wrong in any record.

## Findings that recur across records

R1 to R3 are Important and R4 to R10 Minor. They are listed once here and not repeated in the per-record counts.

1. **R1. Important. UMD's overwatering signs are misquoted.** adiantum, asplenium, nephrolepis, phlebodium,
   platycerium and pteris give `care.watering.signs_of_overwatering` (umd-overwatered) as "yellowing, wilting and
   leaf drop with soggy mix, and a rotten smell from the roots". The UMD page says: "The primary symptom of excess
   moisture is wilting or yellowing of lower and inner leaves. If excess water continues, plants may show other
   drought symptoms, such as scorch, leaf drop, and/ or plant death." It never mentions soggy mix or a smell.
   https://extension.umd.edu/resource/overwatered-indoor-plants Fix: use the wording that asparagus-setaceus,
   asparagus-densiflorus and selaginella already use ("lower and inner leaves wilt or yellow, and more drought-like
   symptoms follow if the excess continues").
2. **R2. Important. UMD's scale remedy is altered, and its warning about ferns is dropped.** adiantum, asplenium,
   nephrolepis, platycerium and pteris give `health.pests[0].action` (umd-scale) as "scrape off light infestations
   with a fingernail or alcohol-dipped swab, and use horticultural oil or insecticidal soap for more serious ones".
   The UMD scale page says "they should easily flake off with pressure from a fingernail, toothpick, cotton swab, or
   soft-bristled toothbrush" and "Insecticide options are horticultural oil, insecticidal soap, or a systemic
   product". It does not mention alcohol; that comes from UMD's mealybug page. The same page also warns: "Ferns are
   sensitive to many ingredients, though horticultural oil can be tolerated if plants are kept shaded while the spray
   dries", and "Quarantine plants with scale; heavily infested plants are best discarded." All five records are
   ferns, and none passes on the warning, so the app would recommend insecticidal soap to a fern without it.
   https://extension.umd.edu/resource/scale-insects-indoor-plants Fix: drop "alcohol-dipped"; give UMD's removal
   tools as listed; add the fern-sensitivity sentence and the quarantine-or-discard advice.
3. **R3. Important. Wrong basis: a claim names a publisher it does not cite, or is `confirmed` on one publisher.**
   - nephrolepis `growing_conditions.humidity[2]` (ncsu only): "Both NC State and Missouri Botanical Garden suggest
     bathrooms or kitchens". MBG does say "Locations in or near bathrooms or kitchens may have better humidity", but
     MBG is not cited. Fix: add mbg, and mark it `confirmed` only if NC State says the same (check the wording).
   - nephrolepis `growing_conditions.container_and_drainage[0]` (mbg only): "Missouri Botanical Garden and NC State
     both rate it as best for a hanging basket or a pedestal". MBG: "As an indoor fern, it is perhaps best for
     pedestals or hanging baskets." NC State says only "Boston fern shows its form well in a hanging basket or
     container", with no pedestal and no "best". Fix: credit "best for pedestals or hanging baskets" to MBG, and
     NC State's hanging basket or container separately.
   - asplenium `identification.leaves[1]` (ncsu only) begins "NC State and MBG both say spore clusters…". Fix: cite
     both and mark it `confirmed`, or credit it to NC State alone.
   - platycerium `growing_conditions.temperature.summary[0]` (ncsu only) ends "Missouri Botanical Garden says to grow
     it indoors in a warm, humid place". Fix: split it, and cite mbg for MBG's "grow indoors in a warm, humid
     environment".
   - platycerium `identification.look_alikes[0].how_to_tell_apart` (mbg only) says "WFO treats it as a separate
     species". Fix: add wfo-alcicorne, and the RHS "Platycerium alcicorne misapplied".
4. **R4. Minor. The scale signs ignore fern scale.** The five records in R2 give `pests[0].signs` as "small bumps…,
   sticky honeydew and sooty mould". On the UMD page those are brown soft scale signs ("The main sign of soft scale
   infestation is honeydew"). The page lists ferns as hosts of both brown soft scale and fern scale. Fern scale, an
   armoured scale, makes "a prominent white flecking or snowy flocking on plant surfaces", and "Ferns sometimes
   tolerate high populations with few symptoms. Moderate infestations cause yellow spotting on foliage and
   potentially premature leaf shed." platycerium is the clearest case. NC State names "Fern Scale Insect" for it,
   yet `pests[3]` (Fern scale insect) has signs and action `unknown`, while the cited UMD page describes both. Fix:
   give the signs of both scale types, and fill platycerium `pests[3]` from UMD (or merge it into `pests[0]`).
5. **R5. Minor. Bundled claims: two publishers' facts under one claim.**
   - nephrolepis `health.diseases[0].signs` and `.action` cite rhs only but also give NC State's winter-overwatering
     facts.
   - adiantum `health.disorders[0].signs` joins facts from two publishers.
   - cyperus `health.disorders[1].signs` (mbg only) adds "NC State says the bracts can be damaged by strong sun and
     harsh wind".
   - selaginella `identification.summary[0]` (`confirmed`, ncsu + rhs) includes "dish gardens", which is NC State
     only; the RHS says "terrariums and bottle gardens".
   - asparagus-setaceus `identification.growth_habit[3]` (`confirmed`, ncsu + mbg): both say weedy (NC State "has
     become weedy in some areas"; MBG "weedy tendencies in some locations"). However, "birds eat the berries" is NC
     State only, and neither page says "warm regions".
   Fix: split each claim by publisher.
6. **R6. Minor. List entries that repeat a fact.**
   - setaceus: the tuberous roots filling the pot appear three times; slugs twice; `seasonal_care[1]` repeats the
     winter rest.
   - densiflorus: `watering.approach` repeats `soil[0]`; leaf drop twice; drooping fronds twice.
   - nephrolepis: `seasonal_care[0]` and `[1]` repeat other fields; `seasonal_adjustment[3]` repeats `[0]`.
   - adiantum: `pruning[1]` repeats `[0]`; `seasonal_care` repeats `seasonal_adjustment[1]`.
   - cyperus: division and stem cuttings are each split into two single-source claims (see CA1).
   - phlebodium: `signs_of_underwatering[0]` repeats `disorders[1].signs`; `signs_of_overwatering[1]` repeats
     `diseases[0]`.
   - platycerium: black spot appears three times (see PB2); `stems_and_roots[1]` repeats
     `container_and_drainage[1]` (tying the root ball to a mount); scale appears as `pests[0]` and `pests[3]`.
   - selaginella: `pruning[0]` repeats `growth_habit[1]`; `repotting[0]` repeats `container_and_drainage[0]`.
   Fix: keep one entry and cite all its sources there.
7. **R7. Minor. `health.prevention` holds a "no problems" statement rather than prevention.** These entries restate
   "pest-free" or "disease-free" lines: pteris (RHS "pest-free outdoors"), adiantum, cyperus, phlebodium (RHS
   "Generally pest-free", "Generally disease-free") and platycerium (MBG "No serious insect or disease problems.
   Watch for scale."; RHS "Generally disease-free"). Fix: move them to a summary or a pest entry, or mark prevention
   `unknown` as selaginella does.
8. **R8. Minor. Name clashes not recorded.** All the missing clashes are non-toxic except two near-misses.
   - setaceus and densiflorus: "plumosa" also returns Dwarf Whitman Fern ("Nephrolepsis cordifolia plumosa") and
     Celosia Plumosa, both non-toxic to dogs, cats and horses.
   - pteris: "brake" also returns Cliff Brake (Pellaea rotundifolia, non-toxic).
   - nephrolepis:
     - "sword fern" also returns Western Sword and Giant Holly Fern ("Ploystichum munitum", non-toxic).
     - The cultivar names 'Dallas', 'Verona' and 'Whitmanii' match Dallas Fern, Verona Fern and Whitman Fern, which
       are Nephrolepis biserrata (non-toxic).
     - "feather palm" also returns Areca Palm ("Golden Feather Palm", Dypsis lutescens, non-toxic).
   - asplenium: the conflict names Golden Birds Nest and Snake Plant but not the third Sansevieria entry,
     Mother-in-Law's Tongue ("Snake Plant, Golden Bird's Nest, Good Luck Plant"; toxic to dogs and cats).
   - selaginella: "Irish moss" and "Japanese moss" also appear in the ASPCA's Paddys Wig entry (Soleirolia
     soleirolii, non-toxic). That is another catalogue species.
   - phlebodium: "Cabbage palm fern" contains "palm fern", which returns Fern Palm (Zamia) and Cycads, toxic to dogs,
     cats and horses. This is a partial match only, but worth a line, since Cycas revoluta is also in the catalogue.
   - cyperus (optional): "umbrella" also returns Umbrella Leaf (Podophyllum peltatum) and Texas Umbrella Tree (Melia
     azedarach), both toxic.
   Fix: add each to the record's safety.aspca name conflict, toxic ones first.
9. **R9. Minor. NC State's light attributes against its own text are not recorded (RESEARCHER.md lesson).**
   - nephrolepis: text "bright, indirect light", but the attributes are "Dappled Sunlight" and "Deep shade".
   - asplenium: text "Too much sun may turn it yellow", but the attributes include "Partial Shade (Direct sunlight
     only part of the day, 2-6 hours)".
   - adiantum: the real conflict is the attribute "Partial Shade… 2-6 hours" against MBG's dislike of direct sun
     (see AR2).
   phlebodium's case is larger and is PA1. Fix: add a light conflict in each record.
10. **R10. Minor. Diseases filed as overwatering signs when the source does not link them to water.**
    densiflorus `signs_of_overwatering[1]` (root and crown rot; MBG lists rots under Problems without linking them to
    water) and phlebodium `signs_of_overwatering[1]` (NC State: "Potential diseases include crown rot and root rot").
    Fix: keep them in `health.diseases` only.

## asparagus-setaceus

Pet safety: correct value. A related-species match. All seven ASPCA asparagus entries name A. densiflorus
("Asparagus densiflorus cv sprengeri", or "Asparagus densiflorus" for Emerald Feather); none names setaceus or
plumosus. Dogs, cats and horses are toxic by carry-over (the Asparagus Fern entry lists dogs and cats only; the
others add horses). The berry hazard is stated as the ASPCA states it.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/emerald-feather

- **AS1 Important.** `safety.aspca.listed_as` gives bare names ('Asparagus Fern', 'Emerald Feather', 'Lace Fern',
  …) for entries that are a different species. This breaks the batch-1 lesson followed by every earlier
  related-species record. Fix: annotate each, for example "Emerald Feather (listed as Asparagus densiflorus, a
  different species)".
- **AS2 Minor.** `conflicts[1].description` says "'Plumosa fern', 'lace fern' and 'emerald fern' are NC State and RHS
  names for this plant". NC State's names are "Asparagus Fern, Climbing Asparagus, Common Asparagus Fern, Feathered
  Asparagus Fern…", and the RHS gives "asparagus fern, feathery asparagus, lace fern". Neither gives emerald fern.
  "Emerald Fern" is an ASPCA alternate name in the densiflorus entries. Fix: say so.
- **AS3 Minor.** `safety.toxic_principles` adds remarks about the other entries ("Its Emerald Feather entry gives the
  principle as unknown…"). Fix: hold only the principle, Sapogenins (the ASPCA Shatavari entry; NC State also gives
  "Sapogenins"), and put the remarks in the conflict.
- **AS4 Minor.** `safety.people` drops NC State's symptoms: "If the berries are ingested, it can cause abdominal
  pain, vomiting, and diarrhea in humans and pets." Fix: add them as NC State, about people.
- **AS5 Minor.** `identification.stems_and_roots[1]` (woody stems, MBG only): NC State also says "As the stems
  mature, they become woody". Fix: cite ncsu and mark it `confirmed` for the woody stems.
- **AS6 Minor.** `identification.growth_habit[3]` drops NC State's "listed as invasive in Australia, New Zealand,
  Cuba, and Hawaii. In Florida, it is considered a species of caution". Fix: add it as NC State single-source.
- **AS7 Minor.** `health.disorders[1].action` (a humidifier or a pebble tray for brown tips) links NC State's humidity
  advice to the disorder. NC State does not make that link. Fix: mark it `estimated` with the reasoning.

Shared: R5 (growth_habit[3]), R6, R8 (plumosa).

Checked and correct: `minimum_c` 13 and `ideal_c` 13 to 21. NC State gives "55 to 70 degrees Fahrenheit" and says to
bring plants in "near 55 degrees". MBG and the RHS (H2) give nothing higher, and UMD's temperature page is not cited,
so 13 stands. Also correct: hardiness (NC 9a–12b, MBG 9–12, RHS H2); 'Pyramidalis'; MBG "10-20'" stems; Kew native
rows; NC State's light-attribute conflict; the people hazard and gloves (NC State and RHS).

## asparagus-densiflorus

Pet safety: correct. A species match through seven entries, toxic to dogs, cats and horses (Asparagus Fern: dogs and
cats). The foxtail clash with Acalypha hispida (toxic, "Diterpene esters") is recorded.

- **AD1 Minor.** Size figures are dropped.
  - MBG's summary "Height: 2.00 to 3.00 feet" is not reported, though its text gives 1 to 3 ft.
  - The RHS Sprengeri page gives "to 60cm" in its text but "Max Height 0.5-1 metres" in its table.
  Fix: report both and note the RHS's internal difference.

Shared: R6, R8 (plumosa), R10.

Checked and correct:
- `minimum_c` 16 from the UMD night figure, higher than MBG's "minimum 50°F temperatures in winter" (10 °C) and RHS
  H1C; `ideal_c` 21 to 27 (UMD).
- Light `confirmed`: RHS "good but not direct, sunlight"; MBG "bright indirect light or filtered sun".
- Synonyms: A. sprengeri (WFO places it under densiflorus), Protasparagus densiflorus, Asparagopsis densiflora.
- Kew native rows: Cape Provinces, Eswatini, KwaZulu-Natal, Mozambique, Northern Provinces.

## nephrolepis-exaltata

Pet safety: correct. A species match through Feather Palm ("Nephrolepis exaltata"), Dwarf Feather Palm ("Nephrolepis
exalta") and Boston Fern ("Nephrolepis exalta bostoniensis"; dogs and cats only), all non-toxic.

- **NE1 Important.** The ASPCA's Fluffy Ruffles entry ("Nephrolepsis exalta", non-toxic to dogs, cats and horses) is
  not cited. 'Fluffy Ruffles' is both a common name and a cultivar in the record.
  https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/fluffy-ruffles Fix: add it to
  `safety.aspca.sources` and `listed_as`.
- **NE2 Minor.** `conflicts[0]` says "the Foxtail and Plumosa names, are asparagus plants". The ASPCA's Foxtail entry
  is Acalypha hispida (Euphorbiaceae, toxic). Fix: name it correctly.
- **NE3 Minor.** NC State facts are dropped: "Rhizomes are short, suberect, and with slender stolons", and fronds
  "2-3 ft long", which differs from the RHS "to 2m". Fix: add both, the frond length as a size conflict.
- **NE4 Minor.** `care.watering.seasonal_adjustment[0]` (`confirmed`, ncsu + mbg + rhs) says "Cut back watering
  somewhat in winter". MBG says "only a slight reduction", and the RHS says "Water sparingly in winter". These are
  different amounts. Fix: give each source's wording and mark the claim `conflicting`, or confirm only "water less in
  winter".
- **NE5 Minor.** The native-range conflict omits Hawaii, which is among Kew's native rows. Fix: add it.

Shared: R1, R2, R3 (humidity[2], container_and_drainage[0]), R4, R5 (diseases[0]), R6, R8 (sword fern, 'Dallas',
'Verona', 'Whitmanii', feather palm), R9.

Checked and correct:
- `minimum_c` 16 and `ideal_c` 16 to 21 (NC State "60 to 70 degrees Fahrenheit"; RHS H1B; MBG zones 10–12).
- Fertilising `confirmed` (MBG and RHS).
- The 13 NC State cultivars.
- N. bostoniensis is placed by WFO under N. exaltata subsp. exaltata.
- GBIF synonyms; the family conflict.

## pteris-cretica

Pet safety: correct. A genus match through Silver Table Fern ("Pteris sp.", non-toxic to dogs, cats and horses), so
every animal is `not-stated`. The toxic clashes are recorded first: Brake Fern and Bracken Fern (Pteridium aquilinum,
horses toxic), and Ribbon Plant (Dracaena, dogs and cats toxic). The Chlorophytum ribbon plant (non-toxic) is also
noted.

- **PC1 Important.** The leaf descriptions contradict each other with no conflict recorded.
  - `identification.leaves[0]` and `summary[0]` (MBG): "The fronds are pale green and arching".
  - `leaves[1]` and `summary[1]` (RHS): "long-stalked erect fronds pinnately divided into 3-5 pairs of linear, dark
    green leaflets".
  Fix: mark them `conflicting` and add a conflicts entry.
- **PC2 Important.** `identification.flowers` is `unknown`, but MBG says "Bloom Time: Non-flowering".
  https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=285685 Fix: "No flowers" (MBG, single-source).
- **PC3 Minor.**
  - MBG's "Height: 1.00 to 2.00 feet" is dropped.
  - Shade is stated by both MBG ("Part shade to full shade") and the RHS ("Full shade, Partial shade") but split
    into single-source claims.
  Fix: add the height; merge the shade claims as `confirmed`.

Shared: R1, R2, R4, R7, R8 (Cliff Brake).

Checked and correct:
- `minimum_c` 16 and `ideal_c` 21 to 27 (UMD; MBG zones, RHS H1C give nothing higher).
- Synonym Pteris trifolia Fée (GBIF).
- Kew rows: native across Europe, Africa and Asia; the Americas and Hawaii introduced.

## cyperus-alternifolius

Pet safety: correct. The ASPCA has nothing for Cyperus, alternifolius, involucratus, papyrus or sedge, so `match` is
`none` and every animal is `not-listed`. The umbrella clashes are recorded, toxic first: Schefflera, Umbrella Tree and
Australian Ivy Palm (Brassaia; toxic, calcium oxalates), then Umbrella Plant (Eriogonum umbellatum, non-toxic). No
fact comes from a C. papyrus page ("umbrella papyrus" is a GBIF vernacular).

- **CA1 Important.** This goes against the user's ruling. `conflicts[0].resolution` says "no claim about this plant
  is marked 'confirmed' from those pages". Under the ruling, an NC State, MBG or RHS page about C. alternifolius or
  C. involucratus is about this plant. Facts two publishers state are therefore left as separate single-source claims
  and should be `confirmed`:
  - Standing water or a tray of water: NC State "container on a tray of water… grow in standing water"; RHS "Stand
    the container in shallow tray of water"; MBG "Grows well in both standing water".
  - Roots kept wet: NC State "The roots need to remain wet at all times"; RHS "ample moisture at all times".
  - Division and stem cuttings (`care.propagation[0].how[0]` and `[1]`, `[1].how[0]` and `[1]`): NC State and RHS.
  - No serious problems: NC State, MBG and RHS.
  - Self-seeding: NC State and MBG.
  - Frost tender: NC State and MBG.
  The record also already confirms the native range and 'Variegatus' from these pages. Fix: merge each pair and mark
  it `confirmed`, and rewrite the resolution to follow the ruling. Keep the RHS "misapplied" note in the name
  conflict.
- **CA2 Important.** Facts from the RHS "misapplied" page (C. involucratus, so this plant under the ruling) are
  dropped. The record cites the page only for hardiness and conflicts.
  - "Water freely in summer and maintain high humidity". `care.watering.seasonal_adjustment` says "No source used
    here gives a seasonal change in watering".
  - "Propagate by seed at 18 to 21°C in spring in constantly moist seed compost".
  - "Cut back dead material in autumn".
  - The common name "dwarf papyrus grass".
  https://www.rhs.org.uk/plants/30989/cyperus-alternifolius-misapplied-1/details Fix: add each as rhs-misapplied
  single-source (the summer watering confirmed with any matching NC State or MBG wording).
- **CA3 Minor.** `taxonomy.synonyms[0]` "Cyperus involucratus" has no authorship. WFO's other candidate, C.
  involucratus Poir., sits under C. imbricatus. Fix: "Cyperus involucratus Rottb.".
- **CA4 Minor.** NC State "The inflorescence is non-ornamental" against MBG "Flower: Showy" is not noted. Fix: add it
  to the flower claim as a conflict.

Shared: R5 (disorders[1].signs), R6, R7, R8 (umbrella, optional).

Checked and correct:
- `minimum_c` 16 and `ideal_c` 21 to 27 (UMD; NC 8a–11b, RHS H3 and H1C, MBG's outdoor root note give nothing
  higher).
- GBIF's match for C. involucratus returns genus Cyperus (matchType HIGHERRANK), as the record says.
- GBIF synonyms Cyperus frondosus Salisb. and Eucyperus alternifolius.
- The Kew row cap (`endOfRecords` false after 300) is noted.

## adiantum-raddianum

Pet safety: correct: `not-listed`. Nothing matches Adiantum, maidenhair, maiden, delta, snowflake, roseate, cuneatum
or rubellum. "Pacific" returns only the yews (toxic), which the record notes.

- **AR1 Minor.** Mealybugs are MBG single-source, but NC State also lists them (its "Mealybugs Found on Flowers and
  Foliage" link), and soft scale. Fix: cite ncsu and mark it `confirmed`.
- **AR2 Minor.** `conflicts[3]` (light) treats NC State's text "partial shade to shade but loses vitality in too much
  shade or full sun" as a conflict with "bright indirect light". The two are compatible. The real conflict is NC
  State's attribute "Partial Shade (Direct sunlight only part of the day, 2-6 hours)" against MBG's dislike of direct
  sun. Fix: rewrite the conflict.
- **AR3 Minor.** `health.disorders[0].action` uses MBG's siting advice as the remedy; MBG does not link the two. Fix:
  mark it `estimated`.
- **AR4 Minor.** The RHS common name "roseate maidenhair fern" is dropped. Fix: add it.

Shared: R1, R2, R4, R5 (disorders[0].signs), R6, R7, R9.

Checked and correct:
- `minimum_c` 16 and `ideal_c` 21 to 27 (UMD; NC 9b–10b, MBG 10–11, RHS H1C).
- The deciduous-or-evergreen conflict.
- The size conflict (RHS "about 60cm" against its 0.1–0.5 m table).
- Kew native rows.
- The A. cuneatum conflict (WFO places both A. cuneatum names under raddianum).

## asplenium-nidus

Pet safety: correct. A related-species match through five A. bulbiferum entries (non-toxic), so every animal is
`not-stated`, with `listed_as` annotated. The bird's nest clash is recorded: Golden Birds Nest (toxic to all three)
and Snake Plant (dogs and cats), "Saponins", "Nausea, vomiting, diarrhea".

- **AN1 Minor.** The RHS says "occasionally misting the fronds for moderate humidity" (`humidity[2]`). MBG says
  fairly high humidity is needed. This is not recorded as a conflict. Fix: add one, or say which humidity the app
  gives.
- **AN2 Minor.** Frond length is dropped: NC State "Fronds can grow to 4-5 feet long and 8 inches wide", MBG the same
  outdoors, and the RHS "fronds to 1.5m long". Fix: add a frond-length claim.

Shared: R1, R2, R3 (leaves[1]), R4, R6, R8 (Mother-in-Law's Tongue), R9.

Checked and correct:
- `minimum_c` 16 and `ideal_c` 16 to 21: MBG "Ideal indoor temperatures are 60-70°F with a minimum of 55°F"; NC State
  "Ideal temperatures are 60 to 70 degrees F" and "will not survive temperatures below 40 degrees F"; RHS H1B.
- Light `confirmed`, including "a north-facing window" (NC State "Bright light or light shade, such as a north-facing
  window").
- Fertilising `confirmed`: NC State "monthly application of dilute liquid fertilizer"; RHS "half strength general
  liquid fertiliser monthly between May and August".
- Propagation by division and by spores at 21 °C (RHS).
- Pests (NC State and MBG lists).
- Kew rows and the native-range conflict.
- The MBG zone conflict.

## phlebodium-aureum

Pet safety: correct. Nothing matches Phlebodium, Polypodium, blue star, polypody, gold foot or cabbage palm, so
`match` is `none` and every animal is `not-listed`. Rabbit's foot and hare's foot are recorded as belonging to the
Davallia entries: Rabbits Foot Fern and Hare Fern (dogs and cats), Ball Fern and Dainty Rabbits-Foot Fern (also
horses), all non-toxic. No pet value is taken from them.

- **PA1 Important.** The light advice contradicts itself, and there is no conflict.
  - NC State's text: "Ideal growing conditions include partial sun".
  - Its attributes: "Dappled Sunlight", "Deep shade" and "Partial Shade (Direct sunlight only part of the day, 2-6
    hours)".
  - The RHS: "Best grown out of direct sunlight" and "Position Partial shade".
  `growing_conditions.light[0]` and `[1]` are two single-source claims, so the app would show both "partial sun"
  and "out of direct sunlight". https://plants.ces.ncsu.edu/plants/phlebodium-aureum/ Fix: mark light
  `conflicting` and add a conflicts entry with a resolution.
- **PA2 Minor.** Soil pH: NC State "a loose, organic substrate with an acid pH" (attribute "Acid (<6.0)") against
  the RHS "pH Neutral". Both are in `soil`, but there is no conflict. Fix: add one.
- **PA3 Minor.** `conflicts[3]` (watering) records compatible advice as a conflict, against the RESEARCHER.md lesson.
  The advice is NC State "tolerates drying out between waterings", the RHS "Water generously once you notice the pot
  drying out", and UMD's top-two-inches check. The approach claims are not marked `conflicting` either. Fix: remove
  the conflict.

Shared: R1, R6, R7, R8 (palm fern), R10.

Checked and correct:
- `minimum_c` 16 and `ideal_c` 21 to 27 (UMD; NC 8b–13b and RHS H1B give no indoor figure).
- Fertilising and seasonal watering `unknown` (neither page gives them).
- Sizes and the size conflict: NC 2–4 ft by 3–6 ft and fronds "12 to 50 inches"; RHS 0.5–1 m by 0.1–0.5 m and
  "fronds… up to 40cm".
- Division `confirmed` (NC "Recommended Propagation Strategy: Division"; RHS "Propagate by division").
- Native range `confirmed` (Kew rows, NC State distribution, RHS "Tropical America").
- 'Davana'.
- Synonyms (NC State "Polypodium aureum"; RHS "Chrysopteris aureum, Polypodium aureum"; GBIF).
- Browning and curling fronds as NC State gives them.

## platycerium-bifurcatum

Pet safety: correct. A species match through Common Staghorn Fern ("Platycerium bifurcatum"), non-toxic to dogs,
cats and horses. The Platycerium alcicorne entry is context only. Nothing else matches staghorn, elkhorn, elk or
antelope. NC State's tags agree ("non-toxic for cats", "dogs", "horses").

Staghorn watering: the record gives a method only. There is no schedule and no interval between soaks. MBG's own
"Occasionally immerse…" carries no frequency, and the record says "the page gives no interval".

- **PB1 Important.** `care.propagation[0].how` "Detach the plantlets (pups)" is `confirmed` (ncsu + rhs), but only
  the RHS says it ("Sow spores when ripe or detach plantlets"). NC State says only that it "will develop plantlets
  ('pups') from these rhizomes, forming a colony of plants. Large plants can be divided." Fix: rhs single-source.
  NC State's pups fact belongs in growth_habit, where it already is.
- **PB2 Important.** `care.watering.signs_of_overwatering[0]` gives black spot as an overwatering sign. NC State
  links it to humidity, not watering: "Black spot may occur when the humidity is too high." The same fact is also in
  `humidity[2]` and `diseases[0]`. Fix: remove it from the overwatering signs.
- **PB3 Minor.** `care.watering.approach[1]` says "dunking the entire root ball briefly (a few minutes…)". MBG says
  "Occasionally immerse entire root ball (not the fertile fronds) in water for several minutes and then drain."
  "Briefly" and "a few" understate "several", and "Occasionally" is dropped, so the dunk reads like the routine
  watering. Fix: follow MBG's wording, still with no frequency.
- **PB4 Minor.** The RHS table says "Drought Resistance Yes", against MBG "Roots must never be allowed to dry out"
  and NC State "never letting them dry out completely". This is not recorded. Fix: add a watering conflict.
- **PB5 Minor.** `care.watering.signs_of_underwatering[0]` ("the roots should never dry out completely") is advice,
  not a sign. Fix: move it to `approach` (it is already in `approach[0]`) and leave only UMD's signs.
- **PB6 Minor.** Dropped facts:
  - The RHS common names "antelope ears", "Australian elk's horn fern" and "common stag's horn fern" (no ASPCA match
    for any).
  - The RHS "pH Neutral" against NC State "Acid (<6.0)" (`soil[2]`), with no conflict.
  - MBG's fertile fronds "to as much as 3' long".
  Fix: add them.

Shared: R1, R2, R3 (temperature.summary[0], look_alikes[0]), R4 (pests[3]), R6, R7.

Checked and correct:
- `minimum_c` 16 and `ideal_c` 21 to 27 (UMD; NC "can be grown outside in Zone 10", MBG zones 9–12, RHS H1B).
- Light `confirmed` by three publishers: NC "dappled sunlight to partial shade"; MBG "bright indirect light including
  up to several hours of filtered sun"; RHS "bright filtered light".
- Watering approach[0] `confirmed`: NC State and MBG "Water crowns regularly, allowing roots to dry slightly between
  waterings"; "Pot grown plants may be watered from below".
- Soil mix and mounting `confirmed` (NC State and MBG).
- Humidity `confirmed` (MBG "warm, humid environment"; RHS "high humidity").
- Size `confirmed` (2 to 3 ft, both).
- RHS feeding, misting, winter watering and spores.
- The P. alcicorne conflicts: MBG "Synonymous with and sometimes sold as P. alcicorne"; RHS "Platycerium alcicorne
  misapplied"; WFO's two candidates are placed under P. alcicorne, not P. bifurcatum. Not listing it as a synonym is
  right.
- Kew native rows (Jawa, Lesser Sunda Is., New Caledonia, New South Wales, Norfolk Is., Queensland, Sulawesi).

## selaginella-kraussiana

Pet safety: correct. A species match through six entries, all "Selaginella kraussiana" and non-toxic to dogs, cats
and horses: Club Moss, Cushion Moss, Irish Moss, Japanese Moss, Moss Fern and Tropical Moss. "Spikemoss" and "club
moss" return only these. The toxic Moss Rose and Rock Moss (Portulaca oleracea) clash is recorded. The Paddys Wig
clash is missing (R8).

No record-specific finding. Shared: R5 (summary[0]), R6, R8 (Irish moss, Japanese moss).

Checked and correct:
- `minimum_c` 16, the highest of the RHS "minimum temperature of 5-7C" (41 to 45 °F), RHS H2, NC 11a–12b and UMD's
  60 °F night; `ideal_c` 21 to 27 (UMD).
- The light conflict (NC State text against its "Deep shade" and "Partial Shade" attributes; RHS "Full shade,
  Partial shade" and "bright but filtered light").
- The spread conflict (NC "1 ft 0 in - 1 ft 6 in"; RHS "1-1.5 metres"), heights `confirmed` (NC 2–4 in; RHS "Up to
  10 cm").
- Division `confirmed` (NC "Division, Stem Cutting"; RHS "Divide rhizomes or rooted stems in spring") and spores at
  21 °C.
- Room-temperature water.
- The `estimated` check-before-watering and scorch remedy.
- The RHS "Generally peat-free" pest line, correctly not used.
- Synonyms S. azorica and S. canescens (NC State "Previously known as", GBIF).

## Counts per record

| Record | Critical | Important | Minor |
|---|---|---|---|
| adiantum-raddianum | 0 | 0 | 4 |
| asparagus-densiflorus | 0 | 0 | 1 |
| asparagus-setaceus | 0 | 1 | 6 |
| asplenium-nidus | 0 | 0 | 2 |
| cyperus-alternifolius | 0 | 2 | 2 |
| nephrolepis-exaltata | 0 | 1 | 4 |
| phlebodium-aureum | 0 | 1 | 2 |
| platycerium-bifurcatum | 0 | 2 | 4 |
| pteris-cretica | 0 | 2 | 1 |
| selaginella-kraussiana | 0 | 0 | 0 |
| Shared (R1 to R10) | 0 | 3 | 7 |
| **Total** | **0** | **12** | **33** |

## Checked and correct

- Pet safety for all ten records: `listed`, `match`, dogs, cats and horses agree with the ASPCA pages and README
  rule 5.
  - Species matches: densiflorus (seven entries), nephrolepis (Feather Palm, Dwarf Feather Palm, Boston Fern;
    Fluffy Ruffles missing, NE1), platycerium (Common Staghorn Fern) and selaginella (six entries).
  - Genus match: pteris, through Silver Table Fern ("Pteris sp."). Non-toxic is not carried over; all animals are
    `not-stated`.
  - Related-species matches:
    - setaceus: toxic carried over from the A. densiflorus entries.
    - asplenium: non-toxic A. bulbiferum entries, not carried over; all animals `not-stated`.
  - Not listed: cyperus, adiantum and phlebodium. Nothing matches maidenhair, rabbit's foot or hare's foot (other
    than the Davallia entries), umbrella (other than other plants) or papyrus.
  - The toxic name clashes are recorded in every record that has one: foxtail (Acalypha hispida), plumosa, lace and
    emerald (A. densiflorus), bird's nest (Sansevieria), brake fern (Pteridium), ribbon plant (Dracaena), umbrella
    (Schefflera and Brassaia), and moss rose and rock moss (Portulaca). The non-toxic clashes are recorded for
    Eriogonum, Davallia, sword fern (N. biserrata) and Chlorophytum. Missing clashes are listed in R8.
  - `toxic_principles` and `clinical_signs` hold only principles and signs, with their source, except setaceus
    (AS3).
- Names, WFO ids, GBIF keys, authorship, group and family match `catalogue.json` for all ten. No synonym is another
  catalogue species' accepted name. Cyperus involucratus lacks its authorship (CA3).
- No record contains a watering schedule. platycerium gives the mounted-plant soak as a method with no interval.
  "Mist daily" (platycerium) is humidity advice, not a watering schedule.
- °F to °C conversions are right throughout. `minimum_c` is right for all ten: setaceus 13 (NC State 55 °F; no cited
  page gives more); asplenium 16 and nephrolepis 16 (species preferred range); densiflorus, cyperus, adiantum,
  phlebodium, platycerium, pteris and selaginella 16 (UMD night low). No cited species page gives a higher indoor
  minimum than UMD for the seven UMD records. `ideal_c` is filled in all ten.
- RHS bands and USDA zones match the pages. Kew native rows match GBIF's WCVP rows in every record.
- Copycheck at 10 and 7 words: nothing copied.
- REPORT.md statements found to be wrong:
  - "no care claim is `confirmed` for it" (Cyperus) goes against the user's ruling (CA1).
  - The report's own caveat that UMD general-page claims were "Not re-verified line by line" is borne out by R1 and
    R2.

## What each record needs

- **adiantum-raddianum:** AR1, AR2, AR3, AR4; shared R1, R2, R4, R5 (disorders[0].signs), R6, R7, R9.
- **asparagus-densiflorus:** AD1; shared R6, R8 (plumosa), R10.
- **asparagus-setaceus:** AS1, AS2, AS3, AS4, AS5, AS6, AS7; shared R5 (growth_habit[3]), R6, R8 (plumosa).
- **asplenium-nidus:** AN1, AN2; shared R1, R2, R3 (leaves[1]), R4, R6, R8 (Mother-in-Law's Tongue), R9.
- **cyperus-alternifolius:** CA1, CA2, CA3, CA4; shared R5 (disorders[1].signs), R6, R7, R8 (umbrella, optional).
- **nephrolepis-exaltata:** NE1, NE2, NE3, NE4, NE5; shared R1, R2, R3 (humidity[2], container_and_drainage[0]),
  R4, R5 (diseases[0]), R6, R8 (sword fern, 'Dallas', 'Verona', 'Whitmanii', feather palm), R9.
- **phlebodium-aureum:** PA1, PA2, PA3; shared R1, R6, R7, R8 (palm fern), R10.
- **platycerium-bifurcatum:** PB1, PB2, PB3, PB4, PB5, PB6; shared R1, R2, R3 (temperature.summary[0],
  look_alikes[0]), R4 (pests[3]), R6, R7.
- **pteris-cretica:** PC1, PC2, PC3; shared R1, R2, R4, R7, R8 (Cliff Brake).
- **selaginella-kraussiana:** shared R5 (summary[0]), R6, R8 (Irish moss, Japanese moss).
