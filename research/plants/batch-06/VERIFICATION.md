# Batch 06: independent verification

Checked on 2026-12-04 by a read-only fact-checker. No record was edited. Every cited page (136 URLs) was fetched with
`tools/fetch_text.py` (ASPCA pages through `aspca_lookup.py`) and read; all returned 200, and none redirected. Quotes
below come from those fetched texts. REPORT.md was treated as unverified.

How the checks were run:

- Pet safety first. `aspca_lookup.py` was run for every scientific name, synonym, common name and cultivar name in
  the ten records, and also for "Schefflera", "Brassaia", "Dracaena", "Sansevieria", "Yucca", "Cordyline terminalis",
  "Nolina", "croton", "flamingo plant", "Joseph's coat", "ribbon plant", "umbrella plant" and "elephant foot". Every
  matching ASPCA entry was opened, and `listed`, `match`, `listed_as`, dogs, cats and horses were compared with README
  rule 5. Non-toxic was never carried over from a genus, related-species or other-plant entry; toxic was. The four
  genus or related-species records (dracaena-braunii, dracaena-angolensis, heptapleurum-arboricola, yucca-gigantea)
  were traced entry by entry. Common-name collisions were checked for a conflicts entry, and `toxic_principles` was
  checked for holding the principle only.
- Each record was flattened to `path [basis] [sources]: text`, and every claim was compared with the cited pages:
  NC State, MBG, RHS, UF, ASPCA, WFO, GBIF, every UMD page and the Kew rows in GBIF's distribution lists. Every
  `confirmed` claim was checked for two different publishers stating that exact fact. Every claim list was checked
  for repeats and for facts bundled from different publishers.
- dracaena-reflexa was checked for D. marginata facts. None were found: no batch-06 record cites a marginata page. The
  UF "dracaena" URL, which no record cites, redirects to `/plants/houseplants/dracaena-marginata/`, as the record
  says.
- Temperatures: `minimum_c` was recomputed from every cited page. Sources read were the RHS cultivation text, the H
  code read after the H1A to H7 legend, NC State text and attributes, MBG text, UF and UMD. The °F to °C conversions
  were redone. RHS bands and USDA zones were compared with each page.
- Names were compared with `catalogue.json` and `tools/name-decisions.tsv`: scientific name, WFO id, GBIF key,
  authorship, group, family and the `taxonomy_check` and `name_check` flags. GBIF status was read from each cited GBIF
  species page. Synonyms were compared with GBIF synonym lists, WFO, NC State "Previously known as" and RHS
  "Synonyms".
- Every record was searched for a watering schedule. Confidence reasons were compared with the claims.
- `python3 -I tools/validate.py batch-06/*.json`: `10/10 records valid`.
- `python3 -I tools/copycheck.py batch-06/*.json`: `0 copied run(s) of 10+ words`.
- `python3 -I tools/copycheck.py --n 7 batch-06/*.json`: `0 copied run(s) of 7+ words`.

Severity: **Critical** = wrong pet-toxicity value, or care advice that could kill the plant or harm a person or pet.
**Important** = unsupported claim, wrong basis, copied text, broken rule. **Minor** = wording or a weak choice.

Result: **0 Critical, 12 Important, 21 Minor**. That is 8 Important and 15 Minor per record, plus the shared items
counted once each: R1 to R4 Important and R5 to R10 Minor. No pet-toxicity value (dogs, cats, horses) is wrong in any
record.

## Findings that recur across records

R1 to R4 are Important and R5 to R10 Minor. They are listed once here and not repeated in the per-record counts.

1. **R1. Important. NC State's people symptoms are dropped, and the records say there are none.** `safety.people`
   says NC State "gives no symptoms for people" or "Neither gives symptoms for people". Each NC State page does give
   symptoms:
   - dracaena-reflexa (single-source): "If ingested, mouth and throat irritation, nausea, vomiting, and diarrhea.
     Skin irritation can occur when handling some species…"
     https://plants.ces.ncsu.edu/plants/dracaena-reflexa-var-reflexa/
   - dracaena-braunii (single-source): "Humans should not eat this plant. The sap can cause skin irritation."
     https://plants.ces.ncsu.edu/plants/dracaena-sanderiana/
   - dracaena-angolensis (`confirmed`, ncsu + rhs): "Skin irritation can occur from the plant sap."
     https://plants.ces.ncsu.edu/plants/dracaena-angolensis/
   Fix: give NC State's symptoms in `safety.people` (people text only) and delete the "no symptoms" sentence.
