# Batch 03: re-check after fix round 1

Checked 2026-12-04 by an independent read-only fact-checker. No record, REPORT.md or VERIFICATION.md was edited. Pages
were fetched with `tools/fetch_text.py` and `tools/aspca_lookup.py` only (all pages were already cached; each fetch
returned HTTP 200).

## Tool results

- `python3 -I tools/validate.py batch-03/*.json`: `10/10 records valid`
- `python3 -I tools/copycheck.py batch-03/*.json`: `0 copied run(s) of 10+ words`
- `python3 -I tools/copycheck.py --n 7 batch-03/*.json`: `0 copied run(s) of 7+ words`

REPORT.md basis counts (c/s/x/e/u) and conflict counts were recounted from the JSON: all ten rows match (587 claims:
172 confirmed, 301 single-source, 34 conflicting, 6 estimated, 74 unknown). Two stale sentences in REPORT.md are logged
as N9.

## What was fetched

- Every ASPCA entry behind every `safety.aspca` block (Devils Ivy, Golden Pothos, Ivy Arum, Taro Vine, Sweetheart
  Hoya, Satin Pothos, Marble Queen, Variegated Philodendron, Golden Ragwort, Groundsel, Ragwort, Arrow-Head Vine,
  Nephthytis, Green Gold Naphthysis, Inch Plant, Variegated Inch Plant, Variegated Laurel, Giant White Inch Plant,
  Tahitian Bridal Veil, plus the collision entries Rosary Pea, Money Tree, Prayer Plant, Heartleaf Philodendron and
  Swiss Cheese Plant). `aspca_lookup.py` was re-run for the genus names (Tradescantia, Zebrina, Rhoeo, Syngonium,
  Senecio, Curio, Kleinia, Ceropegia, Rhaphidophora, Epipremnum, Scindapsus, Hoya) and for the common names (mini
  monstera, Ginny, Piccolo, string of pearls/hearts/beads, Moses, oyster plant, boat lily, inch plant, wandering Jew,
  dragon-tail, centipede, Cebu Blue). No entry was missed. README rule 5 holds in all ten blocks: `match` is right,
  toxic carries over only for genus and related-species, no non-toxic value is carried, and every entry is cited.
- NC State, MBG, RHS and UF pages behind every changed claim, and the UMD pages: watering, temperature-and-humidity,
  fertilizer, potting-and-repotting, pot-bound and root-rots.
- WFO matching-service output for Senecio rowleyanus, Curio rowleyanus and Kleinia rowleyana, and the live
  `tools/name-decisions.tsv` and `catalogue.json`.

## Verdicts by original finding

Legend: **verified fixed** = the record now does what the finding asked and the changed text is on the cited page.
**disagreement upheld** = the fixer declined and was right (or right in part). 40 findings (R1 to R7 plus 33 per-record):
34 verified fixed, 6 disagreements upheld (R7, CE3, EP3, SC5 in part, SE3, TS1), 0 not fixed, 0 fix wrong, 0
disagreements rejected. Residual problems are under "New findings", not hidden in the verdicts.

### Recurring findings

