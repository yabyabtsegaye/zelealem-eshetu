export type ProcessMethod = 'Washed' | 'Natural' | 'Anaerobic';
export type CoffeeGrade = 'Grade 1' | 'Grade 2' | 'Grade 3' | 'Grade 4';

export interface CuppingScores {
  fragrance: number;
  acidity: number;
  sweetness: number;
  body: number;
  cleanCup: number;
  aftertaste: number;
}

export interface CoffeeLot {
  id: string;
  lotCode: string;
  name: string;
  region: string;
  woreda: string;
  washingStation: string;
  process: ProcessMethod;
  grade: CoffeeGrade;
  altitudeMasl: string;
  varietals: string;
  scaScore: number;
  moisturePct: string;
  waterActivity: string;
  screenSize: string;
  defectsPer300g: number;
  bagsAvailable: number;
  bagWeightKg: number;
  fobPriceUsdLb: number;
  harvestWindow: string;
  shipmentReady: string;
  dryingDays: string;
  tastingNotes: string[];
  cuppingScores: CuppingScores;
  summary: string;
  coffeeType?: string;
  supplierContact?: string;
  pricePerFeresulaEtb?: number;
}

export interface OriginRegion {
  id: string;
  name: string;
  elevation: string;
  harvestMonths: string;
  typicalSca: string;
  varietals: string;
  processes: string;
  flavorSignature: string;
  svgX: number;
  svgY: number;
  description: string;
}

export const ORIGIN_REGIONS: OriginRegion[] = [
  {
    id: 'yirgacheffe',
    name: 'Yirgacheffe',
    elevation: '1,850 – 2,200 m',
    harvestMonths: 'Nov – Jan',
    typicalSca: '86.5 – 90.0',
    varietals: 'Kurume, Wolisho, 74110',
    processes: 'Washed & Natural',
    flavorSignature: 'Bergamot, jasmine blossom, white peach, sparkling citrus acidity',
    svgX: 215,
    svgY: 252,
    description:
      'Sourced from smallholder washing stations across Kochere, Gedeb, and Wenago. High-altitude red volcanic loam yields our cleanest floral washed lots.',
  },
  {
    id: 'guji',
    name: 'Guji',
    elevation: '1,950 – 2,300 m',
    harvestMonths: 'Nov – Feb',
    typicalSca: '86.0 – 89.5',
    varietals: '74112, 74158, Heirloom',
    processes: 'Natural, Washed & Anaerobic',
    flavorSignature: 'Ripe strawberry, hibiscus, passionfruit, silky cocoa finish',
    svgX: 238,
    svgY: 274,
    description:
      'Grown under native forest canopy in Hambela Wamena and Uraga. Slow high-altitude maturation produces dense beans with vibrant berry sweetness.',
  },
  {
    id: 'sidama',
    name: 'Sidama',
    elevation: '1,750 – 2,150 m',
    harvestMonths: 'Oct – Jan',
    typicalSca: '85.0 – 88.5',
    varietals: '74110, 74158, Dega',
    processes: 'Washed & Natural',
    flavorSignature: 'Apricot, black tea, cane sugar, balanced lemon-verbena acidity',
    svgX: 222,
    svgY: 226,
    description:
      'Partner cooperatives across Bensa and Bona Zuria deliver consistent multi-bag volumes suited for both single-origin filter programs and espresso anchors.',
  },
  {
    id: 'harrar',
    name: 'Harrar',
    elevation: '1,650 – 2,050 m',
    harvestMonths: 'Oct – Jan',
    typicalSca: '84.0 – 87.0',
    varietals: 'Harrar Longberry & Shortberry',
    processes: 'Sun-Dried Natural',
    flavorSignature: 'Wild blueberry, dark cacao, dried fig, warm cardamom spice',
    svgX: 305,
    svgY: 162,
    description:
      'Traditional eastern highland sun-dried naturals prized for winey fruit intensity, heavy syrupy body, and distinctive mocha character.',
  },
  {
    id: 'jimma',
    name: 'Jimma',
    elevation: '1,550 – 1,950 m',
    harvestMonths: 'Oct – Dec',
    typicalSca: '82.5 – 85.5',
    varietals: '74110, Limmu Heirloom',
    processes: 'Washed & Commercial Natural',
    flavorSignature: 'Toasted hazelnut, milk chocolate, sweet orange, rounded body',
    svgX: 138,
    svgY: 215,
    description:
      'Lush southwestern forest coffee from Gomma and Gera. Reliable container-scale lots with balanced sweetness for flagship roaster blends.',
  },
  {
    id: 'nekemte',
    name: 'Nekemte',
    elevation: '1,600 – 2,000 m',
    harvestMonths: 'Nov – Jan',
    typicalSca: '82.5 – 85.0',
    varietals: 'Wollega Heirloom',
    processes: 'Natural & Washed',
    flavorSignature: 'Mandarin peel, caramel, roasted almond, gentle floral lift',
    svgX: 130,
    svgY: 158,
    description:
      'Western Wollega highland coffees known for sweet citrus-caramel balance, uniform screen 15+ sorting, and steady commercial availability.',
  },
];