2. **R2. Important. Bundled claims: several facts from different publishers under one `confirmed`.**
   - hypoestes-phyllostachya `identification.growth_habit[0]`: "Dense, mounding to spreading growth; the stems are
     green" is NC State only. MBG supports only the pinching.
   - hypoestes-phyllostachya `identification.leaves`: "opposite, soft" is NC State only, and NC State's 1 to 3 in and
     MBG's "up to 2 in" are different figures.
   - hypoestes-phyllostachya `identification.flowers`: the RHS says magenta, not lilac. "Indoor plants may flower on
     and off" is NC State only.
   - codiaeum-variegatum `identification.flowers`: MBG gives only "White" and "Insignificant". The male white and
     female yellowish detail is NC State only.
   - codiaeum-variegatum `identification.growth_habit` and `identification.leaves`: woody base, fissured old stems,
     sap, lobing and twisting are NC State only. MBG supports the outline.
   - codiaeum-variegatum `care.seasonal_care`: MBG's 50 °F point is joined to the autumn rest.
   - cordyline-fruticosa `identification.leaves`: each detail is labelled with one publisher inside a `confirmed`
     claim.
   - dracaena-reflexa `care.watering.approach`: RHS "water moderately", NC State fluoride and chlorine, and RHS
     rainwater are three facts under one `confirmed`. Two of them have one publisher each.
   - dracaena-angolensis `care.watering.seasonal_adjustment`: MBG's autumn-winter reduction, NC State's "less
     frequent winter routine" and the RHS's "protect from winter wet" are three different facts.
   Fix: split each into one claim per fact, `single-source` where only one publisher says it, and `conflicting` where
   figures differ.
3. **R3. Important. ASPCA common-name collisions are not recorded.** A lookup by these names can land on a different
   ASPCA plant, and in four cases on a non-toxic one:
   - hypoestes-phyllostachya: "flamingo plant" is listed by the toxic Anthurium scherzeranum entries Oilcloth Flower,
     Painter's Pallette, Pigtail Plant and Tail Flower (dogs, cats). "Baby's tears" also matches the non-toxic
     Soleirolia soleirolii entry Paddys Wig ("Baby Tears"). The record has no `safety.aspca` or `common_names`
     conflict at all.
   - codiaeum-variegatum: "Joseph's coat" is the non-toxic Iresine herbstii entries Joseph's Coat, Bloodleaf,
     Chicken-Gizzard and Yellow Bloodleaf. conflicts[5] covers only "croton".
   - dracaena-braunii: "ribbon plant" is also the non-toxic Chlorophytum comosum entries "Ribbon Plant (Chlorophytum
     Comosum)", Spider Plant, Spider Ivy, Walking Anthericum, Anthericum Comosum and Chlorophytum. conflicts[7]
     names only the Dracaena spp. "Ribbon Plant".
   - beaucarnea-recurvata: "elephant foot tree" is a name the yucca-gigantea record uses for a plant the ASPCA lists
     as toxic (Yucca, dogs, cats and horses). conflicts[6] says only "never by 'palm'". The yucca record records the
     collision; this record does not.
   - heptapleurum-arboricola: "umbrella plant" is the non-toxic Eriogonium umbellatum entries Umbrella Plant, Sulfur
     Flower and Wild Buckwheat. conflicts[6] says only that MBG and NC State use the name.
   Fix: add each collision to the record's `common_names` or `safety.aspca` conflict. Say the app must look pet safety
   up by record id, never by that name.
4. **R4. Important. An ASPCA index copy was written into the repository.** `research/plants/aspca-index.json`
   (342,403 bytes, 21:14) is byte-identical to `~/.cache/sproutsy-research/aspca-index.json`. It has the same time
   stamp as the batch-06 records. The README keeps ASPCA copies in the cache, outside the repository. Fix: delete the
   repository copy (not done here; this check was read-only).
