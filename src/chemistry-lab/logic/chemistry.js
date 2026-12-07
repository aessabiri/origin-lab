import { REACTIONS } from '../data/reactions';
import { MATTER_DEFINITIONS } from '../../constants/matterRegistry';
import { PHYSICS_CONSTANTS } from '../data/constants';
import { getCandidateReactions } from './reactionRegistry';
import { useInventory } from '../../store/inventory';
import { computeBufferedPH, resolveIndicatorColor } from './titrationEngine';
import { computeEffectiveBoilingPoint } from './phaseChanges';

// Helper to calculate dissolved vs precipitate
export const calculatePrecipitates = (contents, temp) => {
    // 1. Identify Solvent (Simplified: Max Liquid Volume, usually H2O)
    // We assume Water is the main solvent for now.
    const waterVol = contents['water'] || 0;
    const ethanolVol = contents['ethanol'] || 0;
    const totalSolvent = waterVol + ethanolVol;

    const dissolved = {};
    const precipitates = {};

    Object.entries(contents).forEach(([id, amount]) => {
        if (id === 'water' || id === 'ethanol') {
            dissolved[id] = amount;
            return;
        }

        const chem = MATTER_DEFINITIONS[id];
        if (!chem) return;

        // If it's a gas, we assume it's dissolved (up to Henry's law limit, but ignored for now)
        // If it's a liquid, we assume miscibility (unless oil, but we don't have oil yet)
        // If it's a solid ABOVE its melting point, it is a liquid (miscible with itself).
        const isMelted = chem.meltingPoint !== undefined && temp >= chem.meltingPoint;
        
        if (chem.state !== 'solid' || isMelted) {
            dissolved[id] = amount;
            return;
        }

        // Solids: Check Solubility
        // Solubility is usually g/100ml. 
        // We simulate temp effect: Solubility rises with temp.
        // Base S at 20C. Increase by 2% per degree above 20? Rough approx.
        // S_t = S_20 * (1 + 0.03 * (T - 20))
        let limit = Infinity;
        
        if (chem.solubility !== undefined) {
            const tempFactor = Math.max(0.1, 1 + 0.03 * (temp - 20)); 
            const baseLimit = (totalSolvent / 100) * chem.solubility;
            limit = baseLimit * tempFactor;
        }

        if (amount > limit) {
            dissolved[id] = limit;
            precipitates[id] = amount - limit;
        } else {
            dissolved[id] = amount;
        }
    });

    return { dissolved, precipitates };
};

const GAS_CONSTANT_R = 8.314462; // J/(mol·K)

/**
 * Computes physical Arrhenius rate constant k(T) = A * exp(-Ea / RT) and
 * Gibbs free-energy equilibrium ΔG = ΔH - TΔS, Keq = exp(-ΔG / RT).
 */
export function computeReactionThermodynamics(
  reaction,
  tempC = 20,
  pressureAtm = 1,
  hasCatalyst = false
) {
  const tempK = Math.max(1, Number(tempC) + 273.15);
  const tempMin = reaction?.conditions?.tempMin;
  const baseEa =
    reaction?.eaKjMol !== undefined
      ? Number(reaction.eaKjMol)
      : tempMin === undefined || tempMin <= 25
      ? 18
      : Math.min(110, 22 + tempMin * 0.14);

  // Catalysts lower the activation barrier by 35%, exponentially accelerating k(T)
  const effectiveEa = hasCatalyst ? baseEa * 0.65 : baseEa;
  const onsetK = Math.max(293.15, (tempMin !== undefined ? tempMin : 20) + 273.15);
  const exponent =
    (baseEa * 1000) / (GAS_CONSTANT_R * onsetK) -
    (effectiveEa * 1000) / (GAS_CONSTANT_R * tempK);
  const rawK = PHYSICS_CONSTANTS.BASE_REACTION_RATE * Math.exp(Math.max(-8, Math.min(6, exponent)));
  const rateConstantK = Number(Math.max(0.02, Math.min(2.0, rawK)).toFixed(4));

  const deltaHKjMol =
    reaction?.deltaHKjMol !== undefined
      ? Number(reaction.deltaHKjMol)
      : -(Number(reaction?.heat) || 0);
  const deltaSJmolK =
    reaction?.deltaSJmolK !== undefined
      ? Number(reaction.deltaSJmolK)
      : reaction?.reversible
      ? -120
      : 25;
  const deltaGKjMol = Number((deltaHKjMol - (tempK * deltaSJmolK) / 1000).toFixed(2));
  const keqExp = Math.max(-25, Math.min(25, -(deltaGKjMol * 1000) / (GAS_CONSTANT_R * tempK)));
  const equilibriumKeq = Number(Math.exp(keqExp).toPrecision(4));
  const pressureBoost = Math.max(0.25, Math.min(50, Number(pressureAtm) || 1));

  return {
    eaKjMol: Number(effectiveEa.toFixed(1)),
    rateConstantK,
    deltaHKjMol,
    deltaSJmolK,
    deltaGKjMol,
    equilibriumKeq,
    effectiveKeq: equilibriumKeq * pressureBoost,
    spontaneous: deltaGKjMol < 0,
  };
}