export const COFFEE_LOTS: CoffeeLot[] = [
  {
    id: 'lot-yir-01',
    lotCode: 'ZE-YIR-2601',
    name: 'Gedeb Worka Sakaro Washed',
    region: 'Yirgacheffe',
    woreda: 'Gedeb',
    washingStation: 'Worka Sakaro Mill',
    process: 'Washed',
    grade: 'Grade 1',
    altitudeMasl: '2,050–2,200 m',
    varietals: 'Kurume & Wolisho',
    scaScore: 89.25,
    moisturePct: '10.8%',
    waterActivity: '0.54 aw',
    screenSize: '15–17',
    defectsPer300g: 1,
    bagsAvailable: 185,
    bagWeightKg: 60,
    fobPriceUsdLb: 4.85,
    harvestWindow: 'Dec – Jan',
    shipmentReady: 'Ready FOB Djibouti',
    dryingDays: '12 days raised beds',
    tastingNotes: ['Jasmine Blossom', 'Bergamot', 'White Peach', 'Honeyed Finish'],
    cuppingScores: {
      fragrance: 9.0,
      acidity: 9.0,
      sweetness: 8.8,
      body: 8.4,
      cleanCup: 9.1,
      aftertaste: 8.9,
    },
    summary:
      '72-hour underwater soak following mountain-spring fermentation. Crisp floral clarity tailored for Nordic and specialty filter programs.',
  },
  {
    id: 'lot-guj-02',
    lotCode: 'ZE-GUJ-2604',
    name: 'Hambela Wamena Natural',
    region: 'Guji',
    woreda: 'Hambela Wamena',
    washingStation: 'Bule Hora Drying Site',
    process: 'Natural',
    grade: 'Grade 1',
    altitudeMasl: '2,100–2,280 m',
    varietals: '74112 & Indigenous',
    scaScore: 88.75,
    moisturePct: '11.1%',
    waterActivity: '0.56 aw',
    screenSize: '15–18',
    defectsPer300g: 2,
    bagsAvailable: 240,
    bagWeightKg: 60,
    fobPriceUsdLb: 4.60,
    harvestWindow: 'Dec – Feb',
    shipmentReady: 'Ready FOB Djibouti',
    dryingDays: '21 days shaded beds',
    tastingNotes: ['Wild Strawberry', 'Hibiscus', 'Dark Cacao', 'Passionfruit'],
    cuppingScores: {
      fragrance: 8.9,
      acidity: 8.7,
      sweetness: 9.0,
      body: 8.8,
      cleanCup: 8.7,
      aftertaste: 8.8,
    },
    summary:
      'Hand-sorted ripe cherries turned every two hours on raised bamboo tables. Intense berry aromatics without over-fermentation.',
  },
  {
    id: 'lot-sid-03',
    lotCode: 'ZE-SID-2608',
    name: 'Bensa Daye Honeyed Anaerobic',
    region: 'Sidama',
    woreda: 'Bensa',
    washingStation: 'Daye Micro-Lot Lab',
    process: 'Anaerobic',
    grade: 'Grade 1',
    altitudeMasl: '2,000–2,150 m',
    varietals: '74158 Selection',
    scaScore: 89.50,
    moisturePct: '10.9%',
    waterActivity: '0.55 aw',
    screenSize: '15–17',
    defectsPer300g: 1,
    bagsAvailable: 95,
    bagWeightKg: 30,
    fobPriceUsdLb: 5.45,
    harvestWindow: 'Nov – Jan',
    shipmentReady: 'Ready FOB Djibouti',
    dryingDays: '18 days controlled shade',
    tastingNotes: ['Blood Orange', 'Cane Sugar', 'Nectarine', 'Silky Oolong'],
    cuppingScores: {
      fragrance: 9.1,
      acidity: 8.9,
      sweetness: 9.1,
      body: 8.8,
      cleanCup: 8.8,
      aftertaste: 9.0,
    },
    summary:
      'Sealed 96-hour stainless fermentation at 18°C before slow shade-net drying. Packed in 30kg vacuum-sealed cartons for competition and micro-lot releases.',
  },
  {
    id: 'lot-yir-04',
    lotCode: 'ZE-YIR-2611',
    name: 'Kochere Chelbessa Washed G2',
    region: 'Yirgacheffe',
    woreda: 'Kochere',
    washingStation: 'Chelbessa Cooperative',
    process: 'Washed',
    grade: 'Grade 2',
    altitudeMasl: '1,880–2,020 m',
    varietals: 'Kurume & Dega',
    scaScore: 85.75,
    moisturePct: '11.2%',
    waterActivity: '0.57 aw',
    screenSize: '14–17',
    defectsPer300g: 4,
    bagsAvailable: 420,
    bagWeightKg: 60,
    fobPriceUsdLb: 3.75,
    harvestWindow: 'Nov – Jan',
    shipmentReady: 'Container Volume Open',
    dryingDays: '11 days raised beds',
    tastingNotes: ['Lemon Verbena', 'Black Tea', 'Sweet Apricot', 'Clean Cocoa'],
    cuppingScores: {
      fragrance: 8.5,
      acidity: 8.6,
      sweetness: 8.5,
      body: 8.3,
      cleanCup: 8.7,
      aftertaste: 8.4,
    },
    summary:
      'Classic washed Yirgacheffe profile at full-container volume. Ideal for year-round single-origin house espresso or bright filter blends.',
  },
  {
    id: 'lot-har-05',
    lotCode: 'ZE-HAR-2615',
    name: 'East Harrar Longberry Natural',
    region: 'Harrar',
    woreda: 'Bedeno',
    washingStation: 'Hararge Dry Mill',
    process: 'Natural',
    grade: 'Grade 1',
    altitudeMasl: '1,800–2,050 m',
    varietals: 'Harrar Longberry',
    scaScore: 86.50,
    moisturePct: '10.6%',
    waterActivity: '0.53 aw',
    screenSize: '15–18',
    defectsPer300g: 3,
    bagsAvailable: 210,
    bagWeightKg: 60,
    fobPriceUsdLb: 4.30,
    harvestWindow: 'Oct – Jan',
    shipmentReady: 'Ready FOB Djibouti',
    dryingDays: '19 days sun-dried',
    tastingNotes: ['Blueberry Jam', 'Cardamom', 'Dark Chocolate', 'Dried Fig'],
    cuppingScores: {
      fragrance: 8.7,
      acidity: 8.3,
      sweetness: 8.7,
      body: 9.0,
      cleanCup: 8.4,
      aftertaste: 8.6,
    },
    summary:
      'Signature eastern highland natural with dense syrupy texture, blueberry aromatics, and classic mocha spice.',
  },
  {
    id: 'lot-sid-06',
    lotCode: 'ZE-SID-2619',
    name: 'Bona Zuria Washed Espresso',
    region: 'Sidama',
    woreda: 'Bona Zuria',
    washingStation: 'Bona Central Station',
    process: 'Washed',
    grade: 'Grade 2',
    altitudeMasl: '1,800–1,980 m',
    varietals: '74110 & Sidama Landrace',
    scaScore: 85.25,
    moisturePct: '11.3%',
    waterActivity: '0.57 aw',
    screenSize: '15–17',
    defectsPer300g: 5,
    bagsAvailable: 540,
    bagWeightKg: 60,
    fobPriceUsdLb: 3.55,
    harvestWindow: 'Oct – Dec',
    shipmentReady: 'Container Volume Open',
    dryingDays: '10 days raised beds',
    tastingNotes: ['Caramelized Sugar', 'Mandarin', 'Roasted Almond', 'Milk Chocolate'],
    cuppingScores: {
      fragrance: 8.4,
      acidity: 8.4,
      sweetness: 8.6,
      body: 8.6,
      cleanCup: 8.5,
      aftertaste: 8.4,
    },
    summary:
      'High-uniformity Grade 2 Sidama milled at our Addis Ababa facility with Buhler color sorting for consistent roast development.',
  },
  {
    id: 'lot-jim-07',
    lotCode: 'ZE-JIM-2622',
    name: 'Gomma Forest Commercial Grade 4',
    region: 'Jimma',
    woreda: 'Gomma',
    washingStation: 'Agaro Dry Hulling',
    process: 'Natural',
    grade: 'Grade 4',
    altitudeMasl: '1,650–1,850 m',
    varietals: 'Jimma Heirloom',
    scaScore: 83.25,
    moisturePct: '11.4%',
    waterActivity: '0.58 aw',
    screenSize: '14–16',
    defectsPer300g: 9,
    bagsAvailable: 960,
    bagWeightKg: 60,
    fobPriceUsdLb: 2.85,
    harvestWindow: 'Oct – Dec',
    shipmentReady: 'Multi-Container Ready',
    dryingDays: '16 days patio & beds',
    tastingNotes: ['Toasted Hazelnut', 'Cocoa Nib', 'Sweet Orange', 'Full Body'],
    cuppingScores: {
      fragrance: 8.1,
      acidity: 7.9,
      sweetness: 8.3,
      body: 8.6,
      cleanCup: 8.2,
      aftertaste: 8.1,
    },
    summary:
      'Dependable commercial natural sorted to strict export specs. Clean nutty chocolate cup built for high-volume roasters and espresso bases.',
  },
  {
    id: 'lot-nek-08',
    lotCode: 'ZE-NEK-2627',
    name: 'Wollega Lekempti Grade 3',
    region: 'Nekemte',
    woreda: 'Guto Gida',
    washingStation: 'Nekemte Dry Mill',
    process: 'Natural',
    grade: 'Grade 3',
    altitudeMasl: '1,700–1,920 m',
    varietals: 'Wollega Heirloom',
    scaScore: 84.25,
    moisturePct: '11.2%',
    waterActivity: '0.56 aw',
    screenSize: '15–17',
    defectsPer300g: 7,
    bagsAvailable: 640,
    bagWeightKg: 60,
    fobPriceUsdLb: 3.15,
    harvestWindow: 'Nov – Jan',
    shipmentReady: 'Multi-Container Ready',
    dryingDays: '17 days raised tables',
    tastingNotes: ['Candied Orange', 'Toffee', 'Almond Butter', 'Balanced Spice'],
    cuppingScores: {
      fragrance: 8.3,
      acidity: 8.1,
      sweetness: 8.5,
      body: 8.5,
      cleanCup: 8.3,
      aftertaste: 8.2,
    },
    summary:
      'Sweet western highland natural prized across European and Middle Eastern roasters for creamy crema and citrus-toffee aromatics.',
  },
];