5. **R5. Minor. The same fact is given twice, in a list or across fields.**
   - `care.seasonal_care` repeats `care.watering.seasonal_adjustment` or the temperature summary in
     codiaeum-variegatum, cordyline-fruticosa ([0], [1]), dracaena-reflexa ([0], [1], and `health.disorders[4]`),
     dracaena-angolensis ([1], [2]), beaucarnea-recurvata ([1], [2]), yucca-gigantea ([1]),
     heptapleurum-arboricola ([1], [2]) and heptapleurum-actinophyllum ([2]).
   - In yucca-gigantea, the 50 °F point appears in `care.seasonal_care[1]`, `health.disorders[0].action` and the
     temperature summary.
   - dracaena-angolensis states shallow roots and toppling pots three times: `stems_and_roots[1]`,
     `container_and_drainage` and `disorders[2]`. beaucarnea-recurvata states heated air three times.
   - heptapleurum-arboricola `container_and_drainage[1]` repeats `humidity[1]` (the pebble tray).
   - hypoestes-phyllostachya `growth_habit[0]` repeats pruning (pinching).
   - cordyline-fruticosa `stems_and_roots[0]` repeats `propagation[0]` (ti logs).
   - dracaena-braunii `disorders[4]` overlaps `disorders[0]`.
   Fix: keep each fact once, in the field it belongs to.
6. **R6. Minor. RHS repotting advice is filed as a disorder with unknown signs.** This affects dracaena-reflexa
   `health.disorders[4]`, beaucarnea-recurvata `health.disorders[1]` and dracaena-angolensis `health.disorders[3]`.
   Fix: move it to `care.repotting` as a single-source (rhs) item.
7. **R7. Minor. Other publishers' pet remarks are missing from the `safety.aspca` conflict, or filed in the wrong
   one.**
   - hypoestes-phyllostachya: NC State's tags "non-toxic for cats", "non-toxic for dogs" and "non-toxic for horses"
     appear nowhere in the record.
   - cordyline-fruticosa: NC State's "This plant is toxic to dogs, cats, and horses… Supervise children and pets in
     the presence of this plant" is missing from conflicts[6].
   - yucca-gigantea: NC State's pet symptoms are in the `safety.people` conflict instead of the `safety.aspca`
     conflict.
   Fix: name them in the `safety.aspca` conflict, as the brief's rule for other publishers' pet remarks says.
8. **R8. Minor. Compatible advice is recorded as a conflict.**
   - codiaeum-variegatum conflicts[4]: NC State's "minor" irritation and UF's "irritating and poisonous" are a
     difference of degree.
   - beaucarnea-recurvata `growing_conditions.light`: UF's outdoor "full or part sun" fits a sunny window.
   - heptapleurum-arboricola and heptapleurum-actinophyllum `growing_conditions.light`: the prose of all three pages
     agrees; only the outdoor attribute lists differ.
   - dracaena-reflexa `growing_conditions.soil`: "peat-free" is RHS house policy. The resolution's claim that all
     agree on loam-based mix is not in NC State's prose.
   - dracaena-braunii `growing_conditions.soil`: the conflict rests on NC State's "occasionally wet" drainage tag.
   Fix: make these `confirmed` or `single-source` and keep the detail in the text, as earlier batches did.
9. **R9. Minor. "Sold as" is an unsupported premise.** heptapleurum-arboricola's summary says "sold as Schefflera
   arboricola", and heptapleurum-actinophyllum's says "sold as Schefflera actinophylla". The pages say "Previously
   known as" (NC State), "Synonyms" (RHS) and "Synonymous with" (MBG); none says what the plant is sold as. Fix:
   "formerly Schefflera arboricola / actinophylla".
10. **R10. Minor. The name-ruling rationales are out of date.** `tools/name-decisions.tsv` says "GBIF still accepts
    D. sanderiana" and "GBIF still accepts Schefflera arboricola here". The cited GBIF pages show that GBIF accepts
    both names in each pair:
    - Dracaena braunii Engl., key 5304712, ACCEPTED, with "Dracaena sanderiana Sander" among its synonyms.
    - Dracaena sanderiana Mast., key 7431653, ACCEPTED.
    - Heptapleurum arboricola Hayata, key 3038724, ACCEPTED.
    - Schefflera arboricola Hayata, 1916, key 8322892, ACCEPTED.
    The two records use the Heptapleurum and braunii keys, not the catalogue keys. They explain the departure
    (dracaena-braunii conflicts[8], heptapleurum-arboricola conflicts[7]). Fix: update the decisions file and the
    catalogue's `gbif` block to say GBIF holds both names as accepted.

## hypoestes-phyllostachya

