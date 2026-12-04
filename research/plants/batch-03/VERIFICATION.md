# Batch 03: independent verification

Checked on 2026-12-04 by a read-only fact-checker. No record was edited. Every cited page was fetched with
`tools/fetch_text.py` (ASPCA pages through `aspca_lookup.py`) and read; quotes below come from those fetched texts.
REPORT.md was treated as unverified.

How the checks were run:

- Pet safety first. `aspca_lookup.py` was run for every scientific name, synonym and common name in the ten records
  (114 names), every matching ASPCA entry was opened, and `listed`, `match`, `listed_as`, dogs, cats and horses were
  compared with README rule 5. Non-toxic was never carried over from a genus or related-species entry; toxic was.
  Every common-name collision the lookup found was checked for a conflicts entry.
- Each record was flattened to `path [basis] [sources]: text` and every claim was compared with the cited pages
  (NC State, MBG, RHS, UF, ASPCA, WFO, GBIF and every UMD page). Confirmed claims were checked for two different
  publishers by script (none has fewer than two, none is UMD only) and by content.
- RHS hardiness codes were read from the line after the H1A to H7 legend; `minimum_c` was recomputed from every cited
  source and the degree F conversions were redone.
- Kew native ranges were read from the WCVP rows ("The World Checklist of Vascular Plants (WCVP)") of the GBIF
  distributions endpoint, re-fetched in full.
- Names were compared with `catalogue.json` and `tools/name-decisions.tsv`, including the ceropegia ruling and the
  WFO output for Senecio, Curio and Kleinia.
- Own-words check: `copycheck.py` at 10 words and at `--n 7` found nothing. It was also run at `--n 6`: 47 runs of
  exactly 6 words, none longer (stock phrases such as "heavily infested plants should be discarded", sources' soil
  names and numbers). Nothing near the threshold needs fixing; the closest paraphrases are listed under R6.
- No record contains a watering schedule. The only feeding intervals (syngonium, hoya, zebrina, spathacea,
  scindapsus, ceropegia) are recorded as the source's advice.
- `python3 -I tools/validate.py batch-03/*.json`: `10/10 records valid`.
- `python3 -I tools/copycheck.py batch-03/*.json`: `0 copied run(s) of 10+ words`.
- `python3 -I tools/copycheck.py --n 7 batch-03/*.json`: `0 copied run(s) of 7+ words`.

Severity: **Critical** = wrong pet-toxicity value, or care advice that could kill the plant or harm a person or pet.
**Important** = unsupported claim, wrong basis, copied text, broken rule. **Minor** = wording or a weak choice.

Result: **0 Critical, 8 Important, 18 Minor** (13 per-record Minor plus R3 to R7, the shared Minor items, counted
once each). No pet-toxicity value (dogs, cats, horses) is wrong in any record.

## Findings that recur across records

R1 and R2 are listed under each record and counted there. R3 to R7 are listed once here and not repeated in the
per-record counts.

1. **R1. Important. UMD's finger test offered as the watering check for succulents, though UMD calls succulents an
   exception.** UMD says the 2-inch finger test "works for most plants but there are exceptions like succulents and
   cacti which need far less water". Affects ceropegia (CE1) and senecio (SE1).
   https://extension.umd.edu/resource/watering-indoor-plants
2. **R2. Important. `temperature.summary` is `confirmed` although the record's own temperature conflict shows the
   sources disagree.** Affects scindapsus (SC1) and syngonium (SY1). The batch-02 fix FB1 made the same summary
   `conflicting`.
3. **R3. Minor. UMD's general temperature and humidity page is not used.** No batch-03 record cites it (REPORT says
   so). It gives foliage plants 70 to 80 F by day and 60 to 68 F at night, and says all indoor plants except cacti and
   succulents benefit from raised humidity. Four records say humidity is `unknown` (ceropegia, scindapsus,
   tradescantia-fluminensis, tradescantia-spathacea) and four have an H-band top as the only minimum (ceropegia 10,
   fluminensis 10, epipremnum 15, spathacea 15). Not a rule break, because the page is not cited, but it would have given
   a labelled general figure. https://extension.umd.edu/resource/temperature-and-humidity-indoor-plants
