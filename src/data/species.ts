import type { Plant } from '@/lib/types';
import trailing from '@/assets/plants/trailing.svg?inline';
import uprightFoliage from '@/assets/plants/upright-foliage.svg?inline';
import succulentsCacti from '@/assets/plants/succulents-cacti.svg?inline';
import ferns from '@/assets/plants/ferns.svg?inline';
import palms from '@/assets/plants/palms.svg?inline';
import flowering from '@/assets/plants/flowering.svg?inline';
import herbsEdibles from '@/assets/plants/herbs-edibles.svg?inline';
import treesLarge from '@/assets/plants/trees-large.svg?inline';
import custom from '@/assets/plants/custom.svg?inline';

export const SPECIES_GROUPS = [
  'trailing', 'upright-foliage', 'succulents-cacti', 'ferns', 'palms', 'flowering', 'herbs-edibles', 'trees-large',
] as const;
export type SpeciesGroup = (typeof SPECIES_GROUPS)[number];

export type Species = { id: string; common: string; scientific: string; otherNames: string[]; group: SpeciesGroup };

/**
 * The species list (Task 9), and later the care guide's (stages 3 and 4). Plain data, taken from the research catalogue
 * (sproutsy-research, research/plants/catalogue.json, its 184 entries with in_scope: true), whose names were checked
 * against World Flora Online and GBIF on 2026-12-04:
 * - id, scientific (accepted_name), common (common_name) and group are the catalogue's;
 * - otherNames are only the catalogue's input_name when it differs, its "sold as …" notes, and the source names of
 *   research/plants/tools/name-decisions.tsv for that id. None is made up;
 * - one correction the catalogue predates (name-decisions.tsv, 4 Dec 2026): string of bananas is senecio-radicans,
 *   "Senecio radicans" (the catalogue still says curio-radicans).
 * Several names are provisional there until a botanist reviews them.
 */
