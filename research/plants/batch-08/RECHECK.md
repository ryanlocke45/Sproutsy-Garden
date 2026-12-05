# Batch 08: re-check after fix round 1

Checked 2026-12-05 by an independent read-only fact-checker. No record, REPORT.md, VERIFICATION.md or
tools/name-decisions.tsv was edited, and nothing was committed. Pages were fetched with `tools/fetch_text.py`, and ASPCA
entries also through `tools/aspca_lookup.py`. `RESEARCH_CACHE` was left unset. The "Fix round 1" section of REPORT.md
was treated as unverified.

## Tool results

- `python3 -I tools/validate.py batch-08/*.json`: `10/10 records valid`
- `python3 -I tools/copycheck.py batch-08/*.json`: `0 copied run(s) of 10+ words`
- `python3 -I tools/copycheck.py --n 7 batch-08/*.json`: `0 copied run(s) of 7+ words`

REPORT.md's per-plant table was recounted from the JSON by script: c/s/x/e/u, conflicts, confidence level and source
counts. All ten rows match.

A scripted structure check found:

- no `confirmed` claim with fewer than two publishers (UMD pages count once);
- no `single-source` claim with more than one publisher;
- no `conflicting` claim without a conflicts entry at its path;
- no `unknown` claim with sources;
- no watering schedule in any record.

The only conflicts entries whose path has no `conflicting` claim are the ten `growing_conditions.temperature.summary`
entries. They record the minimum_c spread, as batches 1 to 7 do (23 such entries there). That practice is accepted and
not counted.

Taxonomy ids, gbif_key, name_check and group agree with `catalogue.json` for all ten records. pilea-involucrata
follows the corrected ruling: WFO, gbif_key null, name_check "conflict", and Pilea ovalis not a synonym.

## What was fetched

All 182 URLs cited in the ten records were fetched live on 2026-12-05. Each returned 200 with no redirect, and each
was read: NC State, MBG, RHS (including the 'Ellen Danica' and 'Moon Valley' pages), Penn State, UF, every UMD page,
WFO matching pages, GBIF species, synonym, match and distribution calls (Kew rows re-read for callisia), and every
cited ASPCA entry.

This includes every page a fix touched and every page added in the fix round:

- the four ASPCA Coleus entries;
- Candle Plant, Prostrate Coleus and the Swedish Ivy entries;
- WFO and GBIF for Coleus ampoinicus, Coleus amboinicus and Plectranthus coleoides;
- GBIF 5669805;
- WFO Pilea ovalis;
- ASPCA Golden Birds Nest, Laurel, Chandelier Plant and Hardy Baby Tears.

Two ASPCA pages that a record names but does not cite were also fetched: devils-backbone and mother-law-plant (see
N10).

`aspca_lookup.py` was re-run for all 205 names in the ten records: every scientific name, synonym, common name and
cultivar epithet. That includes the newly added clash names: "Coleus", "Swedish ivy", "Candle plant", "Prostrate
coleus", "Golden birds nest", "Laurel", "Mountain ivy", "Ivy peperomia", "Chandelier plant", "Hardy baby tears",
"Mother of millions", "Devil's backbone" and "Mother-in-law plant".

Single-word cultivar epithets ('Gold', 'Silver', 'Atropurpurea', 'Norfolk', 'Barberton', 'Aurea', 'Golden Queen',
'Variegata') return word matches with unrelated entries, such as Gold Dieffenbachia and Burning Bush (Euonymus
atropurpurea). These are not name clashes and are not counted.

## Verdict counts

36 ids (R1 to R9, CR1 to CR3, CA1 to CA3, MA1, OT1, PC1 to PC2, PI1 to PI4, PV1 to PV4, SS1 to SS5, SN1 to SN2,
SR1 to SR2): **33 verified fixed, 3 fix partial (R8, CA2, SR1), 0 fix wrong, 0 not fixed.**

Several "verified fixed" verdicts carry a small residue, listed under New findings.

New findings: **0 Critical, 1 Important (N1), 12 Minor (N2 to N13).** No pet-toxicity value is wrong in any record,
and no record contains advice that could kill a plant or harm a person or pet.

## Pet safety (first priority)

All ten ASPCA blocks were re-checked against rule 5 and the owner's Plectranthus ruling:

