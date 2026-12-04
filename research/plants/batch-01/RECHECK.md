# Batch 01: re-check after fix round 1

Checked 2026-12-04 by an independent read-only fact-checker. No record, REPORT.md or VERIFICATION.md was edited. Pages
were fetched with `tools/fetch_text.py`, `tools/aspca_lookup.py` and `tools/find_pages.py` only.

## Tool results

- `python3 -I tools/validate.py batch-01/*.json`: `10/10 records valid`
- `python3 -I tools/copycheck.py batch-01/*.json`: `0 copied run(s) of 10+ words`

Extra scripted checks I ran on all ten records (no output means no hit): every `confirmed` claim has two or more
different publishers; no `single-source` claim cites two publishers; every `conflicting` claim has a `conflicts` entry
for its field; no `unknown` claim cites sources; no prose still says "not listed" for a genus or related-species match.
Basis counts in REPORT.md match the records except ficus-elastica (see N7).

## What was fetched

- All ASPCA entries behind a `safety.aspca` block: Golden Pothos, Devils Ivy, Ivy Arum, Taro Vine, Marble Queen;
  Ceriman, Cutleaf Philodendron, Mother-in-Law (and Philodendron Pertusum, see N1); Golden Birds Nest, Mother-in-Law's
  Tongue, Snake Plant; the six spider-plant entries; Peace Lily, Mauna Loa Peace Lily; Weeping Fig; Heartleaf
  Philodendron, Cordatum; Chinese Evergreen. `aspca_lookup.py` was re-run for every accepted name, synonym and common
  name. Every animal value matches the entries. No non-toxic value comes from a genus or related-species match.
- Every source behind a changed `minimum_c` or temperature conflict: PSU pothos, RHS monstera, NCSU/MBG/RHS ZZ,
  NCSU/MBG/RHS spider plant, NCSU/UF/RHS peace lily, UF/RHS philodendron (both RHS pages), NCSU/UF/MBG aglaonema,
  NCSU/MBG/RHS snake plant, NCSU/UF fiddle-leaf fig, NCSU rubber plant. RHS hardiness codes re-read after the legend.
- Kew rows (GBIF `?limit=300`) for pothos, ZZ and snake plant. UMD scale, mealybugs, root-rot, watering, overwatered,
  low-light and fertilizer pages. UF pages for ZZ, peace lily, aglaonema, philodendron, fiddle-leaf fig and the
  clean-air page. WFO match for Aglaonema modestum.

## Verdicts by original finding

Legend: **verified fixed** = the record now does what the finding asked and the new text is supported by the cited
page. All 97 findings are covered: 93 verified fixed, 4 fixer's disagreement upheld, 0 not fixed, 0 fix wrong.

### Recurring findings

