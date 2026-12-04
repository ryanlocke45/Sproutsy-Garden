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

Every record: last_verified 2026-12-04; provenance human_reviewed false; no watering schedules. Confidence: 4 `low`, 6 `medium`. Only pages fetched with the tools/ scripts are cited; WFO is cited by its matching-service URL in every record, GBIF and Kew (WCVP rows via GBIF) by their API URLs. Claims are one per fact: a fact two publishers state is a `confirmed` claim, a single publisher's fact is its own `single-source` claim, and fields hold lists where that was needed. Hardiness lists the RHS H-band and the USDA zone as separate entries. Where two pages describe the same thing differently, the claim is `conflicting` with a conflicts entry. The research cache was left at its default (outside the repository).

## Per-plant table

Claim counts by basis (c = confirmed, s = single-source, x = conflicting, e = estimated, u = unknown). Publishers: ASPCA, NC State, MBG (Missouri Botanical Garden), RHS, UMD (University of Maryland Extension, general pages), Kew (WCVP via GBIF), WFO, GBIF.

| Record | Sources used | c | s | x | e | u | Conflicts | Confidence |
|---|---|---|---|---|---|---|---|---|
| adiantum-raddianum | ASPCA, GBIF 2, Kew, MBG, NC State, RHS, UMD 6, WFO 2 | 10 | 60 | 2 | 0 | 6 | 6 | medium |
| asparagus-densiflorus | ASPCA 8, GBIF 2, Kew, MBG 3, NC State, RHS 3, UMD 10, WFO 2 | 13 | 56 | 1 | 1 | 11 | 3 | medium |
| asparagus-setaceus | ASPCA 9, GBIF 2, Kew, MBG, NC State, RHS 2, UMD 9, WFO 2 | 18 | 58 | 4 | 0 | 9 | 7 | medium |
| asplenium-nidus | ASPCA 7, GBIF 2, Kew, MBG, NC State, RHS, UMD 5, WFO | 13 | 51 | 2 | 0 | 12 | 4 | medium |
| cyperus-alternifolius | ASPCA 4, GBIF 3, Kew, MBG, NC State, RHS 2, UMD 4, WFO 2 | 3 | 57 | 2 | 0 | 6 | 6 | low |
| nephrolepis-exaltata | ASPCA 4, GBIF 2, Kew, MBG 2, NC State, RHS, UMD 5, WFO 2 | 7 | 75 | 2 | 0 | 10 | 5 | medium |
| phlebodium-aureum | ASPCA 4, GBIF 2, Kew, NC State, RHS, UMD 5, WFO 2 | 2 | 40 | 1 | 0 | 13 | 4 | low |
| platycerium-bifurcatum | ASPCA 2, GBIF, Kew, MBG, NC State, RHS, UMD 6, WFO 2 | 10 | 52 | 0 | 0 | 11 | 3 | medium |
| pteris-cretica | ASPCA 5, GBIF 2, Kew, MBG, RHS, UMD 7, WFO | 3 | 39 | 1 | 0 | 16 | 4 | low |
| selaginella-kraussiana | ASPCA 6, GBIF 2, Kew, NC State, RHS, UMD 7, WFO | 9 | 43 | 2 | 2 | 6 | 4 | low |

(The ASPCA count includes entries cited only in a conflict. The UMD counts are general shared pages.)

## Per plant: conflicts and oddities