Pet safety: correct. A species match: Baby's Tears, Freckle Face, Pink Splash and Polka Dot Plant (Hypoestes
phyllostachya) are non-toxic for dogs, cats and horses. Toxic principle "Unknown"; clinical signs "Mild vomiting,
diarrhea". REPORT.md's "hypoestes and codiaeum have no ASPCA entry cited as toxic or non-toxic" is wrong: hypoestes
cites five non-toxic entries. Collisions: see R3.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/polka-dot-plant

- **HY1 Important.** `care.watering.approach` (`confirmed`, rhs + mbg + ncsu) opens "Keep the mix lightly moist and
  well drained". No cited page says that. The RHS says "Water freely in growth and sparingly in winter", MBG gives
  "Water: Medium", and NC State tags it "drought intolerant". The rest of the claim bundles those three facts (R2).
  https://www.rhs.org.uk/plants/73160/hypoestes-phyllostachya-v/details Fix: drop the opening sentence. Give the RHS
  line as single-source and MBG plus NC State's drought intolerance as a separate claim.
- **HY2 Minor.** `safety.aspca.listed_as[4]` is the Measles Plant entry. Its scientific name is "Acantha", not
  Hypoestes phyllostachya, although its other names are this plant's. No conflict explains why it counts as a species
  entry. Fix: add a `safety.aspca` conflict that says so. The other four entries carry the species match, so the
  values do not change.
- **HY3 Minor.** `identification.mature_size_indoors` gives the RHS figure only as "a maximum of 30 cm". The RHS
  page also gives "Max Height 0.1-0.5 metres". The RHS "Synonyms" (Eranthemum sanguinolentum, Hypoestes
  sanguinolenta) are marked "misapplied", which the record notes correctly. Fix: report the 0.1 to 0.5 m band too.
- **HY4 Minor.** `health.disorders[2].action` (pinching leggy plants) does not remedy faded leaves, which is the
  disorder's subject. `health.diseases[1].likely_causes` says "NC State says root rot can occur", which is not a
  cause. Fix: give the light remedy, or `unknown`. Give the cause NC State links to root rot, or `unknown`.

Checked and correct: `minimum_c` 16 and `ideal_c` 21 to 27 (UMD 60 °F night and 70 to 80 °F day; no species page
gives a figure); RHS H1B; USDA 10 to 11 (NC State, MBG); Kew native row Madagascar only.

## codiaeum-variegatum

Pet safety: values correct. No ASPCA entry under any name: `listed: false`, `match: none`, and all three animals
`not-listed`. The croton genus collision is recorded; the Joseph's coat collision is not (R3).

- **CD1 Important.** `safety.clinical_signs` (single-source, uf) holds UF's pet remark: "Keep children and pets from
  nibbling on crotons' leaves, as they're known to possess irritating and poisonous qualities". That is another
  publisher's pet remark, not ASPCA clinical signs. `safety.toxic_principles` adds "The ASPCA has no entry for this
  plant" to the principle. REPORT.md's statement that `toxic_principles` "holds only a toxic principle" is wrong for
  this record. https://gardeningsolutions.ifas.ufl.edu/plants/ornamentals/crotons/ Fix: `clinical_signs`
  `unknown` (no ASPCA entry). Move UF's remark into the `safety.aspca` conflict (conflicts[5]) with NC State's.
  `toxic_principles`: "diterpene esters (NC State)" only.
- **CD2 Minor.** `identification.mature_size_indoors` is `confirmed` with "2 to 4 ft (MBG; NC State says up to about
  3 ft)". These are two different figures. Fix: `conflicting`, or give each as its own claim.
- **CD3 Minor.** The RHS var. pictum page lists pests ("scale insects and glasshouse red spider mite"), but neither
  is cited from it in `health.pests`.
  https://www.rhs.org.uk/plants/43307/codiaeum-variegatum-var-pictum-v/details Fix: add rhs-pictum to those pest
  claims.
- **CD4 Minor.** UF's species-specific watering check, "New foliage will wilt when thirsty, and can be used as a
  watering guide", appears only in a disorder. `care.watering.check_before_watering` gives only UMD's general method.
  Fix: add UF's check to `check_before_watering` as single-source (uf).

Checked and correct: `minimum_c` 10 (NC State and MBG 50 °F; RHS var. pictum H1B); MBG's "bring indoors before night
temperatures reach 50°F"; USDA 11 to 12; the native-range conflict, which gives MBG's "Bolivia, Ecuador" summary line,
the var. pictum summary "Southern India, Sri Lanka, Malaysia", RHS "India, Sri Lanka, Malaya" and UF "India and
Malaysia", all as the pages say; the 13 Kew native rows; and the Dracaena surculosa look-alike (NC State "often
confused with").