| # | Verdict | Reason (URL) |
|---|---|---|
| 1 | verified fixed | No record says "not listed" for a listed plant; peace lily, both figs and aglaonema text matches `match` (ASPCA entries above). |
| 2 | verified fixed | Fern scale now gets white flecking and yellow spotting in monstera, snake plant, fiddle-leaf fig; ZZ separates soft and armoured scale (https://extension.umd.edu/resource/scale-insects-indoor-plants). |
| 3 | verified fixed | minimum_c now pothos 16 (PSU), monstera 18 (RHS 18 C), ZZ 16 (NCSU/MBG), spider plant 10 (RHS), each with a temperature conflict. |
| 4 | verified fixed | NC State human symptoms are in `safety.people`; pet signs are the ASPCA's. Aglaonema and fiddle-leaf fig keep NC State text only where the page names animals (https://plants.ces.ncsu.edu/plants/aglaonema/, .../ficus-lyrata/). |
| 5 | verified fixed | Light conflicts present for monstera, ZZ, aglaonema (NCSU attribute "Partial Shade 2-6 hours" confirmed on each page). |

### epipremnum-aureum

| Id | Verdict | Reason (URL) |
|---|---|---|
| E1 | verified fixed | Ivy Arum, Taro Vine and Marble Queen (Scindapsus aureus) cited and in `listed_as`; all toxic to dogs and cats; horses only via Devils Ivy (https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/marble-queen, .../ivy-arum, .../taro-vine, .../devils-ivy). `match: species` is right (Scindapsus aureus is a listed synonym). |
| E2 | verified fixed | Level medium; light, watering, soil conflict. |
| E3 | verified fixed | Kew URL has `?limit=300`; Society Is. native (https://api.gbif.org/v1/species/2868323/distributions?limit=300). |
| E4 | verified fixed | GBIF cited as api.gbif.org species URL. |
| E5 | verified fixed | Soil basis `conflicting`, matches conflicts[2]. |
| E6 | verified fixed | Scindapsus treubii, id null, unknown; NCSU lists it (https://plants.ces.ncsu.edu/plants/epipremnum-aureum/). |
| E7 | verified fixed | "Keep away from small children" gone. |
| E8 | verified fixed | Root-rot signs single-source UMD (https://extension.umd.edu/resource/root-rots-indoor-plants). |
| E9 | verified fixed | 'Neon' cites ncsu ("yellow leaves") and psu ("bright chartreuse"). |
| E10 | verified fixed | Phrase removed. |
| E11 | verified fixed | Unsupported sentence removed. |
| E12 | verified fixed | "Water less from autumn to late winter" matches MBG (https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=276360). |
| E13 | verified fixed | ASPCA signs incl. "vomiting (horses do not vomit)"; severity moved to people. |
| E14 | verified fixed | minimum_c 16 from PSU "60 to 80 F" (https://extension.psu.edu/pothos-as-a-houseplant); conflict[6]. |
| E15 | verified fixed | "potted up every spring" matches PSU. |
| E16 | verified fixed | 6 to 10 ft from PSU 8-10 and MBG 6-8 only. |
| E17 | verified fixed | Reason lists the five ASPCA entries and sources actually cited. |

### monstera-deliciosa

| Id | Verdict | Reason (URL) |
|---|---|---|
| M1 | verified fixed | RHS: "no less than 18 C" outdoors; minimum_c 18, conflict[4] (https://www.rhs.org.uk/plants/11192/monstera-deliciosa-f/details). |
| M2 | verified fixed | Light `conflicting`, conflict[3]; NCSU attribute and RHS position confirmed. |
| M3 | verified fixed | Nausea and diarrhoea now in `people`. |
| M4 | verified fixed | Fern scale: white flecking and yellow spotting; UMD lists Monstera as a host. |
| M5 | verified fixed | Philodendron pertusum from RHS synonyms (see N1 for a side effect). |
| M6 | verified fixed | NCSU attributes: High Organic Matter, Loam, pH 6.0-8.0 (https://plants.ces.ncsu.edu/plants/monstera-deliciosa/). |
| M7 | verified fixed | Ripe-fruit exception and "other unidentified toxins" noted; PSU says the same (https://extension.psu.edu/monstera-as-a-houseplant). |
| M8 | verified fixed | "Prune or re-pot in spring" is NCSU text. |
| M9 | verified fixed | Estimated with reasoning. |
| M10 | verified fixed | Uncited NCSU sentence removed. |
| M11 | verified fixed | PSU "Central America" in the native-range conflict. |
| M12 | verified fixed | UMD "Fertilize from March through September", no winter feed; PSU named as outlier (https://extension.umd.edu/resource/fertilizer-indoor-plants). |

### dracaena-trifasciata

| Id | Verdict | Reason (URL) |
|---|---|---|
| D1 | verified fixed | Flowers rewritten; copycheck 0. |
| D2 | verified fixed | Fern scale armoured signs (UMD scale page). |
| D3 | verified fixed | UMD root-rot visible signs, single-source (https://extension.umd.edu/resource/root-rots-indoor-plants). |
| D4 | verified fixed | NCSU vomiting with blood in `people`; ASPCA signs "nausea, vomiting, diarrhea" confirmed on all three entries (https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/snake-plant). |
| D5 | verified fixed | NCSU text 2-4 in vs attributes 1-3 in, both given (https://plants.ces.ncsu.edu/plants/dracaena-trifasciata/). |
| D6 | verified fixed | "Problem for Children" tag present on NCSU. |
| D7 | verified fixed | Stem-cutting entry notes the stemless description and MBG/RHS leaf cuttings (https://www.rhs.org.uk/plants/16430/sansevieria-trifasciata/details). |
| D8 | verified fixed | Text vs table dermatitis inconsistency noted. |

### zamioculcas-zamiifolia

| Id | Verdict | Reason (URL) |
|---|---|---|
| Z1 | verified fixed | minimum_c 16; NCSU "below 60 degrees F", MBG "below 60 degrees F" (https://plants.ces.ncsu.edu/plants/zamioculcas-zamiifolia/, MBG taxonid=276468); conflict[3]. |
| Z2 | verified fixed | Soft vs armoured scale separated. |
| Z3 | verified fixed | 6-8 pairs vs about 25 leaflets noted (NCSU). |
| Z4 | verified fixed | Light conflict[2]; MBG "morning sun with afternoon shade". |
| Z5 | verified fixed | Kew rows: Kenya, KwaZulu-Natal, Malawi, Mozambique, Tanzania, Zimbabwe (https://api.gbif.org/v1/species/2869014/distributions?limit=300). |

### chlorophytum-comosum

| Id | Verdict | Reason (URL) |
|---|---|---|
| C1 | verified fixed | Rewritten; copycheck 0. |
| C2 | verified fixed | RHS "ideally above 10 C"; minimum_c 10; conflict[3] (https://www.rhs.org.uk/plants/3761/chlorophytum-comosum/details). |
| C3 | fixer's disagreement upheld (partial fix accepted) | See "The four findings not fully accepted". |
| C4 | verified fixed | Summary cites ncsu, mbg, rhs, `conflicting`. |
| C5 | verified fixed | Pest signs `unknown`. |
| C6 | verified fixed | NCSU names chlorine and fluorides (https://plants.ces.ncsu.edu/plants/chlorophytum-comosum/). |
| C7 | verified fixed | "None known" plus ASPCA non-toxic note; all six entries non-toxic to dogs and cats (e.g. https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/spider-plant). |
| C8 | verified fixed | Reason now says one UF page (clean-air page: spider plant predicted invasive in Florida). |

### spathiphyllum-wallisii

| Id | Verdict | Reason (URL) |
|---|---|---|
| S1 | verified fixed | toxic_principles states the genus listing; both entries toxic to dogs and cats, Mauna Loa adds horses (https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/mauna-loa-peace-lily). |
| S2 | verified fixed | Reason rewritten. |
| S3 | verified fixed | Watering `conflicting`, conflicts[7]; NCSU, UF, RHS wording matches. |
| S4 | verified fixed | Single-source rhs ("water and mist freely" in growth). |
| S5 | verified fixed | NCSU sentence removed from UMD-only claim. |
| S6 | verified fixed | NCSU "Re-pot, when necessary, in February or March" (https://plants.ces.ncsu.edu/plants/spathiphyllum/). |
| S7 | verified fixed | Purple mite from NCSU. |
| S8 | verified fixed | Pests conflict[6]; RHS "Generally pest-free". |
| S9 | verified fixed | RHS "Use peat-free compost" (https://www.rhs.org.uk/plants/17623/spathiphyllum-wallisii/details). |

### ficus-lyrata

| Id | Verdict | Reason (URL) |
|---|---|---|
| L1 | verified fixed | Reason rewritten; match genus, Weeping Fig (Ficus sp.) toxic to all three (https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/weeping-fig). |
| L2 | verified fixed | Rewritten; copycheck 0. |
| L3 | verified fixed | Fern scale entry with armoured signs. |
| L4 | verified fixed | RHS "glossy dark green" vs NCSU "bullate and not glossy" (https://www.rhs.org.uk/plants/7207/ficus-lyrata/details). |
| L5 | verified fixed | ncsu added to stem cuttings. |
| L6 | verified fixed | Summary cites uf-fin and ncsu (UF 65-75 F; NCSU "greater than 55 degrees F"). |
| L7 | verified fixed | Pests merged into three entries. |

### ficus-elastica

| Id | Verdict | Reason (URL) |
|---|---|---|
| R1 | verified fixed | Indian Rubber Plant is out of `listed_as` and `safety.aspca.sources`; kept in conflicts[1] (entry is Ficus benjamina, https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/indian-rubber-plant). |
| R2 | verified fixed | Reason rewritten. |
| R3 | verified fixed | Rewritten; copycheck 0. |
| R4 | verified fixed | As R3. |
| R5 | verified fixed | As R3. |
| R6 | verified fixed | As R3. |
| R7 | verified fixed | ncsu added; NCSU lists banded greenhouse and Cuban laurel thrips. |
| R8 | verified fixed | Layering confirmed (rhs, ncsu); NCSU "Recommended Propagation Strategy: Layering, Root Cutting, Seed" (https://plants.ces.ncsu.edu/plants/ficus-elastica/). |
| R9 | verified fixed | seasonal_care now NCSU's dormancy text. |
| R10 | verified fixed | NCSU's mixed light advice noted in conflicts[0]. |

New root-cuttings entry: supported by the same NCSU line ("Root Cutting"); correctly single-source, with no steps invented.

### philodendron-hederaceum

| Id | Verdict | Reason (URL) |
|---|---|---|
| P1 | verified fixed | Watering `conflicting`, conflicts[4]; NCSU "Keep soil slightly moist", UF top inch, RHS "surface just dry" (https://www.rhs.org.uk/plants/514461/philodendron-hederaceum/details). |
| P2 | verified fixed | Rewritten; copycheck 0. |
| P3 | verified fixed | As P2. |
| P4 | verified fixed | Banded greenhouse thrips from NCSU (https://plants.ces.ncsu.edu/plants/philodendron-hederaceum/). |
| P5 | verified fixed | The pruning claim cites `rhs-var` (quote is on https://www.rhs.org.uk/plants/254662/philodendron-hederaceum-var-hederaceum/details). The conflicts[3] entry still cites `rhs`, see N5. |
| P6 | verified fixed | Root-rot sentence removed from the UF-only claim. |
| P7 | verified fixed | ncsu added to light. |
| P8 | fixer's disagreement upheld | See below. |

### aglaonema-commutatum

| Id | Verdict | Reason (URL) |
|---|---|---|
| A1 | verified fixed | Reason says related-species match. |
| A2 | verified fixed | Metric figures (4-8 in = 10-20 cm; 2-3 in = 5-8 cm); copycheck 0. |
| A3 | verified fixed | Flowers rewritten. |
| A4 | verified fixed | Repotting rewritten. |
| A5 | fixer's disagreement upheld | See below. |
| A6 | verified fixed | Soil cites ncsu and mbg; NCSU "Good Drainage". |
| A7 | verified fixed | Light conflict[5]; NCSU attributes confirmed. |
| A8 | verified fixed | NCSU "Division, Stem Cutting" (https://plants.ces.ncsu.edu/plants/aglaonema/). |
| A9 | verified fixed | UMD root-rot signs. |
| A10 | verified fixed | Estimated with reasoning. |
| A11 | verified fixed | Pest causes `unknown`. |
| A12 | verified fixed | ideal_c [21, 25] is the overlap of NCSU 70-80 F and UF 68-77 F, stated in conflicts[2]. |
| A13 | fixer's disagreement upheld (with a note) | See below. |

## The four findings not fully accepted

**P8 ('Micans' as a synonym): fixer's position holds.** NC State lists "Previously known as: Philodendron micans"
(https://plants.ces.ncsu.edu/plants/philodendron-hederaceum/), the RHS var. page lists it under Synonyms
(https://www.rhs.org.uk/plants/254662/philodendron-hederaceum-var-hederaceum/details), and no fetched page calls it a
cultivar. README rule 6 itself says "*Philodendron* 'Micans' is a synonym of *P. hederaceum*". The conflict P8 raised is
already resolved in the files: `tools/name-decisions.tsv` and `catalogue.json` now say "merge ... recorded as a synonym".
What remains stale is wording that still says the catalogue wants a cultivar (N2).

**A5 (aglaonema vs Dieffenbachia): fixer's position holds.** The first check read only the Quick ID hint. NC State's
genus description says: "resembles a dumb cane (Dieffenbachia). The tendency to have only 5-8 main lateral veins
distinguishes it from Dieffenbachia." (https://plants.ces.ncsu.edu/plants/aglaonema/). The record now says exactly
that, drops "on each side of the midrib", and keeps it single-source. Faithful.

**A13 (aglaonema confidence low): fixer's position is defensible; upheld.** Not forced by the README table: "low" is
defined as mostly single-source or estimated claims or an unresolved name, and here the name is verified and the core
claims are confirmed or recorded conflicts (README "medium": a core claim conflicts). But NC State has no species page,
UF and NC State are genus-level, and the ASPCA match is only related-species, which is the same weakness that makes
the peace lily "low". The reason text says so. Staying low is the cautious direction and does no harm. If a reviewer
wants strict README fidelity, medium is the other defensible choice. Not an error.

**C3 (spider plant stems and roots): fixer's position holds, with a small loss.** NC State's stem entry says "Leaves
emerge from a short, compressed stem. Stolons are long and green, producing flowers and plantlets." MBG says "Flowering
stems bear loose panicles... Plantlets are formed at the flowering nodes", and its culture text covers the tuberous
roots (https://plantfinder.mobot.org/PlantFinderDetails.aspx?taxonid=281868). The claim now says only what both
publishers support (long arching flowering stems with plantlets), cites ncsu and mbg, and is `confirmed`. That is
correct. The cost is that `stems_and_roots` no longer says anything about the roots or the short compressed stem
(NC State, single-source) (N6).

## New findings

No Critical findings. Every ASPCA value matches the entries; no non-toxic value rests on a genus or related-species
match; every `minimum_c` is the highest minimum the cited sources give.

### Important

**N1. monstera-deliciosa: ASPCA "Philodendron Pertusum" entry not cited (introduced by the M5 fix).**
The fix added the synonym *Philodendron pertusum* (RHS). `aspca_lookup.py "Philodendron pertusum"` returns an ASPCA
entry of that name (scientific name "Philodendron spp", toxic to dogs, cats and horses; clinical signs "vomiting (not
horses)"): https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/philodendron-pertusum. README
rule 5 and RESEARCHER.md say to cite every entry that names the plant or a synonym. The record cites six entries but not
this one. The toxic values are unchanged, so there is no safety effect. Fix: add a source `aspca-pertusum`, add
"Philodendron Pertusum (listed as Philodendron spp)" to `listed_as` and `sources`, and fix the "six ASPCA entries" text.
(Its scientific name is genus-level, so it is worth a line in a conflicts entry. It adds nothing that changes `match`.)

### Minor

**N2. philodendron-hederaceum `research_confidence.reason` (and REPORT.md concern 2 and per-plant note): stale about the
catalogue.** The reason says "The catalogue says 'Micans' should be merged in as a cultivar". `catalogue.json` and
`tools/name-decisions.tsv` now both say synonym. Reword to say the catalogue ruling and the record agree. (Only the
input note in `tools/candidates.tsv` still says "may be a cultivar".)

**N3. ficus-elastica `safety.toxic_principles` cites only `aspca-weeping` but its text relies on NC State.**
It says NC State tags the plant as a problem for cats, dogs and horses (true: https://plants.ces.ncsu.edu/plants/ficus-elastica/).
Add `ncsu` to the sources, or drop the sentence.

**N4. peace lily `minimum_c` 10 is the RHS H1B convention; NC State's "cold and drafty, 40 to 60 degrees F, will slow
growth considerably" is not mentioned in the hardiness text** (it names only the 40 F damage threshold). Not a rule
break under the project's "H1B implies 10" convention (and this was not changed by the fix round), but the record could
say that NC State sees growth slow below 60 F (16 C). Optional.

**N5. philodendron-hederaceum conflicts[3] (pruning) cites `rhs`, but the quoted "restrictive pruning under glass" is on
the var. hederaceum page (`rhs-var`).** The P5 fix corrected the claim's sources but not the conflicts entry; the species
page says only "No pruning required".

**N6. chlorophytum-comosum `stems_and_roots`: after the C3 narrowing, NC State's "short, compressed stem" and the
tuberous roots are not in this field** (the roots are in repotting and fertilising). Optionally add a single-source NC
State claim for the compressed stem, or a sentence on the fleshy tuberous roots (MBG).

**N7. REPORT.md counts for ficus-elastica are stale after the root-cuttings entry:** it shows 56 claims and 29
single-source; the record has 57 and 30. All other rows match.

## Ids that need another fix

N1 (monstera, Important); N2, N3, N5, N6, N7 are Minor tidy-ups; N4 is optional.

---

## Fix round 2

Done 2026-12-04 by the researcher.

- **N1 fixed.** monstera-deliciosa now cites the ASPCA Philodendron Pertusum entry (source `aspca-pertusum`, page read with fetch_text.py; toxic to dogs, cats and horses, "Philodendron spp"). It is in `safety.aspca.listed_as` and `sources`, a `safety.aspca` conflicts entry notes its genus-level scientific name, and the confidence reason says seven entries. All seven agree, so dogs, cats and horses stay toxic and `match` stays species.
- **N2 fixed.** philodendron-hederaceum's reason, and REPORT.md (concern 2 and the per-plant note), now say the catalogue ruling and the record agree that 'Micans' is a synonym.
- **N3 fixed.** ficus-elastica `safety.toxic_principles` cites `ncsu` as well as `aspca-weeping`. Both publishers support the toxicity statement, so the basis is `confirmed`; the toxic principles themselves (ficin, ficusin) are named by the ASPCA only, and the text attributes them to it.
- **N4 no change needed.** The peace lily `temperature.summary` already says (NC State, genus-level) that cold, drafty spots at 40 to 60 degrees F slow growth. The hardiness text is the RHS H1B reading, as before.
- **N5 fixed.** The philodendron-hederaceum pruning conflict now cites `mbg`, `rhs` and `rhs-var`, and its description separates the species page (no pruning required) from the var. hederaceum page (restrictive pruning under glass).
- **N6 fixed in part.** `stems_and_roots` now describes NC State's short compressed stem and the long stolons that carry flowers and plantlets, as `single-source` (ncsu). The schema allows one claim per field, and only Missouri Botanical Garden describes the fleshy tuberous roots, so they stay in the repotting claim (cited to mbg) rather than being mixed into a claim with a different basis. The earlier confirmed claim about flowering stems was dropped, as NC State's stolon description covers it.
- **N7 fixed.** REPORT.md counts recounted for all ten records from the JSON: ficus-elastica 57 claims (16 confirmed, 29 single-source), chlorophytum-comosum 24 confirmed and 21 single-source after N6; the other rows already matched.

Result: validate 10/10 records valid; copycheck 0 copied run(s) of 10+ words.