- **selaginella-kraussiana**: ASPCA species match through six entries for S. kraussiana (Club Moss, Cushion Moss, Irish Moss, Japanese Moss, Moss Fern, Tropical Moss), all non-toxic to dogs, cats and horses. The safety.aspca conflict records the clash with Moss Rose and Rock Moss (Portulaca oleracea, toxic). Toxic principles, clinical signs and people are `unknown`. No MBG page. An RHS pest line that reads "Generally peat-free" looks like a typo and is not used. minimum_c 16 and ideal_c 21 to 27 (UMD's general figures).
- **asparagus-setaceus**: ASPCA related-species match through the seven A. densiflorus (cv sprengeri) entries: toxic to dogs, cats and horses by the carry-over rule, with a safety.aspca conflict. Berries are named as a hazard (ASPCA, NC State, RHS). Toxic principle (sapogenins) comes from the Shatavari entry; signs come from the A. densiflorus entries and are labelled so. safety.people is confirmed (NC State, RHS). Conflicts: size, native range (MBG summary against MBG text), light, humidity (NC State high, MBG not required), minimum_c (ideal_c 13 to 21 from NC State's 55 to 70 F, minimum_c 13), and the name clash "plumosa/lace/emerald fern" with the ASPCA's A. densiflorus entries. Synonym Asparagus plumosus (WFO, GBIF, NC State, MBG, RHS) is not another catalogue species.
- **asparagus-densiflorus**: ASPCA species match, seven entries, toxic to dogs, cats and horses (the "Asparagus Fern" entry lists dogs and cats only). No NC State page for this species (404); NC State's setaceus page is cited only for look-alike and name lists. Cultivars 'Myersii' (foxtail fern) and 'Sprengeri' each have claims from MBG and the RHS. safety.aspca conflict: the ASPCA "Foxtail" entry is Acalypha hispida (toxic), the "plumosa fern" naming, size, minimum_c 16 (UMD).
- **cyperus-alternifolius**: low confidence. The plant behind the name is disputed: WFO places Cyperus involucratus Rottb. under C. alternifolius subsp. flabelliformis, GBIF's name match for C. involucratus returns only the genus, and the RHS calls alternifolius misapplied to C. involucratus (its two pages differ: H3 and H1C). No claim is `confirmed` from NC State or MBG for that reason, and C. involucratus is a synonym with this conflict recorded. No fact comes from a Cyperus papyrus page ("umbrella papyrus" is only a GBIF vernacular name). No ASPCA entry, so match none and not-listed. The "umbrella plant/palm" clash is in a safety.aspca conflict: Schefflera, Umbrella Tree and Australian Ivy Palm (toxic) first, then Eriogonum umbellatum (non-toxic). The conflict on watering notes that UMD's usual advice (never sit in water) is the opposite of every source for this plant, so check_before_watering is `unknown`. Kew rows are the first 300 only (endOfRecords false).
- **nephrolepis-exaltata**: ASPCA species match through Boston Fern (dogs, cats), Feather Palm and Dwarf Feather Palm (dogs, cats, horses): non-toxic. The ASPCA's Sword Fern entry is N. biserrata (also non-toxic) and is recorded as a name clash. NC State's non-toxic tags agree. Conflicts: family (NC State Polypodiaceae; MBG, WFO and GBIF Nephrolepidaceae; RHS Lomariopsidaceae), size (NC State and MBG 2 to 3 ft against the RHS 0.5 to 1 m), native range (NC State tropical and subtropical America; MBG pantropical in its summary and a specific list in its text; Kew marks many Old World places as introduced), minimum_c 16 (NC State 60 to 70 F; ideal_c 16 to 21). 'Bostoniensis' and the other NC State cultivars are cultivars of this record; WFO places Nephrolepis bostoniensis within N. exaltata subsp. exaltata.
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
4. **Cyperus alternifolius vs C. involucratus**: the RHS says the common houseplant is C. involucratus and alternifolius is misapplied, while WFO places C. involucratus within alternifolius. Please confirm the intended plant; no care claim is `confirmed` for it.
5. **minimum_c** values are care guidance, not hardiness limits: 13 (asparagus-setaceus, NC State), 16 (all others), with ideal_c from the species page where one exists (nephrolepis, asplenium, setaceus) and UMD's 21 to 27 where none does.
6. **Low-confidence records**: cyperus-alternifolius, phlebodium-aureum, pteris-cretica and selaginella-kraussiana are not ready for the app.
7. **Source oddities**: the RHS gives different sizes in its description and table (Adiantum, Pteris, Phlebodium); MBG's summary and text disagree on zones (Asplenium, Pteris) and native range (Nephrolepis); the ASPCA gives Nephrolepis a Dryopteridaceae family on two entries; the RHS peat line for Selaginella looks like a typo and was not used.
8. **Not re-verified line by line**: a second reviewer should spot-check `confirmed` claims that mention shape or colour, and the UMD general-page claims that are reused across records.