| Record | Match | Dogs / cats / horses |
|---|---|---|
| callisia-repens | none | not-listed |
| cissus-alata | species | non-toxic (Grape Ivy, "Cissus rhombifolia") |
| musa-acuminata | species | non-toxic |
| oxalis-triangularis | genus | toxic ("Oxalis spp.") |
| pilea-cadierei | species | non-toxic |
| pilea-involucrata | species | non-toxic |
| plectranthus-verticillatus | related-species | toxic |
| soleirolia-soleirolii | species | non-toxic (Paddys Wig) |
| strelitzia-nicolai | related-species | toxic (from S. reginae) |
| strelitzia-reginae | species | toxic |

No non-toxic value is carried over from a genus, related-species or other-plant entry. Toxic values are carried over
where the rule says so. Each collision is cited, and the page says what the record says:

| Collision | Record path | ASPCA page (fetched) | Page says | Verdict |
|---|---|---|---|---|
| Coleus ampoinicus (Coleus, Bread and Butter Plant, Indian Borage, Spanish Thyme) | plectranthus `safety.aspca`, conflicts[0] | coleus, bread-and-butter-plant, indian-borage, spanish-thyme | "Scientific Name: Coleus ampoinicus", "Toxicity: Toxic to Dogs, Toxic to Cats, Toxic to Horses", "Toxic Principles: Essential Oils" | verified; related-species carried over (PV1) |
| Swedish Ivy, White Edged Swedish Ivy, Prostrate Coleus, Candle Plant, Creeping Charlie, Creeping Pilea | plectranthus conflicts[0] | swedish-ivy, white-edged-swedish-ivy, prostrate-coleus, candle-plant, creeping-charlie, creeping-pilea | Plectranthus australis, P. oetendahlii, P. coleoides, Pilea nummulariifolia: each "Non-Toxic to Dogs, Non-Toxic to Cats, Non-Toxic to Horses" | verified; not carried over (see N11) |
| Inch Plant, Variegated Inch Plant, Tahitian Bridal Veil, Giant White Inch Plant | callisia conflicts[0] | inch-plant, variegated-inch-plant, tahitian-bridal-veil, giant-white-inch-plant | "Tradescantia flumeninsis" toxic to dogs, cats, horses; Tahitian Bridal Veil toxic to dogs and cats; "Albiflora spp." non-toxic | verified |
| English, Devils, Australian Ivy Palm, Laurel (Mountain Ivy) and other ivy names | cissus conflicts[0] | english-ivy, devils-ivy, australian-ivy-palm, laurel, kenilworth-ivy, poison-ivy, spider-ivy, ivy-peperomia, begonia-climbing | Laurel "Kalmia latifolia ... Toxic to Dogs, Toxic to Cats, Toxic to Horses"; Ivy Peperomia "Non-Toxic to Dogs, Non-Toxic to Cats, Non-Toxic to Horses" | verified, except the Ivy Peperomia animals (N6) |
| Plantain / Hosta | musa conflicts | hosta, plantain-lily | "Hosta plataginea" toxic to dogs, cats, horses | verified |
| Shamrock, Golden Birds Nest, Good Luck Plant/Palm, Sorrel, Dock | oxalis `safety.aspca`, conflicts[0] | shamrock-plant, good-luck-plant, golden-birds-nest and others | Shamrock Plant "Oxalis spp. ... Toxic to Dogs, Toxic to Cats, Toxic to Horses"; Golden Birds Nest toxic to dogs, cats, horses | verified (R8) |
| Watermelon names | pilea-cadierei conflicts[0] | watermelon-peperomia, watermelon-begonia, begonia-trailing | other plants; not used for the value | verified |
| Kalanchoe tubiflora, Piggy Back, Hypoestes, Frithia, Selaginella, Sedum album, Friendship Plant | soleirolia conflicts[0] | chandelier-plant, mother-millions, kalanchoe, piggy-back-plant, babys-tears, polka-dot-plant, purple-baby-tears, irish-moss, japanese-moss, hardy-baby-tears, friendship-plant | Chandelier Plant toxic to dogs, cats and horses; Hardy Baby Tears "Sedum album" non-toxic to dogs and cats | verified (two named entries uncited, N10) |
| Bird of Paradise (Caesalpinia / Poinciana gilliesii) | both strelitzia conflicts | bird-paradise, bird-paradise-2, barbados-pride-2, brazilwood, poinciana | Caesalpinia gilliesii toxic to dogs and cats (Poinciana page adds horses) | verified |

