# Batch 11 report

Written by the coordinating agent from the researcher's returned text (the researcher's tool refused the file write).
The researcher's account is unverified until the independent check.

## Tool results (run from research/plants)

- validate: `10/10 records valid`
- copycheck: `0 copied run(s) of 10+ words`
- copycheck --n 7: `0 copied run(s) of 7+ words`

## Per record

| Record | Confidence | ASPCA dogs / cats / horses | Match | Claims c/s/x/e/u | Plant-care sources |
|---|---|---|---|---|---|
| caryota-mitis | medium | not-listed x3 | none | 10/28/8/0/10 | NC State, MBG, RHS |
| cycas-revoluta | medium | toxic x3 | species (Sago Palm and Cycads entries) | 17/34/4/0/8 | NC State, MBG, RHS |
| aloe-vera | high | toxic x3 | species (4 entries; True Aloe and Medicine Plant cover dogs and cats only) | 14/45/4/0/8 | NC State, MBG, RHS, UF |
| haworthiopsis-attenuata | medium | not-stated x3 | genus (old genus Haworthia, non-toxic, not carried over) | 8/36/3/0/18 | NC State, RHS |
| haworthia-cooperi | low | not-stated x3 | genus | 7/29/2/0/15 | RHS; NC State's Haworthia genus page (species page 404) |
| gasteria-carinata | low | not-listed x3 | none | 1/7/0/0/21 | RHS only (near-empty page) |
| echeveria-elegans | medium | non-toxic x3 | species (3 entries) | 12/34/0/0/18 | NC State, RHS, UF's Echeveria genus page |
| crassula-ovata | high | toxic x3 | species (listed as Crassula argentea) | 20/38/3/0/17 | NC State, MBG, RHS |
| crassula-perforata | medium | toxic x3 | related-species (other Crassula jades; conflicts entry) | 12/42/1/0/16 | NC State, RHS |
| kalanchoe-blossfeldiana | high | toxic x3 | genus (horses from the Chandelier Plant entry) | 17/50/2/0/19 | NC State, MBG, RHS |

Every record also cites WFO, GBIF, Kew (via GBIF) and its ASPCA entries. No claim is `estimated`.

## Conflicts recorded (fields)

- caryota-mitis: safety.aspca, light, temperature summary and hardiness, humidity, watering approach, leaves, flowers,
  mature_size_indoors, native_range.
- cycas-revoluta: safety.aspca, summary (a cycad, not a true palm), light, temperature summary and hardiness, leaves,
  mature_size_indoors, taxonomy.synonyms.
- aloe-vera: safety.aspca, native_range, flowers, mature_size_indoors, temperature summary, hardiness (zones),
  taxonomy.synonyms.
- haworthiopsis-attenuata: safety.aspca, light, flowers, mature_size_indoors, temperature summary, taxonomy.synonyms.
- haworthia-cooperi: safety.aspca, leaves (pale green vs blue-green), light, sources.
- gasteria-carinata: safety.aspca, sources.
- echeveria-elegans: safety.aspca, taxonomy.synonyms, sources.
- crassula-ovata: safety.aspca, light, flowers, mature_size_indoors, taxonomy.synonyms.
- crassula-perforata: safety.aspca, mature_size_indoors, taxonomy.synonyms.
- kalanchoe-blossfeldiana: safety.aspca, light, flowers, temperature summary, taxonomy.synonyms.

## Anything odd (the researcher's notes)

