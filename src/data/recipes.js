import { EXTRA_FIXED_RECIPES } from "./extraFixedRecipes.js";

export const SUPERMARKET_CATEGORIES = [
  "Groente & Fruit",
  "Vlees, Vis & Vega",
  "Zuivel & Eieren",
  "Pasta, Rijst & Granen",
  "Kruiden, Sauzen & Olie",
  "Overig"
];

export const DIET_OPTIONS = [
  { id: "vegetarisch", label: "Vegetarisch" },
  { id: "veganistisch", label: "Veganistisch" },
  { id: "halal", label: "Halal" },
  { id: "glutenvrij", label: "Glutenvrij" },
  { id: "lactosevrij", label: "Lactosevrij" }
];

export const ALLERGEN_OPTIONS = [
  { id: "gluten", label: "Gluten" },
  { id: "lactose", label: "Lactose" },
  { id: "noten", label: "Noten & Pinda's" },
  { id: "schaaldieren", label: "Schaaldieren" },
  { id: "vis", label: "Vis" },
  { id: "ei", label: "Ei" },
  { id: "soja", label: "Soja" }
];

export const QUICK_FILTERS = [
  { id: "20min", label: "Klaar in 20 min" },
  { id: "budget", label: "Budget" },
  { id: "gezond", label: "Gezond" },
  { id: "comfort", label: "Comfort food" },
  { id: "vegetarisch", label: "Vegetarisch" },
  { id: "pittig", label: "Pittig" }
];

export const SPICE_LABELS = [
  "Niet pikant",
  "Mild",
  "Licht pikant",
  "Pittig",
  "Zeer pikant",
  "Extreem pikant"
];

export const DEFAULT_PROFILES = [
  {
    id: "profiel-niel",
    name: "Niel",
    color: "#FF9500",
    diets: [],
    allergies: [],
    dislikes: ["bleekselderij"],
    servings: 2,
    maxSpice: 4
  },
  {
    id: "profiel-sanne",
    name: "Sanne",
    color: "#FF3B30",
    diets: [],
    allergies: ["schaaldieren"],
    dislikes: ["olijven"],
    servings: 2,
    maxSpice: 3
  },
  {
    id: "profiel-emma",
    name: "Emma (Vega)",
    color: "#34C759",
    diets: ["vegetarisch"],
    allergies: [],
    dislikes: ["rozijnen"],
    servings: 1,
    maxSpice: 2
  }
];

