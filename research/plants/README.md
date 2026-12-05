# Sproutsy Garden houseplant research database

This folder is the research behind Sproutsy Garden's own care guide (design §5.12) and the species list shared with the
recogniser (§5.13). It holds research only. Nothing here is app code, and the app doesn't read it yet. A later build step
will turn reviewed records into the app's care guide.

**Status:** research in progress. Every record is **compiled by an AI research assistant from the cited sources** and
is marked `"human_reviewed": false`. Rule 2 of the brief: AI output is never verified data. A record counts as verified
only once a qualified person has checked it against its sources and filled in `provenance.reviewer`. Until then, the
app must not present it as verified.

## What is here

| Path | What it is |
|---|---|
| `catalogue.json` | Every plant in scope: its id, the accepted name, the main common name, the browse group and the batch. It also records the name check against World Flora Online and GBIF. Generated, so don't edit it by hand. |
| `tools/candidates.tsv` | The input list: the names plants are sold under, common names and groups. Edit this, then regenerate. |
| `tools/name-decisions.tsv` | A provisional ruling for every name where WFO and GBIF disagree, or where a sold name isn't a species (hybrids, cultivar groups, genera). |
| `schema.json` | The JSON Schema for one plant record. |
| `batch-NN/<id>.json` | One record per plant, ten plants per batch. |
| `tools/taxonomy.py` | Checks every candidate against WFO and GBIF, then writes `catalogue.json`. |
| `tools/validate.py` | Checks records against the schema and the research rules below. |
| `tools/aspca_lookup.py` | Finds every ASPCA list entry for a plant (cat, dog and horse lists). |
| `tools/find_pages.py` | Finds a plant's Missouri Botanical Garden Plant Finder and RHS pages. |
| `tools/copycheck.py` | Reports any run of 10 or more words that a record shares with the pages it cites, so copied text is caught. It must report 0. |
| `tools/fetch_text.py` | Fetches a source page as readable text for a researcher. Copies are cached outside the repository and never committed. |

All tools use only the Python standard library (no dependencies). Run them from this folder:

```bash
python3 -I tools/taxonomy.py > /dev/null    # re-check names, rewrite catalogue.json
python3 -I tools/validate.py                # check every record
python3 -I tools/copycheck.py batch-*/*.json # look for text copied from the sources
```

## Sources and whether they can be reached (checked 4 Dec 2026)

| # | Source | Used for | Status from the build environment |
|---|---|---|---|
| 1 | Royal Botanic Gardens, Kew: Plants of the World Online | Names, native range | **Blocked** (HTTP 403, bot protection). Kew's World Checklist of Vascular Plants is reached instead through GBIF's distribution data, cited as "Royal Botanic Gardens, Kew (WCVP, via GBIF)". |
| 2 | Missouri Botanical Garden Plant Finder | Care, identification, problems | Working since 4 Dec 2026 at `plantfinder.mobot.org`. The server leaves out its intermediate certificate, so `tools/certs/` carries that one public certificate (GeoTrust TLS RSA CA G1). It was checked with `openssl verify` against the trusted DigiCert root, and verification stays fully on. Found with `tools/find_pages.py`. |
| 3 | NC State Extension Plant Toolbox | Identification, care, toxicity, cultivars | Working |
| 4 | Royal Horticultural Society | Care, cultivars, hardiness, toxicity | Working since 4 Dec 2026. Found with `tools/find_pages.py`, which uses the RHS website's own search service. The RHS writes for UK gardens and glasshouses, so its light advice is compared with the houseplant sources, not merged into them. |
| 5 | University of Florida IFAS | Care | Gardening Solutions works (22 houseplant pages). EDIS publications redirect to a blocked host. |
| 6 | Penn State Extension | Care | Working |
| 7 | University of Maryland Extension | Problems and diagnosis, general care | Working (98 indoor-plant and pest pages) |
| 8 | World Flora Online | Accepted names, synonyms | Working (name matching and GraphQL services) |
| 9 | GBIF | Names, common names, Kew's checklist ranges | Working (API) |
| 10 | ASPCA Toxic and Non-Toxic Plant List | Pet toxicity | Working |

Grove Plant Care (an installed plugin) is used only to find primary sources. It is never cited or copied
(`docs/decisions.md`).

## The rules every record follows

1. **Nothing invented.** Every statement is a *claim* with `text`, `basis` and `sources`. A missing fact is written as
   `basis: "unknown"` with no sources. It is never filled in. A field holds one claim, or a list of claims when
   publishers give different facts for it (`claimSlot` in schema.json): a fact two publishers state is one `confirmed`
   claim, and each publisher's own fact is its own `single-source` claim. Facts from different publishers are never
   bundled into one claim, and a sourced fact is never dropped because the field already holds a claim.
2. **Text is in our own words.** Sources are paraphrased, never copied, and every claim keeps its source ids. Each
   source carries a URL and the date it was accessed.
3. **The basis of every claim:**
   - `confirmed`: two or more *different publishers* agree. Two pages from one publisher count once.
   - `single-source`: one publisher says it, and no other source used contradicts it.
   - `conflicting`: publishers disagree. The record has a `conflicts` entry saying what each one says and what the
     record does about it.
   - `estimated`: our own inference, with `reasoning`. The app must label it as general guidance, never as fact.
   - `unknown`: no source used covers it.
4. **No watering schedules.** Watering is described by how to check (the finger test, pot weight), seasonal
   adjustments and the signs of over- and underwatering. `validate.py` rejects "every 7 days", "once a week" and the
   like. Feeding intervals from a source are allowed, but are recorded as the source's advice.