## cordyline-fruticosa

Pet safety: correct. A species match through Cordyline terminalis: Baby Doll Ti Plant (dogs, cats and horses) and
Ti-Plant (dogs and cats). Toxic principle saponins; clinical signs as the entries say. The Hawaiian Ti, Giant
Dracaena and Red Palm Lily (non-toxic, Cordyline rubra) collisions are recorded, and no non-toxic value is carried
over. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/baby-doll-ti-plant

- **CO1 Important.** `identification.growth_habit` (`confirmed`, ncsu + mbg) says "Upright, sparsely branched shrub
  or small tree". Neither page says sparsely branched. "Erect" and the open habit are NC State only.
  https://plants.ces.ncsu.edu/plants/cordyline-fruticosa/ Fix: drop "sparsely branched". Attribute the habit to NC
  State and the shedding of lower leaves to MBG, each single-source.
- **CO2 Minor.** The resolution of conflicts[4] (humidity) says "both sources raise brown leaf tips in dry air". MBG
  does not; it says only that the plant is easy to grow "as long as its high humidity needs can be met". Fix: credit
  the leaf-tip remark to NC State only.

Checked and correct: `minimum_c` 18 (MBG "Requires a minimum of 65°F in winter"); `ideal_c` 18 to 35 (NC State 65
to 95 °F); USDA 10 to 12; `care.pruning` `unknown`; the 11 Kew native rows. The RHS page gives only names and
synonyms, as the record says.

## dracaena-reflexa

Pet safety: correct. A species match: Malaysian Dracaena (Dracaena reflexa; Song of India, Pleomele) is toxic for
dogs, cats and horses. Lance Pleomele (non-toxic, "Draceana spp.") is correctly not counted. The RHS 'Song of India'
line "Pets… Harmful if eaten" is in the conflict. No D. marginata facts. NC State (var. reflexa), MBG ('Variegata',
which describes the species) and both RHS pages were read.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/malaysian-dracaena

- **DR1 Minor.** `identification.summary` is `confirmed` (mbg + rhs), but "glossy" is RHS only; MBG does not use the
  word. Fix: drop "glossy" or credit it to the RHS.
- **DR2 Minor.** The `growing_conditions.soil` conflict sets MBG's "peaty" against the RHS's "peat-free". The RHS
  says peat-free as house policy, not as a need of the plant. The resolution's statement that all sources agree on a
  loam-based mix is not in NC State's prose, which suggests perlite or sand for drainage. Fix: see R8. Reword the
  resolution to what each page says.

Shared: R1 (`safety.people`), R2 (`care.watering.approach`), R5, R6, R8.

Checked and correct: `minimum_c` 18 (MBG 65 °F); `ideal_c` 18 to 24 (NC State 65 to 75 °F); RHS H1B on both pages;
USDA 11 to 12; RHS 'Song of India' "Name Status Not established"; Kew native rows (Aldabra, Chagos, Comoros,
Madagascar, Mauritius, Mozambique, Rodrigues, Réunion, Seychelles).

## dracaena-braunii

Pet safety: correct. There is no entry for the plant itself. The genus entries Dracaena and Ribbon Plant (Dracaena
spp.) list dogs and cats as toxic. Horses are toxic through Corn Plant (Dracaena fragrans) as a related species, at
`match: genus`. The non-toxic Lance Pleomele and Bamboo entries are correctly not counted. The Chlorophytum "ribbon
plant" collision is missing (R3).

- **DB1 Important.** `identification.summary` (`confirmed`, ncsu + mbg) calls the plant "woody-stemmed". MBG gives
  "Type: Herbaceous perennial", while NC State's attributes say "Woody". That is a hidden conflict under `confirmed`.
  https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=282309&isprofile=1&basic=Dracaena%20sanderiana Fix:
  drop "woody-stemmed" from the summary, or add a conflict and mark the stem description `conflicting`.

Shared: R1 (NC State "The sap can cause skin irritation"), R3, R5, R8, R10.

Checked and correct: NC State's water-culture instruction "Change the water weekly" is correctly left out, and no
schedule appears. `minimum_c` 16 (UMD night range; no species page gives a figure; RHS H1B). Hardiness `conflicting`
(NC State 10a to 10b; MBG summary 9 to 12, text 10 to 12). NC State "Previously known as: Dracaena braunii". The RHS
braunii page is empty, as the record says. Kew rows under both keys.