export const SPECIES: Species[] = [
  { id: "epipremnum-aureum", common: "Pothos", scientific: "Epipremnum aureum", otherNames: [], group: "trailing" },
  { id: "monstera-deliciosa", common: "Swiss cheese plant", scientific: "Monstera deliciosa", otherNames: [], group: "upright-foliage" },
  { id: "dracaena-trifasciata", common: "Snake plant", scientific: "Dracaena trifasciata", otherNames: [], group: "succulents-cacti" },
  { id: "zamioculcas-zamiifolia", common: "ZZ plant", scientific: "Zamioculcas zamiifolia", otherNames: [], group: "upright-foliage" },
  { id: "chlorophytum-comosum", common: "Spider plant", scientific: "Chlorophytum comosum", otherNames: [], group: "trailing" },
  { id: "spathiphyllum-wallisii", common: "Peace lily", scientific: "Spathiphyllum wallisii", otherNames: [], group: "flowering" },
  { id: "ficus-lyrata", common: "Fiddle-leaf fig", scientific: "Ficus lyrata", otherNames: [], group: "trees-large" },
  { id: "ficus-elastica", common: "Rubber plant", scientific: "Ficus elastica", otherNames: [], group: "trees-large" },
  { id: "philodendron-hederaceum", common: "Heartleaf philodendron", scientific: "Philodendron hederaceum", otherNames: ["Philodendron micans"], group: "trailing" },
  { id: "aglaonema-commutatum", common: "Chinese evergreen", scientific: "Aglaonema commutatum", otherNames: [], group: "upright-foliage" },
  { id: "ficus-benjamina", common: "Weeping fig", scientific: "Ficus benjamina", otherNames: [], group: "trees-large" },
  { id: "dracaena-fragrans", common: "Corn plant", scientific: "Dracaena fragrans", otherNames: [], group: "upright-foliage" },
  { id: "dracaena-reflexa-var-angustifolia", common: "Madagascar dragon tree", scientific: "Dracaena reflexa var. angustifolia", otherNames: ["Dracaena marginata"], group: "upright-foliage" },
  { id: "aspidistra-elatior", common: "Cast-iron plant", scientific: "Aspidistra elatior", otherNames: [], group: "upright-foliage" },
  { id: "dieffenbachia-seguine", common: "Dumb cane", scientific: "Dieffenbachia seguine", otherNames: [], group: "upright-foliage" },
  { id: "pilea-peperomioides", common: "Chinese money plant", scientific: "Pilea peperomioides", otherNames: [], group: "upright-foliage" },
  { id: "peperomia-obtusifolia", common: "Baby rubber plant", scientific: "Peperomia obtusifolia", otherNames: [], group: "upright-foliage" },
  { id: "peperomia-argyraea", common: "Watermelon peperomia", scientific: "Peperomia argyraea", otherNames: ["Peperomia argyreia"], group: "upright-foliage" },
  { id: "peperomia-caperata", common: "Emerald ripple peperomia", scientific: "Peperomia caperata", otherNames: [], group: "upright-foliage" },
  { id: "hoya-carnosa", common: "Wax plant", scientific: "Hoya carnosa", otherNames: [], group: "trailing" },
  { id: "hoya-kerrii", common: "Sweetheart hoya", scientific: "Hoya kerrii", otherNames: [], group: "trailing" },
  { id: "ceropegia-linearis-subsp-woodii", common: "String of hearts", scientific: "Ceropegia linearis subsp. woodii", otherNames: ["Ceropegia woodii"], group: "trailing" },
  { id: "senecio-rowleyanus", common: "String of pearls", scientific: "Senecio rowleyanus", otherNames: [], group: "trailing" },
  { id: "tradescantia-zebrina", common: "Inch plant", scientific: "Tradescantia zebrina", otherNames: [], group: "trailing" },
  { id: "tradescantia-fluminensis", common: "Small-leaf spiderwort", scientific: "Tradescantia fluminensis", otherNames: [], group: "trailing" },
  { id: "tradescantia-spathacea", common: "Moses-in-the-cradle", scientific: "Tradescantia spathacea", otherNames: [], group: "upright-foliage" },
  { id: "syngonium-podophyllum", common: "Arrowhead plant", scientific: "Syngonium podophyllum", otherNames: [], group: "trailing" },
  { id: "scindapsus-pictus", common: "Satin pothos", scientific: "Scindapsus pictus", otherNames: [], group: "trailing" },
  { id: "epipremnum-pinnatum", common: "Dragon-tail plant", scientific: "Epipremnum pinnatum", otherNames: [], group: "trailing" },
  { id: "rhaphidophora-tetrasperma", common: "Mini monstera", scientific: "Rhaphidophora tetrasperma", otherNames: [], group: "trailing" },
  { id: "monstera-adansonii", common: "Swiss cheese vine", scientific: "Monstera adansonii", otherNames: [], group: "trailing" },
  { id: "philodendron-bipinnatifidum", common: "Tree philodendron", scientific: "Philodendron bipinnatifidum", otherNames: [], group: "upright-foliage" },
  { id: "philodendron-erubescens", common: "Blushing philodendron", scientific: "Philodendron erubescens", otherNames: [], group: "upright-foliage" },
  { id: "philodendron-gloriosum", common: "Velvet philodendron", scientific: "Philodendron gloriosum", otherNames: [], group: "upright-foliage" },
  { id: "goeppertia-orbifolia", common: "Round-leaf calathea", scientific: "Goeppertia orbifolia", otherNames: ["Calathea orbifolia"], group: "upright-foliage" },
  { id: "goeppertia-insignis", common: "Rattlesnake plant", scientific: "Goeppertia insignis", otherNames: ["Calathea lancifolia"], group: "upright-foliage" },
  { id: "goeppertia-makoyana", common: "Peacock plant", scientific: "Goeppertia makoyana", otherNames: ["Calathea makoyana"], group: "upright-foliage" },
  { id: "goeppertia-roseopicta", common: "Rose-painted calathea", scientific: "Goeppertia roseopicta", otherNames: ["Calathea roseopicta"], group: "upright-foliage" },
  { id: "goeppertia-zebrina", common: "Zebra plant", scientific: "Goeppertia zebrina", otherNames: ["Calathea zebrina"], group: "upright-foliage" },
  { id: "maranta-leuconeura", common: "Prayer plant", scientific: "Maranta leuconeura", otherNames: [], group: "upright-foliage" },
  { id: "ctenanthe-burle-marxii", common: "Never-never plant", scientific: "Ctenanthe burle-marxii", otherNames: [], group: "upright-foliage" },
  { id: "stromanthe-thalia", common: "Triostar stromanthe", scientific: "Stromanthe thalia", otherNames: ["Stromanthe sanguinea"], group: "upright-foliage" },
  { id: "alocasia-mortfontanensis", common: "African mask plant", scientific: "Alocasia × mortfontanensis", otherNames: ["Alocasia amazonica"], group: "upright-foliage" },
  { id: "alocasia-macrorrhizos", common: "Giant taro", scientific: "Alocasia macrorrhizos", otherNames: [], group: "upright-foliage" },
  { id: "alocasia-zebrina", common: "Zebra alocasia", scientific: "Alocasia zebrina", otherNames: [], group: "upright-foliage" },
  { id: "colocasia-esculenta", common: "Elephant ears", scientific: "Colocasia esculenta", otherNames: [], group: "upright-foliage" },
  { id: "caladium-bicolor", common: "Caladium", scientific: "Caladium bicolor", otherNames: [], group: "upright-foliage" },
  { id: "anthurium-andraeanum", common: "Flamingo flower", scientific: "Anthurium andraeanum", otherNames: [], group: "flowering" },
  { id: "anthurium-clarinervium", common: "Velvet cardboard anthurium", scientific: "Anthurium clarinervium", otherNames: [], group: "upright-foliage" },
  { id: "fittonia-albivenis", common: "Nerve plant", scientific: "Fittonia albivenis", otherNames: [], group: "upright-foliage" },
  { id: "hypoestes-phyllostachya", common: "Polka dot plant", scientific: "Hypoestes phyllostachya", otherNames: [], group: "upright-foliage" },
  { id: "codiaeum-variegatum", common: "Croton", scientific: "Codiaeum variegatum", otherNames: [], group: "upright-foliage" },
  { id: "cordyline-fruticosa", common: "Ti plant", scientific: "Cordyline fruticosa", otherNames: [], group: "upright-foliage" },
  { id: "dracaena-reflexa", common: "Song of India", scientific: "Dracaena reflexa", otherNames: [], group: "upright-foliage" },
  { id: "dracaena-braunii", common: "Lucky bamboo", scientific: "Dracaena braunii", otherNames: ["Dracaena sanderiana"], group: "upright-foliage" },
  { id: "dracaena-angolensis", common: "Cylindrical snake plant", scientific: "Dracaena angolensis", otherNames: [], group: "succulents-cacti" },
  { id: "beaucarnea-recurvata", common: "Ponytail palm", scientific: "Beaucarnea recurvata", otherNames: [], group: "succulents-cacti" },
  { id: "yucca-gigantea", common: "Spineless yucca", scientific: "Yucca gigantea", otherNames: ["Yucca elephantipes"], group: "trees-large" },
  { id: "heptapleurum-arboricola", common: "Dwarf umbrella tree", scientific: "Heptapleurum arboricola", otherNames: ["Schefflera arboricola"], group: "trees-large" },
  { id: "heptapleurum-actinophyllum", common: "Umbrella tree", scientific: "Heptapleurum actinophyllum", otherNames: ["Schefflera actinophylla"], group: "trees-large" },
  { id: "fatsia-japonica", common: "Japanese aralia", scientific: "Fatsia japonica", otherNames: [], group: "upright-foliage" },
  { id: "hedera-helix", common: "English ivy", scientific: "Hedera helix", otherNames: [], group: "trailing" },
  { id: "pachira-aquatica", common: "Money tree", scientific: "Pachira aquatica", otherNames: [], group: "trees-large" },
  { id: "ficus-microcarpa", common: "Ginseng ficus", scientific: "Ficus microcarpa", otherNames: [], group: "trees-large" },
  { id: "ficus-pumila", common: "Creeping fig", scientific: "Ficus pumila", otherNames: [], group: "trailing" },
  { id: "ficus-benghalensis", common: "Banyan fig", scientific: "Ficus benghalensis", otherNames: [], group: "trees-large" },
  { id: "ficus-altissima", common: "Council tree", scientific: "Ficus altissima", otherNames: [], group: "trees-large" },
  { id: "polyscias-fruticosa", common: "Ming aralia", scientific: "Polyscias fruticosa", otherNames: [], group: "trees-large" },
  { id: "polyscias-scutellaria", common: "Shield aralia", scientific: "Polyscias scutellaria", otherNames: [], group: "trees-large" },
  { id: "radermachera-sinica", common: "China doll", scientific: "Radermachera sinica", otherNames: [], group: "trees-large" },
  { id: "strelitzia-reginae", common: "Bird of paradise", scientific: "Strelitzia reginae", otherNames: [], group: "flowering" },
  { id: "strelitzia-nicolai", common: "Giant white bird of paradise", scientific: "Strelitzia nicolai", otherNames: [], group: "trees-large" },
  { id: "musa-acuminata", common: "Dwarf banana", scientific: "Musa acuminata", otherNames: [], group: "trees-large" },
  { id: "cissus-alata", common: "Grape ivy", scientific: "Cissus alata", otherNames: ["Cissus rhombifolia"], group: "trailing" },
  { id: "plectranthus-verticillatus", common: "Swedish ivy", scientific: "Plectranthus verticillatus", otherNames: [], group: "trailing" },
  { id: "callisia-repens", common: "Turtle vine", scientific: "Callisia repens", otherNames: [], group: "trailing" },
  { id: "oxalis-triangularis", common: "Purple shamrock", scientific: "Oxalis triangularis", otherNames: [], group: "upright-foliage" },
  { id: "pilea-cadierei", common: "Aluminium plant", scientific: "Pilea cadierei", otherNames: [], group: "upright-foliage" },
  { id: "pilea-involucrata", common: "Friendship plant", scientific: "Pilea involucrata", otherNames: [], group: "upright-foliage" },
  { id: "soleirolia-soleirolii", common: "Baby's tears", scientific: "Soleirolia soleirolii", otherNames: [], group: "trailing" },
  { id: "selaginella-kraussiana", common: "Spikemoss", scientific: "Selaginella kraussiana", otherNames: [], group: "ferns" },
  { id: "asparagus-setaceus", common: "Asparagus fern", scientific: "Asparagus setaceus", otherNames: [], group: "ferns" },
  { id: "asparagus-densiflorus", common: "Foxtail fern", scientific: "Asparagus densiflorus", otherNames: [], group: "ferns" },
  { id: "cyperus-alternifolius", common: "Umbrella papyrus", scientific: "Cyperus alternifolius", otherNames: [], group: "upright-foliage" },
  { id: "nephrolepis-exaltata", common: "Boston fern", scientific: "Nephrolepis exaltata", otherNames: [], group: "ferns" },
  { id: "asplenium-nidus", common: "Bird's-nest fern", scientific: "Asplenium nidus", otherNames: [], group: "ferns" },
  { id: "adiantum-raddianum", common: "Maidenhair fern", scientific: "Adiantum raddianum", otherNames: [], group: "ferns" },
  { id: "platycerium-bifurcatum", common: "Staghorn fern", scientific: "Platycerium bifurcatum", otherNames: [], group: "ferns" },
  { id: "phlebodium-aureum", common: "Blue star fern", scientific: "Phlebodium aureum", otherNames: [], group: "ferns" },
  { id: "pteris-cretica", common: "Cretan brake fern", scientific: "Pteris cretica", otherNames: [], group: "ferns" },
  { id: "davallia-fejeensis", common: "Rabbit's foot fern", scientific: "Davallia fejeensis", otherNames: [], group: "ferns" },
  { id: "microsorum-musifolium", common: "Crocodile fern", scientific: "Microsorum musifolium", otherNames: [], group: "ferns" },
  { id: "cyrtomium-falcatum", common: "Holly fern", scientific: "Cyrtomium falcatum", otherNames: [], group: "ferns" },
  { id: "chamaedorea-elegans", common: "Parlour palm", scientific: "Chamaedorea elegans", otherNames: [], group: "palms" },
  { id: "chrysalidocarpus-lutescens", common: "Areca palm", scientific: "Chrysalidocarpus lutescens", otherNames: ["Dypsis lutescens"], group: "palms" },
  { id: "howea-forsteriana", common: "Kentia palm", scientific: "Howea forsteriana", otherNames: [], group: "palms" },
  { id: "rhapis-excelsa", common: "Lady palm", scientific: "Rhapis excelsa", otherNames: [], group: "palms" },
  { id: "chamaedorea-seifrizii", common: "Bamboo palm", scientific: "Chamaedorea seifrizii", otherNames: [], group: "palms" },
  { id: "phoenix-roebelenii", common: "Pygmy date palm", scientific: "Phoenix roebelenii", otherNames: [], group: "palms" },
  { id: "livistona-chinensis", common: "Chinese fan palm", scientific: "Livistona chinensis", otherNames: [], group: "palms" },
  { id: "caryota-mitis", common: "Fishtail palm", scientific: "Caryota mitis", otherNames: [], group: "palms" },
  { id: "cycas-revoluta", common: "Sago palm", scientific: "Cycas revoluta", otherNames: [], group: "palms" },
  { id: "aloe-vera", common: "Aloe", scientific: "Aloe vera", otherNames: [], group: "succulents-cacti" },
  { id: "haworthiopsis-attenuata", common: "Zebra haworthia", scientific: "Haworthiopsis attenuata", otherNames: [], group: "succulents-cacti" },
  { id: "haworthia-cooperi", common: "Window haworthia", scientific: "Haworthia cooperi", otherNames: [], group: "succulents-cacti" },
  { id: "gasteria-carinata", common: "Ox tongue", scientific: "Gasteria carinata", otherNames: [], group: "succulents-cacti" },
  { id: "echeveria-elegans", common: "Mexican snowball", scientific: "Echeveria elegans", otherNames: [], group: "succulents-cacti" },
  { id: "crassula-ovata", common: "Jade plant", scientific: "Crassula ovata", otherNames: [], group: "succulents-cacti" },
  { id: "crassula-perforata", common: "String of buttons", scientific: "Crassula perforata", otherNames: [], group: "succulents-cacti" },
  { id: "kalanchoe-blossfeldiana", common: "Flaming Katy", scientific: "Kalanchoe blossfeldiana", otherNames: [], group: "flowering" },
  { id: "kalanchoe-tomentosa", common: "Panda plant", scientific: "Kalanchoe tomentosa", otherNames: [], group: "succulents-cacti" },
  { id: "kalanchoe-daigremontiana", common: "Mother of thousands", scientific: "Kalanchoe daigremontiana", otherNames: [], group: "succulents-cacti" },
  { id: "sedum-morganianum", common: "Burro's tail", scientific: "Sedum morganianum", otherNames: [], group: "succulents-cacti" },
  { id: "portulacaria-afra", common: "Elephant bush", scientific: "Portulacaria afra", otherNames: [], group: "succulents-cacti" },
  { id: "senecio-radicans", common: "String of bananas", scientific: "Senecio radicans", otherNames: [], group: "trailing" },
  { id: "graptopetalum-paraguayense", common: "Ghost plant", scientific: "Graptopetalum paraguayense", otherNames: [], group: "succulents-cacti" },
  { id: "aeonium-arboreum", common: "Tree aeonium", scientific: "Aeonium arboreum", otherNames: [], group: "succulents-cacti" },
  { id: "agave-americana", common: "Century plant", scientific: "Agave americana", otherNames: [], group: "succulents-cacti" },
  { id: "lithops", common: "Living stones", scientific: "Lithops", otherNames: [], group: "succulents-cacti" },
  { id: "euphorbia-milii", common: "Crown of thorns", scientific: "Euphorbia milii", otherNames: [], group: "succulents-cacti" },
  { id: "euphorbia-trigona", common: "African milk tree", scientific: "Euphorbia trigona", otherNames: [], group: "succulents-cacti" },
  { id: "euphorbia-tirucalli", common: "Pencil cactus", scientific: "Euphorbia tirucalli", otherNames: [], group: "succulents-cacti" },
  { id: "schlumbergera-truncata", common: "Thanksgiving cactus", scientific: "Schlumbergera truncata", otherNames: [], group: "flowering" },
  { id: "schlumbergera-buckleyi", common: "Christmas cactus", scientific: "Schlumbergera × buckleyi", otherNames: [], group: "flowering" },
  { id: "rhipsalidopsis-gaertneri", common: "Easter cactus", scientific: "Rhipsalidopsis gaertneri", otherNames: ["Hatiora gaertneri"], group: "flowering" },
  { id: "rhipsalis-baccifera", common: "Mistletoe cactus", scientific: "Rhipsalis baccifera", otherNames: [], group: "trailing" },
  { id: "epiphyllum-oxypetalum", common: "Queen of the night", scientific: "Epiphyllum oxypetalum", otherNames: [], group: "flowering" },
  { id: "opuntia-microdasys", common: "Bunny ears cactus", scientific: "Opuntia microdasys", otherNames: [], group: "succulents-cacti" },
  { id: "mammillaria-elongata", common: "Ladyfinger cactus", scientific: "Mammillaria elongata", otherNames: [], group: "succulents-cacti" },
  { id: "chamaecereus-silvestrii", common: "Peanut cactus", scientific: "Chamaecereus silvestrii", otherNames: ["Echinopsis chamaecereus"], group: "succulents-cacti" },
  { id: "cereus-repandus", common: "Peruvian apple cactus", scientific: "Cereus repandus", otherNames: [], group: "succulents-cacti" },
  { id: "astrophytum-myriostigma", common: "Bishop's cap", scientific: "Astrophytum myriostigma", otherNames: [], group: "succulents-cacti" },
  { id: "ferocactus", common: "Barrel cactus", scientific: "Ferocactus", otherNames: [], group: "succulents-cacti" },
  { id: "streptocarpus-ionanthus", common: "African violet", scientific: "Streptocarpus ionanthus", otherNames: ["Saintpaulia ionantha"], group: "flowering" },
  { id: "streptocarpus", common: "Cape primrose", scientific: "Streptocarpus (garden hybrids)", otherNames: ["Streptocarpus hybrids"], group: "flowering" },
  { id: "phalaenopsis", common: "Moth orchid", scientific: "Phalaenopsis", otherNames: [], group: "flowering" },
  { id: "dendrobium-nobile", common: "Noble dendrobium", scientific: "Dendrobium nobile", otherNames: [], group: "flowering" },
  { id: "oncidium", common: "Dancing-lady orchid", scientific: "Oncidium", otherNames: [], group: "flowering" },
  { id: "paphiopedilum", common: "Slipper orchid", scientific: "Paphiopedilum", otherNames: [], group: "flowering" },
  { id: "cymbidium", common: "Boat orchid", scientific: "Cymbidium", otherNames: [], group: "flowering" },
  { id: "cattleya", common: "Corsage orchid", scientific: "Cattleya", otherNames: [], group: "flowering" },
  { id: "ludisia-discolor", common: "Jewel orchid", scientific: "Ludisia discolor", otherNames: [], group: "flowering" },
  { id: "begonia-rex", common: "Rex begonia", scientific: "Begonia rex", otherNames: [], group: "upright-foliage" },
  { id: "begonia-maculata", common: "Polka dot begonia", scientific: "Begonia maculata", otherNames: [], group: "flowering" },
  { id: "begonia-semperflorens-cultorum-group", common: "Wax begonia", scientific: "Begonia Semperflorens Cultorum Group", otherNames: ["Begonia × semperflorens-cultorum"], group: "flowering" },
  { id: "cyclamen-persicum", common: "Florist's cyclamen", scientific: "Cyclamen persicum", otherNames: [], group: "flowering" },
  { id: "hippeastrum", common: "Amaryllis", scientific: "Hippeastrum", otherNames: [], group: "flowering" },
  { id: "clivia-miniata", common: "Bush lily", scientific: "Clivia miniata", otherNames: [], group: "flowering" },
  { id: "guzmania-lingulata", common: "Scarlet star", scientific: "Guzmania lingulata", otherNames: [], group: "flowering" },
  { id: "aechmea-fasciata", common: "Urn plant", scientific: "Aechmea fasciata", otherNames: [], group: "flowering" },
  { id: "neoregelia-carolinae", common: "Blushing bromeliad", scientific: "Neoregelia carolinae", otherNames: [], group: "flowering" },
  { id: "lutheria-splendens", common: "Flaming sword", scientific: "Lutheria splendens", otherNames: ["Vriesea splendens"], group: "flowering" },
  { id: "cryptanthus-bivittatus", common: "Earth star", scientific: "Cryptanthus bivittatus", otherNames: [], group: "upright-foliage" },
  { id: "tillandsia-ionantha", common: "Air plant", scientific: "Tillandsia ionantha", otherNames: [], group: "upright-foliage" },
  { id: "ananas-comosus", common: "Pineapple", scientific: "Ananas comosus", otherNames: [], group: "herbs-edibles" },
  { id: "euphorbia-pulcherrima", common: "Poinsettia", scientific: "Euphorbia pulcherrima", otherNames: [], group: "flowering" },
  { id: "gardenia-jasminoides", common: "Gardenia", scientific: "Gardenia jasminoides", otherNames: [], group: "flowering" },
  { id: "jasminum-polyanthum", common: "Pink jasmine", scientific: "Jasminum polyanthum", otherNames: [], group: "flowering" },
  { id: "hibiscus-rosa-sinensis", common: "Chinese hibiscus", scientific: "Hibiscus rosa-sinensis", otherNames: [], group: "flowering" },
  { id: "sinningia-speciosa", common: "Florist's gloxinia", scientific: "Sinningia speciosa", otherNames: [], group: "flowering" },
  { id: "aeschynanthus-radicans", common: "Lipstick plant", scientific: "Aeschynanthus radicans", otherNames: [], group: "trailing" },
  { id: "columnea-gloriosa", common: "Goldfish plant", scientific: "Columnea gloriosa", otherNames: [], group: "trailing" },
  { id: "nematanthus-gregarius", common: "Clog plant", scientific: "Nematanthus gregarius", otherNames: [], group: "trailing" },
  { id: "episcia-cupreata", common: "Flame violet", scientific: "Episcia cupreata", otherNames: [], group: "trailing" },
  { id: "aphelandra-squarrosa", common: "Zebra plant", scientific: "Aphelandra squarrosa", otherNames: [], group: "flowering" },
  { id: "justicia-brandegeeana", common: "Shrimp plant", scientific: "Justicia brandegeeana", otherNames: [], group: "flowering" },
  { id: "pelargonium-hortorum", common: "Zonal geranium", scientific: "Pelargonium × hortorum", otherNames: [], group: "flowering" },
  { id: "impatiens-walleriana", common: "Busy Lizzie", scientific: "Impatiens walleriana", otherNames: [], group: "flowering" },
  { id: "primula-obconica", common: "German primrose", scientific: "Primula obconica", otherNames: [], group: "flowering" },
  { id: "chrysanthemum-morifolium", common: "Florist's chrysanthemum", scientific: "Chrysanthemum × morifolium", otherNames: [], group: "flowering" },
  { id: "kalanchoe-pinnata", common: "Air plant (cathedral bells)", scientific: "Kalanchoe pinnata", otherNames: [], group: "succulents-cacti" },
  { id: "coleus-scutellarioides", common: "Coleus", scientific: "Coleus scutellarioides", otherNames: [], group: "upright-foliage" },
  { id: "dionaea-muscipula", common: "Venus flytrap", scientific: "Dionaea muscipula", otherNames: [], group: "upright-foliage" },
  { id: "nepenthes", common: "Tropical pitcher plant", scientific: "Nepenthes", otherNames: [], group: "trailing" },
  { id: "sarracenia", common: "Trumpet pitcher", scientific: "Sarracenia", otherNames: [], group: "upright-foliage" },
  { id: "coffea-arabica", common: "Coffee plant", scientific: "Coffea arabica", otherNames: [], group: "trees-large" },
  { id: "ocimum-basilicum", common: "Basil", scientific: "Ocimum basilicum", otherNames: [], group: "herbs-edibles" },
  { id: "mentha-spicata", common: "Spearmint", scientific: "Mentha spicata", otherNames: [], group: "herbs-edibles" },
  { id: "salvia-rosmarinus", common: "Rosemary", scientific: "Salvia rosmarinus", otherNames: [], group: "herbs-edibles" },
  { id: "petroselinum-crispum", common: "Parsley", scientific: "Petroselinum crispum", otherNames: [], group: "herbs-edibles" },
  { id: "allium-schoenoprasum", common: "Chives", scientific: "Allium schoenoprasum", otherNames: [], group: "herbs-edibles" },
  { id: "thymus-vulgaris", common: "Thyme", scientific: "Thymus vulgaris", otherNames: [], group: "herbs-edibles" },
  { id: "laurus-nobilis", common: "Bay laurel", scientific: "Laurus nobilis", otherNames: [], group: "herbs-edibles" },
  { id: "capsicum-annuum", common: "Ornamental pepper", scientific: "Capsicum annuum", otherNames: [], group: "herbs-edibles" },
];