- **Word-level name clashes**, each in the safety.aspca conflicts entry with ASPCA pages cited, toxic first:
  - palm: Sago, Cardboard, Coontie, Fern, Grass and Australian Ivy Palm, Palm Lily and Giant Dracaena (toxic), against
    the non-toxic Bamboo Palm and Miniature Fish Tail;
  - aloe: Barbados Lily and Barbados Pride (toxic), Cushion Aloe (non-toxic);
  - jade: Crassula arborescens (Chinese Jade, Silver Jade, Silver Dollar), Indian Rubber Plant, Baby Doll Ti Plant and
    Snake Plant (toxic); Money Tree (non-toxic) shares "money tree" and "money plant";
  - zebra: all zebra-plant entries are non-toxic;
  - tongue and ox tongue: Mother-in-Law's Tongue, Bird's Tongue Flower and Hound's Tongue (toxic);
  - Mexican snowball: Mexican Breadfruit, Epazote, Hills of Snow, Tropic Snow, Desert Rose, Christmas Rose and Moss
    Rose (toxic); Mexican Snowballs, Mexican Rosettes, Mexican Firecracker and Ghost Plant (non-toxic);
  - Kalanchoe: the ASPCA's "Panda Plant" is a Philodendron (toxic), and the catalogue's Kalanchoe tomentosa also uses
    "panda plant"; Christmas Rose, Florist's Calla and Madagascar Dragon Tree are toxic; "flaming Katy" and "widow's
    thrill" match nothing;
  - Crassula perforata: Ranger's Button, Devils Ivy and Arrow-Head Vine (toxic) share "button" or "vine".
- **Haworthiopsis and Haworthia.** The ASPCA has only a Haworthia genus entry (non-toxic to dogs and cats) and entries
  for other Haworthia species, including "Zebra Haworthia" = H. fasciata. Haworthiopsis attenuata is now in a
  different genus, and WFO keeps Haworthiopsis fasciata separate, so no non-toxic value is carried over and the
  conflict warns that the ASPCA does not list the plant. The old name Aloe attenuata shares "Aloe" with the toxic Aloe
  entries; the same conflict records that. NC State's "non-toxic" tag is noted only.
- **Thin sources.** haworthia-cooperi and gasteria-carinata have no NC State species page (404) and no MBG page. For
  H. cooperi, every claim from NC State's genus page says so. Gasteria is almost all `unknown`; NC State's Gasteria
  gracilis page was not used (a different species).
- **Crassula perforata** has no ASPCA entry. Toxic to all three animals is carried over from the Jade Plant and Chinese
  Jade entries. NC State separately says toxic to cats, dogs, horses and humans and names pyrrolizidine alkaloids; the
  ASPCA gives the jade principle as unknown.
- **Kalanchoe** signs and principle come from the genus entry and the Chandelier Plant entry (which adds horses). The
  principle is bufodienolides.
- **Cycas revoluta** is a cycad, not a true palm. Cycas taitungensis and Cycas sexseminifera are separate species in
  WFO, so they are not synonyms.
- **Synonyms** are kept only where WFO and GBIF agree. Left out, each noted in a conflicts entry: Echeveria potosina
  (RHS), Kalanchoe coccinea, Haworthia pumila subsp. attenuata (NC State) and GBIF's Crassula arborescens Keissl. The
  RHS's Crassula perforata 'Pagoda' is a cultivar name.
- **Source oddities.** NC State's Aloe vera page lists scale under diseases. NC State's Haworthiopsis page gives partial
  shade as its light attribute but bright indirect light in its text. Aloe vera's origin: MBG says the Mediterranean, UF
  Africa, against Kew's Oman and NC State's and the RHS's Arabian Peninsula.
- **Temperature.** minimum_c is the highest minimum any cited page gives; RHS bands are read at the top (H1C 10, H2 5);
  for day and night ranges the night low is used (the palms and Kalanchoe are 16, from 60 °F at night). ideal_c comes
  from the plant's own page where one gives a range (Haworthiopsis 16-27, Kalanchoe 16-21); UMD's general 21-27 is
  used only for the two palms. ideal_c is null for the other succulents, and gasteria-carinata has no minimum_c.
- **UMD and succulents.** UMD's general watering, humidity, temperature and finger-test pages are not cited for any
  succulent. UMD is used only for its potting "Cacti and Succulents" section and its mealybug and scale pages.
- **Remedy warnings.** Every UMD mealybug remedy keeps "alcohol can damage leaves; use a spray or soap that names the
  plant and pest" in the same claim; every UMD scale remedy keeps "not all houseplants tolerate every pesticide".
- **No pruning.** "No pruning required" is recorded as an RHS single-source fact wherever the RHS page says it.
