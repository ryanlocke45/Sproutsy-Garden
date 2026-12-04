# Batch 1 research report (ten records, after fix round 1)

Status: DONE_WITH_CONCERNS. 2026-12-04. The nine researcher records and the controller's pothos record were revised after the independent check in VERIFICATION.md (see its "Fix round 1" section for every finding).

## Validator and copy check

```
ok   batch-01/aglaonema-commutatum.json
ok   batch-01/chlorophytum-comosum.json
ok   batch-01/dracaena-trifasciata.json
ok   batch-01/epipremnum-aureum.json
ok   batch-01/ficus-elastica.json
ok   batch-01/ficus-lyrata.json
ok   batch-01/monstera-deliciosa.json
ok   batch-01/philodendron-hederaceum.json
ok   batch-01/spathiphyllum-wallisii.json
ok   batch-01/zamioculcas-zamiifolia.json
10/10 records valid
```
```
0 copied run(s) of 10+ words
```

## Per-plant table: sources and claim counts by basis

Source ids: ncsu = NC State, mbg = Missouri Botanical Garden, rhs / rhs-var = Royal Horticultural Society, uf-* = University of Florida IFAS, psu = Penn State, umd-* = University of Maryland general houseplant pages, aspca-* = ASPCA entries, wfo / gbif / kew-wcvp = taxonomy and Kew (WCVP via GBIF).

| Plant | Confidence | ASPCA match | Claims | confirmed | single-source | conflicting | estimated | unknown | Sources cited |
|---|---|---|---|---|---|---|---|---|---|
| aglaonema-commutatum | low | related-species | 50 | 16 | 19 | 5 | 1 | 9 | umd-root-rot, umd-mealybugs, umd-scale, ncsu, uf-aglao, uf-air, mbg, rhs, wfo, wfo-modestum, gbif, kew-wcvp, aspca-chinese |
| chlorophytum-comosum | medium | species | 54 | 24 | 21 | 2 | 0 | 7 | umd-watering, umd-root-rot, umd-scale, ncsu, uf-air, mbg, rhs, wfo, gbif, kew-wcvp, aspca-anthericum, aspca-chloro, aspca-ribbon, aspca-ivy, aspca-spider, aspca-walking |
| dracaena-trifasciata | medium | species | 64 | 18 | 36 | 2 | 2 | 6 | umd-watering, umd-root-rot, umd-mealybugs, umd-scale, umd-fertilizer, ncsu, mbg, rhs, aspca-nest, aspca-tongue, aspca-snake, wfo, gbif, kew-wcvp |
| epipremnum-aureum | medium | species | 69 | 31 | 27 | 5 | 1 | 5 | ncsu, mbg, rhs, psu, aspca, aspca-devils-ivy, umd-watering, umd-overwatered, umd-root-rot, umd-mealybugs, umd-scale, umd-low-light, umd-leaf-spot, umd-botrytis, wfo, gbif, kew-wcvp, aspca-ivy-arum, aspca-taro-vine, aspca-marble-queen |
| ficus-elastica | medium | genus | 57 | 16 | 29 | 1 | 0 | 11 | umd-watering, umd-mealybugs, umd-scale, ncsu, mbg, rhs, wfo, gbif, aspca-weeping, aspca-indian-rubber |
| ficus-lyrata | medium | genus | 56 | 16 | 28 | 3 | 0 | 9 | umd-mealybugs, umd-scale, ncsu, uf-fin, mbg, rhs, wfo, gbif, kew-wcvp, aspca-weeping |
| monstera-deliciosa | medium | species | 55 | 23 | 23 | 5 | 1 | 3 | umd-watering, umd-overwatered, umd-drought, umd-low-light, umd-root-rot, umd-mealybugs, umd-scale, umd-fungus-gnats, umd-fertilizer, ncsu, psu, mbg, rhs, aspca-ceriman, aspca-cutleaf, aspca-hurricane, aspca-breadfruit, aspca-mother, aspca-swiss, aspca-pertusum, wfo, gbif, kew-wcvp |
| philodendron-hederaceum | medium | species | 63 | 18 | 30 | 5 | 0 | 10 | umd-watering, umd-root-rot, umd-mealybugs, umd-scale, ncsu, uf-heart, psu-pothos, mbg, rhs, rhs-var, wfo, wfo-micans, gbif, kew-wcvp, aspca-heart, aspca-cordatum |
| spathiphyllum-wallisii | low | genus | 49 | 7 | 28 | 7 | 0 | 7 | umd-watering, umd-mealybugs, umd-scale, ncsu, uf-pl, rhs, wfo, gbif, kew-wcvp, aspca-peace, aspca-mauna |
| zamioculcas-zamiifolia | medium | none | 41 | 18 | 19 | 2 | 0 | 2 | umd-watering, umd-root-rot, umd-scale, ncsu, uf-zz, mbg, rhs, wfo, gbif, kew-wcvp |

