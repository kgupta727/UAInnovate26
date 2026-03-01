import { Ingredient, FeedItem, HistoryItem, SupplierNode, ScenarioPreset, AlternateSupplier } from '@/types';

// ── SUPPLIER NODES ──
export const SUPPLIERS: SupplierNode[] = [
  { id: 'sao-paulo', name: 'São Paulo', region: 'Brazil', lat: 68, lng: 28, riskLevel: 'critical', riskScore: 82 },
  { id: 'midwest', name: 'US Midwest', region: 'United States', lat: 38, lng: 18, riskLevel: 'stable', riskScore: 31 },
  { id: 'se-asia', name: 'SE Asia', region: 'Southeast Asia', lat: 48, lng: 76, riskLevel: 'stable', riskScore: 44 },
  { id: 'florida', name: 'Florida', region: 'United States', lat: 45, lng: 22, riskLevel: 'warning', riskScore: 63 },
  { id: 'global', name: 'Global', region: 'Multiple', lat: 35, lng: 50, riskLevel: 'stable', riskScore: 31 },
  { id: 'co2-us', name: 'US Industrial', region: 'United States', lat: 36, lng: 20, riskLevel: 'warning', riskScore: 71 },
];

// ── INGREDIENTS ──
export const INGREDIENTS: Ingredient[] = [
  {
    id: 'sugar-br',
    name: 'Sugar (Brazilian)',
    category: 'Sweetener',
    riskScore: 82,
    riskLevel: 'critical',
    priceTrend: 'up',
    pricePerUnit: 420,
    unit: 'metric ton',
    formulaShare: 42,
    waterFootprint: 1782,
    co2Factor: 0.52,
    farmingHouseholds: 340000,
    supplier: SUPPLIERS[0],
    sparklineData: [45, 52, 58, 62, 68, 71, 75, 78, 80, 82],
    statusText: 'Severe drought — São Paulo yields −18–22%',
    substituteId: 'stevia',
    alternateSuppliers: [
      { id: 'sugar-th', region: 'SE Asia', name: 'Thai Sugar Group', flag: '🇹🇭', waterFootprint: 1068, co2Factor: 0.31, pricePerUnit: 460, riskScore: 44, riskLevel: 'stable', farmingHouseholds: 280000, note: 'Harvest season beginning — supply nominal' },
      { id: 'sugar-in', region: 'India', name: 'Maharashtra Mills', flag: '🇮🇳', waterFootprint: 1950, co2Factor: 0.48, pricePerUnit: 390, riskScore: 58, riskLevel: 'warning', note: 'Monsoon variability — moderate risk' },
      { id: 'sugar-au', region: 'Australia', name: 'QLD Sugar Ltd', flag: '🇦🇺', waterFootprint: 1200, co2Factor: 0.25, pricePerUnit: 520, riskScore: 28, riskLevel: 'stable', farmingHouseholds: 45000, note: 'Dry season — stable output' },
    ] as AlternateSupplier[],
  },
  {
    id: 'hfcs',
    name: 'HFCS',
    category: 'Sweetener',
    riskScore: 55,
    riskLevel: 'stable',
    priceTrend: 'stable',
    pricePerUnit: 380,
    unit: 'metric ton',
    formulaShare: 18,
    waterFootprint: 1220,
    co2Factor: 0.38,
    farmingHouseholds: 180000,
    supplier: SUPPLIERS[1],
    sparklineData: [50, 48, 52, 55, 53, 54, 56, 55, 54, 55],
    statusText: 'Midwest corn harvest on track',
    substituteId: 'sugar-br',
    alternateSuppliers: [
      { id: 'hfcs-mx', region: 'Mexico', name: 'Cargill MX', flag: '🇲🇽', waterFootprint: 1350, co2Factor: 0.42, pricePerUnit: 360, riskScore: 48, riskLevel: 'stable', farmingHouseholds: 120000, note: 'Jalisco processing capacity expanding' },
      { id: 'hfcs-eu', region: 'Europe', name: 'Tate & Lyle EU', flag: '🇪🇺', waterFootprint: 980, co2Factor: 0.30, pricePerUnit: 450, riskScore: 35, riskLevel: 'stable', farmingHouseholds: 95000, note: 'EU beet-derived supply — stable' },
    ] as AlternateSupplier[],
  },
  {
    id: 'co2',
    name: 'CO₂ (Industrial)',
    category: 'Carbonation',
    riskScore: 71,
    riskLevel: 'warning',
    priceTrend: 'up',
    pricePerUnit: 150,
    unit: 'metric ton',
    formulaShare: 15,
    waterFootprint: 320,
    co2Factor: 1.2,
    farmingHouseholds: 0,
    supplier: SUPPLIERS[5],
    sparklineData: [40, 45, 50, 55, 60, 63, 68, 70, 71, 71],
    statusText: '3 US facilities offline — supply tightening',
    alternateSuppliers: [
      { id: 'co2-eu', region: 'Europe', name: 'Linde Gas EU', flag: '🇪🇺', waterFootprint: 280, co2Factor: 0.95, pricePerUnit: 180, riskScore: 38, riskLevel: 'stable', farmingHouseholds: 0, note: 'European capacity stable — higher transport cost' },
      { id: 'co2-cn', region: 'China', name: 'Air Liquide CN', flag: '🇨🇳', waterFootprint: 350, co2Factor: 1.50, pricePerUnit: 120, riskScore: 62, riskLevel: 'warning', farmingHouseholds: 0, note: 'Trade policy risk — competitive pricing' },
    ] as AlternateSupplier[],
  },
  {
    id: 'citrus',
    name: 'Citrus Extract',
    category: 'Flavoring',
    riskScore: 63,
    riskLevel: 'warning',
    priceTrend: 'up',
    pricePerUnit: 2800,
    unit: 'metric ton',
    formulaShare: 10,
    waterFootprint: 560,
    co2Factor: 0.28,
    farmingHouseholds: 95000,
    supplier: SUPPLIERS[3],
    sparklineData: [35, 38, 42, 48, 52, 55, 58, 60, 62, 63],
    statusText: 'Citrus greening disease — Florida outlook revised',
    alternateSuppliers: [
      { id: 'citrus-br', region: 'Brazil', name: 'Citrosuco', flag: '🇧🇷', waterFootprint: 620, co2Factor: 0.32, pricePerUnit: 2400, riskScore: 72, riskLevel: 'warning', farmingHouseholds: 140000, note: 'Drought-adjacent — moderate logistics risk' },
      { id: 'citrus-es', region: 'Spain', name: 'Zuvamesa', flag: '🇪🇸', waterFootprint: 480, co2Factor: 0.22, pricePerUnit: 3200, riskScore: 30, riskLevel: 'stable', farmingHouseholds: 35000, note: 'Mediterranean harvest — premium grade' },
    ] as AlternateSupplier[],
  },
  {
    id: 'caffeine',
    name: 'Caffeine',
    category: 'Stimulant',
    riskScore: 31,
    riskLevel: 'stable',
    priceTrend: 'stable',
    pricePerUnit: 8500,
    unit: 'metric ton',
    formulaShare: 8,
    waterFootprint: 840,
    co2Factor: 0.42,
    farmingHouseholds: 220000,
    supplier: SUPPLIERS[4],
    sparklineData: [30, 32, 31, 29, 30, 31, 32, 30, 31, 31],
    statusText: 'Global coffee harvest within variance',
    alternateSuppliers: [
      { id: 'caff-co', region: 'Colombia', name: 'Colombian Extract Co', flag: '🇨🇴', waterFootprint: 920, co2Factor: 0.48, pricePerUnit: 9200, riskScore: 42, riskLevel: 'stable', farmingHouseholds: 310000, note: 'Premium arabica region — strong traceability' },
      { id: 'caff-vn', region: 'Vietnam', name: 'VN Caffeine Ltd', flag: '🇻🇳', waterFootprint: 700, co2Factor: 0.35, pricePerUnit: 7800, riskScore: 38, riskLevel: 'stable', farmingHouseholds: 250000, note: 'Robusta-based — cost-competitive' },
    ] as AlternateSupplier[],
  },
  {
    id: 'stevia',
    name: 'Stevia Extract',
    category: 'Sweetener',
    riskScore: 44,
    riskLevel: 'stable',
    priceTrend: 'down',
    pricePerUnit: 1200,
    unit: 'metric ton',
    formulaShare: 4,
    waterFootprint: 400,
    co2Factor: 0.15,
    farmingHouseholds: 120000,
    supplier: SUPPLIERS[2],
    sparklineData: [55, 52, 50, 48, 46, 45, 44, 44, 44, 44],
    statusText: 'SE Asian harvest season beginning — nominal',
    substituteId: 'sugar-br',
    alternateSuppliers: [
      { id: 'stevia-py', region: 'Paraguay', name: 'Stevia Corp PY', flag: '🇵🇾', waterFootprint: 450, co2Factor: 0.18, pricePerUnit: 1100, riskScore: 52, riskLevel: 'stable', farmingHouseholds: 80000, note: 'Origin country of stevia — traditional farming' },
      { id: 'stevia-cn', region: 'China', name: 'GLG Life Tech', flag: '🇨🇳', waterFootprint: 380, co2Factor: 0.20, pricePerUnit: 950, riskScore: 50, riskLevel: 'stable', farmingHouseholds: 200000, note: 'Largest global producer — scale advantage' },
    ] as AlternateSupplier[],
  },
];

