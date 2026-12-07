import { MATTER_DEFINITIONS } from '../../constants/matterRegistry';
import { computeEffectiveBoilingPoint } from './phaseChanges';

const GAS_CONSTANT = 0.0821; // L atm / (K mol) - Simplified for game scale

export const calculatePressure = (vessel) => {
    if (vessel.isOpen) {
        return 1; // Open air
    }

    const baseSetpoint =
      typeof vessel.manualPressureAtm === 'number'
        ? Math.max(0.1, vessel.manualPressureAtm)
        : 1;

    let gasMoles = 0;
    Object.entries(vessel.contents || {}).forEach(([chemId, amount]) => {
        const chem = MATTER_DEFINITIONS[chemId];
        if (!chem) return;

        const isGas = chem.state === 'gas';
        const effBp = computeEffectiveBoilingPoint(chem, baseSetpoint, chemId);
        const isBoiling = effBp !== undefined && vessel.temp >= effBp;

        if (isGas || isBoiling) {
            gasMoles += amount;
        }
    });

    const T = vessel.temp + 273;
    const V = (vessel.maxVol || 500) / 100;

    if (gasMoles <= 0) return Number(baseSetpoint.toFixed(2));

    const gasPressure = (gasMoles * GAS_CONSTANT * T) / V;
    if (typeof vessel.manualPressureAtm === 'number') {
        const combined = baseSetpoint < 1 ? baseSetpoint : baseSetpoint + Math.max(0, gasPressure - 1);
        return Math.max(0.1, parseFloat(combined.toFixed(2)));
    }

    return Math.max(1, parseFloat(gasPressure.toFixed(2)));
};
