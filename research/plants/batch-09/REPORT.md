# Batch 09 research report (10 fern, fern-ally and sedge records)

Status: DONE_WITH_CONCERNS (all records valid, copycheck clean at 7 and 10 words; concerns below).

Validator output (`python3 -I tools/validate.py batch-09/*.json`):

```
ok   batch-09/adiantum-raddianum.json
ok   batch-09/asparagus-densiflorus.json
ok   batch-09/asparagus-setaceus.json
ok   batch-09/asplenium-nidus.json
ok   batch-09/cyperus-alternifolius.json
ok   batch-09/nephrolepis-exaltata.json
ok   batch-09/phlebodium-aureum.json
ok   batch-09/platycerium-bifurcatum.json
ok   batch-09/pteris-cretica.json
ok   batch-09/selaginella-kraussiana.json
10/10 records valid
```

`python3 -I tools/copycheck.py batch-09/*.json`: 0 copied run(s) of 10+ words. `python3 -I tools/copycheck.py --n 7 batch-09/*.json`: 0 copied run(s) of 7+ words. Claim counts below were computed from the JSON by script after the last edit.

Every record: last_verified 2026-12-05; provenance human_reviewed false; no watering schedules. Confidence: 3 `low`, 7 `medium`. Only pages fetched with the tools/ scripts are cited; WFO is cited by its matching-service URL in every record, GBIF and Kew (WCVP rows via GBIF) by their API URLs. Claims are one per fact: a fact two publishers state is a `confirmed` claim, a single publisher's fact is its own `single-source` claim, and fields hold lists where that was needed. Hardiness lists the RHS H-band and the USDA zone as separate entries. Where two pages describe the same thing differently, the claim is `conflicting` with a conflicts entry. The research cache was left at its default (outside the repository).

## Per-plant table

Claim counts by basis (c = confirmed, s = single-source, x = conflicting, e = estimated, u = unknown). Publishers: ASPCA, NC State, MBG (Missouri Botanical Garden), RHS, UMD (University of Maryland Extension, general pages), Kew (WCVP via GBIF), WFO, GBIF.

| Record | Sources used | c | s | x | e | u | Conflicts | Confidence |
|---|---|---|---|---|---|---|---|---|
| adiantum-raddianum | ASPCA, GBIF 2, MBG, NC State Extension, RHS 2, UMD 6, WFO 2 | 11 | 61 | 3 | 1 | 7 | 6 | medium |
| asparagus-densiflorus | ASPCA 13, GBIF 2, MBG 3, NC State Extension, RHS 4, UMD 10, WFO 2 | 13 | 60 | 1 | 1 | 11 | 3 | medium |
| asparagus-setaceus | ASPCA 14, GBIF 2, MBG, NC State Extension, RHS 3, UMD 9, WFO 2 | 19 | 64 | 4 | 1 | 9 | 7 | medium |
| asplenium-nidus | ASPCA 8, GBIF 2, MBG, NC State Extension, RHS 2, UMD 5, WFO | 15 | 55 | 4 | 0 | 13 | 6 | medium |
| cyperus-alternifolius | ASPCA 6, GBIF 3, MBG, NC State Extension, RHS 3, UMD 3, WFO 2 | 11 | 49 | 3 | 0 | 6 | 6 | medium |
| nephrolepis-exaltata | ASPCA 15, GBIF 2, MBG 2, NC State Extension, RHS 2, UMD 5, WFO 2 | 8 | 77 | 5 | 2 | 13 | 8 | medium |
| phlebodium-aureum | ASPCA 6, GBIF 2, NC State Extension, RHS 2, UMD 4, WFO 2 | 2 | 34 | 5 | 0 | 14 | 5 | low |
| platycerium-bifurcatum | ASPCA 2, GBIF, MBG, NC State Extension, RHS 2, UMD 6, WFO 2 | 10 | 57 | 2 | 0 | 10 | 5 | medium |
| pteris-cretica | ASPCA 6, GBIF 2, MBG, RHS 2, UMD 7, WFO | 4 | 38 | 7 | 0 | 16 | 6 | low |
| selaginella-kraussiana | ASPCA 9, GBIF 2, NC State Extension, RHS 2, UMD 7, WFO | 8 | 44 | 2 | 2 | 6 | 4 | low |

