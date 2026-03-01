import { ScenarioConfig, ImpactResult, ConstraintFeasibility } from '@/types';
import { INGREDIENTS, COMMITMENTS } from './constants';

/**
 * Hardcoded deterministic simulation engine for Coca-Cola procurement scenarios.
 * Uses published coefficients from Water Footprint Network, FAO, and IPCC AR6.
 * Supports alternate source regions and constraint feasibility checking.
 */

// Base annual procurement volume (metric tons) — approximate for Coca-Cola scale
const BASE_ANNUAL_VOLUME = 5_000_000;

// Uncertainty factor
const UNCERTAINTY = 0.18; // ±18%

export function runSimulation(config: ScenarioConfig): ImpactResult {
  let totalWaterSaved = 0;
  let totalCO2Avoided = 0;
  let totalFarmingImpact = 0;
  let totalCostDelta = 0;

  let aquiferStressReduction = 0;
  let agriculturalLandReduction = 0;
  let maxNoticeMonths = 0;
  let maxRiskScore = 0;

  const reroutedIngredients: { ingredientName: string; fromRegion: string; toRegion: string }[] = [];

  for (const ingredientConfig of config.ingredients) {
    const ingredient = INGREDIENTS.find(i => i.id === ingredientConfig.ingredientId);
    if (!ingredient) continue;

    const shiftFraction = ingredientConfig.shiftPercent / 100;
    const formulaFraction = ingredient.formulaShare / 100;
    const volumeAffected = BASE_ANNUAL_VOLUME * formulaFraction * shiftFraction;

    // Check if an alternate source region is selected
    const altSupplier = ingredientConfig.sourceRegion
      ? ingredient.alternateSuppliers.find(s => s.id === ingredientConfig.sourceRegion)
      : null;

    // Use alternate supplier coefficients for the rerouted portion
    const effectiveWaterFp = altSupplier ? altSupplier.waterFootprint : ingredient.waterFootprint;
    const effectiveCo2 = altSupplier ? altSupplier.co2Factor : ingredient.co2Factor;
    const effectivePrice = altSupplier ? altSupplier.pricePerUnit : ingredient.pricePerUnit;
    const effectiveFarming = altSupplier ? altSupplier.farmingHouseholds : ingredient.farmingHouseholds;
    const effectiveRisk = altSupplier ? altSupplier.riskScore : ingredient.riskScore;

    maxRiskScore = Math.max(maxRiskScore, effectiveRisk);

    if (altSupplier) {
      reroutedIngredients.push({
        ingredientName: ingredient.name,
        fromRegion: ingredient.supplier.region,
        toRegion: altSupplier.region,
      });
    }

    if (ingredientConfig.changeType === 'reduce') {
      // When reducing with an alt supplier: water/CO₂ savings are based on the difference
      // between the original and the alternate (rerouting), plus the reduced volume
      if (altSupplier) {
        // Rerouted portion: save the DIFFERENCE between original and alternate footprints
        const waterDiff = ingredient.waterFootprint - effectiveWaterFp;
        const co2Diff = ingredient.co2Factor - effectiveCo2;
        totalWaterSaved += volumeAffected * waterDiff / 1000;
        totalCO2Avoided += volumeAffected * co2Diff / 1000;
        // Cost delta: difference in price × volume
        const priceDiff = effectivePrice - ingredient.pricePerUnit;
        totalCostDelta += (priceDiff * formulaFraction / 1000) * shiftFraction * 10;
        // Farming: original community loses, alternate gains partially
        totalFarmingImpact += ingredient.farmingHouseholds * shiftFraction * 0.5;
        totalFarmingImpact += effectiveFarming * shiftFraction * 0.3;
      } else {
        // Pure reduction — original savings logic
        totalWaterSaved += volumeAffected * ingredient.waterFootprint / 1000;
        totalCO2Avoided += volumeAffected * ingredient.co2Factor / 1000;
        totalFarmingImpact += ingredient.farmingHouseholds * shiftFraction;

        const baseCostPerGal = (ingredient.pricePerUnit * formulaFraction) / 1000;
        totalCostDelta -= baseCostPerGal * shiftFraction * 10;
      }

      // Second-order effects
      if (ingredient.id === 'sugar-br') {
        aquiferStressReduction += shiftFraction * 80;
        agriculturalLandReduction += shiftFraction * 120000;
        maxNoticeMonths = Math.max(maxNoticeMonths, shiftFraction > 0.12 ? 9 : 6);
      } else {
        aquiferStressReduction += shiftFraction * 20;
        agriculturalLandReduction += shiftFraction * 30000;
        maxNoticeMonths = Math.max(maxNoticeMonths, shiftFraction > 0.15 ? 8 : 4);
      }
    } else if (ingredientConfig.changeType === 'substitute') {
      // Substitute: swap affected volume to an alternative ingredient's coefficients
      const subId = ingredientConfig.substituteIngredientId ?? ingredient.substituteId;
      const subIngredient = subId ? INGREDIENTS.find(i => i.id === subId) : null;

      if (subIngredient) {
        const waterDiff = ingredient.waterFootprint - subIngredient.waterFootprint;
        const co2Diff = ingredient.co2Factor - subIngredient.co2Factor;
        totalWaterSaved += volumeAffected * waterDiff / 1000;
        totalCO2Avoided += volumeAffected * co2Diff / 1000;
        const costPerGal = ((subIngredient.pricePerUnit - ingredient.pricePerUnit) * formulaFraction) / 1000;
        totalCostDelta += costPerGal * shiftFraction * 10;
        totalFarmingImpact += subIngredient.farmingHouseholds * shiftFraction * 0.4;
        totalFarmingImpact += ingredient.farmingHouseholds * shiftFraction * 0.2;
        aquiferStressReduction += shiftFraction * (waterDiff > 0 ? 30 : -10);
        agriculturalLandReduction += shiftFraction * 60000;
        maxNoticeMonths = Math.max(maxNoticeMonths, 9);
        maxRiskScore = Math.max(maxRiskScore, subIngredient.riskScore);
        reroutedIngredients.push({
          ingredientName: ingredient.name,
          fromRegion: ingredient.supplier.region,
          toRegion: subIngredient.supplier.region,
        });
      } else {
        totalWaterSaved += volumeAffected * ingredient.waterFootprint / 1000;
        totalCO2Avoided += volumeAffected * ingredient.co2Factor / 1000;
        totalFarmingImpact += ingredient.farmingHouseholds * shiftFraction * 0.5;
        aquiferStressReduction += shiftFraction * 25;
        maxNoticeMonths = Math.max(maxNoticeMonths, 6);
      }
    } else if (ingredientConfig.changeType === 'buffer') {
      // Buffer: build safety stock — same ingredient, cost penalty, reduced op risk
      const weeks = ingredientConfig.bufferWeeks ?? 4;
      const bufferPenalty = weeks / 4 * 0.05;
      const baseCostPerGal = (ingredient.pricePerUnit * formulaFraction) / 1000;
      totalCostDelta += baseCostPerGal * bufferPenalty * 10;
      totalFarmingImpact += ingredient.farmingHouseholds * 0.05;
      aquiferStressReduction += 5;
      maxNoticeMonths = Math.max(maxNoticeMonths, weeks < 4 ? 2 : weeks < 8 ? 4 : 6);
      maxRiskScore = Math.max(maxRiskScore, ingredient.riskScore);
    } else {
      // Increasing procurement
      if (altSupplier) {
        // Increasing from an alternate source
        totalWaterSaved -= volumeAffected * effectiveWaterFp / 1000;
        totalCO2Avoided -= volumeAffected * effectiveCo2 / 1000;
        totalFarmingImpact += effectiveFarming * shiftFraction * 0.3;
        const baseCostPerGal = (effectivePrice * formulaFraction) / 1000;
        totalCostDelta += baseCostPerGal * shiftFraction * 10;
      } else {
        totalWaterSaved -= volumeAffected * ingredient.waterFootprint / 1000;
        totalCO2Avoided -= volumeAffected * ingredient.co2Factor / 1000;
        totalFarmingImpact += ingredient.farmingHouseholds * shiftFraction * 0.3;
        const baseCostPerGal = (ingredient.pricePerUnit * formulaFraction) / 1000;
        totalCostDelta += baseCostPerGal * shiftFraction * 10;
      }

      aquiferStressReduction -= shiftFraction * 15;
      maxNoticeMonths = Math.max(maxNoticeMonths, 3);
    }
  }

  // Round to reasonable precision
  totalWaterSaved = Math.round(totalWaterSaved);
  totalCO2Avoided = Math.round(totalCO2Avoided);
  totalFarmingImpact = Math.round(totalFarmingImpact);
  totalCostDelta = Math.round(totalCostDelta * 100) / 100;

  // Confidence is higher when fewer ingredients are changed
  const confidence = Math.max(70, 95 - config.ingredients.length * 4);

  // Commitment deltas
  const waterDelta = (totalWaterSaved / 30_000_000) * 100; // fraction of target
  const carbonDelta = (totalCO2Avoided / 2_500_000) * 100;
  const agDelta = totalFarmingImpact > 0 ? (totalFarmingImpact / 5_000_000) * 100 : 0;

  const result: ImpactResult = {
    waterSaved: totalWaterSaved,
    waterRange: [
      Math.round(totalWaterSaved * (1 - UNCERTAINTY)),
      Math.round(totalWaterSaved * (1 + UNCERTAINTY)),
    ],
    co2Avoided: totalCO2Avoided,
    co2Range: [
      Math.round(totalCO2Avoided * (1 - UNCERTAINTY)),
      Math.round(totalCO2Avoided * (1 + UNCERTAINTY)),
    ],
    farmingImpact: totalFarmingImpact,
    farmingRange: [
      Math.round(totalFarmingImpact * (1 - UNCERTAINTY)),
      Math.round(totalFarmingImpact * (1 + UNCERTAINTY)),
    ],
    procurementCostDelta: totalCostDelta,
    costRange: [
      Math.round(totalCostDelta * (1 - UNCERTAINTY) * 100) / 100,
      Math.round(totalCostDelta * (1 + UNCERTAINTY) * 100) / 100,
    ],
    secondOrder: {
      aquiferStress: aquiferStressReduction > 0
        ? `↓ ${Math.round(aquiferStressReduction)}% stress`
        : `↑ ${Math.round(Math.abs(aquiferStressReduction))}% stress`,
      agriculturalLand: agriculturalLandReduction > 0
        ? `−${formatNumber(Math.round(agriculturalLandReduction))} hectares`
        : `+${formatNumber(Math.round(Math.abs(agriculturalLandReduction)))} hectares`,
      supplierNotice: `${maxNoticeMonths || 3} months`,
    },
    commitmentDeltas: {
      waterReplenishment: Math.round(waterDelta * 10) / 10,
      netZeroCarbon: Math.round(carbonDelta * 10) / 10,
      sustainableAg: Math.round(agDelta * 10) / 10,
    },
    confidence,
    uncertainty: UNCERTAINTY * 100,
    reroutedIngredients: reroutedIngredients.length > 0 ? reroutedIngredients : undefined,
  };

  // Constraint feasibility check
  if (config.constraints) {
    const feasibility: ConstraintFeasibility = {
      budgetOk: true,
      riskOk: true,
      qualityOk: true,
      budgetActual: totalCostDelta,
      riskActual: maxRiskScore,
    };

    if (config.constraints.maxBudgetDelta !== undefined) {
      feasibility.budgetOk = Math.abs(totalCostDelta) <= config.constraints.maxBudgetDelta;
    }
    if (config.constraints.riskTolerance !== undefined) {
      feasibility.riskOk = maxRiskScore <= config.constraints.riskTolerance;
    }
    if (config.constraints.qualityFloor) {
      // Ultra requires all rerouted regions to have riskScore < 40
      // Premium requires < 55, Standard always passes
      const qualityThreshold = config.constraints.qualityFloor === 'ultra' ? 40
        : config.constraints.qualityFloor === 'premium' ? 55 : 100;
      feasibility.qualityOk = maxRiskScore <= qualityThreshold;
    }

    result.feasibility = feasibility;
  }

  return result;
}

// ── Formatting Helpers ──

export function formatNumber(n: number): string {
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(0) + 'k';
  return n.toString();
}

export function formatWater(n: number): string {
  const prefix = n > 0 ? '−' : '+';
  return `${prefix}${formatNumber(Math.abs(n))} m³`;
}

export function formatCO2(n: number): string {
  const prefix = n > 0 ? '−' : '+';
  return `${prefix}${formatNumber(Math.abs(n))} tCO₂`;
}

export function formatCost(n: number): string {
  const prefix = n < 0 ? '−' : '+';
  return `${prefix}$${Math.abs(n).toFixed(2)}`;
}

export function formatFarming(n: number): string {
  return `${formatNumber(n)} HH`;
}

export function formatRange(range: [number, number], formatter: (n: number) => string): string {
  return `${formatter(range[0])}–${formatter(range[1])}`;
}

export function getCommitmentProgress(key: keyof typeof COMMITMENTS, delta: number) {
  const commitment = COMMITMENTS[key];
  return {
    ...commitment,
    newValue: commitment.current + delta,
    delta,
  };
}