const BY_ID = new Map(SPECIES.map((s) => [s.id, s]));

export function speciesById(id: string | null | undefined): Species | undefined {
  return id ? BY_ID.get(id) : undefined;
}

/** Lower case, accents and apostrophes gone, any other mark (hyphen, ×, brackets) a single space. */
export function fold(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const NAMES = new Map(SPECIES.map((s) => [s.id, [s.common, s.scientific, ...s.otherNames].map(fold)]));
const SEARCH_LIMIT = 30;

/** 0: the whole name, 1: the name starts with it, 2: a word starts with it, 3: anywhere; null: no match. */
function rank(name: string, q: string): number | null {
  if (name === q) return 0;
  if (name.startsWith(q)) return 1;
  if (` ${name}`.includes(` ${q}`)) return 2;
  return name.includes(q) ? 3 : null;
}

/** Common, scientific and other names, ignoring case and accents; prefix matches first; at most 30. */
export function searchSpecies(q: string): Species[] {
  const query = fold(q);
  if (query === '') return [];
  const hits: { s: Species; r: number; key: string }[] = [];
  for (const s of SPECIES) {
    let best: number | null = null;
    for (const name of NAMES.get(s.id)!) {
      const r = rank(name, query);
      if (r !== null && (best === null || r < best)) best = r;
    }
    if (best !== null) hits.push({ s, r: best, key: fold(s.common) });
  }
  hits.sort((a, b) => a.r - b.r || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0) || (a.s.id < b.s.id ? -1 : 1));
  return hits.slice(0, SEARCH_LIMIT).map((h) => h.s);
}

