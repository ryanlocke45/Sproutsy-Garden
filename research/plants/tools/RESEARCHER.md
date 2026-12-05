# Writing a plant record: the researcher's guide

Read `../README.md` (the rules) and `../schema.json` first. Then copy the shape and the standard of
`../batch-01/epipremnum-aureum.json`, the reference record.

## For each plant

1. **Identity.** Take the id, the accepted name, the group and the WFO and GBIF results from `../catalogue.json`. Never
   change the id or the group. If the entry has a `ruling`, follow it, and say in `research_confidence.reason` that the
   name rests on a provisional ruling.
2. **Toxicity.** Run `python3 -I tools/aspca_lookup.py "<accepted name>" "<old name>" "<common name>"`. Open every
   matching entry with `tools/fetch_text.py` and read its Toxicity, Toxic Principles and Clinical Signs lines.
   - Cite every entry you used.
   - An animal is `toxic` if any entry says so.
   - With no match under any name, write `listed: false` and every animal `not-listed`.
   - Set `match`:
     - `species`: an entry names the plant or one of its synonyms;
     - `genus`: an entry covers the genus ("Senecio species", "Oxalis spp.", "Ficus sp.", "Spathiphyllum");
     - `related-species`: only another species of the genus is listed;
     - `none`: no entry at all.
   - With `genus` or `related-species`, set an animal to `toxic` if the entry says so. Never set one to `non-toxic`
     from such an entry: use `not-stated`. Add a `safety.aspca` conflicts entry saying exactly what the ASPCA lists
     and that the app must say so ("the ASPCA lists figs (Ficus) as toxic"). See `batch-01/ficus-elastica.json`.