export interface HarvestMonthPhase {
  month: string;
  short: string;
  phase: 'Cherry Picking' | 'Wet & Dry Milling' | 'Peak FOB Dispatch' | 'Forward Contracting';
  activeRegions: string[];
  summary: string;
}

export const HARVEST_CALENDAR: HarvestMonthPhase[] = [
  {
    month: 'January',
    short: 'Jan',
    phase: 'Wet & Dry Milling',
    activeRegions: ['Yirgacheffe', 'Guji', 'Sidama', 'Harrar'],
    summary: 'Late high-altitude picking concludes in Guji & Gedeb; parchment rests in conditioned warehouses prior to Addis Ababa hulling.',
  },
  {
    month: 'February',
    short: 'Feb',
    phase: 'Peak FOB Dispatch',
    activeRegions: ['Sidama', 'Jimma', 'Nekemte', 'Yirgacheffe'],
    summary: 'First fresh-crop washed lots clear ECX quality inspection and depart Addis Ababa dry port toward Port of Djibouti.',
  },
  {
    month: 'March',
    short: 'Mar',
    phase: 'Peak FOB Dispatch',
    activeRegions: ['Yirgacheffe', 'Guji', 'Sidama', 'Harrar'],
    summary: 'Peak vessel loading window for Grade 1 washed and sun-dried naturals; pre-shipment green samples sent via air courier.',
  },
  {
    month: 'April',
    short: 'Apr',
    phase: 'Peak FOB Dispatch',
    activeRegions: ['Yirgacheffe', 'Guji', 'Sidama', 'Harrar', 'Nekemte'],
    summary: 'Full inventory of washed, natural, and anaerobic micro-lots available in GrainPro bags for Europe, North America, and Asia.',
  },
  {
    month: 'May',
    short: 'May',
    phase: 'Peak FOB Dispatch',
    activeRegions: ['Guji', 'Yirgacheffe', 'Sidama', 'Jimma'],
    summary: 'Fresh-crop arrivals land in European & US ports; spot export containers continue from Addis Ababa conditioned storage.',
  },
  {
    month: 'June',
    short: 'Jun',
    phase: 'Peak FOB Dispatch',
    activeRegions: ['Guji', 'Sidama', 'Jimma', 'Nekemte'],
    summary: 'Mid-year contract shipments proceed with strict moisture verification before seasonal rains peak across highland zones.',
  },
  {
    month: 'July',
    short: 'Jul',
    phase: 'Forward Contracting',
    activeRegions: ['Jimma', 'Nekemte', 'Sidama'],
    summary: 'Remaining spot lots ship in sealed hermetic liners while agronomists monitor cherry development in the southern highlands.',
  },
  {
    month: 'August',
    short: 'Aug',
    phase: 'Forward Contracting',
    activeRegions: ['Yirgacheffe', 'Guji', 'Sidama', 'Harrar'],
    summary: 'Pre-harvest crop estimation and forward volume reservation open for roasters locking in new-crop Grade 1 & Grade 2 pricing.',
  },
  {
    month: 'September',
    short: 'Sep',
    phase: 'Forward Contracting',
    activeRegions: ['Jimma', 'Sidama', 'Harrar'],
    summary: 'Early flowering & cherry maturation checks; washing stations complete maintenance, calibration, and raised-bed refurbishment.',
  },
  {
    month: 'October',
    short: 'Oct',
    phase: 'Cherry Picking',
    activeRegions: ['Jimma', 'Sidama', 'Harrar'],
    summary: 'First selective red-cherry harvests begin in lower-elevation Sidama, Jimma, and Harrar slopes.',
  },
  {
    month: 'November',
    short: 'Nov',
    phase: 'Cherry Picking',
    activeRegions: ['Yirgacheffe', 'Sidama', 'Harrar', 'Nekemte'],
    summary: 'Full harvest momentum across Yirgacheffe, Sidama, and Nekemte; wet mills operate daily selective flotation and fermentation.',
  },
  {
    month: 'December',
    short: 'Dec',
    phase: 'Cherry Picking',
    activeRegions: ['Yirgacheffe', 'Guji', 'Sidama', 'Nekemte'],
    summary: 'Peak high-altitude picking above 2,000 m in Gedeb and Guji; early natural lots dry slowly on shaded raised tables.',
  },
];