export const processReactions = (vessel, timeSpeed) => {
    let result = { 
        inputsToRemove: null, 
        outputsToAdd: null, 
        visual: null,
        heatGenerated: 0,
        kinetics: null,
    };

    const { dissolved } = calculatePrecipitates(vessel.contents, vessel.temp);
    
    // Fallback: If no solvent, reaction happens with raw materials (e.g. Iron + Sulfur powder)
    const hasSolvent = (vessel.contents['water'] || 0) > 0 || (vessel.contents['ethanol'] || 0) > 0;
    const availableIngredients = { ...(hasSolvent ? dissolved : vessel.contents) };

    // Optimization: Only check relevant reactions
    const candidates = getCandidateReactions(availableIngredients);
    const totalVolume = Object.values(vessel.contents || {}).reduce((a, b) => a + b, 0) || 1;

    const isStrictConservation = useInventory.getState?.()?.ledgerMode === 'strict';

    for (const reaction of candidates) {
        if (isStrictConservation && reaction.isElementalShortcut) continue;
        const tempOk = vessel.temp >= (reaction.conditions.tempMin || -Infinity) && 
                       vessel.temp <= (reaction.conditions.tempMax || Infinity);
        const pressureOk = vessel.pressure >= (reaction.conditions.pressureMin || -Infinity) &&
                           vessel.pressure <= (reaction.conditions.pressureMax || Infinity);

        if (!tempOk || !pressureOk) continue;

        // --- Hardware / Apparatus Feature Checks ---
        if (reaction.conditions?.requiresSpark && !vessel.features?.hasSpark && vessel.variant !== 'spark') continue;
        if (reaction.conditions?.requiresVoltage && !vessel.features?.hasVoltageControl && vessel.variant !== 'electrochemical') continue;

        const catalystPresent = Boolean(reaction.catalyst && (vessel.contents[reaction.catalyst] || 0) > 0);
        const thermo = computeReactionThermodynamics(reaction, vessel.temp, vessel.pressure, catalystPresent);
        let RATE_MULTIPLIER = thermo.rateConstantK * timeSpeed;

        // Reversible Gibbs Free-Energy Equilibrium damping (Le Chatelier + Q vs Keq)
        if (reaction.reversible) {
            const prodConc = Object.keys(reaction.outputs).reduce(
                (acc, k) => acc + Math.max(0, availableIngredients[k] || 0),
                0
            ) / totalVolume;
            const reactConc = Math.max(
                0.001,
                Object.keys(reaction.inputs).reduce(
                    (acc, k) => acc + Math.max(0, availableIngredients[k] || 0),
                    0
                ) / totalVolume
            );
            const reactionQuotientQ = prodConc / reactConc;
            const eqDrive = Math.max(0, 1 - reactionQuotientQ / Math.max(0.05, thermo.effectiveKeq));
            if (eqDrive <= 0.01) continue;
            RATE_MULTIPLIER *= eqDrive;
        }

        let limitingRatio = 1.0;
        let hasAllIngredients = true;

        for (const [chemId, amount] of Object.entries(reaction.inputs)) {
            const available = availableIngredients[chemId] || 0;
            const required = amount * RATE_MULTIPLIER;
            if (available <= 0) {
                hasAllIngredients = false;
                break;
            }
            if (available < required) {
                limitingRatio = Math.min(limitingRatio, available / required);
            }
        }

        if (hasAllIngredients) {
            const effectiveMultiplier = RATE_MULTIPLIER * limitingRatio;
            if (effectiveMultiplier <= 0) continue;

            if (!result.inputsToRemove) result.inputsToRemove = {};
            if (!result.outputsToAdd) result.outputsToAdd = {};

            let totalReactedMass = 0;
            Object.entries(reaction.inputs).forEach(([k, v]) => {
                const amount = v * effectiveMultiplier;
                result.inputsToRemove[k] = (result.inputsToRemove[k] || 0) + amount;
                availableIngredients[k] = Math.max(0, (availableIngredients[k] || 0) - amount);
                totalReactedMass += amount;
            });

            Object.entries(reaction.outputs).forEach(([k, v]) => {
                const amount = v * effectiveMultiplier;
                result.outputsToAdd[k] = (result.outputsToAdd[k] || 0) + amount;
            });

            if (!result.visual) result.visual = reaction.visual;
            result.kinetics = thermo;

            const heatVal = reaction.heat || 0;
            result.heatGenerated += (heatVal * totalReactedMass) / (totalVolume * 2.0);
        }
    }
    
    return result;
};

