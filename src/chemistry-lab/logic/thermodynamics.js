import { PHYSICS_CONSTANTS } from '../data/constants';

/**
 * Pure thermal relaxation step toward a vessel's target heater temperature.
 */
export const calculateTemperature = (vessel, timeSpeed) => {
  const target = vessel.targetTemp ?? 20;
  const current = vessel.temp;

  if (Math.abs(target - current) > PHYSICS_CONSTANTS.TEMP_SNAP_THRESHOLD) {
    const speedFactor = Math.min(timeSpeed, PHYSICS_CONSTANTS.MAX_SPEED_FACTOR);
    const change = (target - current) * PHYSICS_CONSTANTS.CONDUCTIVITY_FACTOR * speedFactor;

    let newTemp = current + change;
    if (Math.abs(target - newTemp) < PHYSICS_CONSTANTS.TEMP_SNAP_THRESHOLD) newTemp = target;

    return Math.round(newTemp * 10) / 10;
  }
  return current;
};