| # | Verdict | Reason (URL) |
|---|---|---|
| R1 | verified fixed | Ceropegia and senecio no longer offer UMD's finger test. UMD says it "works for most plants but there are exceptions like succulents and cacti" (https://extension.umd.edu/resource/watering-indoor-plants). |
| R2 | verified fixed | `temperature.summary` is `conflicting` in scindapsus and syngonium. The same pattern is still in fluminensis and spathacea (N1). |
| R3 | verified fixed (partly, remainder accepted) | UMD's page gives foliage plants "60 to 68 F at night" and says "with the exception of the cacti and succulents, all indoor plants benefit from" raised humidity (https://extension.umd.edu/resource/temperature-and-humidity-indoor-plants). So 16 C (60 F) is right for both tradescantias, and ceropegia (a succulent) is rightly left out. Epipremnum and syngonium keep 15 C because the page is not cited there (N7). Stale text left behind in the two tradescantias (N1). |
| R4 | verified fixed | Generic feeding and repotting claims now start "None of the plant-specific sources used here gives ..." in rhaphidophora, senecio, scindapsus, fluminensis, spathacea and zebrina. UMD's feeding advice (March through September, no winter feeding, excess builds up salts) is on https://extension.umd.edu/resource/fertilizer-indoor-plants. |
| R5 | verified fixed | Hoya, senecio and epipremnum now have a `health.diseases` conflict. RHS: "Generally disease-free" (https://www.rhs.org.uk/plants/83016/hoya-kerrii/details, .../353584/curio-rowleyanus/details, .../97816/epipremnum-pinnatum/details). |
| R6 | verified fixed | Ceropegia 'Silver Glory' (NC State: "silver variegated and apple shaped leaves, each leaf has a dark green line") is now "Rounded, apple-like leaves marked with silver and carrying one dark green line". Hoya 'Variegata' (NC State: "leaf center green with creamy white border") is now "Green in the middle of each leaf, edged in cream". |
| R7 | disagreement upheld | The schema's `safety` has no field for another publisher's pet remark, README rule 5 says "any disagreement is a conflict", and batch-01 (ficus-elastica, zamioculcas) records NC State's pet tags the same way. Rhaphidophora, epipremnum, spathacea and zebrina do record NC State's remark in a conflict. Senecio does not (N5). |

### ceropegia-linearis-subsp-woodii

| # | Verdict | Reason (URL) |
|---|---|---|
| CE1 | verified fixed | `check_before_watering` is single-source NC State: "allowed to dry out completely between waterings"; the page describes no test. The claim says UMD's finger test is not offered because UMD names succulents as an exception, which is true (https://plants.ces.ncsu.edu/plants/ceropegia-woodii/, https://extension.umd.edu/resource/watering-indoor-plants). The UMD page is not among the record's sources (N6). |
| CE2 | verified fixed | Soil now says "acid to neutral". NC State attributes: Acid (<6.0) and Neutral (6.0-8.0) (https://plants.ces.ncsu.edu/plants/ceropegia-woodii/). |
| CE3 | disagreement upheld | Humidity stays `unknown` and the minimum stays 10. UMD excludes cacti and succulents from its humidity advice and its 60 to 68 F range is for foliage plants. |
| CE4 | verified fixed | See R6. |

### epipremnum-pinnatum

| # | Verdict | Reason (URL) |
|---|---|---|
| EP1 | verified fixed | The RHS page is titled "Epipremnum pinnatum \| money plant", describes "glossy, heart-shaped, dark green leaves" and mature leaves "to 90cm long", and NC State says E. aureum was treated as E. pinnatum 'Aureum'. The RHS page may be golden pothos, so the record now rests on NC State: 41 single-source, 4 confirmed (native range with Kew; toxic principle, overwatering signs and repotting with a second publisher). A new identification conflict says so, and confidence is `low` (https://www.rhs.org.uk/plants/97816/epipremnum-pinnatum/details, https://plants.ces.ncsu.edu/plants/epipremnum-pinnatum/). |
| EP2 | verified fixed | Conflict added: NC State says root rot after overwatering; the RHS says "Generally disease-free". |
| EP3 | disagreement upheld | Humidity is already single-source NC State ("moderate humidity"); minimum 15 is the highest cited figure because the UMD temperature page is not cited (see N7). |

### hoya-kerrii

| # | Verdict | Reason (URL) |
|---|---|---|
| HK1 | verified fixed | `check_before_watering` is UF only ("top third or half of the soil to dry out completely"), the finger test is dropped. `seasonal_adjustment` and `repotting` are RHS only ("keep just moist in winter"; "resent repotting and can stay in the same pot for many years") (https://gardeningsolutions.ifas.ufl.edu/plants/houseplants/hoya/, https://www.rhs.org.uk/plants/83016/hoya-kerrii/details). |
| HK2 | verified fixed | RHS "Generally disease-free" is in the new diseases conflict; 'Variegata' is reworded (R6). |

### rhaphidophora-tetrasperma

| # | Verdict | Reason (URL) |
|---|---|---|
| RH1 | verified fixed | 'Variegata' is single-source NC State: "tiny plant, variegated and deeply serrated leaves". "Deeply serrated" is NC State's word (https://plants.ces.ncsu.edu/plants/rhaphidophora-tetrasperma/). |
| RH2 | verified fixed | NC State's symptoms sit under "Poisonous to Humans: Poison Symptoms" with severity Low and "Skin irritation can result from handling this plant. Wearing gloves is suggested." They are now in `safety.people` (single-source), and `clinical_signs` is `unknown`. ASPCA: no entry for Rhaphidophora, mini monstera, Ginny or Piccolo, so `none` / `not-listed` is right. NC State's "toxic if ingested" and cat and dog tags are in conflicts[0], not used as pet values. |
| RH3 | verified fixed | See R4. The NC State pet remark is in a conflict (R7). |

### scindapsus-pictus

| # | Verdict | Reason (URL) |
|---|---|---|
| SC1 | verified fixed | `temperature.summary` is `conflicting`. NC State: "Cooler air ... not tolerated" (65 F); MBG: "Avoid temperatures that dip below 60°F". `minimum_c` 18 is still the highest minimum (https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=297512&isprofile=1&basic=Scindapsus%20pictus). |
| SC2 | verified fixed | ASPCA "Variegated Philodendron" ("Scindapsus, Philodendron spp"; dogs and cats toxic) is in `listed_as` and `sources`. Values unchanged: dogs, cats, horses toxic, `match: species` (https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/variegated-philodendron). |
| SC3 | verified fixed | "May be entire or pinnately lobed" matches NC State ("pinnately lobed or entire") and MBG ("pinnately lobed") (https://plants.ces.ncsu.edu/plants/scindapsus-pictus/). |
| SC4 | verified fixed | `seasonal_care` is `confirmed`: MBG "reduce fertilizing and watering over winter"; RHS "Water sparingly at other times" (https://www.rhs.org.uk/plants/93929/scindapsus-pictus-v/details). |
| SC5 | disagreement upheld (in part) | The RHS 'Argyraeus' page is headed "satin potho". MBG's own Common Name field also says "satin potho", though its text says "satin pothos". NC State ("Satin Pothos"), the MBG text, GBIF (`vernacularName` "satin pothos") and the ASPCA ("Satin Pothos") agree, so the common name stands. The RHS typo is not a reason to change the name, but the record's source title for `rhs-argyraeus` misquotes the page (N3) (https://www.rhs.org.uk/plants/119870/scindapsus-pictus-argyraeus/details). |
| SC6 | verified fixed | Humidity cites UMD's general page as single-source and says no source about the plant gives a need; repotting follows R4. |

### senecio-rowleyanus

| # | Verdict | Reason (URL) |
|---|---|---|
| SE1 | verified fixed | `check_before_watering` is `unknown`. NC State, MBG and the RHS give no test (MBG: "Allow roots to dry out between waterings"), and the text says UMD's finger test is not offered because UMD names succulents as an exception (https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=457444&isprofile=1&basic=Curio%20rowleyanus). |
| SE2 | verified fixed | Diseases conflict added (RHS "Generally disease-free" vs root rot). |
| SE3 | disagreement upheld | The record needed no change. `tools/name-decisions.tsv` now says "WFO accepts Senecio rowleyanus, with Kleinia rowleyana also returned", and the record matches: WFO returns two Senecio rowleyanus candidates (H.Jacobsen placed under Senecio) and Kleinia rowleyana (placed under Kleinia); Curio rowleyanus is nested under "Kleinia/rowleyana$Curio/rowleyanus", i.e. a synonym there. The record's conflicts[0], its two synonyms and the look-alike id `senecio-radicans` agree with the tsv row (id `senecio-radicans`, Curio radicans a synonym). Two residues: N4 (label, stale catalogue) (https://list.worldfloraonline.org/matching_rest.php?input_string=Curio%20rowleyanus). |
| SE4 | verified fixed, except N5 | Fertilising follows R4. NC State's "toxic to both humans and pets" is not recorded anywhere (N5). |

### syngonium-podophyllum

| # | Verdict | Reason (URL) |
|---|---|---|
| SY1 | verified fixed | `temperature.summary` is `conflicting` and now separates the agreed "warm" and USDA zones 10 to 12 (NC State, MBG) from the RHS's "minimum winter temperature of 15°C" (https://www.rhs.org.uk/plants/17899/syngonium-podophyllum/details). |
| SY2 | verified fixed | Size is `conflicting` with an entry: NC State and MBG 3 to 6 ft; RHS 1.5 to 2.5 m. |
| SY3 | verified fixed | Thrips added from NC State's list ("Banded Greenhouse Thrips") (https://plants.ces.ncsu.edu/plants/syngonium-podophyllum/). |
| confidence | verified fixed | `medium` is right: temperature and size conflict, the minimum rests on the RHS alone, many actions are UMD wording. |

### tradescantia-fluminensis

| # | Verdict | Reason (URL) |
|---|---|---|
| TF1 | verified fixed | `clinical_signs` is single-source ASPCA ("Dermatitis" in all three entries). NC State's text says "If ingested by pets or humans, it can mouth and stomach irritation, vomiting, swelling of the mouth, and difficulty breathing" and sits in `safety.people` (https://plants.ces.ncsu.edu/plants/tradescantia-fluminensis/). |
| TF2 | verified fixed | Conflict added for MBG's "Bloom Time: Flowers freely" and "Flower: Showy" against its "rarely flowers" text (https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=279259&isprofile=1&basic=Tradescantia%20fluminensis). |
| TF3 | verified fixed, except N1 | `minimum_c` 16 is correct; the UMD 60 to 68 F night range is quoted accurately. The conflict and confidence text still describe the old 10 C figure. |

### tradescantia-spathacea

| # | Verdict | Reason (URL) |
|---|---|---|
| TS1 | disagreement upheld | The original finding was wrong, and so is the fixer's description of the spathacea page. Both NC State pages list each other. T. zebrina page: "Tradescantia zebrina is often confused with: Tradescantia fluminensis, Tradescantia pallida, Tradescantia spathacea". T. spathacea page: "Tradescantia spathacea is often confused with: Aechmea, Guzmania lingulata, Neoregelia, Tradescantia pallida, Tradescantia zebrina". The record's sentence ("NC State's page for T. zebrina names T. spathacea as a plant often mistaken for it") is true as written. The T. zebrina record's two look-alike entries are also right (https://plants.ces.ncsu.edu/plants/tradescantia-zebrina/, https://plants.ces.ncsu.edu/plants/tradescantia-spathacea/). |
| TS2 | verified fixed | `pruning` is single-source MBG: "Plants may be pruned hard in very early spring if needed". The RHS "Remove faded flowered stems" is dropped (https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=279283&isprofile=1&basic=Tradescantia%20spathacea). |
| TS3 | verified fixed, except N1 | `minimum_c` 16 is correct. Same stale text as TF3. |

### tradescantia-zebrina

| # | Verdict | Reason (URL) |
|---|---|---|
| TZ1 | verified fixed | `safety.people` now says MBG: "Contact with plant sap may cause skin irritations" (https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=279286&isprofile=1&basic=Tradescantia%20zebrina). |
| TZ2 | verified fixed | Repotting follows R4; minimum 18 (NC State 65 F) is higher than UMD's 16, so no change was needed. |

## Checks on the new text

- **Pet values.** Nothing changed in any dog, cat or horse value, and none is wrong. Tradescantia fluminensis, spathacea
  and zebrina: toxic to all three animals (the Tahitian Bridal Veil entry lists dogs and cats only, the other three entries
  horses too). Syngonium horses are toxic through the Arrow-Head Vine and Nephthytis entries. The non-toxic Giant White
  Inch Plant ("Albiflora spp.") is never carried over. Hoya is non-toxic by a species entry. Ceropegia and
  rhaphidophora are `none` / `not-listed`.
- **Epipremnum downgrade.** Every RHS-dependent claim is now single-source NC State, the RHS-only remarks are labelled
  "that page may describe golden pothos", and the identification conflict quotes the page accurately. Confidence `low`
  fits the README table (41 of 52 claims single-source).
- **Rhaphidophora.** `low` fits (42 of 56 single-source; NC State is the only care page; the RHS profile has no care
  text). People safety matches NC State; no pet sign is invented.
- **Syngonium `medium`.** Fits the README table (temperature and size conflict; core claims lean on UMD).
- **New conflicts** (epipremnum identification and diseases, hoya diseases, senecio diseases, fluminensis MBG bloom
  attributes): each one is accurate against its page.

## New findings

### Critical

None. No pet value is wrong and no advice could kill a plant or harm someone.

### Important

- **N1. tradescantia-fluminensis and tradescantia-spathacea: text still describes the old minimum.** `minimum_c` is now
  16 from UMD's night range, but:
  - the `growing_conditions.temperature` conflict resolution still says "minimum_c uses the top of the RHS band, 10 C"
    (fluminensis) and "15 C" (spathacea), and its description says "No source gives an indoor temperature range";
  - `temperature.summary` says "No source used here gives an indoor temperature range" although UMD's range is cited
    and used;
  - `research_confidence.reason` says "the minimum rests on the RHS hardiness band and humidity is unknown", but the
    minimum rests on UMD and humidity is single-source UMD.
  Fix: update all three texts to say 16 C comes from the low end of UMD's general 60 to 68 F night range for foliage
  plants (the RHS band and USDA zones are colder). Also make `temperature.summary` `conflicting`, or keep it
  `confirmed` and limit it to the agreed USDA zones, since a conflicts entry covers the same field (the R2 pattern).

### Minor

- **N2. Same UMD wording as batch-02 N5.** The fluminensis and spathacea `hardiness` text says 16 C is "the warmest
  minimum any cited page gives". UMD states no minimum; 60 to 68 F is where foliage plants "grow best at night". Say
  "the low end of UMD's best night range", as ficus-benjamina now does.
- **N3. scindapsus-pictus: source title misquotes the RHS.** `rhs-argyraeus` is titled "satin pothos"; the page heading
  is "satin potho". Write the title as the page has it (add "sic" if needed). The common name needs no change.
- **N4. senecio-rowleyanus look-alike label and the catalogue.**
  - `look_alikes[1]` is named "String of bananas (Curio radicans)" but its id is `senecio-radicans`. Name it Senecio
    radicans and note that NC State calls it Curio radicans.
  - `catalogue.json` is stale: it still holds `curio-radicans` with the old "WFO ... places the string of pearls in
    Curio" rationale and has no `senecio-radicans`, so that id resolves to nothing. It is a generated file; the
    coordinator should re-run `tools/taxonomy.py`. No other look-alike id in batch-03 is missing.
- **N5. senecio-rowleyanus: NC State's pet remark is not recorded.** NC State says "This plant is toxic to both humans and
  pets" and tags it a problem for cats, dogs and horses. Neither `safety.people` nor conflicts[6] mentions it, unlike
  the four records where R7 was upheld. Add a sentence to conflicts[6].
- **N6. Uncited UMD statements.** Ceropegia's and senecio's `check_before_watering` texts describe what UMD's watering
  page says, but `umd-watering` is not in those records' sources. Add it, or drop the UMD sentence.
- **N7. Consistency of the minimum across foliage plants.** The two tradescantias and ficus-benjamina use UMD's 16 C, but
  epipremnum-pinnatum and syngonium-podophyllum (both foliage plants, minimum 15 from the RHS) do not cite UMD's page.
  Optional: cite it and use 16, or leave as is and accept the 1 C gap.
- **N8. Smaller basis and wording nits.**
  - Syngonium `light` is `confirmed`, but NC State's attribute reads "Partial Shade (Direct sunlight only part of the
    day, 2-6 hours)" against its text "Avoid locations with full sun". The batch-01 lesson asks for a conflict.
  - Syngonium look-alike: NC State's "often confused with" list (Anthurium, Epipremnum aureum, Philodendron
    hederaceum) is not used. The entry cites GBIF only and says `unknown`.
  - Rhaphidophora `check_before_watering` is `confirmed`, but NC State says the top 1 inch and UMD says 2 inches.
  - Epipremnum `toxic_principles` is `confirmed` using an ASPCA entry for a different species (E. aureum) plus NC State.
  - "set the plant in a clean pot" appears in seven repotting claims (rhaphidophora, scindapsus, syngonium,
    epipremnum, fluminensis, spathacea, zebrina). UMD's repotting page says "clean, sharp scissors" and "new pot";
    "clean or new pots" is on the root-rot page, which those claims do not cite.
  - Epipremnum 'summary' says "glossy dark green leaves"; NC State says "green, smooth, glossy".
- **N9. REPORT.md is partly stale.** Concern 3 still says that for "the two tradescantias" the only minimum is the top of
  an RHS band, and the fluminensis and spathacea bullets of "Source gaps" say none gives an indoor temperature range
  without mentioning UMD's general range.

## Needs another fix

tradescantia-fluminensis and tradescantia-spathacea (N1, N2); scindapsus-pictus (N3); senecio-rowleyanus (N4, N5, N6);
ceropegia-linearis-subsp-woodii (N6). Optional tidying: N7, N8 (syngonium, rhaphidophora, epipremnum and the seven
repotting claims) and REPORT.md (N9). The coordinator should re-run `tools/taxonomy.py` so `catalogue.json` follows the
corrected Senecio radicans ruling (N4).


## Fix round 2

After the fixes: `validate.py` reports 10/10 records valid; `copycheck.py` 0 copied runs of 10+ words; `copycheck.py
--n 7` 0 copied runs of 7+ words. Counts recomputed from the JSON: 587 claims (167 confirmed, 303 single-source, 37
conflicting, 6 estimated, 74 unknown). REPORT.md table and totals updated.

- **N1 fixed.** Fluminensis and spathacea: `temperature.summary` is `conflicting` (sources ncsu, mbg, rhs, umd-temp) and
  now names UMD's general 70 to 80 F day and 60 to 68 F night range; the temperature conflict's description, sources
  and resolution say minimum_c is 16 C from the low end of UMD's night range; `research_confidence.reason` says the
  minimum and the humidity statement rest on UMD's general page.
- **N2 fixed.** Both `hardiness` texts now say "the low end of UMD's best night range, kept under the safety-first rule
  (the RHS band and USDA zones are colder)".
- **N3 fixed.** The `rhs-argyraeus` title now reads "satin potho [sic]". The common name is unchanged.
- **N4 fixed in the record.** The look-alike is named "String of bananas (Senecio radicans; NC State uses the name
  Curio radicans)". `catalogue.json` is outside batch-03/ and is left for the coordinator to regenerate with
  `tools/taxonomy.py`.
- **N5 fixed.** The `safety.aspca` conflict in senecio now records NC State's pet and people remark and says it is not an
  ASPCA finding.
- **N6 fixed.** The UMD sentence was removed from ceropegia's and senecio's `check_before_watering`; each now says only
  what NC State says (ceropegia) or that no source describes a check (senecio).
- **N7 not applied (optional).** Syngonium and epipremnum keep 15 C from the RHS because UMD's page is not cited in them;
  the 1 C gap is accepted.
- **N8 fixed.** Syngonium `light` is `conflicting` with a new conflict (NC State text versus its partial-shade
  attribute) and the confidence reason is updated. Syngonium's look-alike entry now names NC State's often-confused list
  (still `unknown`). Rhaphidophora `check_before_watering` is single-source NC State (UMD's 2 inch method dropped).
  Epipremnum `toxic_principles` is single-source NC State (the E. aureum ASPCA entry stays in `safety.aspca`).
  "clean pot" is now "new pot" in all seven repotting claims. Epipremnum summary now says "glossy green leaves".
- **N9 fixed.** REPORT.md concern 3, the source-gaps bullet and the status line are updated.