3. **Care and identification sources.** Try each of these. A page that doesn't exist is fine, but never guess a URL into
   the record: cite only pages you fetched and read.
   - NC State Plant Toolbox: `https://plants.ces.ncsu.edu/plants/<genus>-<species>/`. Old names often still work, and the
     page says "Previously known as". Its "Cultivars / Varieties" and "Poison" sections are especially useful.
   - Penn State Extension: try `https://extension.psu.edu/<common-name>-as-a-houseplant`. Pages found through links on
     other Penn State pages also count.
   - UF IFAS Gardening Solutions: the 22 houseplant pages are under
     `https://gardeningsolutions.ifas.ufl.edu/home/plants/houseplants/<slug>/` (list in the README's source table).
   - University of Maryland Extension: problem pages, used for health and diagnosis, at
     `https://extension.umd.edu/resource/<slug>`. Useful slugs:
     - watering and light: `watering-indoor-plants`, `overwatered-indoor-plants`, `drought-stress-indoor-plants`,
       `low-light-impacts-indoor-plants`, `excess-light-indoor-plants`;
     - roots and soil: `root-rots-indoor-plants`, `pot-bound-indoor-plants`,
       `fertilizer-toxicity-or-high-soluble-salts-indoor-plants`;
     - leaves: `yellowing-leaves-indoor-plants`, `edema-indoor-plants`, `fungal-leaf-spots-indoor-plants`,
       `bacterial-leaf-spots-indoor-plants`, `powdery-mildew-indoor-plants`, `gray-mold-or-botrytis-blight-indoor-plants`;
     - pests: `mealybugs-indoor-plants`, `scale-insects-indoor-plants`, `whiteflies-indoor-plants`, `fungus-gnats`;
     - general: `temperature-and-humidity-indoor-plants`, `potting-and-repotting-indoor-plants`,
       `fertilizer-indoor-plants`, `winter-indoor-plant-problems`.

     A general UMD page is about houseplants in general. Say so in the claim text ("UMD's general guidance for
     houseplants") unless it names the plant.
   - Native range: `https://api.gbif.org/v1/species/<gbif accepted_usage_key>/distributions?limit=300`. Use only the
     rows whose source is "The World Checklist of Vascular Plants" and whose establishmentMeans is NATIVE or empty.
     Cite them as publisher "Royal Botanic Gardens, Kew (WCVP, via GBIF)".
   - Missouri Botanical Garden and the RHS: run `python3 -I tools/find_pages.py "<accepted name>" "<old name>"` for
     candidate pages, then read them with `fetch_text.py`. Cite them as "Missouri Botanical Garden" and "Royal
     Horticultural Society".
     - The RHS hardiness rating is the code shown *after* the H1A–H7 legend on the page (pothos: H1B). Don't read
       the first line of the legend as the plant's rating.
     - RHS light advice is for glasshouses. Where it differs from the houseplant sources, record a conflict.
     - Missouri Botanical Garden's summary lines and its description can disagree with each other (pothos's native
       range does). Report both.
   - POWO can't be reached. Don't cite it.
4. **Fetch pages** with `python3 -I tools/fetch_text.py URL --max 20000`, running it from any directory with the
   script's absolute path. Read the text. Never cite what you didn't read.
5. **Write each claim in your own words.** Copy no sentences. Short factual phrases such as "bright, indirect light"
   are fine. Give a basis to every claim:
   - `confirmed` needs two *different publishers* saying the same thing;
   - one publisher, uncontradicted, is `single-source`;
   - disagreement is `conflicting`, plus a `conflicts` entry;
   - your own reasoning is `estimated`, plus `reasoning`;
   - nothing found is `unknown`, with no sources. Don't pad it.
6. **Watering:** how to check, the seasonal change and the signs. Never an interval.
7. **Temperatures** go in °C in `ideal_c` and `minimum_c`, converted from the source's °F and rounded to whole degrees.
   Use `null` when no source gives a number.
8. **Cultivars:** only those a source describes.
9. **Look-alikes:** NC State's "often confused with" list is a good start. Give a `how_to_tell_apart` claim only from a
   source. Otherwise say that no source used describes the difference.
10. **Confidence:** set `research_confidence` using the README's table. The reason says what is weak.
11. Set `last_verified` and every `accessed` to the date you read the pages. Set `provenance.human_reviewed: false`.
12. Run `python3 -I tools/validate.py batch-NN/<id>.json` and `python3 -I tools/copycheck.py batch-NN/<id>.json` until both
    pass. A validator error is fixed in the record,
    never by loosening the validator.

## Lessons from the batch-1 check (apply every time)

- **Copying.** Measurements and cultivar descriptions are where copying slips in ("4 to 8 inches long and 2 to 3
  inches wide"). Rephrase them too: convert units, reorder, summarise. `copycheck.py` must report 0.
- **Minimum temperature, safety first.**
  - `minimum_c` is the *highest* minimum any cited source gives. For example, if NC State says to bring the plant in
    below 60 °F (16 °C) and the RHS code implies 10 °C, use 16.
  - Record the spread as a conflict.
  - The RHS rating goes in `temperature.hardiness`. Read RHS free-text notes such as "no less than 18 °C" too.
- **ASPCA.**
  - Search every synonym and old genus as well as the accepted name (pothos is also listed as "Marble Queen" under
    *Scindapsus aureus*).
  - `listed_as` holds only entries that name this plant, its synonyms or (for a genus match) its genus. An entry
    whose scientific name is a different species, such as "Indian Rubber Plant", given as *Ficus benjamina*, is
    explained in the conflicts entry. It is not listed as the plant's own name.
  - When you change `match`, re-read every text that mentions the listing (toxic_principles,
    research_confidence.reason, REPORT.md) so nothing still says "not listed".
- **NC State's poison section is about people.** Its "Poison Symptoms" sit under "Poisonous to Humans". Use them in
  `safety.people`, not as pet signs. Pet signs come from the ASPCA.
- **Scale insects.**
  - Honeydew and sooty mould are signs of *soft* scale.
  - Armoured scales, such as fern scale (*Pinnaspis aspidistrae*), show white flecks or covers and yellow spotting
    (UMD).
  - Give the signs the source gives for the scale actually named.
- **Light.** NC State's light attributes, such as "Partial Shade (2–6 hours of direct sun)", and the RHS "Position"
  often contradict "no direct sun" in the text. Record that as a conflict.
- **Confidence.** `high` needs light and watering both `confirmed`. `validate.py` enforces this.
- **Cite the URL you read.** For GBIF and Kew, cite the API URL you fetched, including `?limit=300`. For WFO, cite
  the matching-service URL. Never cite a page that refused you.

## Lessons from the batch-2 check (apply every time)

- **Re-read shared pages for every plant.** UMD's general pages are cited by many records. Never carry another
  record's wording over: the batch-2 check found "cut away mushy roots" cited to UMD's root-rot page in eight records,
  and the page doesn't say it (it says use clean pots and sterile mix, and discard badly infected plants). Write
  only what the page you cite says.
- **`unknown` means no cited source covers it.** Before writing `unknown` (flowers, pruning, pest signs, cultivars),
  search every page you already cite. If NC State or UF describes a cultivar, describe it; never write "no source
  describes it". Re-read `research_confidence.reason` at the end so it doesn't still say "no source".
- **RHS toxicity lines name who they're about.** "Pets (dogs, cats, rabbits, rodents): Harmful if eaten" is about
  pets, not people. Pet values still come only from the ASPCA; the RHS line can be a pet claim or a conflict.
- **Humidity and position attributes count as conflicts too**, not only light (NC State attributes, RHS position).
- **Short copied runs.** copycheck flags 10 words or more. Also run `python3 -I tools/copycheck.py --n 7 <file>` and
  rephrase any run that is wording rather than a plain name or fixed term.
- **minimum_c uses every cited page**, including UMD's temperature page, not only the RHS band.

## Lessons from the batch-3 check (apply every time)

- **General advice has exceptions; read them.** UMD's finger test names succulents as an exception, so it is not the
  check for a succulent (string of pearls, string of hearts). Use what the plant's own sources say, or mark the
  difference as a conflict.
- **A claim with a conflicts entry is `conflicting`, not `confirmed`.** If two sources agree on part and disagree on
  part, write the agreed part as confirmed and the disputed part as its own conflict, or mark the whole claim
  conflicting.
- **A page that may be about a different plant confirms nothing.** If you can't be sure a page describes this species
  (an RHS page that may be golden pothos), its claims count as single-source at most, and the doubt is a conflict.
- **"Confirmed" needs two publishers for that exact fact.** A cultivar description from NC State alone is
  single-source, even when another source mentions the cultivar's name.
- **NC State's poison symptoms are about people** (repeated from batch 1 because it recurred). They go in
  `safety.people`, never in `clinical_signs` for pets.
- **Look-alike attributions:** say which source says what, and check the direction ("A is confused with B").

## Lessons from the batch-4 re-check (apply every time)

- **"Generally disease-free" is not a conflict.** The RHS line "Generally disease-free" agrees with NC State's or
  MBG's "no serious disease problems". A source that also names root rot from wet soil doesn't contradict either of
  them: that is a cultural problem, not a disease the plant is prone to. Don't record it as a conflict, and don't mark
  the claim `conflicting` because of it.
- **When you split a bundled claim, check the result.** The fact two publishers state goes in its own `confirmed`
  claim. A fact from only one publisher (often UMD's general pages) goes in its own `single-source` claim. Re-read each
  split claim before you report it as done.
- **Don't drop a sourced fact while fixing something else.** If a fix removes a claim, keep every part of it that a
  cited page supports. A single-source fact stays, marked `single-source`.
- **Every part of a disorder claim needs a page.** A cause, symptom or remedy that no cited page names for this plant
  comes out.

## Lessons from the batch-5 re-check (apply every time)

- **`safety.toxic_principles` holds the toxic principle only** (for example, calcium oxalate crystals). Pet remarks from
  publishers other than the ASPCA go in the `safety.aspca` conflicts entry, with the source named: an NC State genus tag,
  an RHS "toxic to pets" line, or "may cause death in livestock or pets". They never change an ASPCA value. A
  non-ASPCA "pet friendly" line never makes a not-listed plant safe.
- **No food-preparation methods.** For a plant people eat (taro), say only what the sources say about it being toxic
  raw and edible after preparation. Never give the steps for drying, steeping or cooking.
- **Don't add a premise the page doesn't give.** "Keep evenly moist", "give shade-lovers less sun" and similar lines
  need a cited page for this plant (or one that names it).
- **A remedy you inferred from a cause is `estimated`,** not `single-source`.
- **Compatible advice is not a conflict.** Two pages that say different but compatible things (pinch tips, cut back
  leggy stems) are two claims, not a conflict.
- **A field can hold a list of claims (schema `claimSlot`).** When two publishers give different facts for one field,
  write one claim per fact instead of bundling or dropping one: `[{confirmed shared fact}, {single-source fact A},
  {single-source fact B}]`. Use a list only when there really are several facts; one claim stays a plain object.

## Lessons from the batch-6 check (apply every time)

- **Read NC State's poison section before writing "no symptoms for people".** Lines like "the sap can cause skin
  irritation" are symptoms. They go in `safety.people`.
- **Check every common name against the whole ASPCA list** (`aspca_lookup.py <common name>`), not only the scientific
  names. A common name shared with a different ASPCA plant is a conflict, even when that other plant is non-toxic
  ("Joseph's coat", "ribbon plant", "umbrella plant", "flamingo plant").
- **A source's preferred range sets `minimum_c` too.** If a page says the plant prefers 70–90 °F, its minimum is 21 °C
  under the safety-first rule. Say it is the low end of a recommended range.
- **Day and night ranges.** When a page gives separate day and night temperatures (UMD's general pages: about 70–80 °F
  by day, 60–68 °F at night), `minimum_c` comes from the night range's low end (16 °C) and `ideal_c` from the day range.
  The preferred-range rule above is for pages that give one range only.
- **RHS hardiness bands are read at the top (ruling, batch 12).** The RHS gives each band as a temperature range:
  H1A ">15C", H1B "10 - 15", H1C "5 - 10", H2 "1 to 5". Safety first, a band sets `minimum_c` to its top: H1A 15,
  H1B 15, H1C 10, H2 5, H3 1. A higher figure from any other cited page still wins.
- **Which page sets `ideal_c` (ruling, batch 10).** `ideal_c` comes from the plant's own page when one gives a
  range (NC State, MBG, the RHS or Penn State on this species). UMD's general day range fills `ideal_c` only when no
  page about this plant gives one. Record the other ranges as their own claims in the temperature summary, with a
  conflict only if they truly disagree. `minimum_c` is unchanged: safety first, the highest minimum any cited page gives.
- **`clinical_signs` holds clinical signs only.** "Keep away from pets" is a remark, and it goes in the safety.aspca
  conflicts entry.
- **Quote descriptive words exactly as the page gives them** (longitudinal or horizontal, herbaceous or woody). Two
  pages that disagree are a conflict, never a `confirmed` claim.
- **Keep the research cache outside the repository.** Leave `RESEARCH_CACHE` unset (the default is ~/.cache).

## Lessons from the batch-7 check (apply every time)

- **Check every common name you record, including ones from the RHS or MBG**, with `aspca_lookup.py`. "Castor oil
  plant" for Fatsia matches the ASPCA's Castor Bean (Ricinus communis, toxic to all three animals), and a person could
  confuse the two. Every such clash goes in the safety.aspca conflicts entry, toxic ones first.
- **A synonym that is another catalogue species' accepted name goes in a conflicts entry, not in `taxonomy.synonyms`.**
  The app searches synonyms, so "Ficus benjamina Thunb." on ficus-microcarpa would also find the weeping fig
  (README rule 6). Check each synonym against catalogue.json.
- **A synonym belongs to the plant WFO and GBIF place it under.** If both put a name under a different species
  (Bombax glabrum → Pachira glabra), it is not this plant's synonym. Record any trade confusion as a conflict.
- **Fill `ideal_c` whenever a cited page gives a day range** (the day-and-night ruling). Leaving it empty drops a sourced
  fact.
- **Say where clinical signs come from** when they come from a genus or related-species ASPCA entry.

## Lessons from the batch-8 check (apply every time)

- **The ASPCA misspells scientific names, and lists plants under old genera.** Its four "Coleus" entries name
  "Coleus ampoinicus" (Coleus amboinicus, formerly Plectranthus amboinicus), toxic to all three animals. Search the
  genus under every name it has had (Coleus and Plectranthus; Dypsis and Chrysalidocarpus), read each entry's
  scientific name, and check a near-miss spelling against GBIF before ruling an entry out. A toxic entry for a plant
  that is, or was, in the same genus carries over as `related-species`.
- **A general page that names exceptions doesn't apply to them.** UMD's humidity and finger-test advice excludes
  succulents, so it can't be cited for a plant a source calls succulent. Read the whole general page for its
  exceptions before citing it.
- **Check GBIF's synonym records before writing "GBIF has no record".** Use `species/match` with the authorship and
  `verbose=true`, and read the alternatives. Pilea involucrata (Sims) C.H.Wright & Dewar is GBIF 7698424, a synonym
  of Pilea ovalis. Treat synonyms the same way across the record: follow WFO (rule 7).
- **The batch 1-7 lessons were broken again here**: bundled `confirmed` claims, "generally pest-free" recorded as a
  conflict, NC State's poisonous-to-humans text in a pet field, inferred remedies not marked `estimated`, the same
  fact twice, and `listed_as` entries for another species left unmarked. Re-read those sections before writing each
  record, not once per batch.

## Lessons from the batch-9 check (apply every time)

- **Paraphrase a page only from that page.** Six records gave UMD's overwatering page "soggy mix" and "a rotten smell
  from the roots", which it doesn't say. Five gave UMD's scale page the "alcohol-dipped swab", which is on its mealybug
  page. Before writing a claim, find the sentence it rests on in the cited page's text.
- **Keep a source's warnings with its remedy.** UMD's scale page says ferns are sensitive to many spray ingredients,
  though horticultural oil can be tolerated, and advises quarantining or discarding badly infested plants. A remedy
  for a fern without that warning could kill it. When a page qualifies its advice for a group of plants, the
  qualification goes into the same claim.
- **Name only the publishers a claim cites,** and never write that two publishers agree unless both are cited.
- **"Non-flowering" is a fact, not `unknown`.** Record what a source says, including that a plant doesn't flower.
- **Descriptions can contradict each other too** (pale green and arching fronds against erect, dark green ones).
  Record the conflict.
- **A ruling that a page may be cited means its facts count fully,** including toward `confirmed`. Don't weaken
  claims below what the sources allow, and don't drop a cited page's facts.
- **Cite every ASPCA entry for the plant,** including cultivar entries ("Fluffy Ruffles").

## Lessons from the batch-10 check (apply every time)

- **"No pruning required" is a fact.** A page that says a plant needs no pruning fills `care.pruning` as a sourced
  claim, not `unknown`.
- **A sibling species' page is not this plant's page.** MBG's C. elegans page said "Plants are dioecious"; its
  C. seifrizii page didn't. Cite each fact only from the page about this plant.
- **Read the context of a sentence.** NC State's "keep out of direct sun" for kentia palm was about heat outdoors,
  and the same page says it can adapt to sunny spots. A stem-diameter line ("smaller as a house plant") is not a
  height. How a plant spreads is not how to propagate it.
- **Check every word of a common name for clashes,** not just the whole name: "bamboo" (Heavenly Bamboo), "cane"
  (Dumb Cane), "paradise" (Bird of Paradise), "lacy" (Lacy Tree Philodendron), "fish tail". A clash note never says
  "no toxic match" until each word has been looked up.
- **A `hardiness` slot holds a hardiness rating**, not the reasoning for `minimum_c`. Put that reasoning in the
  temperature summary.

## Ruling: which name words need a clash note (from the batch-10 re-check)

The app looks pet safety up by the record's id only (README, import step 5), so clash notes are for people reading the
guide: they warn that a name a person might use also belongs to a plant with a different ASPCA result. Record a clash
when the shared word could make someone think it is the same plant:

- **the head noun of the name** ("palm", "fern", "jade", "ivy", "tongue"), and
- **a word that names a plant on its own** in everyday use or on the ASPCA list ("bamboo", "cane", "feather",
  "paradise", "peace" for peace lily, "jade", "aloe").

Don't record matches on modifiers alone: colours and sizes ("golden", "yellow", "dwarf", "miniature"), places and
nationalities ("Japanese", "Chinese", "Madagascar", "mountain"), and generic words ("lady", "ground", "ball", "foot",
"good luck"). Generic words for a plant ("plant", "tree", "bush", "shrub", "flower", "vine") never count, even as the
head noun. Other head nouns do, "tail" included when it is the head noun ("burro's tail", "donkey's tail"). A modifier counts only together with the same head noun ("Madagascar palm" matters for a palm;
"Madagascar dragon tree" doesn't). Toxic clashes come first.

## Ruling: spray remedies for ferns (from the batch-9 re-check)

Every spray remedy for a fern (insecticidal soap, horticultural oil, a houseplant insecticide, "use soaps"),
whichever page it comes from and whichever pest it is for, carries UMD's warning that ferns are sensitive to many
spray ingredients, though horticultural oil can be tolerated.

- When the remedy is a UMD claim, put the warning in the same claim and cite the UMD scale page alongside the page
  the remedy comes from (one publisher, so the basis is unchanged).
- When the remedy comes from another publisher, make the field a list. The UMD warning comes first as its own
  `single-source` claim citing the UMD scale page, and the other publisher's remedy follows as its own claim. Never
  merge two publishers' facts into one claim.

A spray remedy for a fern without that warning is a Critical finding: the advice could kill the plant.

## What to report back

For each plant, report:

- the sources used;
- the claim counts by basis;
- any conflicts;
- the confidence;
- anything odd, such as a source error (a page whose numbers contradict its own text), a name problem, or an ASPCA
  entry that disagrees with another.