Two clash checks are not counted:

- "Baby's tears" and "Irish moss" also hit entries for the same Hypoestes and Selaginella plants: Freckle Face, Measles
  Plant, Pink Splash, Club Moss, Cushion Moss, Moss Fern and Tropical Moss. They are all non-toxic and add nothing.
- "Panamiga" and "Friendship Plant" are the pilea-involucrata entries. Soleirolia cites the Friendship Plant entry as a
  clash.

## Verdicts by original finding

### Recurring findings

| # | Verdict | Evidence |
|---|---|---|
| R1 | verified fixed | Every bundle named in VERIFICATION.md is split into per-publisher claims or reduced to the fact both pages state. Residue: three confirmed claims still attach one publisher's extra fact (N2, N3, N4). |
| R2 | verified fixed | All eight records: UMD general advice is labelled "UMD's general ..." and kept `single-source`, and it is not used where the page excludes the plant (callisia humidity and watering checks now `unknown`, quoting "exceptions like succulents and cacti"). |
| R3 | verified fixed | `ideal_c` and `minimum_c` recomputed (see Temperatures). |
| R4 | verified fixed | See the R4 detail and the cissus judgement below. |
| R5 | verified fixed | callisia disorders[0] and [1], cissus disorders[0] and pilea-cadierei disorders[0].action[1] are now `estimated` with reasoning. Pilea-cadierei reads: "NC State and Missouri Botanical Garden give pinching as routine advice for compactness; neither names it as the remedy for leggy growth." The same pattern remains in pilea-involucrata, which R5 did not name (N4). |
| R6 | verified fixed | The listed duplicates are gone. Other duplicates remain (N9). |
| R7 | verified fixed | |
| R8 | fix partial | Most clash details are now right (see below). One clash in cissus still gives the wrong animals (N6). |
| R9 | verified fixed | All five records. |

R4 detail. Each light conflict is now marked `conflicting`, and the pages say:

- callisia `light[0]`: NC State "bright, indirect sunlight" against its own attribute "Partial Shade (Direct sunlight
  only part of the day, 2-6 hours)". The RHS has "## Position Partial shade" and "in bright filtered light".
- pilea-cadierei `light[1]`: NC State "Deep shade", MBG "Sun: Part shade", RHS "Full shade, Partial shade".
- soleirolia `light[3]`: RHS "Full sun, Partial shade" and "in full light, with shade from hot sun, or in partial
  shade".
- strelitzia-nicolai `light[0]`: RHS "Full sun, Partial shade" and "in full light with shade from hot sun".