## Per-plant notes (current state of each record)

### epipremnum-aureum (medium)
- Controller's reference record, fixed in this round: all five ASPCA entries cited (Golden Pothos, Devils Ivy, Ivy Arum, Taro Vine, Marble Queen under Scindapsus aureus); confidence lowered to medium; minimum_c 16 (Penn State) with a temperature conflict; Kew and GBIF citations use the API URLs read.
- Conflicts recorded: identification.native_range, growing_conditions.light, growing_conditions.soil, care.watering.approach, care.fertilising, health.pests, growing_conditions.temperature.

### monstera-deliciosa (medium)
- Seven ASPCA entries (species match; the seventh, Philodendron Pertusum, is filed under the synonym and the genus-level name Philodendron spp, noted in a safety.aspca conflicts entry). minimum_c 18 (RHS note for keeping it outdoors) with a temperature conflict; light now a conflict (NC State attributes and RHS position allow some direct sun). Fern scale given armoured-scale signs. NC State's human poisoning symptoms moved to safety.people. The ASPCA 'Mother-in-Law' entry is a Monstera deliciosa entry. Penn State prints 'Ablo Variegata' (typo).
- Conflicts recorded: identification.native_range, growing_conditions.soil, care.fertilising, growing_conditions.light, growing_conditions.temperature.

### dracaena-trifasciata (medium)
- Looked up under both names; three ASPCA entries all use Sansevieria trifasciata (species match; horses via Golden Birds Nest). Sansevieria trifasciata is a synonym. Conflicts: native range, light, diseases. NC State's text and attribute table disagree on leaf width and on contact dermatitis; both noted. No source describes root cuttings, so none are recorded. NC State's winter watering timing is not recorded.
- Conflicts recorded: identification.native_range, growing_conditions.light, health.diseases.

### zamioculcas-zamiifolia (medium)
- No ASPCA entry under any name (match none; not-listed is correct and does not mean safe). Toxicity rests on NC State, UF and the RHS. minimum_c 16 (bring-indoors cue) with a temperature conflict; light conflict added. NC State gives both 6 to 8 leaflet pairs and about 25 leaflets; both noted. Conflicts: skin irritation, pests, light, temperature.
- Conflicts recorded: safety.people, health.pests, growing_conditions.light, growing_conditions.temperature.

### chlorophytum-comosum (medium)
- Six ASPCA entries (species match; the Chlorophytum entry uses the old name Anthericum comosum). minimum_c 10 (RHS houseplant advice) with a temperature conflict. Conflicts: native range, pests, diseases, temperature. UF says it is no longer recommended in Florida (predicted invasive).
- Conflicts recorded: identification.native_range, health.pests, health.diseases, growing_conditions.temperature.

### spathiphyllum-wallisii (low)
- ASPCA genus match (Peace Lily and Mauna Loa Peace Lily entries; dogs, cats, horses toxic), with a safety.aspca conflicts entry. No source says most peace lilies are hybrids, so the record does not. Care advice is mostly genus-level. New conflicts: watering approach, soil, pests. Purple mite added. Confidence low.
- Conflicts recorded: identification.native_range, growing_conditions.light, care.fertilising, care.propagation[0].how, safety.people, safety.aspca, health.pests, care.watering.approach, growing_conditions.soil.