## dracaena-angolensis

Pet safety: correct. There is no entry for the plant itself. The genus entry Dracaena and the related-species entries
Snake Plant and Mother-in-Law's Tongue (Sansevieria trifasciata) list dogs and cats as toxic (signs "Nausea,
vomiting, diarrhea"). Horses are toxic through Corn Plant (D. fragrans). The ASPCA's Golden Birds Nest also lists
horses; it is not cited, but the value does not change.

- **DA1 Important.** `identification.leaves` (`confirmed`) gives "grey-green with darker horizontal stripes (NC
  State, MBG, RHS)". NC State says "with longitudinal stripes", and the RHS says "dark green colour cross-banded with
  a paler green". Only MBG matches the record. The summary's "banded grey-green" has the same problem.
  https://plants.ces.ncsu.edu/plants/dracaena-angolensis/ Fix: `conflicting`, with each page's wording; add a
  conflicts entry.
- **DA2 Minor.** `care.watering.approach` opens "Water sparingly", while MBG says "Water semi-regularly during the
  growing season". `check_before_watering` says UMD's lift test "can be used with any pot", which UMD does not say.
  Fix: give MBG's growing-season line, and cut "with any pot".

Shared: R1, R2 (`seasonal_adjustment`), R5, R6. NC State's "water only about every 2 weeks in summer and monthly in
winter" is correctly not repeated.

Checked and correct: `minimum_c` 16 (UMD; NC State "below 55 degrees Fahrenheit" = 13 °C; RHS H1B); MBG zones 10 to
11; the UMD finger test is correctly not applied to this succulent; Kew native rows Angola, Zambia, Zimbabwe.

## beaucarnea-recurvata

Pet safety: correct. A species match: Pony Tail and Bottle Palm (Beaucarnea recurvata) and Bottle Palm 2 (Nolina
tuberculata, a GBIF synonym, "Nolina tuberculata hort.") are non-toxic for dogs, cats and horses. NC State's
non-toxic tags are noted in the conflict. The elephant-foot collision with the toxic yucca is missing (R3).
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/pony-tail

- **BR1 Important.** `care.watering.signs_of_underwatering` is `single-source` (uf), but it is an inference. UF says
  only that "supplemental irrigation in the dry season produces darker green leaves and less tendency for leaf fall",
  and the record adds "which suggests paler leaves and more leaf fall when dry".
  https://gardeningsolutions.ifas.ufl.edu/plants/trees-and-shrubs/trees/ponytail-palm/ Fix: `estimated`, or
  `unknown`. UF's sentence can stay as context.
- **BR2 Important.** `growing_conditions.temperature.hardiness[0]` is `conflicting` because MBG's text says "zone 10"
  and its summary "10 to 11". MBG's text reads "Winter hardy to USDA Zone 10", which means hardy down to zone 10. That
  agrees with its summary, with NC State's 10a to 11b and with UF's 10A to 11. Fix: `confirmed`, zones 10 to 11; drop
  the hardiness conflict.
- **BR3 Minor.** `care.watering.approach[0]` gives MBG's "regularly" as summer advice for the houseplant. MBG says
  "Outdoors in summer, plants should be given regular water but allowed to dry out between applications". Fix: say
  it is MBG's outdoor advice.

Checked and correct: `minimum_c` 16 (UMD; NC State "hardy to 50 degrees F"; RHS H1C); the Asparagaceae family
conflict; Kew native rows Mexico Gulf, Northeast and Southwest.

## yucca-gigantea

Pet safety: correct. There is no entry for the plant itself. The genus entry Yucca (Yucca spp.) lists dogs, cats and
horses as toxic, with signs "Dogs, cats: Vomiting; Horses: liver disease, dermatitis". UF's "safe around kids" is
handled, and the elephant-foot collision with the non-toxic Pony Tail is recorded. NC State "Causes Contact
Dermatitis: No" and the RHS "Skin allergen" and "Pets (dogs, cats): Harmful if eaten" are reported correctly.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/yucca