Cissus light (owner's question). Keeping the RHS "Full sun, Partial shade" position as a `conflicting` light claim
(`growing_conditions.light[2]`) is right:

- The RHS species page shows "## Position Full sun, Partial shade". Its cultivation note says to grow it "in bright,
  filtered light".
- NC State and MBG give shade-tolerant indoor light.
- README and RESEARCHER.md say a glasshouse position on the RHS that differs from the houseplant pages is kept and
  recorded as a conflict.

VERIFICATION.md did not ask for the claim to be removed. It asked for the split (R1) and a conflict (R4), so REPORT.md's
"Not changed" note misreads the finding, but the result is correct. Optional: the resolution could say that bright,
filtered or indirect light is the indoor advice.

R8 detail:

- oxalis: Golden Birds Nest is toxic to dogs, cats and horses, as recorded.
- soleirolia: Chandelier Plant lists horses, as recorded. Hardy Baby Tears is "Sedum album", non-toxic to dogs and
  cats, as recorded.
- cissus: Laurel is right ("Kalmia latifolia", with Mountain Ivy and Ivy Bush as names, "Toxic to Dogs, Toxic to Cats,
  Toxic to Horses"). Spider Ivy is right (dogs and cats only). The Ivy Peperomia page, however, reads "Non-Toxic to
  Dogs, Non-Toxic to Cats, Non-Toxic to Horses", while conflicts[0] gives dogs and cats only (N6).

### callisia-repens

| Id | Verdict | Evidence |
|---|---|---|
| CR1 | verified fixed | UMD is no longer used for humidity, watering checks or temperature. The UMD pages say "exceptions like succulents and cacti" and "With the exception of the cacti and succulents", and NC State calls the plant a succulent. Residue: NC State's humidity attribute was dropped with it (N8). |
| CR2 | verified fixed | The Kew rows re-read list Argentina Northeast and Northwest, Bolivia, Paraguay, Peru and Mississippi as native, and California as introduced. The native range now matches. |
| CR3 | verified fixed | NC State's leaf-length attribute is "1-3 inches", and its text says "up to 1.5 inches long and 0.75 inches wide". The RHS says "to 4cm long". The conflicting length is resolved to the shared about 4 cm. Residue: N3. |

### cissus-alata

| Id | Verdict | Evidence |
|---|---|---|
| CA1 | verified fixed | NC State: "Previously known as: ... Cissus rhombifolia". MBG: "Synonymous with Cissus rhombifolia and Rhoicissus rhombifolia". |
| CA2 | fix partial | conflicts[1] is right. The species page has "Synonyms Cissus rhomboidea", and the 'Ellen Danica' page has "Synonyms Rhoicissus rhomboidea 'Ellen Danica'". But `care.watering.approach[1]` ("The RHS says to water moderately while the plant is growing", source rhs-ed) still does not say it comes from the 'Ellen Danica' cultivar page. The species page only says "Water sparingly in winter" (N7). |
| CA3 | verified fixed | The WFO response has `"match": null`, with candidates wfo-0000605974 Cissus alata Jacq. and wfo-0000605975 Cissus alata Blanco (placed under Cayratia mollissima). The record now says this. |

### musa-acuminata

| Id | Verdict | Evidence |
|---|---|---|
| MA1 | verified fixed | MBG gives four overwintering options, (1) to (4), and `care.seasonal_care[0]` now lists all four. Residue: it repeats `care.pruning[1]` and part of `watering.seasonal_adjustment[0]` (N9). |

### oxalis-triangularis

| Id | Verdict | Evidence |
|---|---|---|
| OT1 | verified fixed | The Alsike Clover source and remark are gone. |

### pilea-cadierei

| Id | Verdict | Evidence |
|---|---|---|
| PC1 | verified fixed | NC State: "Elliptic to obovate, toothed". MBG: "Elliptic to obovate ... (to 3” long)". Penn State: "elliptic". |
| PC2 | verified fixed | `health.diseases[1]` is stem rot from MBG: "Leaf spots and stem rot may occur". |

### pilea-involucrata

| Id | Verdict | Evidence |
|---|---|---|
| PI1 | verified fixed | GBIF 7698424 is "Pilea involucrata (Sims) C.H.Wright & Dewar", HETEROTYPIC_SYNONYM of "Pilea ovalis Griseb." 5669908, which is ACCEPTED. GBIF 5669805 "Urtica involucrata Sims" is a SYNONYM of 5669908. WFO matches Pilea ovalis to wfo-0001260895 at ".../Pilea/ovalis". The record has gbif_key null, name_check "conflict" and no Pilea ovalis synonym, as the ruling requires. Residue: the new sources' dates (N13). |
| PI2 | verified fixed | WFO places Urtica involucrata (wfo-0000417042) at ".../Pilea/involucrata$Urtica/involucrata", and Pilea pubescens var. involucrata (wfo-0000477099) under P. involucrata. GBIF places 5671108 (the variety) under 5669908, and the record states this. |
| PI3 | verified fixed | Penn State: "there is some confusion related to 'Moon Valley' and whether it is P. mollis or P. involucrata ... the Missouri Botanical Garden: "'Moon Valley' is also commonly sold in commerce as a cultivar of Pilea involucrata, but synonymity has not been conclusively determined."" |
| PI4 | verified fixed | RHS 'Moon Valley': "Diseases May be susceptible to Powdery mildews"; "Propagate by seed, by division or detatch rosettes in spring". |

### plectranthus-verticillatus

| Id | Verdict | Evidence |
|---|---|---|
| PV1 | verified fixed | The four Coleus pages each give "Scientific Name: Coleus ampoinicus", "Toxicity: Toxic to Dogs, Toxic to Cats, Toxic to Horses", "Toxic Principles: Essential Oils" and "Clinical Signs: Vomiting, diarrhea, depression, anorexia, occasionally bloody diarrhea or vomiting". GBIF matches the spelling to 5341313 "Coleus amboinicus Lour." (ACCEPTED, FUZZY, confidence 95), whose synonyms include "2926636 Plectranthus amboinicus (Lour.) Spreng.". WFO's candidate is wfo-0000913469 Coleus amboinicus Lour. The record has `related-species`; dogs, cats and horses toxic; all seven entries cited, each listed_as marked as a different species; principles and signs `single-source`, attributed to the Coleus entries. Residue: N11. |
| PV2 | verified fixed | minimum_c 16, ideal_c 21 to 27. UMD: "foliage indoor plants grow best between 70° and 80°F during the day and from 60° to 68°F at night". Recorded in conflicts[3]. |
| PV3 | verified fixed | RHS: "used as foliage plant either in beds or in a container". |
| PV4 | verified fixed | UF: "As an indoor plant, it prefers bright light, but outdoors it must be kept in the shade—direct sun burns the leaves"; "average temperatures and moderate light year-round". |

### soleirolia-soleirolii

| Id | Verdict | Evidence |
|---|---|---|
| SS1 | verified fixed | MBG: "Works well indoors as a houseplant because it thrives in low-light conditions." The UMD low-light account is single-source with MBG's statement kept beside it. |
| SS2 | verified fixed | MBG header "Height: 0.25 to 0.50 feet"; text "Upward growth is only 1-2" (sometimes to 5") tall". |
| SS3 | verified fixed | NC State: "Spreading in a prostrate form, they have stinging hairs"; "Stem Surface: Hairy (pubescent)". |
| SS4 | verified fixed | |
| SS5 | verified fixed | |

### strelitzia-nicolai

| Id | Verdict | Evidence |
|---|---|---|
| SN1 | verified fixed | RHS: "May be susceptible to scale insects, glasshouse red spider mite and mealybugs"; "Generally disease-free". NC State: "No significant known diseases". |
| SN2 | verified fixed | |

### strelitzia-reginae

| Id | Verdict | Evidence |
|---|---|---|
| SR1 | fix partial | The low-risk claims are added. NC State: "The Bird of Paradise is usually pest and disease free". UF: "Major pest issues are rare". RHS: "Generally disease-free". But drought tolerance is two `single-source` claims, `care.watering.approach[1]` (MBG: "Tolerate: Drought"; "can survive with very little water once established") and `approach[2]` (UF: "Its drought tolerance and pest resistance"). Two publishers state it, so it should be one `confirmed` claim (N5). |
| SR2 | verified fixed | NC State: "The plant is toxic to cats, dogs, and horses." |

## Names

- Every synonym was compared with `catalogue.json`. No synonym is another catalogue species' accepted name. "Cissus
  rhombifolia" is cissus-alata's own input name.
- Pilea involucrata follows the corrected ruling in name-decisions.tsv ("Corrected 2026-12-05 after the batch-8
  check"). REPORT.md's PI1 line says "tools/name-decisions.tsv was not touched". That was true of the researcher; the
  owner has since corrected the row.
- callisia: the ASPCA 'Inch plant' clash is recorded. As in VERIFICATION.md, no check was found of whether WFO or GBIF
  place any Callisia name under Tradescantia fluminensis or Gibasis. This is a note, not counted.

## Temperatures

`minimum_c` was recomputed for each record: the highest minimum given by any cited page, using the UMD night low end
of 16 C where nothing higher applies and UMD covers the plant. Callisia's UMD temperature page is not used, because the
page excludes succulents.

All ten values match the JSON. `ideal_c` is UMD's day range where UMD is the cited figure:

- plectranthus: minimum 16, ideal 21 to 27 (PV2);
- pilea-involucrata: minimum 15 (RHS H1A), ideal 18 to 24.

## Unknown claims

Each remaining `unknown` claim was checked against the cited pages: repotting, winter watering, indoor size, pest and
disease signs and actions, and callisia humidity and watering checks. No page gives the missing fact, so each is honest.
The one exception is callisia humidity: NC State's attribute list gives "Resistance To Challenges: Drought, Heat,
Humidity" (N8).

## New findings

**N1. Important. cissus-alata `health.disorders[1].likely_causes` has the wrong basis.** The claim is `confirmed`
(umd-low-light, ncsu), but its own text says "NC State says this plant tolerates heavy shade, so this is UMD's general
account". NC State says "Grape Ivy is tolerant of low relative humidity, heavy shade". It does not give low light as a
cause of poor growth. This is the pattern SS1 fixed in soleirolia. Fix: make it `single-source` (umd-low-light), and
put NC State's heavy-shade tolerance in its own `single-source` (ncsu) claim beside it, as soleirolia does.

**N2. Minor. strelitzia-nicolai `health.disorders[2].likely_causes[0]` bundles two facts as one confirmed claim.**
"NC State says a plant can take five to six years to flower; the RHS says it blooms only with enough light and
feeding" is `confirmed` (ncsu, rhs). Only the slow flowering is shared, and the light-and-feed condition is RHS only.
Fix: one `confirmed` claim that it can take years to flower, and one RHS `single-source` claim that it flowers only
with enough light and feed.

**N3. Minor. callisia-repens `identification.leaves[1]` (`confirmed`, ncsu + rhs)** reads "Leaves reach about 4 cm (1.5
inches) long; NC State adds up to 0.75 inch wide". The width is NC State only ("0.75 inches wide"). Fix: keep the
length `confirmed`, and move the width to a `single-source` (ncsu) claim.

**N4. Minor. pilea-involucrata `health.disorders[1].action[1]` ("Pinching the growing tips keeps the plant compact.",
`confirmed`, ncsu + mbg + rhs)** is a remedy for leggy growth that no page gives as one. The pages give pinching as
routine care:

- NC State: "Pinching stem tips will keep the plant in a more compact form."
- MBG: "Pinch stem tips as needed to keep plant compact."
- RHS: "Pinch out growing tips to promote bushiness".

This is the R5 pattern already fixed in pilea-cadierei. Fix: make it `estimated`, with the reasoning pilea-cadierei
uses.

**N5. Minor. strelitzia-reginae drought tolerance is split below what the sources support** (SR1 residue).
`care.watering.approach[1]` (MBG) and `approach[2]` (UF) state the same fact. Fix: merge them into one `confirmed`
claim (mbg, uf), and keep MBG's "survive with very little water once established" as a `single-source` detail if
wanted.

**N6. Minor. cissus-alata `conflicts[0]` gives the wrong animals for Ivy Peperomia** (R8 residue). The record says
"dogs and cats non-toxic for the last two" (Spider Ivy and Ivy Peperomia). The ASPCA Ivy Peperomia page reads
"Non-Toxic to Dogs, Non-Toxic to Cats, Non-Toxic to Horses". Spider Ivy is dogs and cats only, as stated. Fix: list
Ivy Peperomia as non-toxic to dogs, cats and horses.

**N7. Minor. cissus-alata `care.watering.approach[1]`** ("The RHS says to water moderately while the plant is growing",
rhs-ed) comes from the 'Ellen Danica' cultivar page but does not say so (CA2 residue). The species page gives no
growing-season watering. Fix: label it as the RHS advice for 'Ellen Danica'.

**N8. Minor. callisia-repens `growing_conditions.humidity` is `unknown`, but NC State gives something.** Removing UMD
was right (CR1), but the claim also dropped NC State's "Resistance To Challenges: Drought, Heat, Humidity". Fix: add a
`single-source` (ncsu) claim that NC State lists humidity among the challenges it resists, and keep the UMD exclusion
note.

**N9. Minor. Duplicated claims:**

- callisia-repens `identification.summary[1]` ("Both pages describe it as a hanging-basket or container plant.")
  repeats `growing_conditions.container_and_drainage[0]` (same fact, same sources).
- musa-acuminata `care.seasonal_care[0]` repeats `care.pruning[1]` (cut back to 6 to 8 inches) and the reduced-water
  part of `care.watering.seasonal_adjustment[0]`.
- soleirolia-soleirolii `health.pests[0]` ("Aphids, whiteflies and scale") overlaps `health.pests[1]` ("Scale
  insects"), with NC State the cause source in both.

Fix: keep one of each. Drop "scale" from soleirolia pests[0], and cross-refer in musa seasonal care rather than
restating.

**N10. Minor. soleirolia-soleirolii `conflicts[0]` names entries it does not cite.** It names the Devil's Backbone and
Mother-In-Law Plant entries, but aspca-devils-backbone and aspca-mother-law-plant are not among its sources. The
fetched pages read: "Scientific Name: Kalanchoe tubiflora", "Toxic to Dogs, Toxic to Cats". The description is
correct. Fix: add the two pages as sources and cite them in conflicts[0], as rule 5 requires for every entry used.

**N11. Minor. plectranthus-verticillatus treats Candle Plant and Prostrate Coleus differently.** Both are non-toxic
Plectranthus entries for other species. Prostrate Coleus is in `safety.aspca.sources` and `listed_as`. Candle Plant
(aspca-candle-plant, "Plectranthus coleoides", non-toxic to dogs, cats and horses) is cited only in conflicts[0]. Fix:
add Candle Plant to `listed_as` ("listed as Plectranthus coleoides, a different species; non-toxic, does not override
the toxic entries") and to `safety.aspca.sources`. Otherwise, move Prostrate Coleus out to match. The values do not
change.

**N12. Minor. Stale `research_confidence.reason` texts:**

- callisia-repens: "pests and diseases conflict between the RHS and NC State". No pest or disease claim is
  `conflicting`; light and indoor size are. It also says "UMD supplies the general watering, humidity and pest detail",
  but humidity is now `unknown` and UMD is excluded. "Light ... confirmed by NC State and the RHS": `light[0]` is now
  `conflicting`.
- cissus-alata: "watering and diseases partly conflict (the RHS says generally disease-free)". No watering or disease
  claim is `conflicting`; light and fertilising are.
- pilea-cadierei: "Light ... confirmed by two or more publishers". `light[1]` is now `conflicting`.
- strelitzia-nicolai: "Light ... have two or more publishers". `light[0]` is now `conflicting`.

Fix: rewrite the four reasons from the current claims.

**N13. Minor. Access dates for fix-round pages.** Every source in all ten records says `accessed: 2026-12-04`, and every
`last_verified` is 2026-12-04. The fix round came after VERIFICATION.md, which repeated a WFO lookup on 2026-12-05
(line 3; Pilea ovalis "fetched 2026-12-05", line 306). So pages first fetched in the fix round cannot have been
accessed on 2026-12-04. These include pilea-involucrata gbif-urt (GBIF 5669805) and wfo-ovalis, which REPORT.md calls
"The two new pages fetched for the fixes", and the new Coleus, Candle Plant, Golden Birds Nest, Laurel, Chandelier and
Hardy Baby Tears sources. Fix: set `accessed` to the real fetch date (2026-12-05) on every source added or re-fetched
in the fix round, and update `last_verified` on the rebuilt records.

## Not counted, for the owner

- The UMD mealybug page's warnings are not carried with its remedy in the records' `pests.action`: "Be careful not to
  get the alcohol on the leaves of the plants as they may be damaged" and "Heavily infested plants should be
  discarded". This is the batch-9 lesson: keep a source's warnings with its remedy.
- Penn State also lists aphids, spider mites and scale for pileas. pilea-cadierei `pests[2]` and `[3]` and the
  pilea-involucrata aphids could be `confirmed` with psu.
- REPORT.md's soleirolia line still says the Kalanchoe clash is "toxic to dogs and cats". The record correctly adds
  horses for Chandelier Plant.
- callisia `identification.summary[0]` calls the plant "evergreen" in a `confirmed` claim, but only the RHS says
  evergreen. This is a small bundle of the kind in N3.

## What still needs fixing, by record

- callisia-repens: N3, N8, N9, N12.
- cissus-alata: N1, N6, N7, N12.
- musa-acuminata: N9.
- oxalis-triangularis: N13 (dates).
- pilea-cadierei: N12.
- pilea-involucrata: N4, N13.
- plectranthus-verticillatus: N11, N13.
- soleirolia-soleirolii: N9, N10, N13.
- strelitzia-nicolai: N2, N12.
- strelitzia-reginae: N5.