/** The species in one group, by common name (the "browse" lists of Add plant). */
export function speciesInGroup(group: SpeciesGroup): Species[] {
  return SPECIES.filter((s) => s.group === group).sort((a, b) => (fold(a.common) < fold(b.common) ? -1 : 1));
}

type Named = Pick<Plant, 'nickname' | 'speciesId' | 'customSpecies'>;

/** What a plant is called on screen: its nickname, else its species' common name, else its custom name. */
export function displayName(plant: Named): string {
  const nickname = plant.nickname?.trim();
  if (nickname) return nickname;
  return speciesById(plant.speciesId)?.common ?? plant.customSpecies?.trim() ?? '';
}

const PICTURES: Record<SpeciesGroup | 'custom', string> = {
  trailing, 'upright-foliage': uprightFoliage, 'succulents-cacti': succulentsCacti, ferns, palms, flowering,
  'herbs-edibles': herbsEdibles, 'trees-large': treesLarge, custom,
};

/** The default picture of a plant with no photo (R6): its species group's, or the custom one with no known species. */
export function defaultPictureFor(plant: Pick<Plant, 'speciesId'>): string {
  return PICTURES[speciesById(plant.speciesId)?.group ?? 'custom'];
}

/** The picture of a group, for browsing. */
export const groupPicture = (group: SpeciesGroup | 'custom'): string => PICTURES[group];