(The ASPCA count includes entries cited only in a conflict. The UMD counts are general shared pages.)

## Per plant: conflicts and oddities

- **selaginella-kraussiana**: ASPCA species match through six entries for S. kraussiana (Club Moss, Cushion Moss, Irish Moss, Japanese Moss, Moss Fern, Tropical Moss), all non-toxic to dogs, cats and horses. The safety.aspca conflict records the clash with Moss Rose and Rock Moss (Portulaca oleracea, toxic). Toxic principles, clinical signs and people are `unknown`. No MBG page. An RHS pest line that reads "Generally peat-free" looks like a typo and is not used. minimum_c 16 and ideal_c 21 to 27 (UMD's general figures).
- **asparagus-setaceus**: ASPCA related-species match through the seven A. densiflorus (cv sprengeri) entries: toxic to dogs, cats and horses by the carry-over rule, with a safety.aspca conflict. Berries are named as a hazard (ASPCA, NC State, RHS). Toxic principle (sapogenins) comes from the Shatavari entry; signs come from the A. densiflorus entries and are labelled so. safety.people is confirmed (NC State, RHS). Conflicts: size, native range (MBG summary against MBG text), light, humidity (NC State high, MBG not required), minimum_c (ideal_c 13 to 21 from NC State's 55 to 70 F, minimum_c 13), and the name clash "plumosa/lace/emerald fern" with the ASPCA's A. densiflorus entries. Synonym Asparagus plumosus (WFO, GBIF, NC State, MBG, RHS) is not another catalogue species.
- **asparagus-densiflorus**: ASPCA species match, seven entries, toxic to dogs, cats and horses (the "Asparagus Fern" entry lists dogs and cats only). No NC State page for this species (404); NC State's setaceus page is cited only for look-alike and name lists. Cultivars 'Myersii' (foxtail fern) and 'Sprengeri' each have claims from MBG and the RHS. safety.aspca conflict: the ASPCA "Foxtail" entry is Acalypha hispida (toxic), the "plumosa fern" naming, size, minimum_c 16 (UMD).
- **cyperus-alternifolius**: medium confidence. The plant behind the name is disputed: WFO places Cyperus involucratus Rottb. under C. alternifolius subsp. flabelliformis, GBIF's name match for C. involucratus returns only the genus, and the RHS calls alternifolius misapplied to C. involucratus (its two pages differ: H3 and H1C). Following the ruling that pages for either name are about this plant, facts two publishers state are `confirmed` (watering, wet soil, container, propagation and others), and C. involucratus is a synonym with the name conflict recorded. No fact comes from a Cyperus papyrus page ("umbrella papyrus" is only a GBIF vernacular name). No ASPCA entry, so match none and not-listed. The "umbrella plant/palm" clash is in a safety.aspca conflict: Schefflera, Umbrella Tree and Australian Ivy Palm (toxic) first, then Eriogonum umbellatum (non-toxic). check_before_watering is `unknown`, and its text notes that UMD's usual advice (never sit in water) is the opposite of every source for this plant. Kew rows are the first 300 only (endOfRecords false).
- **nephrolepis-exaltata**: ASPCA species match through Boston Fern (dogs, cats), Feather Palm, Dwarf Feather Palm and the Fluffy Ruffles cultivar (dogs, cats, horses): non-toxic. The ASPCA's Sword Fern entry is N. biserrata (also non-toxic) and is recorded as a name clash. NC State's non-toxic tags agree. Conflicts: family (NC State Polypodiaceae; MBG, WFO and GBIF Nephrolepidaceae; RHS Lomariopsidaceae), size (NC State and MBG 2 to 3 ft against the RHS 0.5 to 1 m), native range (NC State tropical and subtropical America; MBG pantropical in its summary and a specific list in its text; Kew marks many Old World places as introduced), minimum_c 16 (NC State 60 to 70 F; ideal_c 16 to 21). 'Bostoniensis' and the other NC State cultivars are cultivars of this record; WFO places Nephrolepis bostoniensis within N. exaltata subsp. exaltata.
- **asplenium-nidus**: ASPCA related-species match: only Asplenium bulbiferum entries (non-toxic), so every animal is `not-stated`. "Bird's nest" is also the ASPCA's name for the snake plant (Sansevieria trifasciata, toxic to dogs and cats), recorded first in the safety.aspca conflict. Conflicts: native range (Kew marks Hawaii introduced; NC State and MBG include Hawaii and Madagascar), MBG zones (11 to 12 in its summary against 10 to 11 in its text), minimum_c 16 (the low end of the 60 to 70 F preferred by NC State and MBG; MBG gives 55 F and NC State 40 F as survival limits).
- **adiantum-raddianum**: no ASPCA entry for Adiantum or any name searched (maidenhair, delta, snowflake), so match none and not-listed. "Pacific maidenhair" shares only a word with the ASPCA's toxic Pacific Yew, noted in the conflict. NC State lists the leaves as deciduous while MBG and the RHS say evergreen (a growth_habit conflict); size conflict (the RHS summary says about 60 cm, its table 10 to 50 cm). Adiantum cuneatum is a synonym (MBG, RHS, GBIF); WFO returns four candidates for the name, two of them placed under A. raddianum, noted as a conflict. No species temperature: UMD (16; 21 to 27).
- **platycerium-bifurcatum**: ASPCA species match (Common Staghorn Fern: non-toxic to dogs, cats and horses). The ASPCA's Platycerium alcicorne entry is context only. MBG calls P. alcicorne synonymous, the RHS calls it misapplied, WFO treats it as a separate species: not listed as a synonym, with a taxonomy.synonyms conflict. Watering of the mounted plant is a method only (crown watering; MBG's whole-root-ball dunk), with no schedule and no soaking interval. NC State's black spot (humidity too high) is recorded without a remedy. No species temperature: UMD.
- **phlebodium-aureum**: low confidence. Only NC State and the RHS (no MBG page). No ASPCA entry for Phlebodium or Polypodium, so match none. "Rabbit's foot fern" and "hare's foot fern" belong to Davallia entries (non-toxic to dogs and cats), recorded as a name clash; the catalogue's Davallia fejeensis is another plant that carries the name. NC State's pests and its humidity symptoms are single-source claims. Size conflict (NC State 2 to 4 ft tall; the RHS 0.5 to 1 m tall and fronds to 40 cm). Polypodium aureum (WFO, GBIF, NC State, RHS) is a synonym of this record.
- **pteris-cretica**: low confidence. NC State has no page (404); MBG and the RHS only. ASPCA genus match through Silver Table Fern (Pteris sp.): `not-stated`. "Brake fern" is also bracken (Pteridium aquilinum, toxic to horses) and "ribbon fern" echoes the Dracaena Ribbon Plant (toxic to dogs and cats); a second Ribbon Plant entry (Chlorophytum) is non-toxic; all in the safety.aspca conflict. MBG's zone 9 to 12 (summary) against 10 to 12 (text). Cultivar pages were not read, so `cultivars` is empty.

## Source gaps

- No NC State species page for asparagus-densiflorus and pteris-cretica (404); no MBG page for selaginella-kraussiana or phlebodium-aureum.
- No species page gives an indoor temperature range for selaginella, asparagus-densiflorus, cyperus, adiantum, platycerium, phlebodium or pteris; those records use UMD's general night low and day range (16; 21 to 27), recorded as a conflict against the hardiness figures.
- Pet safety: no ASPCA entry for cyperus-alternifolius, adiantum-raddianum or phlebodium-aureum; genus or related-species entries only for asplenium-nidus and pteris-cretica; asparagus-setaceus relies on the toxic carry-over rule. Human toxicity is `unknown` for every record except the asparagus pair.
- Kew rows were read via GBIF (first 300 only for Cyperus). Cultivar pages (RHS and MBG) were not read for Pteris, and the RHS 'Bostoniensis' page was not read for Nephrolepis.
- Fertiliser advice is missing for phlebodium-aureum and pteris-cretica; seasonal care is missing for both.

## Concerns

1. **Pet safety is carried over, not named**: asparagus-setaceus relies on the toxic carry-over from A. densiflorus. The app must say the ASPCA lists a related species, not the plant by name.
2. **Non-toxic findings apply only where the ASPCA names the species**: nephrolepis-exaltata, platycerium-bifurcatum and selaginella-kraussiana. asplenium-nidus and pteris-cretica are `not-stated`, and cyperus, adiantum and phlebodium are `not-listed`, which is not safe.
3. **Name collisions touch pet safety**: "umbrella plant" (Cyperus against toxic Schefflera), "bird's nest" (toxic snake plant), "brake fern" (bracken, toxic to horses), "ribbon fern" (Dracaena), "foxtail" and "asparagus fern" (toxic), "rabbit's foot fern" (Davallia, non-toxic), "sword fern" and "moss rose". Each is recorded once in a safety.aspca conflict. The app must look pet safety up by scientific name only.
4. **Cyperus alternifolius vs C. involucratus**: the RHS says the common houseplant is C. involucratus and alternifolius is misapplied, while WFO places C. involucratus within alternifolius. Please confirm the intended plant; care facts that two publishers state are treated as about this plant and marked `confirmed`.
5. **minimum_c** values are care guidance, not hardiness limits: 13 (asparagus-setaceus, NC State), 16 (all others), with ideal_c from the species page where one exists (nephrolepis, asplenium, setaceus) and UMD's 21 to 27 where none does.
6. **Low-confidence records**: phlebodium-aureum, pteris-cretica and selaginella-kraussiana are not ready for the app.
7. **Source oddities**: the RHS gives different sizes in its description and table (Adiantum, Pteris, Phlebodium); MBG's summary and text disagree on zones (Asplenium, Pteris) and native range (Nephrolepis); the ASPCA gives Nephrolepis a Dryopteridaceae family on two entries; the RHS peat line for Selaginella looks like a typo and was not used.
8. **Not re-verified line by line**: a second reviewer should spot-check `confirmed` claims that mention shape or colour, and the UMD general-page claims that are reused across records.

## Fix round 1

All ten records were regenerated from my private helper folder (not the shared build folder), and `validate` (10/10), `copycheck` (0) and `copycheck --n 7` (0) are clean. The claim-count table near the top of this report is stale. The counts now (confirmed / single-source / conflicting / estimated / unknown) are:

| record | confirmed | single | conflicting | estimated | unknown |
|---|---|---|---|---|---|
| selaginella-kraussiana | 8 | 44 | 2 | 2 | 6 |
| asparagus-setaceus | 19 | 62 | 4 | 1 | 9 |
| asparagus-densiflorus | 13 | 58 | 1 | 1 | 11 |
| cyperus-alternifolius | 12 | 49 | 3 | 0 | 6 |
| nephrolepis-exaltata | 7 | 76 | 5 | 0 | 15 |
| asplenium-nidus | 15 | 52 | 4 | 0 | 13 |
| adiantum-raddianum | 11 | 59 | 3 | 1 | 8 |
| platycerium-bifurcatum | 9 | 56 | 2 | 0 | 10 |
| phlebodium-aureum | 2 | 34 | 5 | 0 | 14 |
| pteris-cretica | 4 | 38 | 5 | 0 | 16 |

Shared findings:
- R1 (overwatering): every record now uses one claim built from UMD's overwatering page (lower and inner leaves wilt or yellow; more drought-like symptoms follow). "Soggy mix" and "rotten smell" are gone. The RHS "avoid soggy compost" stays only as an RHS claim.
- R2 (scale): rebuilt from the UMD scale page alone, with one shared helper: removal tools it names, the three treatment kinds, the fern-sensitivity warning kept in the same claim as the oil remedy, and quarantine or discard. No alcohol on any scale claim. The alcohol swab stays on mealybug claims.
- R3: nephrolepis humidity and container claims split by publisher; asplenium leaves[1] is now `confirmed` (ncsu + mbg); platycerium temperature summary split, and look_alikes now cites wfo-alcicorne and the RHS "misapplied".
- R4: all scale entries now give soft-scale and fern-scale signs. platycerium's separate fern scale entry is merged into pests[0].
- R5: bundled claims split (nephrolepis diseases, adiantum disorders, and the cyperus, selaginella and setaceus items done earlier).
- R6: repeated facts merged or removed in every record named.
- R7: "no problems" lines moved to the summary; `prevention` is `unknown` in adiantum, phlebodium, platycerium, pteris and nephrolepis.
- R8: name clashes added to the safety.aspca conflicts, toxic ones first: Dwarf Whitman Fern and Celosia Plumosa (the two asparagus records); Western Sword, Giant Holly Fern, Dallas, Verona and Whitman, Areca Palm, Foxtail and Fluffy Ruffles (nephrolepis); Mother-in-Law's Tongue (asplenium); Cliff Brake (pteris); Fern Palm and Cycads (phlebodium); Paddys Wig for Irish moss and Japanese moss (selaginella); Umbrella Leaf and Texas Umbrella Tree (cyperus).
- R9: NC State light attribute against text recorded as a conflict in nephrolepis, asplenium and adiantum.
- R10: disease entries removed from the overwatering signs (densiflorus, phlebodium).

Per record:
- asparagus-setaceus, asparagus-densiflorus, selaginella-kraussiana, cyperus-alternifolius (AS1 to AS7, AD1, CA1 to CA4 and the selaginella findings): fixed as the coordinator ruled. Every setaceus `listed_as` entry is marked A. densiflorus, a different species. Selaginella has the Irish moss and Japanese moss clashes and the bundled claim split. Cyperus applies the ruling: C. involucratus facts that two publishers state are `confirmed`; the RHS summer watering, seed at 18 to 21 C, autumn cut-back and "dwarf papyrus grass" were restored; nothing comes from a C. papyrus page.
- nephrolepis-exaltata: NE1 to NE5 fixed. Fluffy Ruffles is cited as an ASPCA entry (now four non-toxic species entries). Frond length (NC State 2 to 3 ft, RHS 2 m) and rhizome facts added with a conflict. The winter-watering amounts are recorded as a conflict. The Foxtail entry is Acalypha hispida (the Plumosa wording was wrong and is corrected in round 2). Hawaii was not added in round 1; it is added in round 2. A summary typo is fixed.
- asplenium-nidus: AN1 (humidity conflict added) and AN2 (frond length 4 to 5 ft added, with the indoor and RHS figures) fixed.
- adiantum-raddianum: AR1 (mealybugs and scale cite ncsu, `confirmed`), AR2 (light conflict rewritten as NC State's 2 to 6 hour attribute against MBG's dislike of direct sun), AR3 (siting remedy now `estimated` with reasoning) and AR4 ("roseate maidenhair fern" added) fixed.
- platycerium-bifurcatum: PB1 (detaching plantlets is RHS-only), PB2 (black spot removed from overwatering signs), PB3 (soak follows MBG: occasional, several minutes, no interval), PB4 (drought resistance conflict added), PB5 (advice removed from the underwatering signs) and PB6 (RHS common names, pH conflict, MBG 3 ft fertile fronds added) fixed.
- phlebodium-aureum: PA1 (light marked `conflicting` with a conflicts entry), PA2 (pH conflict) and PA3 (compatible watering "conflict" removed) fixed.
- pteris-cretica: PC1 (frond colour and habit marked `conflicting`, with entries for leaves and summary), PC2 (flowers: MBG "Non-flowering", single-source) and PC3 (height 1 to 2 ft added; shade merged as `confirmed`) fixed.

Not changed: none. I agree with every finding.

Correction (round 2): the folder is a git repository, so this note was wrong. Nothing outside batch-09 was edited.

## Fix round 2

Applied the "Ruling: spray remedies for ferns" in tools/RESEARCHER.md. All ten records were regenerated from the private helper folder. `validate` 10/10, `copycheck` 0 and `copycheck --n 7` 0. The per-plant table at the top was rebuilt from the JSON after the last edit (counts, sources, conflicts and confidence).

- **N1 (Critical)**: every mealybug remedy (adiantum, asplenium, nephrolepis, platycerium, pteris) now comes from one shared helper. The heavy-infestation claim keeps UMD's "check that the plant and pest are on the label", carries UMD's fern warning (many ingredients harm ferns; horticultural oil is tolerated if the plants stay shaded until the spray dries) and cites both the mealybug and scale pages, still `single-source` (one publisher). Asplenium `disorders[0].action` is now a list: UMD's fern warning first, then MBG's "use soaps". I also applied the same helper to the two asparagus records: they are asparagus plants, not true ferns, but they are filed in the ferns group and the warning is cited and harmless to include. No other spray remedy exists in the ten records: a search for soap, oil, insecticide and spray found only the scale entries (already carrying the warning).
- **N2**: nephrolepis scale causes no longer name NC State inside a UMD claim; the fern scale insect is its own NC State claim.
- **N3 and PA1**: phlebodium light resolution now only reports NC State's partial sun and the RHS's out of direct sunlight, with no wording of mine.
- **N4**: densiflorus note now says the asparagus and Foxtail entries are toxic, and the Dwarf Whitman Fern, Celosia Plumosa and Verona and Whitman ferns are non-toxic, different plants.
- **N5**: pteris size claims are `conflicting` ("See conflicts"). The cyperus check_before_watering conflicts entry is removed and its content moved into that claim's text.
- **N6 and NE2 and R8**: nephrolepis note rewritten, toxic first: the Asparagus Fern and Plumosa Fern entries are Asparagus densiflorus, and Foxtail is Acalypha hispida (cites aspca-asparagus-fern, aspca-plumosa-fern). Cyperus note: Umbrella Leaf and Texas Umbrella Tree now come before the non-toxic Eriogonum. Phlebodium note: Fern Palm and Cycads first.
- **N7**: adiantum MBG year-round line is in `seasonal_care`; watering seasonal_adjustment holds only the RHS line.
- **N8**: nephrolepis root rot now has NC State's "reduce watering in winter, when dormant" action; prevention is back as `estimated` ("keep the air humid to discourage scale and mites"), with reasoning from NC State.
- **N9**: nephrolepis frond length is only in the `identification.leaves` conflict.
- **N10**: platycerium fertile fronds to about 90 cm is one `confirmed` claim (MBG and RHS); the RHS height, spread and time to maturity are their own claim.
- **N11 and AS3**: setaceus toxic_principles is a list: the ASPCA Shatavari entry (A. densiflorus) as a single-source claim, and NC State's sapogenins as its own claim. The Emerald Feather "Unknown" remark is now in the safety.aspca conflict.
- **N12**: densiflorus seasonal_care fragment fixed ("less water.").
- **N13 and R6**: cyperus container claim that repeated the tray-of-water advice is removed; setaceus `stems_and_roots` repeat removed; nephrolepis humidity merged into one `confirmed` claim (NC State and MBG).
- **N14**: adiantum and asplenium conflicting claims no longer name MBG; the comparison is in the conflicts entries.
- **N15**: the Verona Fern, Verona Lace Fern (new page fetched) and Whitman Fern clash for "lace fern" is added to setaceus and densiflorus, after the toxic entries; nephrolepis cites aspca-verona-lace-fern.
- **N16**: reasons rewritten for cyperus (now `medium`, per the README table: core care facts are confirmed, light conflicts, no ASPCA entry; "coordinator's ruling" wording removed), nephrolepis, phlebodium, pteris and asplenium.
- **N17**: top table replaced with current counts; stale notes and concerns corrected; the three wrong statements in Fix round 1 (git repository, Hawaii, Foxtail and Plumosa) and the R8 bullet are corrected above.
- **N18**: asplenium "avoid soggy compost" and "does not tolerate dry conditions" moved to `watering.approach`; nephrolepis brown-tips action is `estimated` with reasoning.
- **NE5**: nephrolepis native range and its conflict now say Kew lists Hawaii with no introduced flag.