- **YU1 Important.** `growing_conditions.temperature.minimum_c` is 16, and `ideal_c` is 21 to 32. The `ideal_c`
  figures come from UF ("It prefers temperatures between 70°F and 90°F") and NC State ("When grown outdoors, it
  thrives in warm climates with temperatures between 70 to 90 degrees Fahrenheit"). Under the safety-first rule and
  the batch-05 MC1 precedent, the highest minimum from a cited page is 21. The batch's own
  heptapleurum-actinophyllum takes 18 from NC State's preferred range the same way. The resolution's claim that 16
  "is the highest minimum among the cited sources" is wrong. So is `research_confidence.reason`'s "minimum_c comes
  from UMD's general range rather than a species page".
  https://gardeningsolutions.ifas.ufl.edu/plants/ornamentals/spineless-yucca/ Fix: `minimum_c: 21`, with the spread
  recorded (NC State 10 °C, UMD 16, RHS H2). Or state in the conflict why an outdoor preferred range is excluded, and
  apply that rule across the batch.

Shared: R5, R7.

Checked and correct: RHS H2; USDA NC State 10 to 12, MBG 9 to 10, UF 9b to 11 as a conflict; the MBG and RHS pages
under Yucca elephantipes; Kew native and introduced rows.

## heptapleurum-arboricola

Pet safety: correct. There is no entry for the plant itself. The genus entry Schefflera lists dogs and cats as toxic
(calcium oxalate crystals; signs as recorded). Horses are toxic through the related species Australian Ivy Palm
(Brassaia actinophylla), at `match: genus`. NC State's "All parts of this plant are seriously toxic to dogs and cats"
is in the conflict. The "umbrella plant" collision with the non-toxic Eriogonium is missing (R3).
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/schefflera

- **HA1 Minor.** `identification.leaves` attributes "Glossy, leathery leaves" to "(NC State, MBG, RHS)". Only the RHS
  says leathery ("long-stalked, leathery leaves composed of 7-9 glossy leaflets"). Fix: credit "leathery" to the RHS.

Shared: R3, R5, R8, R9, R10.

Checked and correct:
- Temperature: `minimum_c` 16 (NC State "will not dip below 60 degrees"; MBG "Indoor temperatures should not dip
  below 60 degrees F. in winter"); RHS H1C; `ideal_c` null.
- Hardiness: USDA zones 9b to 12b (NC State) and 10 to 12 (MBG).
- Light: "curtain filtered sun (3-4 hours per day)" (MBG) and "filtered light … for 3 to 4 hours daily" (NC State).
- Leaflet sizes: NC State "2-4.5 inches" against MBG "to 4-6" long".
- Pests: NC State's insect list links soft and armored scale and banded greenhouse thrips.
- Leaf drop: "Leaves will drop if soils become too moist or too dry" (MBG); "If the soil is too wet or too dry the
  leave will drop off" (NC State).
- `safety.people` matches NC State (low severity, calcium oxalate crystals, contact dermatitis Yes, gloves).
- Kew native rows: Hainan and Taiwan.

## heptapleurum-actinophyllum

Pet safety: correct. A species match through Brassaia actinophylla: Umbrella Tree (dogs, cats), Australian Ivy Palm
(dogs, cats, horses) and Octopus Tree ("Schefflera or Brassia actinoplylla", dogs, cats). Toxic principles
"Terpenoids, saponins, insoluble oxalates", with NC State's "Terpenoids, saponins, insoluble calcium oxalates" as
the second publisher. Both ASPCA descriptions of the signs are given.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/australian-ivy-palm

- **HC1 Minor.** `growing_conditions.temperature.summary` cites ncsu and mbg, but MBG gives no temperature, only
  "warm, humidified areas". The RHS band that makes it a conflict is not cited in the claim. Fix: sources ncsu and
  rhs.
- **HC2 Minor.** `health.diseases[2]` says "NC State says it has no serious problems" as a disease record. NC State's
  sentence continues "…but suffers occasionally from aphids, mealybugs, spider mites, thrips, and scale. Bacterial
  leaf spot and soft rot occur when soils are too wet". The record lists both diseases in [0] and [1]. Fix: cite only
  the RHS "Generally disease-free" there, or drop the entry.
- **HC3 Minor.** `safety.aspca.listed_as` omits the ASPCA's Starleaf entry (Brassaia actinophylla, dogs and cats
  toxic), although "starleaf" is in `common_names`. Fix: add it; the values do not change.

Shared: R5, R8, R9.

Checked and correct:
- Temperature: `minimum_c` 18 and `ideal_c` 18 to 32 (NC State "above 60 degrees Fahrenheit" and "65 to 90 degrees
  Fahrenheit"; the low end of the preferred range is the highest minimum); RHS H1B.
- Hardiness: USDA 10 to 12 (NC State, MBG).
- Size: the conflict (NC State 4 to 6 ft, MBG 6 to 15 ft, RHS 2.5 to 4 m).
- Leaflet counts: NC State 5 to 18, MBG 7 to 16, RHS 5 or more.
- Flowers: MBG's "long stalks (to 2')".
- Look-alike: NC State's "often confused with: Plerandra elegantissima".
- Name: gbif_key 11008739 is accepted and matches the catalogue's `accepted_usage_key`; 3038546 (Schefflera
  actinophylla) is a GBIF synonym.