const BASE_SEED_RECIPES = [
  {
    id: "kip-pesto-pasta",
    title: "Romige Kip Pesto Pasta",
    desc: "Malse kipfilet met geroosterde cherrytomaatjes, verse basilicumpesto en een vleugje Parmezaan.",
    img: "assets/dishes/kip-pesto-pasta.jpg",
    spice: 1,
    pricePerPerson: 3.5,
    prepMinutes: 25,
    difficulty: "Makkelijk",
    baseServings: 4,
    tags: ["comfort"],
    diet: ["halal"],
    allergens: ["gluten", "lactose", "noten"],
    seasons: ["alle", "lente", "zomer"],
    ingredients: [
      { name: "Penne of fusilli", amount: 350, unit: "g", category: "Pasta, Rijst & Granen" },
      { name: "Kipfilet in blokjes", amount: 400, unit: "g", category: "Vlees, Vis & Vega" },
      { name: "Groene basilicumpesto", amount: 125, unit: "g", category: "Kruiden, Sauzen & Olie" },
      { name: "Cherrytomaatjes", amount: 250, unit: "g", category: "Groente & Fruit" },
      { name: "Kookroom", amount: 150, unit: "ml", category: "Zuivel & Eieren" },
      { name: "Parmezaanse kaas", amount: 50, unit: "g", category: "Zuivel & Eieren" },
      { name: "Olijfolie", amount: 2, unit: "el", category: "Kruiden, Sauzen & Olie" }
    ],
    steps: [
      "Kook de pasta in gezouten water beetgaar volgens de aanwijzingen op de verpakking.",
      "Verhit de olijfolie in een ruime koekenpan en bak de kipblokjes in 6 minuten goudbruin.",
      "Halveer de cherrytomaatjes en bak ze de laatste 3 minuten mee met de kip tot ze zacht worden.",
      "Zet het vuur laag, roer de pesto en kookroom erdoor en verwarm kort zonder te koken.",
      "Schep de uitgelekte pasta door de saus en serveer met versgeraspte Parmezaanse kaas."
    ],
    isCustom: false,
    isHidden: false
  },
  {
    id: "zalm-citroen",
    title: "Gebakken Zalm met Citroen & Asperges",
    desc: "Krokant gebakken zalmfilet met verse dille, gegrilde groene asperges en goudbruine krieltjes.",
    img: "assets/dishes/zalm-citroen.jpg",
    spice: 0,
    pricePerPerson: 4.75,
    prepMinutes: 20,
    difficulty: "Makkelijk",
    baseServings: 4,
    tags: ["20min", "gezond"],
    diet: ["glutenvrij", "lactosevrij", "halal"],
    allergens: ["vis"],
    seasons: ["lente", "zomer"],
    ingredients: [
      { name: "Zalmfilet met huid", amount: 4, unit: "stuks", category: "Vlees, Vis & Vega" },
      { name: "Groene asperges", amount: 400, unit: "g", category: "Groente & Fruit" },
      { name: "Krieltjes in schil", amount: 500, unit: "g", category: "Groente & Fruit" },
      { name: "Citroen", amount: 1, unit: "stuk", category: "Groente & Fruit" },
      { name: "Verse dille", amount: 15, unit: "g", category: "Groente & Fruit" },
      { name: "Olijfolie", amount: 2, unit: "el", category: "Kruiden, Sauzen & Olie" }
    ],
    steps: [
      "Bak de krieltjes in 1 el olijfolie in 15 minuten goudbruin en krokant op middelhoog vuur.",
      "Breek de houtachtige uiteinden van de asperges en gril ze 4 minuten in een grillpan.",
      "Dep de zalmfilets droog, bestrooi met peper en zout en bak 4 minuten op de huidkant.",
      "Keer de zalm voorzichtig om en bak nog 2 minuten tot de kern nét rosé is.",
      "Serveer met partjes citroen en fijngehakte verse dille."
    ],
    isCustom: false,
    isHidden: false
  },
  {
    id: "thaise-woknoedels",
    title: "Thaise Woknoedels met Groenten",
    desc: "Snelle rijstnoedels met knapperige paksoi, paprika, geroosterde pinda's en frisse limoen.",
    img: "assets/dishes/thaise-woknoedels.jpg",
    spice: 3,
    pricePerPerson: 2.9,
    prepMinutes: 15,
    difficulty: "Makkelijk",
    baseServings: 4,
    tags: ["20min", "budget", "gezond", "pittig"],
    diet: ["vegetarisch", "veganistisch", "halal", "lactosevrij"],
    allergens: ["noten", "soja", "gluten"],
    seasons: ["alle", "lente", "zomer"],
    ingredients: [
      { name: "Rijstnoedels", amount: 250, unit: "g", category: "Pasta, Rijst & Granen" },
      { name: "Paksoi", amount: 2, unit: "stuks", category: "Groente & Fruit" },
      { name: "Rode paprika", amount: 2, unit: "stuks", category: "Groente & Fruit" },
      { name: "Sojasaus", amount: 3, unit: "el", category: "Kruiden, Sauzen & Olie" },
      { name: "Rode chilipeper", amount: 1, unit: "stuk", category: "Groente & Fruit" },
      { name: "Ongezouten pinda's", amount: 60, unit: "g", category: "Overig" },
      { name: "Limoen", amount: 1, unit: "stuk", category: "Groente & Fruit" }
    ],
    steps: [
      "Wel de rijstnoedels 5 minuten in ruim kokend water en giet daarna af.",
      "Snijd de paksoi, paprika en rode chilipeper in fijne reepjes.",
      "Wok de groenten 4 minuten op hoog vuur in een scheutje olie tot ze knapperig blijven.",
      "Voeg de noedels en sojasaus toe en schep alles 2 minuten goed om.",
      "Garneer met grof gehakte pinda's en knijp er verse limoen over uit."
    ],
    isCustom: false,
    isHidden: false
  },
  {
    id: "knoflookgarnalen",
    title: "Knoflookgarnalen uit de Pan",
    desc: "Sappige garnalen in geurige knoflookolie met peterselie, rode peper en knapperig stokbrood.",
    img: "assets/dishes/knoflookgarnalen.jpg",
    spice: 2,
    pricePerPerson: 4.25,
    prepMinutes: 18,
    difficulty: "Makkelijk",
    baseServings: 4,
    tags: ["20min"],
    diet: ["lactosevrij", "halal"],
    allergens: ["schaaldieren", "gluten"],
    seasons: ["zomer", "lente"],
    ingredients: [
      { name: "Grote gepelde garnalen", amount: 450, unit: "g", category: "Vlees, Vis & Vega" },
      { name: "Knoflooktenen", amount: 4, unit: "stuks", category: "Groente & Fruit" },
      { name: "Rode chilipeper", amount: 1, unit: "stuk", category: "Groente & Fruit" },
      { name: "Verse platte peterselie", amount: 20, unit: "g", category: "Groente & Fruit" },
      { name: "Vers stokbrood", amount: 1, unit: "stuk", category: "Pasta, Rijst & Granen" },
      { name: "Extra vierge olijfolie", amount: 4, unit: "el", category: "Kruiden, Sauzen & Olie" }
    ],
    steps: [
      "Snijd de knoflook in dunne plakjes en hak de rode peper fijn.",
      "Verhit de olijfolie op middellaag vuur en fruit de knoflook en chili 1 minuut zonder te laten verkleuren.",
      "Zet het vuur hoger, voeg de garnalen toe en bak ze 3 tot 4 minuten tot ze mooi roze zijn.",
      "Roer de fijngehakte peterselie erdoor en breng op smaak met zeezout.",
      "Serveer direct in de pan met dikke plakken stokbrood om in de olie te dippen."
    ],
    isCustom: false,
    isHidden: false
  },
  {
    id: "gebakken-pierogi",
    title: "Gebakken Pierogi met Gekaramelliseerde Ui",
    desc: "Goudbruin gebakken deegkussentjes gevuld met aardappel en kaas, afgewerkt met zoete ui en bieslook.",
    img: "assets/dishes/gebakken-pierogi.jpg",
    spice: 1,
    pricePerPerson: 2.6,
    prepMinutes: 25,
    difficulty: "Makkelijk",
    baseServings: 4,
    tags: ["budget", "comfort"],
    diet: ["vegetarisch", "halal"],
    allergens: ["gluten", "lactose", "ei"],
    seasons: ["herfst", "winter"],
    ingredients: [
      { name: "Aardappel-kaas pierogi", amount: 500, unit: "g", category: "Pasta, Rijst & Granen" },
      { name: "Gele uien", amount: 2, unit: "stuks", category: "Groente & Fruit" },
      { name: "Roomboter", amount: 30, unit: "g", category: "Zuivel & Eieren" },
      { name: "Crème fraîche", amount: 100, unit: "ml", category: "Zuivel & Eieren" },
      { name: "Verse bieslook", amount: 15, unit: "g", category: "Groente & Fruit" }
    ],
    steps: [
      "Snijd de uien in halve ringen en bak ze in de helft van de boter in 12 minuten zacht en karamelbruin.",
      "Kook de pierogi kort (3 minuten) in kokend water als ze vers zijn en laat uitlekken.",
      "Smelt de rest van de boter in een koekenpan en bak de pierogi aan beide kanten krokant en goudbruin.",
      "Verdeel de gekaramelliseerde uien over de pierogi en serveer met een lepel crème fraîche en verse bieslook."
    ],
    isCustom: false,
    isHidden: false
  },
  {
    id: "stamppot-boerenkool",
    title: "Oer-Hollandse Stamppot Boerenkool",
    desc: "Smeuïge aardappelpuree met fijngehakte boerenkool, sappige rookworst en een kuiltje rijke jus.",
    img: "assets/dishes/stamppot.jpg",
    spice: 0,
    pricePerPerson: 2.45,
    prepMinutes: 30,
    difficulty: "Makkelijk",
    baseServings: 4,
    tags: ["budget", "comfort"],
    diet: ["glutenvrij"],
    allergens: ["lactose"],
    seasons: ["herfst", "winter"],
    ingredients: [
      { name: "Kruimige aardappelen", amount: 1000, unit: "g", category: "Groente & Fruit" },
      { name: "Gesneden boerenkool", amount: 400, unit: "g", category: "Groente & Fruit" },
      { name: "Gelderse rookworst", amount: 1, unit: "stuk", category: "Vlees, Vis & Vega" },
      { name: "Halfvolle melk", amount: 150, unit: "ml", category: "Zuivel & Eieren" },
      { name: "Roomboter", amount: 30, unit: "g", category: "Zuivel & Eieren" },
      { name: "Grove mosterd", amount: 1, unit: "el", category: "Kruiden, Sauzen & Olie" }
    ],
    steps: [
      "Schil de aardappelen, snijd ze in gelijke stukken en breng aan de kook met een laagje water.",
      "Leg de boerenkool bovenop de aardappelen en laat 20 minuten met de deksel op de pan garen.",
      "Wel de rookworst de laatste 12 minuten in heet (niet kokend) water.",
      "Giet de pan af, voeg warme melk, roomboter en mosterd toe en stamp alles tot een luchtige stamppot.",
      "Breng op smaak met peper en nootmuskaat en serveer met plakken rookworst."
    ],
    isCustom: false,
    isHidden: false
  },
  {
    id: "thaise-groene-curry",
    title: "Thaise Groene Curry met Kip",
    desc: "Geurige kokoscurry vol groene currypasta, malse kip, sperziebonen en Thaise basilicum met jasmijnrijst.",
    img: "assets/dishes/thaise-groene-curry.jpg",
    spice: 4,
    pricePerPerson: 3.6,
    prepMinutes: 25,
    difficulty: "Makkelijk",
    baseServings: 4,
    tags: ["pittig"],
    diet: ["halal", "glutenvrij", "lactosevrij"],
    allergens: [],
    seasons: ["alle", "herfst", "winter"],
    ingredients: [
      { name: "Jasmijnrijst", amount: 300, unit: "g", category: "Pasta, Rijst & Granen" },
      { name: "Kippendijfilet", amount: 400, unit: "g", category: "Vlees, Vis & Vega" },
      { name: "Groene currypasta", amount: 3, unit: "el", category: "Kruiden, Sauzen & Olie" },
      { name: "Kokosmelk", amount: 400, unit: "ml", category: "Kruiden, Sauzen & Olie" },
      { name: "Sperziebonen", amount: 250, unit: "g", category: "Groente & Fruit" },
      { name: "Vissaus", amount: 1, unit: "el", category: "Kruiden, Sauzen & Olie" },
      { name: "Limoen", amount: 1, unit: "stuk", category: "Groente & Fruit" }
    ],
    steps: [
      "Kook de jasmijnrijst volgens de aanwijzingen op de verpakking.",
      "Bak de groene currypasta 1 minuut in een wok tot de aroma's vrijkomen.",
      "Voeg de in reepjes gesneden kippendijfilet toe en bak rondom dicht.",
      "Schenk de kokosmelk erbij, voeg de sperziebonen toe en laat 10 minuten zachtjes sudderen.",
      "Breng op smaak met vissaus en vers limoensap en serveer naast de warme rijst."
    ],
    isCustom: false,
    isHidden: false
  },
  {
    id: "shakshuka",
    title: "Mediterrane Shakshuka met Feta",
    desc: "Kruidige tomatensaus met paprika en komijn, gepocheerde eieren, verkruimelde feta en verse koriander.",
    img: "assets/dishes/shakshuka.jpg",
    spice: 2,
    pricePerPerson: 2.5,
    prepMinutes: 20,
    difficulty: "Makkelijk",
    baseServings: 4,
    tags: ["20min", "budget", "gezond"],
    diet: ["vegetarisch", "halal", "glutenvrij"],
    allergens: ["ei", "lactose"],
    seasons: ["alle", "lente", "zomer"],
    ingredients: [
      { name: "Gepelde tomaten (blik)", amount: 800, unit: "g", category: "Kruiden, Sauzen & Olie" },
      { name: "Eieren", amount: 4, unit: "stuks", category: "Zuivel & Eieren" },
      { name: "Feta kaas", amount: 150, unit: "g", category: "Zuivel & Eieren" },
      { name: "Rode paprika", amount: 2, unit: "stuks", category: "Groente & Fruit" },
      { name: "Ui", amount: 1, unit: "stuk", category: "Groente & Fruit" },
      { name: "Gemalen komijn & paprikapoeder", amount: 2, unit: "tl", category: "Kruiden, Sauzen & Olie" },
      { name: "Verse koriander", amount: 15, unit: "g", category: "Groente & Fruit" }
    ],
    steps: [
      "Fruit de gesnipperde ui en blokjes paprika 5 minuten in olijfolie.",
      "Voeg komijn, paprikapoeder en de gepelde tomaten toe en laat 8 minuten inkoken.",
      "Maak 4 kuiltjes in de saus, breek in elk kuiltje een ei en dek de pan af.",
      "Laat de eieren in 5 minuten stollen terwijl de dooier nog zacht blijft.",
      "Verkruimel de feta erover en garneer met verse koriander."
    ],
    isCustom: false,
    isHidden: false
  },
  {
    id: "marokkaanse-tajine",
    title: "Marokkaanse Kip & Zoete Aardappel Tajine",
    desc: "Warm gestoofde tajine met zoete aardappel, wortel, ras el hanout, kikkererwten en verse munt.",
    img: "assets/dishes/tajine.jpg",
    spice: 2,
    pricePerPerson: 3.15,
    prepMinutes: 40,
    difficulty: "Gemiddeld",
    baseServings: 4,
    tags: ["gezond", "comfort"],
    diet: ["halal", "lactosevrij", "glutenvrij"],
    allergens: [],
    seasons: ["herfst", "winter"],
    ingredients: [
      { name: "Kippendijen zonder bot", amount: 400, unit: "g", category: "Vlees, Vis & Vega" },
      { name: "Zoete aardappelen", amount: 450, unit: "g", category: "Groente & Fruit" },
      { name: "Wortels", amount: 250, unit: "g", category: "Groente & Fruit" },
      { name: "Kikkererwten (blik)", amount: 240, unit: "g", category: "Overig" },
      { name: "Ras el hanout kruiden", amount: 2, unit: "el", category: "Kruiden, Sauzen & Olie" },
      { name: "Kippenbouillon", amount: 300, unit: "ml", category: "Kruiden, Sauzen & Olie" },
      { name: "Verse munt", amount: 10, unit: "g", category: "Groente & Fruit" }
    ],
    steps: [
      "Braad de kip met ras el hanout in een ruime stoofpan 5 minuten rondom aan.",
      "Voeg in blokjes gesneden zoete aardappel, plakjes wortel en bouillon toe.",
      "Breng aan de kook, zet het vuur laag en stoof 25 minuten met de deksel op de pan.",
      "Roer de uitgelekte kikkererwten erdoor en verwarm nog 5 minuten mee.",
      "Werk af met verse muntblaadjes en serveer eventueel met brood of couscous."
    ],
    isCustom: false,
    isHidden: false
  },
  {
    id: "linzen-chili",
    title: "Rokerige Linzen Chili met Pompoen",
    desc: "Hartverwarmende plantaardige chili met flespompoen, bruine linzen, gerookt paprikapoeder en limoen.",
    img: "assets/dishes/linzen-chili.jpg",
    spice: 3,
    pricePerPerson: 2.35,
    prepMinutes: 35,
    difficulty: "Makkelijk",
    baseServings: 4,
    tags: ["budget", "gezond", "comfort", "pittig"],
    diet: ["vegetarisch", "veganistisch", "halal", "glutenvrij", "lactosevrij"],
    allergens: [],
    seasons: ["herfst", "winter"],
    ingredients: [
      { name: "Pompoenblokjes", amount: 450, unit: "g", category: "Groente & Fruit" },
      { name: "Bruine linzen (blik)", amount: 400, unit: "g", category: "Overig" },
      { name: "Tomatenblokjes (blik)", amount: 400, unit: "g", category: "Kruiden, Sauzen & Olie" },
      { name: "Rode ui", amount: 2, unit: "stuks", category: "Groente & Fruit" },
      { name: "Gerookt paprikapoeder", amount: 2, unit: "tl", category: "Kruiden, Sauzen & Olie" },
      { name: "Chilivlokken", amount: 1, unit: "tl", category: "Kruiden, Sauzen & Olie" },
      { name: "Groentebouillon", amount: 250, unit: "ml", category: "Kruiden, Sauzen & Olie" }
    ],
    steps: [
      "Fruit de gesnipperde rode uien met gerookt paprikapoeder en chilivlokken 4 minuten.",
      "Voeg de pompoenblokjes, tomatenblokjes en bouillon toe en laat 20 minuten zachtjes pruttelen.",
      "Spoel de linzen af en roer ze de laatste 8 minuten door de chili.",
      "Prak een paar pompoenblokjes voor een extra gebonden, rijke saus.",
      "Serveer heet, eventueel met rijst of tortillachips."
    ],
    isCustom: false,
    isHidden: false
  },
  {
    id: "falafel-pita",
    title: "Krokante Falafel Pita met Tahinsaus",
    desc: "Warme pitabroodjes gevuld met knapperige kikkererwtenfalafel, frisse salade, ingelegde ui en tahindressing.",
    img: "assets/dishes/falafel-pita.jpg",
    spice: 1,
    pricePerPerson: 2.75,
    prepMinutes: 20,
    difficulty: "Makkelijk",
    baseServings: 4,
    tags: ["20min", "budget", "gezond"],
    diet: ["vegetarisch", "veganistisch", "halal", "lactosevrij"],
    allergens: ["gluten"],
    seasons: ["alle", "lente", "zomer"],
    ingredients: [
      { name: "Falafelballetjes", amount: 360, unit: "g", category: "Vlees, Vis & Vega" },
      { name: "Volkoren pitabroodjes", amount: 8, unit: "stuks", category: "Pasta, Rijst & Granen" },
      { name: "Komkommer", amount: 1, unit: "stuk", category: "Groente & Fruit" },
      { name: "Trostomaat", amount: 3, unit: "stuks", category: "Groente & Fruit" },
      { name: "Tahin (sesampasta)", amount: 3, unit: "el", category: "Kruiden, Sauzen & Olie" },
      { name: "Citroensap", amount: 2, unit: "el", category: "Groente & Fruit" },
      { name: "Veldsla", amount: 75, unit: "g", category: "Groente & Fruit" }
    ],
    steps: [
      "Bak de falafelballetjes in 6 minuten rondom goudbruin en krokant.",
      "Rooster de pitabroodjes kort in de broodrooster of oven tot ze open te snijden zijn.",
      "Roer de tahin los met citroensap, 2 el koud water en een snufje zout tot een gladde saus.",
      "Snijd komkommer en tomaat in kleine blokjes.",
      "Vul de warme pita's met veldsla, falafel, rauwkost en besprenkel royaal met tahinsaus."
    ],
    isCustom: false,
    isHidden: false
  },
  {
    id: "zalm-garnalen-risotto",
    title: "Romige Zalm & Garnalen Risotto",
    desc: "Langzaam gegaarde arboriorijst met zalm, roze garnalen, citroenzest, doperwten en Parmezaanse kaas.",
    img: "assets/dishes/risotto.jpg",
    spice: 0,
    pricePerPerson: 4.5,
    prepMinutes: 35,
    difficulty: "Gemiddeld",
    baseServings: 4,
    tags: ["comfort"],
    diet: ["glutenvrij", "halal"],
    allergens: ["vis", "schaaldieren", "lactose"],
    seasons: ["alle", "lente", "herfst"],
    ingredients: [
      { name: "Risottorijst (Arborio)", amount: 320, unit: "g", category: "Pasta, Rijst & Granen" },
      { name: "Zalmfilet in blokjes", amount: 250, unit: "g", category: "Vlees, Vis & Vega" },
      { name: "Gepelde garnalen", amount: 150, unit: "g", category: "Vlees, Vis & Vega" },
      { name: "Diepvries doperwten", amount: 150, unit: "g", category: "Groente & Fruit" },
      { name: "Vis- of groentebouillon", amount: 1000, unit: "ml", category: "Kruiden, Sauzen & Olie" },
      { name: "Parmezaanse kaas", amount: 60, unit: "g", category: "Zuivel & Eieren" },
      { name: "Sjalot", amount: 2, unit: "stuks", category: "Groente & Fruit" }
    ],
    steps: [
      "Fruit de fijngesneden sjalot in olijfolie en bak de risottorijst 2 minuten mee tot de korrels glazig zijn.",
      "Voeg lepel voor lepel warme bouillon toe en blijf regelmatig roeren tot de rijst bijna gaar is (circa 18 minuten).",
      "Schep de laatste 4 minuten de zalmblokjes, garnalen en doperwten door de risotto.",
      "Haal de pan van het vuur zodra de zalm gaar is en roer de Parmezaanse kaas en citroenrasp erdoor."
    ],
    isCustom: false,
    isHidden: false
  },
  {
    id: "banh-mi-bowl",
    title: "Pittige Banh Mi Bowl met Sriracha",
    desc: "Frisse Vietnamese rijstbowl met gekruid gehakt, zoetzure wortel, komkommer, jalapeño en pittige srirachamayo.",
    img: "assets/dishes/banh-mi-bowl.jpg",
    spice: 5,
    pricePerPerson: 3.4,
    prepMinutes: 20,
    difficulty: "Makkelijk",
    baseServings: 4,
    tags: ["20min", "gezond", "pittig"],
    diet: ["halal", "lactosevrij"],
    allergens: ["soja", "ei"],
    seasons: ["zomer", "lente"],
    ingredients: [
      { name: "Rundergehakt", amount: 400, unit: "g", category: "Vlees, Vis & Vega" },
      { name: "Witte basmatirijst", amount: 300, unit: "g", category: "Pasta, Rijst & Granen" },
      { name: "Worteljulienne", amount: 200, unit: "g", category: "Groente & Fruit" },
      { name: "Komkommer", amount: 1, unit: "stuk", category: "Groente & Fruit" },
      { name: "Sriracha chilisaus", amount: 3, unit: "el", category: "Kruiden, Sauzen & Olie" },
      { name: "Mayonaise", amount: 3, unit: "el", category: "Kruiden, Sauzen & Olie" },
      { name: "Verse jalapeño & koriander", amount: 25, unit: "g", category: "Groente & Fruit" }
    ],
    steps: [
      "Kook de basmatirijst droog en luchtig.",
      "Meng worteljulienne met 2 el rijstazijn en een snuf suiker om snel in te leggen.",
      "Bak het rundergehakt rul op hoog vuur met sojasaus en een flinke kneep sriracha.",
      "Meng de mayonaise met de rest van de sriracha tot een pittige saus.",
      "Vul kommen met rijst, gekruid gehakt, ingelegde wortel, komkommerplakjes en jalapeño."
    ],
    isCustom: false,
    isHidden: false
  },
  {
    id: "klassieke-lasagne",
    title: "Klassieke Ovenlasagne Bolognese",
    desc: "Goudbruine ovenschotel met laagjes pasta, rijke tomaten-rundergehakt ragù, romige bechamel en mozzarella.",
    img: "assets/dishes/lasagne.jpg",
    spice: 1,
    pricePerPerson: 3.25,
    prepMinutes: 50,
    difficulty: "Gemiddeld",
    baseServings: 4,
    tags: ["comfort"],
    diet: ["halal"],
    allergens: ["gluten", "lactose"],
    seasons: ["herfst", "winter", "alle"],
    ingredients: [
      { name: "Lasagnebladen", amount: 250, unit: "g", category: "Pasta, Rijst & Granen" },
      { name: "Rundergehakt", amount: 400, unit: "g", category: "Vlees, Vis & Vega" },
      { name: "Passata di pomodoro", amount: 500, unit: "ml", category: "Kruiden, Sauzen & Olie" },
      { name: "Bechamelsaus", amount: 400, unit: "ml", category: "Zuivel & Eieren" },
      { name: "Geraspte mozzarella", amount: 150, unit: "g", category: "Zuivel & Eieren" },
      { name: "Winterpeen & ui", amount: 250, unit: "g", category: "Groente & Fruit" },
      { name: "Italiaanse kruiden", amount: 2, unit: "tl", category: "Kruiden, Sauzen & Olie" }
    ],
    steps: [
      "Verwarm de oven voor op 200 °C.",
      "Bak de fijngesneden ui en wortel 5 minuten, voeg het rundergehakt toe en bak rul.",
      "Schenk de passata en Italiaanse kruiden erbij en laat de saus 10 minuten pruttelen.",
      "Bouw de lasagne op in een ovenschaal: laagjes bolognese, lasagnebladen en bechamelsaus.",
      "Eindig met bechamel en mozzarella en bak 30 minuten in de oven tot de bovenkant goudbruin bubbelt."
    ],
    isCustom: false,
    isHidden: false
  }
];

export const SEED_RECIPES = [...BASE_SEED_RECIPES, ...EXTRA_FIXED_RECIPES];
