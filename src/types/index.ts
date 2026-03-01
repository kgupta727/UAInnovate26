// ── Types for The Butterfly Effect ──

export type RiskLevel = 'critical' | 'warning' | 'stable';
export type ChangeType = 'reduce' | 'increase' | 'substitute' | 'buffer';
export type SimStatus = 'idle' | 'running' | 'complete';

export interface Ingredient {
  id: string;
  name: string;
  category: string;
  riskScore: number;
  riskLevel: RiskLevel;
  priceTrend: 'up' | 'down' | 'stable';
  pricePerUnit: number; // $ per metric ton
  unit: string;
  formulaShare: number; // percentage of total formula (0-100)
  waterFootprint: number; // liters per kg
  co2Factor: number; // kg CO₂ per kg
  farmingHouseholds: number; // affected households in sourcing region
  supplier: SupplierNode;
  sparklineData: number[];
  statusText: string;
  alternateSuppliers: AlternateSupplier[];
  substituteId?: string; // id of another ingredient that can replace this one
}

export interface SupplierNode {
  id: string;
  name: string;
  region: string;
  lat: number; // percentage position on map
  lng: number;
  riskLevel: RiskLevel;
  riskScore: number;
}

export interface IngredientConfig {
  ingredientId: string;
  changeType: ChangeType;
  shiftPercent: number;
  sourceRegion?: string; // alternate supplier region id — undefined = default supplier
  substituteIngredientId?: string; // used when changeType === 'substitute'
  bufferWeeks?: number; // 1–12: used when changeType === 'buffer'
}

export interface ScenarioConstraints {
  maxBudgetDelta?: number;   // max $/1000 gal delta allowed (null = no limit)
  riskTolerance?: number;    // 0–100 max acceptable risk score (null = no limit)
  qualityFloor?: 'standard' | 'premium' | 'ultra'; // minimum quality tier
}

export interface ScenarioConfig {
  ingredients: IngredientConfig[];
  constraints?: ScenarioConstraints;
  activePresetId?: string | null; // id of currently applied preset, null = custom
}

export interface AlternateSupplier {
  id: string;
  region: string;
  name: string;
  flag: string;            // emoji flag for the region
  waterFootprint: number;  // L/kg
  co2Factor: number;       // kg CO₂/kg
  pricePerUnit: number;    // $/metric ton
  riskScore: number;       // 0–100
  riskLevel: RiskLevel;
  farmingHouseholds: number;
  note: string;            // short status note
}

export interface ScenarioPreset {
  id: string;
  name: string;
  icon: string;
  description: string;
  accentColor: string;
  config: IngredientConfig[];
  constraints?: ScenarioConstraints;
}

export interface ConstraintFeasibility {
  budgetOk: boolean;
  riskOk: boolean;
  qualityOk: boolean;
  budgetActual?: number;
  riskActual?: number;
}

export interface ImpactResult {
  waterSaved: number; // cubic meters
  waterRange: [number, number];
  co2Avoided: number; // metric tons
  co2Range: [number, number];
  farmingImpact: number; // households
  farmingRange: [number, number];
  procurementCostDelta: number; // $ per 1000 gal
  costRange: [number, number];
  secondOrder: {
    aquiferStress: string;
    agriculturalLand: string;
    supplierNotice: string;
  };
  commitmentDeltas: {
    waterReplenishment: number;
    netZeroCarbon: number;
    sustainableAg: number;
  };
  confidence: number; // 0-100
  uncertainty: number; // percentage
  feasibility?: ConstraintFeasibility;
  reroutedIngredients?: { ingredientName: string; fromRegion: string; toRegion: string }[];
}

export interface SimulationResult {
  scenarioA: ImpactResult | null;
  scenarioB: ImpactResult | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isRecommendation?: boolean;
  isAction?: boolean;
  actionType?: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  date: string;
  scenarioCount: number;
  simRun: boolean;
  chips: { label: string; type: 'water' | 'carbon' | 'agri' | 'risk' }[];
}

export interface FeedItem {
  id: string;
  tag: string;
  tagType: RiskLevel | 'geopolitical' | 'climate';
  text: string;
  crisisIngredientId?: string; // ingredient to highlight/configure in crisis mode
  crisisAction?: ChangeType;   // suggested action for the crisis
}

// OpenAI function calling types
export interface AIAction {
  type: 'set_config' | 'run_simulation' | 'toggle_compare' | 'explain_result' | 'analyze_crisis' | 'compare_scenarios';
  payload?: Record<string, unknown>;
}

// Simulation history log entry — persisted to localStorage
export interface SimulationLogEntry {
  id: string;
  timestamp: string; // ISO string (Date serializes to string in localStorage)
  label: string;
  configA: ScenarioConfig;
  resultA: ImpactResult;
  configB?: ScenarioConfig;
  resultB?: ImpactResult;
  insightSummary?: string;
}

// AI-generated insight report after simulation
export interface InsightReport {
  executiveAction: string;       // headline recommendation
  justification: string;         // narrative with numbers
  tradeoffs: string;             // risk & tradeoff analysis
  commitmentAlignment: string;   // how it affects 2030 targets
  sources: string;               // traceable data sources
  confidence: number;            // 0-100
}