export const calculatePH = (contents) => computeBufferedPH(contents);

/**
 * Computes the exact stoichiometric dose of `newChemId` to match existing reactants
 * in `vesselContents` across the REACTIONS catalog, falling back to `fallbackDose`.
 */
export const resolveStoichiometricDose = (vesselContents = {}, newChemId, fallbackDose = 25) => {
    const existingKeys = Object.keys(vesselContents || {}).filter((k) => (vesselContents[k] || 0) > 0);
    if (!newChemId || existingKeys.length === 0) return fallbackDose;

    for (const rxn of REACTIONS) {
        if (!rxn.inputs || !rxn.inputs[newChemId]) continue;
        const partner = existingKeys.find((k) => k !== newChemId && rxn.inputs[k] > 0);
        if (partner) {
            const ratio = rxn.inputs[newChemId] / rxn.inputs[partner];
            const needed = Math.round((vesselContents[partner] || 0) * ratio);
            if (needed >= 1 && needed <= 250) return needed;
        }
    }
    return fallbackDose;
};

// Color Blending Utility
export const calculateMixtureColor = (contents, currentPH) => {
    let r = 0, g = 0, b = 0, totalWeight = 0;
    const entries = Object.entries(contents);
    if (entries.length === 0) return 'transparent';

    const indicatorHit = resolveIndicatorColor(contents, currentPH);
    if (indicatorHit?.color && indicatorHit.indicatorId !== 'universal-indicator') {
        return indicatorHit.color;
    }

    entries.forEach(([id, amount]) => {
        const chem = MATTER_DEFINITIONS[id];
        if (!chem) return;

        let color = chem.color;
        let weight = amount;
        
        // Handle Universal Indicator
        if (id === 'universal-indicator') {
             weight = amount * 50; // Boost visibility (simulate high extinction coefficient)
             if (currentPH < 4) color = '#ef4444'; // Red
             else if (currentPH < 6) color = '#f97316'; // Orange
             else if (currentPH < 8) color = '#22c55e'; // Green
             else if (currentPH < 10) color = '#3b82f6'; // Blue
             else color = '#a855f7'; // Purple
        }

        // Parse Hex
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(color);
        if (result) {
            r += parseInt(result[1], 16) * weight;
            g += parseInt(result[2], 16) * weight;
            b += parseInt(result[3], 16) * weight;
            totalWeight += weight;
        }
    });

    if (totalWeight === 0) return '#3b82f6';

    r = Math.round(r / totalWeight);
    g = Math.round(g / totalWeight);
    b = Math.round(b / totalWeight);

    return `rgb(${r}, ${g}, ${b})`;
};