// ── FEED ITEMS ──
export const FEED_ITEMS: FeedItem[] = [
  { id: 'sugar-drought', tag: 'CRITICAL', tagType: 'critical', text: 'Brazilian sugarcane drought — São Paulo yields −18–22% · Sugar risk 82/100', crisisIngredientId: 'sugar-br', crisisAction: 'reduce' },
  { id: 'co2-tightening', tag: 'WARNING', tagType: 'warning', text: 'CO₂ industrial tightening — 3 US facilities offline · Risk 71/100', crisisIngredientId: 'co2', crisisAction: 'buffer' },
  { id: 'hfcs-stable', tag: 'STABLE', tagType: 'stable', text: 'HFCS commodity futures — Midwest corn harvest on track · Risk 55/100', crisisIngredientId: 'hfcs', crisisAction: 'increase' },
  { id: 'citrus-disease', tag: 'WARNING', tagType: 'warning', text: 'Citrus greening disease spreading — Florida yield outlook revised down', crisisIngredientId: 'citrus', crisisAction: 'substitute' },
  { id: 'brazil-strike', tag: 'GEOPOLITICAL', tagType: 'critical', text: "Brazilian truckers' strike threat — logistics risk to São Paulo export routes", crisisIngredientId: 'sugar-br', crisisAction: 'buffer' },
  { id: 'brazil-drought', tag: 'CLIMATE', tagType: 'warning', text: 'NOAA drought monitor — Exceptional drought expanding across SE Brazil', crisisIngredientId: 'sugar-br', crisisAction: 'substitute' },
  { id: 'stevia-stable', tag: 'STABLE', tagType: 'stable', text: 'Stevia supply nominal — SE Asian harvest season beginning · Risk 44/100', crisisIngredientId: 'stevia', crisisAction: 'increase' },
  { id: 'caffeine-stable', tag: 'STABLE', tagType: 'stable', text: 'Caffeine chains normal — Global coffee harvest within variance · Risk 31/100', crisisIngredientId: 'caffeine', crisisAction: 'reduce' },
];

