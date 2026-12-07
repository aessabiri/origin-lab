import { MATTER_DEFINITIONS } from '../../constants/matterRegistry';
import { useChemistryStore } from '../store';

const NIST_DHVAP_J_MOL = {
    water: 40650,
    ethanol: 38560,
    methanol: 35210,
    ammonia: 23350,
    benzene: 30720,
    'ethyl-acetate': 31940,
};

/**
 * Clausius-Clapeyron pressure-dependent boiling point (°C).
 * Exact identity at P = 1 atm (water === 100°C), lowers boiling point under vacuum
 * (e.g., 0.2 atm -> ~60°C), and raises it in hyperbaric autoclaves (5 atm -> ~152°C).
 */
export const computeEffectiveBoilingPoint = (chem, pressureAtm = 1, chemId = '') => {
    if (!chem || chem.boilingPoint === undefined || chem.boilingPoint === null) return undefined;
    const P = Math.max(0.05, Number(pressureAtm ?? 1) || 1);
    if (Math.abs(P - 1) < 1e-4) return chem.boilingPoint;

    const tbK = chem.boilingPoint + 273.15;
    if (tbK <= 1) return chem.boilingPoint;
    const dHvap = NIST_DHVAP_J_MOL[chemId || chem.id] || 88.0 * tbK; // Trouton's rule fallback
    const invT = 1 / tbK - (8.31446 * Math.log(P)) / dHvap;
    if (invT <= 1e-6) return chem.boilingPoint + 400;
    return Number((1 / invT - 273.15).toFixed(1));
};

export const processPhaseChanges = (vessel, timeSpeed) => {
    // Return object with deltas to apply to contents
    const changes = {}; 
    const condensed = {}; // New: Liquid collected in condenser
    let visualEffect = null;

    // rate of evaporation/boiling per tick
    const BOIL_RATE = 0.5 * timeSpeed; 
    const GAS_ESCAPE_RATE = 1.0 * timeSpeed;

    const state = useChemistryStore.getState();
    const isConnectedToCondenser = state.condenser.connectedTo === vessel.id;
    const isCondenserActive = state.condenser.isActive;
    const vesselPressure = vessel.pressure ?? 1;
    
    // Effective "Venting" happens if:
    // 1. Vessel Lid is Open
    // 2. OR Vessel is connected to ACTIVE condenser (gas leaves vessel to go to condenser)
    const canGasEscape = vessel.isOpen || (isConnectedToCondenser && isCondenserActive);

    const isFractional = Boolean(vessel.features?.hasFractionalColumn || vessel.variant === 'fractional');
    let lowestVolatileBp = Infinity;
    if (isFractional && canGasEscape) {
        Object.entries(vessel.contents || {}).forEach(([cid, amt]) => {
            if (amt <= 0) return;
            const c = MATTER_DEFINITIONS[cid];
            const effBp = computeEffectiveBoilingPoint(c, vesselPressure, cid);
            if (c?.state === 'liquid' && effBp !== undefined && vessel.temp >= effBp) {
                lowestVolatileBp = Math.min(lowestVolatileBp, effBp);
            }
        });
    }

    let isAnySolidified = false;

      Object.entries(vessel.contents).forEach(([chemId, amount]) => {

        const chem = MATTER_DEFINITIONS[chemId];
        if (!chem) return;

        let amountToRemove = 0;

        // 0. Freezing/Melting Check (Visual Only for now)
        if (chem.meltingPoint !== undefined) {
            if (vessel.temp < chem.meltingPoint) {
                isAnySolidified = true;
            }
        } else if (chem.state === 'solid') {
             // If no melting point defined but state is solid, assume it's solid unless very hot
             if (vessel.temp < 1000) isAnySolidified = true;
        }

        // 1. Gas Escaping (Venting)
        if (chem.state === 'gas' && canGasEscape) {
            amountToRemove = Math.min(amount, GAS_ESCAPE_RATE);
            if (amountToRemove > 0) visualEffect = 'fume';
        }

        // 2. Boiling (Liquid -> Gas) — Clausius-Clapeyron pressure-adjusted BP + Fractional column cutoff
        const effBp = computeEffectiveBoilingPoint(chem, vesselPressure, chemId);
        if (chem.state === 'liquid' && effBp !== undefined && vessel.temp >= effBp) {
            if (canGasEscape) {
                const passesFractionGate = !isFractional || effBp <= lowestVolatileBp + 25;
                if (passesFractionGate) {
                    amountToRemove = Math.min(amount, BOIL_RATE);
                    if (amountToRemove > 0) visualEffect = 'steam';
                }
            } else {
                if (amount > 0) visualEffect = 'bubble';
            }
        }

        // Apply changes
        if (amountToRemove > 0) {
            changes[chemId] = (changes[chemId] || 0) - amountToRemove;
            
            // If escaping into condenser, collect it!
            if (isConnectedToCondenser && isCondenserActive) {
                condensed[chemId] = (condensed[chemId] || 0) + amountToRemove;
            }
        }
    });

    if (isAnySolidified && !visualEffect) {
        visualEffect = 'solidify';
    }

    return { changes, visualEffect, condensed };
};