// Hydrophobic / Non-polar substances that form an immiscible organic top layer
export const ORGANIC_PHASE_IDS = new Set([
  'lipid', 'fatty-acid', 'phospholipid', 'cholesterol', 'benzene', 'hexane', 'propane', 'butane', 'oil', 'ethyl-acetate'
]);

// Volatile gases that partition into vessel headspace
export const HEADSPACE_GAS_IDS = new Set([
  'hydrogen', 'methane', 'ammonia', 'carbon-dioxide', 'carbon-monoxide', 'hydrogen-cyanide',
  'hydrogen-sulfide', 'oxygen', 'nitrogen', 'chlorine', 'fluorine', 'acetylene', 'formaldehyde',
  'nitrous-oxide', 'sulfur-dioxide', 'nitrogen-dioxide'
]);

// Multi-Phase Fluid Physics: Stratifies contents into Organic, Aqueous, Precipitate, and Headspace
export const calculateMultiPhase = (contents = {}, temp = 20, pressure = 1) => {
  const { dissolved, precipitates } = calculatePrecipitates(contents, temp);
  
  let organicVol = 0;
  let aqueousVol = 0;
  let precipitateVol = 0;
  let headspaceVol = 0;

  const organicContents = {};
  const aqueousContents = {};
  const headspaceContents = {};

  Object.entries(contents).forEach(([id, amount]) => {
    if (amount <= 0.01) return;
    const chem = MATTER_DEFINITIONS[id];
    const isPrecipitate = (precipitates[id] || 0) > 0;
    const effBp = computeEffectiveBoilingPoint(chem, pressure, id);
    const isGas = chem?.state === 'gas' || (effBp !== undefined && temp >= effBp) || HEADSPACE_GAS_IDS.has(id);

    if (isPrecipitate) {
      precipitateVol += precipitates[id];
    }

    if (isGas) {
      headspaceVol += amount;
      headspaceContents[id] = amount;
    } else if (ORGANIC_PHASE_IDS.has(id)) {
      const dissAmt = dissolved[id] || amount;
      organicVol += dissAmt;
      organicContents[id] = dissAmt;
    } else {
      const dissAmt = dissolved[id] || amount;
      aqueousVol += dissAmt;
      aqueousContents[id] = dissAmt;
    }
  });

  const phValue = calculatePH(contents);
  const aqueousColor = calculateMixtureColor(aqueousContents, phValue);
  
  // Organic phase color: blends warm amber/golden lipid sheen
  let organicColor = '#f59e0b'; // amber lipid
  if (organicContents['benzene']) organicColor = '#94a3b8'; // clear hydrocarbon sheen
  else if (organicContents['cholesterol']) organicColor = '#fde68a';
  else if (organicContents['ethyl-acetate']) organicColor = '#38bdf8';

  // Headspace gas tint
  let headspaceColor = 'rgba(255, 255, 255, 0.08)';
  if (headspaceContents['chlorine']) headspaceColor = 'rgba(132, 204, 22, 0.28)'; // yellowish-green
  else if (headspaceContents['nitrogen-dioxide']) headspaceColor = 'rgba(180, 83, 9, 0.35)'; // reddish-brown
  else if (headspaceContents['methane'] || headspaceContents['ammonia'] || headspaceContents['hydrogen-cyanide']) {
    headspaceColor = 'rgba(56, 189, 248, 0.18)'; // primordial cyan haze
  } else if (headspaceContents['hydrogen-sulfide']) {
    headspaceColor = 'rgba(234, 179, 8, 0.22)'; // sulfur yellow haze
  }

  return {
    organicVolume: organicVol,
    aqueousVolume: aqueousVol,
    precipitateVolume: precipitateVol,
    headspaceVolume: headspaceVol,
    totalLiquidVolume: organicVol + aqueousVol,
    organicColor,
    aqueousColor,
    headspaceColor,
    hasOrganicPhase: organicVol > 0.5,
    hasAqueousPhase: aqueousVol > 0.5,
    hasPrecipitate: precipitateVol > 0.5,
    hasHeadspaceGas: headspaceVol > 0.5,
    dissolved,
    precipitates,
    phValue
  };
};