// ── DATA SOURCES ──
export const DATA_SOURCES = [
  { name: 'Water Footprint Network', type: 'Water data', verified: true, url: 'https://waterfootprint.org' },
  { name: 'FAO AQUASTAT', type: 'Agricultural water', verified: true, url: 'https://www.fao.org/aquastat' },
  { name: 'IPCC AR6', type: 'Emissions factors', verified: true, url: 'https://www.ipcc.ch/report/ar6' },
  { name: 'Our World in Data', type: 'Agricultural data', verified: true, url: 'https://ourworldindata.org' },
  { name: 'USDA', type: 'Commodity pricing', verified: true, url: 'https://www.usda.gov' },
  { name: 'NOAA Climate', type: 'Drought monitoring', verified: true, url: 'https://www.drought.gov' },
];

// ── COMMITMENT TARGETS ──
export const COMMITMENTS = {
  waterReplenishment: { current: 60.8, target: 100, label: 'Water Replenishment', icon: '💧', fillClass: 'fill-water' },
  netZeroCarbon: { current: 39.2, target: 100, label: 'Net Zero Carbon', icon: '🌿', fillClass: 'fill-carbon' },
  sustainableAg: { current: 55.9, target: 100, label: 'Sustainable Agriculture', icon: '🌾', fillClass: 'fill-agri' },
};