- Kew native rows: New Guinea, Northern Territory and Queensland.

## Counts per record

| Record | Critical | Important | Minor |
|---|---|---|---|
| hypoestes-phyllostachya | 0 | 1 | 3 |
| codiaeum-variegatum | 0 | 1 | 3 |
| cordyline-fruticosa | 0 | 1 | 1 |
| dracaena-reflexa | 0 | 0 | 2 |
| dracaena-braunii | 0 | 1 | 0 |
| dracaena-angolensis | 0 | 1 | 1 |
| beaucarnea-recurvata | 0 | 2 | 1 |
| yucca-gigantea | 0 | 1 | 0 |
| heptapleurum-arboricola | 0 | 0 | 1 |
| heptapleurum-actinophyllum | 0 | 0 | 3 |
| Shared (R1 to R10) | 0 | 4 | 6 |
| **Total** | **0** | **12** | **21** |

## Checked and correct

- Pet safety for all ten records: `listed`, `match`, dogs, cats and horses agree with the ASPCA pages and README rule
  5.
  - Species matches: hypoestes, cordyline (through C. terminalis), reflexa, beaucarnea (through Nolina tuberculata
    for one entry) and actinophyllum (through Brassaia actinophylla).
  - Genus or related-species carry-over of toxic findings only: braunii, angolensis, arboricola and yucca.
  - Codiaeum is correctly `not-listed` for all three animals.
  - No non-toxic value is carried over from another plant's entry. Red Palm Lily, Lance Pleomele and Bamboo are
    correctly excluded.
  - Collisions are missing in five records (R3).
- Names, WFO ids, authorship, group and family match `catalogue.json` for all ten. The two GBIF keys that differ
  (braunii, arboricola) follow the provisional rulings and are explained in a conflict (R10).
- No record contains a watering schedule. NC State's fixed intervals for angolensis and its weekly water change for
  braunii are correctly left out.
- °F to °C conversions are right throughout. `minimum_c` is right for nine records; yucca is wrong (YU1).
- RHS bands (H1B, H1C, H2) and USDA zones match the pages in every record. The beaucarnea zone "conflict" is a
  misreading (BR2).
- Kew native-range rows match GBIF's WCVP distribution rows for all ten records.
- Copycheck at 10 and 7 words: nothing copied.
- REPORT.md statements found to be wrong: hypoestes has "no ASPCA entry cited" (it cites five, HY); `toxic_principles`
  "holds only a toxic principle" (CD1); and, by implication, yucca's minimum (YU1).

## What each record needs

- **hypoestes-phyllostachya:** HY1, HY2, HY3, HY4; shared R2 (growth_habit[0], leaves, flowers), R3 (flamingo plant,
  baby's tears), R5, R7.
- **codiaeum-variegatum:** CD1, CD2, CD3, CD4; shared R2 (flowers, growth_habit, leaves, seasonal_care), R3 (Joseph's
  coat), R5, R8.
- **cordyline-fruticosa:** CO1, CO2; shared R2 (leaves), R5, R7.
- **dracaena-reflexa:** DR1, DR2; shared R1, R2 (watering.approach), R5, R6, R8.
- **dracaena-braunii:** DB1; shared R1, R3 (ribbon plant), R5, R8, R10.
- **dracaena-angolensis:** DA1, DA2; shared R1, R2 (seasonal_adjustment), R5, R6.
- **beaucarnea-recurvata:** BR1, BR2, BR3; shared R3 (elephant foot tree), R5, R6, R8.
- **yucca-gigantea:** YU1; shared R5, R7.
- **heptapleurum-arboricola:** HA1; shared R3 (umbrella plant), R5, R8, R9, R10.
- **heptapleurum-actinophyllum:** HC1, HC2, HC3; shared R5, R8, R9.
- **Repository:** R4 (remove `research/plants/aspca-index.json`).