5. **Pet toxicity comes from the ASPCA**, exactly as listed:
   - The ASPCA often lists one plant under several names, and the entries don't always agree. For example, pothos's
     "Devils Ivy" entry includes horses, while its "Golden Pothos" entry doesn't.
   - `tools/aspca_lookup.py` finds every entry. The record cites all of them, and an animal counts as toxic if any entry
     says so.
   - `match` says how the ASPCA covers the plant:
     - `species`: an entry names the plant or one of its synonyms;
     - `genus`: an entry covers the whole genus, such as peace lilies listed as *Spathiphyllum*;
     - `related-species`: an entry names only a relative (its "Chinese Evergreen" is *Aglaonema modestum*);
     - `none`: no entry at all.

     With `genus` or `related-species`, a **toxic** finding carries over, for safety, and a conflicts entry explains
     it. A **non-toxic** finding never carries over: only an entry for the species itself can make a plant
     non-toxic. `validate.py` enforces both.
   - `not-listed` means the plant isn't on the list, which is **not** the same as safe.
   - `not-stated` means no entry says anything about that animal.

   Other sources' toxicity notes are added as claims, and any disagreement is a conflict.
6. **No duplicates from alternative names.**
   - One record per accepted name. The id is the accepted scientific name, lowercase and hyphenated: `epipremnum-aureum`.
   - Old names and trade names go in `taxonomy.synonyms`, so search finds them.
   - A name sold as if it were a separate species is merged into its species record: as a cultivar where a source
     describes it as one, otherwise as a synonym (*Philodendron* 'Micans' is a synonym of *P. hederaceum*).
7. **Names are checked against two independent lists**, World Flora Online and GBIF:
   - Where they agree, `name_check` is `verified`.
   - Where they disagree, the record follows WFO (whose flowering-plant backbone is shared with Kew's Plants of the
     World Online). GBIF's name becomes a synonym, and a provisional ruling is written in `tools/name-decisions.tsv`
     for a botanist to review.
8. **Cultivars** are included where an extension service or botanical garden describes them.

## Research confidence

| Level | Meaning |
|---|---|
| `high` | The name is verified. Toxicity comes from the ASPCA. Light, watering, soil and the main problems are each `confirmed`. Any conflicts are minor and recorded. |
| `medium` | The name is verified or ruled on. Several core care claims are `single-source`, or a core claim conflicts. |
| `low` | Most care claims are single-source or estimated, or the name is unresolved. Not for use in the app until improved. |

`research_confidence.reason` always says what is weak.

## Catalogue (generated 4 Dec 2026)

- **187 candidates**, of which **184 are in scope**:
  - Meyer lemon and calamondin are deferred until their names are settled;
  - *Philodendron* 'Micans' is merged into *P. hederaceum* as a synonym.
- **169 names verified** (WFO and GBIF agree). **18 have a provisional ruling.**
- **19 batches of up to 10.** Batch 1 holds the ten most common houseplants.
- Groups follow the app's browse groups: trailing, upright-foliage, succulents-cacti, ferns, palms, flowering,
  herbs-edibles and trees-large.

## Importing into the app (later)

Each record's `id` is the same id the app's species list uses (`src/data/species.ts`, Task 9: scientific-name slugs such
as `epipremnum-aureum`). The import step, not built yet, will:

1. take only records with `provenance.human_reviewed: true`;
2. map each claim (or each claim in a field's list) to a care-guide section (Watering, Sunlight, Temperature in °C and °F, Humidity, Soil, Fertiliser,
   Growth, Propagation, Toxicity and Problems);
3. show `estimated` claims as general guidance and `conflicting` claims with both views;
4. keep each section's source links.
5. look up pet safety **by the record's id (scientific name) only**, never by a common name. Many common names
   belong to several plants with different ASPCA results: "zebra plant" (a calathea, non-toxic, and others),
   "money plant" (*Pachira*, non-toxic, and pothos relatives, toxic), "inch plant" and "wandering jew"
   (several tradescantias), "sweetheart plant", "mini monstera", "taro vine". Search may use common names, but a
   safety answer always comes from the one record the person picked.

## Not done yet

- Batches 10 to 19 (batches 1-9 checked, fixed, re-checked and fixed again; batches 10 and 11 in progress).
- Two batch-2 records cite the GBIF key of the sale name rather than the ruled name: dracaena-reflexa-var-angustifolia
  cites 10818704 (Dracaena marginata Lem.) where the catalogue now has 5304437 (D. reflexa var. angustifolia Baker), and
  peperomia-argyraea cites 4189296 (P. argyreia (Miq.) É.Morren) where the catalogue has 12251984 (P. argyraea W.Bull).
  GBIF accepts both names in each pair. Settle which key each record uses, citing the GBIF page, when batch 2 is next
  touched or at the botanist's review.
- Batches 1-9 were written before the `ideal_c` ruling (tools/RESEARCHER.md, "Which page sets `ideal_c`"). Check each
  record whose `ideal_c` is UMD's general 21-27 °C against its species pages when the batch is next touched.
- Nine records in batches 1, 2, 6 and 8 set `minimum_c` below the top of their RHS hardiness band, against the
  band ruling (tools/RESEARCHER.md): ficus-elastica, ficus-lyrata, spathiphyllum-wallisii, dracaena-fragrans,
  dracaena-reflexa-var-angustifolia, peperomia-argyraea, peperomia-obtusifolia, codiaeum-variegatum and
  strelitzia-reginae. Being corrected (5 Dec 2026).
- A botanist's review of the name rulings and of each record.