// ── HISTORY ITEMS ──
export const HISTORY_ITEMS: HistoryItem[] = [
  {
    id: '1',
    title: 'Sugar drought response',
    date: 'Today · 2 scenarios · Sim run',
    scenarioCount: 2,
    simRun: true,
    chips: [
      { label: '−1.1M m³', type: 'water' },
      { label: '−47k tCO₂', type: 'carbon' },
      { label: '340k HH', type: 'agri' },
    ],
  },
  {
    id: '2',
    title: 'CO₂ supply shock',
    date: 'Yesterday · 1 scenario',
    scenarioCount: 1,
    simRun: false,
    chips: [{ label: 'High risk', type: 'risk' }],
  },
  {
    id: '3',
    title: 'Citrus baseline check',
    date: '2 days ago · 1 scenario',
    scenarioCount: 1,
    simRun: false,
    chips: [{ label: '−220k m³', type: 'water' }],
  },
  {
    id: '4',
    title: 'HFCS seasonal review',
    date: 'Last week · 3 scenarios',
    scenarioCount: 3,
    simRun: false,
    chips: [{ label: 'Neutral', type: 'carbon' }],
  },
];

// ── COCA-COLA FORMULA ──
export const FORMULA_COMPOSITION = INGREDIENTS.map(i => ({
  id: i.id,
  name: i.name,
  share: i.formulaShare,
  riskLevel: i.riskLevel,
  riskScore: i.riskScore,
}));

// Others category
export const OTHER_SHARE = 100 - INGREDIENTS.reduce((sum, i) => sum + i.formulaShare, 0);

// ── SCENARIO PRESETS ──
export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: 'drought-response',
    name: 'Drought Response',
    icon: '🌊',
    description: 'Reroute sugar from Brazil to SE Asia, reduce citrus exposure',
    accentColor: 'var(--blue)',
    config: [
      { ingredientId: 'sugar-br', changeType: 'reduce', shiftPercent: 15, sourceRegion: 'sugar-th' },
      { ingredientId: 'citrus', changeType: 'reduce', shiftPercent: 8 },
    ],
    constraints: { riskTolerance: 60, qualityFloor: 'premium' },
  },
  {
    id: 'cost-optimization',
    name: 'Cost Optimization',
    icon: '💰',
    description: 'Maximize cost savings while maintaining supply stability',
    accentColor: 'var(--green)',
    config: [
      { ingredientId: 'hfcs', changeType: 'increase', shiftPercent: 12 },
      { ingredientId: 'stevia', changeType: 'reduce', shiftPercent: 5 },
    ],
    constraints: { maxBudgetDelta: 5, riskTolerance: 70 },
  },
  {
    id: 'max-sustainability',
    name: 'Max Sustainability',
    icon: '🌿',
    description: 'Prioritize environmental impact — shift to low-footprint sources',
    accentColor: 'var(--accent)',
    config: [
      { ingredientId: 'sugar-br', changeType: 'reduce', shiftPercent: 20, sourceRegion: 'sugar-au' },
      { ingredientId: 'co2', changeType: 'reduce', shiftPercent: 10, sourceRegion: 'co2-eu' },
      { ingredientId: 'stevia', changeType: 'increase', shiftPercent: 15 },
    ],
    constraints: { qualityFloor: 'ultra', riskTolerance: 50 },
  },
];

// ── QUALITY LEVELS ──
export const QUALITY_LEVELS = [
  { id: 'standard', label: 'Standard', description: 'Meets baseline specifications' },
  { id: 'premium', label: 'Premium', description: 'Enhanced purity & traceability' },
  { id: 'ultra', label: 'Ultra', description: 'Top-tier certification required' },
] as const;