4. **R4. Minor. "No source used here gives ..." in a claim whose basis is `single-source` and whose source is a UMD
   general page.** The text contradicts the basis. Affects care.fertilising and care.repotting in rhaphidophora,
   senecio (fertilising), scindapsus (repotting), fluminensis, spathacea (repotting), zebrina (repotting). Fix: say
   "No source for this plant; UMD's general guidance is ..." and keep the UMD wording.
5. **R5. Minor. RHS "Generally disease-free" not recorded as a conflict.** Hoya (RHS: "Generally disease-free"),
   epipremnum (same) and senecio (same) list root rot from NC State, and MBG for senecio, with no conflict, unlike
   scindapsus, syngonium, fluminensis, spathacea and zebrina, which record it. https://www.rhs.org.uk/plants/353584/curio-rowleyanus/details
6. **R6. Minor. Cultivar blurbs that track the source's phrasing** (all under 7 words, so copycheck is clean):
   ceropegia 'Silver Glory' ("silver variegated and apple shaped leaves, each leaf has a dark green line" becomes
   "Silver-variegated, apple-shaped leaves, each with a dark green line") and hoya 'Variegata' ("leaf center green with
   creamy white border" becomes "Green leaf centre with a creamy white border"). Fix: reword.
7. **R7. Minor. NC State's pet remark sits only inside a conflicts entry, not in a claim.** README rule 5 says other
   sources' toxicity notes are added as claims. Rhaphidophora ("toxic if ingested. Exercise caution when pets or
   children are nearby", tags problem for cats and dogs), epipremnum, senecio (NC State: "toxic to both humans and
   pets"), spathacea and zebrina. The conflicts entries already say the remark is not an ASPCA finding; add a
   single-source claim (ncsu) so the remark is not lost. https://plants.ces.ncsu.edu/plants/rhaphidophora-tetrasperma/

## ceropegia-linearis-subsp-woodii

Pet safety: correct. The ASPCA has no entry for Ceropegia or string of hearts under any name (lookups for Ceropegia,
string of hearts, string of pearls and the record's other names found nothing). `listed: false`, `match: none`, all
animals `not-listed`; toxic_principles, clinical_signs and people are `unknown`. NC State's page has no toxicity remark
and no poison tags. The "rosary vine / rosary plant" collision with the toxic Rosary Pea entry is recorded as a
conflict and the app is told not to match it. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/rosary-pea

- **CE1 Important (R1).** `care.watering.check_before_watering` is `confirmed` (ncsu, umd-watering) and gives UMD's
  finger test and lift-the-pot test as the check, for a succulent whose NC State advice is to let the mix "dry out
  completely". UMD says its finger test has exceptions "like succulents and cacti". The record cites that UMD remark
  only as "succulents need far less water". Advice that a person could follow by watering whenever it is dry 2 inches
  down. https://extension.umd.edu/resource/watering-indoor-plants Fix: make the check `single-source` (ncsu, "let the
  mix dry out completely"), and say UMD's finger test is for most plants and names succulents as an exception.
- **CE2 Minor.** `growing_conditions.soil` says NC State gives "slightly acidic to neutral". NC State's attributes list
  Acid (<6.0) and Neutral (6.0-8.0); "slightly" is not on the page. https://plants.ces.ncsu.edu/plants/ceropegia-woodii/
  Fix: "acid to neutral".
- **CE3 Minor (R3).** Humidity is `unknown`; the only minimum is the H1C band top (10, stated plainly in the record).
- **CE4 Minor (R6).** 'Silver Glory' wording.

## epipremnum-pinnatum

Pet safety: correct. No ASPCA entry names E. pinnatum, dragon-tail plant, centipede tongavine, taro vine as its own
species, or any synonym. `match: related-species` through four E. aureum entries (Devils Ivy, Golden Pothos, Ivy Arum,
Taro Vine): dogs and cats toxic, horses toxic (Devils Ivy entry only, which counts: an animal is toxic if any entry
says so). No non-toxic value is carried. The collisions "taro vine", "money plant" (ASPCA Money Tree, non-toxic),
"silver vine" and "pothos" are recorded as a conflict. The NC State and RHS remarks are kept out of the pet values.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/devils-ivy

- **EP1 Important.** About fifteen claims are `confirmed` by NC State and the RHS (summary, growth habit, stems and
  roots, flowers, size, native range, soil, container, watering approach, pruning, propagation, mealybug, scale and
  spider-mite causes, prevention, people). The record itself says the RHS page may describe golden pothos, not this
  species: the page title is "Epipremnum pinnatum | money plant" and it describes "glossy, heart-shaped, dark green
  leaves ... to 90cm long", and NC State says E. aureum was long treated as E. pinnatum 'Aureum'. Two sources that may
  be about different plants are not two confirmations of one plant. https://www.rhs.org.uk/plants/97816/epipremnum-pinnatum/details
  Fix: where the RHS adds nothing species-specific, make the claim `single-source` (ncsu); keep `confirmed` only for
  statements the RHS makes about the genus or for taxonomy (family, range, name status).
- **EP2 Minor (R5).** The RHS says "Generally disease-free"; the root-rot claims are NC State only with no conflict.
- **EP3 Minor (R3).** minimum_c 15 is the H1B band top (10 to 15), stated plainly in the record; humidity is
  single-source (ncsu).

## hoya-kerrii

Pet safety: correct. Species-level ASPCA entry "Sweetheart Hoya" (Hoya kerrii): non-toxic to dogs, cats and horses;
`match: species`. NC State's name "sweetheart plant" is the ASPCA name for heartleaf philodendron (toxic, horses
included); recorded as a safety conflict and the app is told not to match on it. No other Hoya entry is a match for
this species (Honey Plant, Wax Plant, Porcelain Flower, Silver Pink Vine are other species). NC State's tags say
non-toxic to cats, dogs and horses. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/sweetheart-hoya

- **HK1 Minor.** UF's page is for the genus Hoya (mostly H. carnosa) and is used as half of the confirmation for three
  `confirmed` claims: `check_before_watering` (uf, umd-watering), `seasonal_adjustment` (rhs, uf) and `repotting` (rhs,
  uf). The record labels it "genus-level", but a genus page is not a species statement.
  https://gardeningsolutions.ifas.ufl.edu/plants/houseplants/hoya/ Fix: `single-source` (the species-specific one) or
  `estimated`.
- **HK2 Minor (R5, R6).** RHS "Generally disease-free" not recorded; 'Variegata' wording.

## rhaphidophora-tetrasperma

Pet safety: correct. No ASPCA entry for Rhaphidophora, mini monstera, dwarf monstera, Monstera Ginny or Philodendron
Ginny (lookups found nothing); `match: none`, all animals `not-listed`. The Swiss Cheese Plant (Monstera deliciosa) and
Heartleaf Philodendron entries are correctly not used, and the collision is a conflict. NC State's toxic remark is not
an ASPCA value. Confidence `low` is right (README: "most care claims are single-source"; 42 of 56 claims are
single-source and the RHS page has no care text). https://plants.ces.ncsu.edu/plants/rhaphidophora-tetrasperma/

- **RH1 Important.** The cultivar 'Variegata' is `confirmed` (ncsu, rhs-var) but the RHS page gives no description of
  the leaves: it says only "variegatged mini monstera" and "Name Status: Not established". The leaf description ("tiny
  plant, variegated and deeply serrated leaves") is NC State alone, and "deeply serrated" became "deeply cut".
  https://www.rhs.org.uk/plants/527326/rhaphidophora-tetrasperma-variegata/details Fix: `single-source` (ncsu) and
  say "deeply serrated", with the RHS name status as a separate remark.
- **RH2 Important.** `safety.clinical_signs` is `single-source` (ncsu) and lists mouth irritation, heavy drooling,
  difficulty swallowing and breathing and stomach irritation "if it is eaten", saying "NC State does not separate pets
  from people". NC State does separate them: those symptoms are under "Poisonous to Humans: Poison Symptoms".
  This is NC State human poisoning used as clinical signs for pets. (In the tradescantia records NC State's text does say
  "pets or humans", so those are different.) https://plants.ces.ncsu.edu/plants/rhaphidophora-tetrasperma/
  Fix: `unknown`, no sources; the symptoms stay in `safety.people`.
- **RH3 Minor (R4, R7).** "No source used here gives ..." on fertilising and repotting, which cite UMD; NC State's pet
  remark only in a conflict.

## scindapsus-pictus

Pet safety: correct. Species-level ASPCA entry "Satin Pothos" (Scindapsus pictus; additional name Silk Pothos): toxic
to dogs, cats and horses; `match: species`. The Marble Queen entry (golden pothos, filed as Scindapsus aureus) is a
different plant and is explained in a conflict. Satin pothos does not take on pothos facts. NC State's tags say
problem for cats, dogs and horses. The RHS "Pets" line is not used as a pet value, and `safety.people` uses the RHS
line "Harmful if eaten; skin/eye irritant", which is the separate human line on the page.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/satin-pothos

- **SC1 Important (R2).** `temperature.summary` is `confirmed` (ncsu, mbg). The two sources differ on the minimum:
  NC State says cooler air than 65 F "is not tolerated", MBG says to avoid below 60 F (16 C), and the record's own
  temperature conflict also lists the RHS H1C band and USDA zones 11 to 12. `minimum_c` 18 is correctly the highest
  minimum. https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=297512&isprofile=1&basic=Scindapsus%20pictus
  Fix: `conflicting`.
- **SC2 Minor.** The ASPCA also lists "Variegated Philodendron" (Scindapsus, Philodendron spp; toxic to dogs and cats),
  a genus-level entry that names Scindapsus. It is not cited, and the Marble Queen entry is cited only in a conflict.
  README rule 5: the record cites all entries. Values are unchanged (toxic).
  https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/variegated-philodendron
- **SC3 Minor.** `identification.leaves` says mature leaves "may be entire or deeply lobed on each side (pinnate)".
  NC State, MBG and the RHS say "pinnately lobed"; "deeply" and "on each side" are not on the pages (same family of slip
  as batch-02 R6).
- **SC4 Minor.** `care.seasonal_care` is `unknown`, but MBG says to reduce watering and fertilising over winter, which the
  record already uses in `seasonal_adjustment`.
- **SC5 Minor.** Common name "Satin pothos" cites rhs-argyraeus, whose page title and common name are "satin potho"; the
  source title in the record says "satin pothos". https://www.rhs.org.uk/plants/119870/scindapsus-pictus-argyraeus/details
- **SC6 (R3, R4).** Humidity `unknown`; repotting wording. Counted under R3 and R4.

## senecio-rowleyanus

Pet safety: correct. No ASPCA entry names Senecio rowleyanus, Curio or Kleinia. `match: genus` through three entries
whose scientific name is "Senecio species" (Golden Ragwort, Groundsel, Ragwort): toxic to dogs, cats and horses,
carried over for safety with a conflicts entry; the clinical signs are written about ragwort and the record says so.
No Curio or Kleinia entry exists, so the genus carry-over rests on the catalogue name Senecio, and the record says the
app must not call the plant safe under Curio. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/ragwort

- **SE1 Important (R1).** `care.watering.check_before_watering` is `single-source` (umd-watering) and gives the finger
  test as the only check for string of pearls. UMD's own page lists succulents as an exception to that test, and NC State
  warns the plant is fussy and should not dry out completely, while MBG says to let it dry between waterings. The record
  already flags the NC State and MBG disagreement under `care.watering.approach`.
  https://extension.umd.edu/resource/watering-indoor-plants Fix: say UMD's method is for most plants and names
  succulents as an exception; do not offer it as this plant's check, or mark it `estimated` with reasoning.
- **SE2 Minor (R5).** The RHS says "Generally disease-free"; root rot is NC State and MBG, with no conflict entry.
  https://www.rhs.org.uk/plants/353584/curio-rowleyanus/details
- **SE3 Minor.** `name_check: verified` is right (WFO and GBIF both accept Senecio rowleyanus), the record documents
  the Curio and Kleinia names well and matches the catalogue (id, wfo_id, gbif_key, authorship H.Jacobsen). But
  `tools/name-decisions.tsv` has no row for it, and its Senecio radicans row says "WFO ... places the string of pearls
  in Curio (C. rowleyanus)". The fetched WFO output says otherwise: Senecio rowleyanus H.Jacobsen is placed under
  Senecio; Kleinia rowleyana is also returned; Curio rowleyanus is a synonym placed under Kleinia/rowleyana. GBIF accepts
  Senecio rowleyanus M.Jacobs, 1968, and has no common name. Not a record error; the coordinator should reconcile the
  tsv note and the two sibling records (curio-radicans uses Curio).
  https://list.worldfloraonline.org/matching_rest.php?input_string=Curio%20rowleyanus
- **SE4 (R4, R7).** Fertilising wording; NC State pet remark ("toxic to both humans and pets") not a claim.

## syngonium-podophyllum

Pet safety: correct. Three species-level entries (Arrow-Head Vine, Nephthytis, Green Gold Naphthysis; Syngonium
podophyllum): dogs and cats toxic in all three, horses toxic in the first two only. Horses are therefore toxic (any
entry), and the record cites all three. `match: species`. No pothos or philodendron facts are borrowed.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/green-gold-naphthysis

- **SY1 Important (R2).** `temperature.summary` is `confirmed` (ncsu, mbg, rhs): NC State and MBG say only "warm" and
  give USDA zones 10 to 12, while the RHS gives H1A and "a minimum winter temperature of 15C"; the record's own temperature
  conflict says the zones are colder than the RHS figure. `minimum_c` 15 is correct as the highest figure. Fix:
  `conflicting`. https://www.rhs.org.uk/plants/17899/syngonium-podophyllum/details
  Confidence `high` is checked below: it meets the README table as written, but the minimum rests on one source, `ideal_c`
  is empty, watering signs and every pest and disease action are single-source UMD wording, and the temperature basis
  is wrong as above. The coordinator may prefer `medium` until these are settled.
- **SY2 Minor.** `mature_size_indoors` is `confirmed` with different figures (NC State and MBG 3 to 6 ft, 0.9 to 1.8 m;
  RHS 1.5 to 2.5 m and "to 2m"). The ranges overlap, but other records in this batch mark the same pattern
  `conflicting`.
- **SY3 Minor.** NC State lists "Banded Greenhouse Thrips" (and aphids, mealybugs, mites) among its common insect
  problems; thrips are missing from the pest list. https://plants.ces.ncsu.edu/plants/syngonium-podophyllum/

## tradescantia-fluminensis

Pet safety: correct. No ASPCA entry spells the species correctly. Three entries (Inch Plant, Variegated Inch Plant,
Variegated Laurel; scientific name "Tradescantia flumeninsis", additional name Speedy Henry, which is a T. fluminensis
cultivar on NC State's page): toxic to dogs, cats and horses, `match: species` (misspelling noted in `listed_as`). The
non-toxic "Giant White Inch Plant" ("Albiflora spp.", no genus; NC State and the RHS list T. albiflora as a former name
of this plant) is not carried over, and toxic wins because an animal is toxic if any entry says so; the safety
conflict says so. The common name "white inch plant" is the same collision. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/giant-white-inch-plant

- **TF1 Minor.** `safety.clinical_signs` is `confirmed` (ASPCA, NC State) but the ASPCA lists only "Dermatitis", while NC
  State adds mouth and stomach irritation, vomiting, a swollen mouth and difficulty breathing "if ingested by pets or
  humans". The sources agree only on skin irritation. Fix: dermatitis `confirmed`, the rest `single-source` (ncsu).
- **TF2 Minor.** MBG's attributes read "Bloom Time: Flowers freely" and "Flower: Showy" while its text says flowers
  "infrequently appear on indoor plants"; the record says MBG says rare. Attribute versus text is a conflict by the
  batch-02 lesson. https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=279259&isprofile=1&basic=Tradescantia%20fluminensis
- **TF3 (R3, R4).** Humidity `unknown`, minimum 10 (H1C band top, stated plainly); fertilising and repotting wording.

## tradescantia-spathacea

Pet safety: correct. No ASPCA entry names T. spathacea, Rhoeo, Moses-in-the-cradle, oyster plant, boat lily or discolor
(the "Haemaria discolor" orchid hits are unrelated). `match: related-species` through the three T. fluminensis entries
and Tahitian Bridal Veil (T. multiflora, dogs and cats): dogs, cats and horses toxic, horses via the fluminensis
entries only. The RHS name "prayer plant" collides with the ASPCA Prayer Plant (Calathea insignis, non-toxic) and is
recorded as a conflict; the non-toxic entry is not used.
https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/tahitian-bridal-veil

- **TS1 Important.** `identification.look_alikes[0].how_to_tell_apart` says "NC State's page for T. zebrina names T.
  spathacea as a plant often mistaken for it". The T. zebrina page lists only T. fluminensis and T. pallida under "often
  confused with"; it is the T. spathacea page that lists T. zebrina (with Aechmea, Guzmania lingulata, Neoregelia and T.
  pallida). The attribution is backwards. https://plants.ces.ncsu.edu/plants/tradescantia-zebrina/
  Fix: "NC State's T. spathacea page lists T. zebrina among the plants it is often confused with", keeping the
  description of the two plants. (The matching claims in fluminensis and zebrina are correct.)
- **TS2 Minor.** `care.pruning` is `confirmed` (rhs, mbg), but the RHS says "Remove faded flowered stems" and MBG says
  plants "may be pruned hard in very early spring": two different practices, not one confirmed statement. Fix:
  `single-source` each, or one claim with both and `single-source`.
- **TS3 (R3, R4, R7).** Humidity `unknown`, minimum 15 (H1B band top, stated plainly); repotting wording; NC State's
  "toxic to humans and pets" remark only in a conflict.

## tradescantia-zebrina

Pet safety: correct. No ASPCA entry names T. zebrina, Zebrina pendula, wandering jew, silver inch plant or wandering dude.
`match: related-species` through the three T. fluminensis entries and Tahitian Bridal Veil: dogs, cats and horses toxic.
The names "inch plant", "wandering jew" and "zebra plant" are recorded as collisions: "Zebra Plant" is an additional
name of the non-toxic ASPCA Prayer Plant (Calathea insignis) and also of Haworthia, Cryptanthus and Aphelandra
entries, none of which is used. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/prayer-plant

- **TZ1 Minor.** `safety.people` cites mbg, but the text states only NC State's and the RHS's remarks; MBG's "Contact with
  plant sap may cause skin irritations" should be in the text or the source dropped.
- **TZ2 (R4, R7).** Repotting wording; NC State pet remark only in a conflict. Minimum 18 is the lower end of NC State's
  65 to 75 F, and the RHS H1C band is recorded as a colder tolerance.

## Counts per record

| Record | Critical | Important | Minor |
|---|---|---|---|
| ceropegia-linearis-subsp-woodii | 0 | 1 | 1 |
| epipremnum-pinnatum | 0 | 1 | 0 |
| hoya-kerrii | 0 | 0 | 1 |
| rhaphidophora-tetrasperma | 0 | 2 | 0 |
| scindapsus-pictus | 0 | 1 | 4 |
| senecio-rowleyanus | 0 | 1 | 1 |
| syngonium-podophyllum | 0 | 1 | 2 |
| tradescantia-fluminensis | 0 | 0 | 2 |
| tradescantia-spathacea | 0 | 1 | 1 |
| tradescantia-zebrina | 0 | 0 | 1 |
| Recurring R3 to R7 (counted once each) | 0 | 0 | 5 |
| **Total** | **0** | **8** | **18** |

## Checked and correct

- **ASPCA values and match types**: every dog, cat and horse value in all ten records matches the entries and README
  rule 5. Ceropegia and rhaphidophora are `none` with `not-listed`. Epipremnum, spathacea, zebrina are `related-species`
  (toxic carried over, no non-toxic claim). Senecio is `genus`. Hoya, scindapsus, syngonium, fluminensis are `species`.
  The non-toxic Giant White Inch Plant, Prayer Plant, Money Tree and Honey Plant entries never override a toxic result
  or fill in a value. The "flumeninsis" misspelling is handled.
- **Name collisions**: every collision the 114-name lookup found is a conflicts entry: rosary vine (ceropegia), taro
  vine, money plant, silver vine, pothos (epipremnum), sweetheart plant (hoya), pothos (scindapsus), inch plant,
  white inch plant, wandering jew (fluminensis), prayer plant (spathacea), zebra plant, inch plant (zebrina),
  Monstera and Philodendron (rhaphidophora), Nephthytis and arrowhead philodendron (syngonium). Satin pothos, mini
  monstera and dragon-tail plant take on no other species' facts.
- **RHS codes**: H1C ceropegia, hoya, scindapsus (both pages), fluminensis, zebrina; H1B epipremnum, spathacea; H2
  senecio; H1A syngonium; rhaphidophora has no rating (RHS page has no care text), as the record says.
- **minimum_c and conversions**: 10 ceropegia and fluminensis (H1C top, said plainly); 15 epipremnum and spathacea (H1B
  top, said plainly); 18 hoya, scindapsus, zebrina, rhaphidophora (65 F); 13 senecio (RHS winter 55 F); 15 syngonium
  (RHS). Each is the highest minimum any cited source gives, and the spread is recorded as a conflict. Conversions
  from F are right (65 F = 18, 60 F = 16, 55 F = 13, 85 F = 29).
- **Kew native ranges** (WCVP rows): ceropegia, hoya, epipremnum, rhaphidophora, scindapsus, syngonium, fluminensis and
  spathacea match; senecio and zebrina have no WCVP rows and the records say so.
- **Names**: ids, groups, wfo_id, gbif_key and authorship match `catalogue.json`; the ceropegia record follows the
  provisional ruling in `tools/name-decisions.tsv` with `name_check: conflict` and a conflicts entry; senecio documents
  Senecio, Curio and Kleinia from the WFO output (see SE3); synonyms and common names each carry a source that says them.
- **UMD shared wording**: the mealybug, scale, whitefly, fungus-gnat, bacterial leaf spot, fungal leaf spot, botrytis,
  excess-light, low-light, fertiliser, repotting and root-rot claims say only what each fetched page says. The batch-02
  "cut away mushy roots", "leaf joints", "yellow rims" and "slightly larger pot" wording is gone.
- **Watering**: no schedule anywhere; checks are the finger test, pot weight and signs (but see R1 for succulents).
- **Basis**: no `confirmed` claim has fewer than two publishers or rests on UMD alone; the wrong-basis cases above are
  content (EP1, RH1, SC1, SY1, TS2, TF1).
- **Confidence**: syngonium `high` meets the README table as written (see SY1 for caveats); rhaphidophora `low` is right
  (RHS has no care text, NC State is the only care source, 42 of 56 claims single-source, no ASPCA entry); the other
  eight are `medium`, consistent with their recorded conflicts.
- **Human versus pet statements**: RHS "Pets" lines are not used as people statements (scindapsus, syngonium use the
  separate human line; epipremnum's RHS line is "Humans/Pets"); NC State human poison is used as pet signs only in RH2.
- **validate.py** and **copycheck.py** (10 words and 7 words): clean (above).


## Fix round 1

After the fixes: `python3 -I tools/validate.py batch-03/*.json` reports 10/10 records valid; `copycheck.py` reports 0
copied runs of 10+ words and `copycheck.py --n 7` reports 0 copied runs of 7+ words. Claim counts were recomputed from
the JSON (587 claims: 172 confirmed, 301 single-source, 34 conflicting, 6 estimated, 74 unknown). Cited URLs were
unchanged apart from one added ASPCA page (Variegated Philodendron, scindapsus), which was fetched with tools/.

Fixed:

- **R1, CE1, SE1**: ceropegia `check_before_watering` is single-source (NC State: let the mix dry out completely) and
  says no source describes a test and that UMD's finger test is not offered because UMD names succulents as an
  exception. Senecio `check_before_watering` is `unknown` with the same explanation.
- **R2, SC1, SY1**: `temperature.summary` is `conflicting` in scindapsus and syngonium (syngonium's text now separates
  the agreed "warm" from the RHS 15 C minimum).
- **R3 (partly, see below)**: UMD's temperature page is cited for humidity (single-source, general) in
  tradescantia-fluminensis, tradescantia-spathacea and scindapsus-pictus, and minimum_c is 16 for the first two
  (UMD's 60 F night figure is the highest minimum cited); scindapsus stays at 18. CE3 and EP3: not applied to
  ceropegia (a succulent; UMD excludes cacti and succulents from its humidity advice) and epipremnum (humidity is
  already single-source NC State; minimum 15 stays the highest cited figure because UMD's page is not cited there).
- **R4, RH3, SC6, SE4, TF3, TS3, TZ2**: the generic feeding and repotting claims now begin "None of the
  plant-specific sources used here gives ... UMD's general ... " so the text matches the single-source UMD basis.
- **R5, EP2, HK2, SE2**: `health.diseases` conflicts added for hoya, senecio and epipremnum (RHS "generally
  disease-free" versus root rot elsewhere).
- **R6, CE4, HK2**: 'Silver Glory', 'Variegata' (hoya) reworded.
- **CE2**: soil text now says NC State lists acid to neutral.
- **EP1**: summary, growth habit, leaves, stems and roots, flowers, size, soil, container, watering approach, pruning,
  first propagation method, pest causes, prevention and people are single-source (NC State); native range cites Kew
  and NC State; an `identification` conflict records that the RHS page may describe golden pothos; confidence is `low`
  (was medium) with a new reason. Four claims remain confirmed (names, taxonomy and similar, not RHS care text).
- **HK1**: hoya `check_before_watering` (UF only, finger test dropped), `seasonal_adjustment` and `repotting`
  (RHS only) are single-source.
- **RH1**: rhaphidophora 'Variegata' is single-source NC State. **RH2**: NC State's human symptoms moved to
  `safety.people` (single-source); `clinical_signs` is `unknown` (no ASPCA entry).
- **SC2**: the ASPCA "Variegated Philodendron" entry (Scindapsus, Philodendron spp; dogs and cats toxic) is cited in
  `listed_as` and the ASPCA sources. **SC3**: leaf wording is "pinnately lobed". **SC4**: `seasonal_care` is
  confirmed from MBG (reduce watering and feeding in winter) and the RHS (water sparingly outside the growing
  period).
- **SY2**: size is `conflicting` with a conflict entry (NC State and MBG 3 to 6 ft; RHS 1.5 to 2.5 m).
  **SY3**: a thrips pest was added (NC State, single-source). **Syngonium confidence**: lowered from `high` to
  `medium` because the minimum rests on the RHS alone and the watering signs and most pest actions are UMD general
  wording, not confirmed by two publishers about this plant.
- **TF1**: fluminensis `clinical_signs` is single-source ASPCA dermatitis only; NC State's mouth, stomach, vomiting and
  breathing signs, which NC State gives for "pets or humans", are in `safety.people` as NC State's remark about eating
  the plant. **TF2**: conflict added for MBG's attribute lines ("Flowers freely", "Showy") versus its text.
- **TS2**: spathacea `pruning` is single-source (MBG); the RHS's remove-faded-stems advice is dropped because one
  claim cannot be single-source across two publishers.
- **TZ1**: MBG's sap-irritation statement is added to zebrina `safety.people`.

Not fixed:

- **TS1**: the finding says the T. spathacea page lists T. zebrina and the T. zebrina page lists only T. fluminensis and
  T. pallida. Re-fetched with tools/fetch_text.py on 2026-12-04, the NC State pages say the opposite: the T. zebrina page
  ("Tradescantia zebrina is often confused with:") lists T. fluminensis, T. pallida and T. spathacea, and the
  T. spathacea page lists Aechmea, Guzmania lingulata, Neoregelia and T. pallida, not T. zebrina. The records already
  attribute the look-alike to the T. zebrina page, so no change was made.
  https://plants.ces.ncsu.edu/plants/tradescantia-zebrina/ and https://plants.ces.ncsu.edu/plants/tradescantia-spathacea/
- **SC5**: the RHS 'Argyraeus' page title is "satin potho" while the record writes "Satin pothos"; the record keeps the
  conventional spelling that NC State, MBG and the ASPCA use, and the RHS spelling is a likely typo. Left as written,
  with "Satin pothos" cited to all five sources; flagged for the coordinator.
- **R7**: the other sources' pet remarks (NC State on rhaphidophora, epipremnum, senecio, spathacea, zebrina) stay in
  conflicts entries. The `safety` object has no field for them, and README rule 5 takes pet values from the ASPCA
  alone, so a claim elsewhere would carry a pet statement from a non-ASPCA source.
- **SE3**: name-decisions.tsv is the coordinator's file and outside batch-03/; the record's conflict entry stays.