### ficus-lyrata (medium)
- ASPCA genus match through the Weeping Fig entry (Ficus sp.). Conflicts: light (RHS outdoor and glasshouse position), toxic principle (ficin and ficusin vs calcium oxalate), leaf shine (NC State dull, RHS glossy). Pest entries merged into fern scale (armoured), mealybugs, and aphids, mites and thrips.
- Conflicts recorded: growing_conditions.light, safety.toxic_principles, safety.aspca, identification.leaves.

### ficus-elastica (medium)
- ASPCA genus match through the Weeping Fig entry only. The 'Indian Rubber Plant' entry (Ficus benjamina) is no longer in listed_as or sources; it is explained in the safety.aspca conflicts entry. No Kew rows for this species. WFO returns a second unplaced 'Ficus elastica Roxb.' entry. NC State lists root cutting as a recommended propagation approach (no steps given); recorded as a single-source 'root cuttings' entry.
- Conflicts recorded: growing_conditions.light, safety.aspca.

### philodendron-hederaceum (medium)
- Two ASPCA entries (Heartleaf Philodendron, and Cordatum under the synonym P. oxycardium; species match). 'Micans' is a synonym only: no fetched page describes it as a cultivar, and the catalogue ruling now agrees. Conflicts: temperature (UF 10 C vs RHS 15 C), soil, fertilising, pruning, watering. The two RHS pages differ on hardiness (H1A species, H1B var. hederaceum).
- Conflicts recorded: growing_conditions.temperature, growing_conditions.soil, care.fertilising, care.pruning, care.watering.approach.

### aglaonema-commutatum (low)
- ASPCA related-species match: the Chinese Evergreen entry is Aglaonema modestum, a separate species in WFO; its toxic findings are applied for safety, with a safety.aspca conflicts entry. RHS page has no hardiness code. Conflicts: leaf size, plant size, temperature, watering, light. Confidence stays low (see record).
- Conflicts recorded: identification.leaves, identification.mature_size_indoors, growing_conditions.temperature, care.watering.approach, safety.aspca, growing_conditions.light.

## Cross-cutting notes

- ASPCA: every record uses the `match` field (species, genus, related-species, none). Only the ZZ plant has no entry at all (match none, all animals not-listed). Genus and related-species matches carry toxic findings over for safety; non-toxic ones would not.
- Minimum temperature follows the safety-first lesson: minimum_c is the highest minimum any cited source gives (pothos 16, monstera 18, ZZ 16, spider plant 10); the RHS rating sits in `temperature.hardiness`, and the spread is a conflict.
- NC State's "Poisonous to Humans" symptoms are in `safety.people`; pet signs come from the ASPCA (the aglaonema record keeps NC State's explicitly animal symptoms).
- Scale: armoured scale (fern scale) is given white flecking and yellow spotting, not honeydew.
- Hardiness codes read after the H1A to H7 legend: monstera H1B, snake plant H1C, ZZ H1B, spider plant H2, peace lily H1B, both figs H1B, philodendron H1A (species page) and H1B (var. page), pothos H1B; none on the aglaonema page.
- Source access: WFO human pages are blocked by the proxy, so WFO sources cite the matching_rest.php URL; GBIF cites api.gbif.org species URLs and Kew cites the distributions URL with ?limit=300. Failed pages: NC State species pages for peace lily and aglaonema (404; genus pages used), about 20 guessed Penn State URLs, no UF page for snake plant, spider plant, rubber plant or monstera, no MBG page for S. wallisii. No TLS or proxy settings were touched.
- No watering interval is recorded anywhere. Fertilising and repotting intervals that sources give are recorded in their own fields.
- Only files in batch-01/ were changed. Nothing was committed.

## Concerns

1. Root cuttings: now recorded for rubber plant (NC State, single-source, no method details on the page). No source describes root cuttings for snake plant, so none are recorded there.
2. 'Micans' is recorded as a synonym only; no source describes it as a cultivar, and the catalogue ruling now says the same.
3. Peace lily, both figs and the aglaonema rest on genus-level or related-species ASPCA matches. The toxic findings apply for safety; the app should say "the ASPCA lists the genus", not that the species is listed by name.
4. Source independence: NC State and MBG text for fiddle-leaf fig is near-identical, and NC State's ZZ distribution matches Kew's.
