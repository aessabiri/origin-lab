/**
 * Compatibility re-export wrapper for OriginCraftEngine.
 * All biology kinematic machines and tests can import from either path.
 */
export {
  OriginCraftEngine,
  OriginCraftEngine as BioKinematicsEngine,
  computeFastSpatialAO,
  CRAFT_IMPOSTOR_VERTEX,
  CRAFT_IMPOSTOR_FRAGMENT,
} from '../../core/OriginCraftEngine';

export type {
  KinematicAtom,
  CameraPreset,
  BioKinematicsParams,
  BioSubunitState,
  BioMachineTelemetry,
  BioMachineInstance,
  BioMachineDefinition,
  AtomDomainHandle,
  DomainHoverInfo,
  SubstrateStreamHandle,
  CrowdedBackdropOptions,
} from '../../core/OriginCraftEngine';
