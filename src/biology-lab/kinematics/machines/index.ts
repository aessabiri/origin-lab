import type { BioMachineDefinition } from '../../../core/OriginCraftEngine';
import { ATP_SYNTHASE_MACHINE } from './atpSynthaseMachine';
import { DNA_REPLICATION_MACHINE } from './dnaReplicationMachine';
import {
  ACTIN_MYOSIN_MACHINE,
  HEMOGLOBIN_MACHINE,
  ION_CHANNEL_MACHINE,
  COLLAGEN_MACHINE,
  BILAYER_AQUAPORIN_MACHINE,
} from './macromoleculeMachines';
import { ORGANELLE_MACHINES } from './organelleMachines';
import { CELL_MACHINES } from './cellMachines';
import { TISSUE_MACHINES } from './tissueMachines';
import {
  BONUS_HERO_MACHINES,
  KINESIN_MICROTUBULE_MACHINE,
  CRISPR_CAS9_MACHINE,
} from './bonusHeroMachines';

export const ALL_BIO_MACHINES: ReadonlyArray<BioMachineDefinition> = [
  ATP_SYNTHASE_MACHINE,
  DNA_REPLICATION_MACHINE,
  ACTIN_MYOSIN_MACHINE,
  HEMOGLOBIN_MACHINE,
  ION_CHANNEL_MACHINE,
  COLLAGEN_MACHINE,
  BILAYER_AQUAPORIN_MACHINE,
];

export const ALL_ORIGIN_BIO_MACHINES: ReadonlyArray<BioMachineDefinition> = [
  ...ALL_BIO_MACHINES,
  ...ORGANELLE_MACHINES,
  ...CELL_MACHINES,
  ...TISSUE_MACHINES,
];

export const BIO_MACHINES_BY_ID: Record<string, BioMachineDefinition> = Object.fromEntries(
  [...ALL_ORIGIN_BIO_MACHINES, ...BONUS_HERO_MACHINES].map((m) => [m.id, m])
);

export function getBioMachineForMolecule(moleculeId: string): BioMachineDefinition {
  return BIO_MACHINES_BY_ID[moleculeId] || ATP_SYNTHASE_MACHINE;
}

export const getBioMachineById = getBioMachineForMolecule;

export {
  ATP_SYNTHASE_MACHINE,
  DNA_REPLICATION_MACHINE,
  ACTIN_MYOSIN_MACHINE,
  HEMOGLOBIN_MACHINE,
  ION_CHANNEL_MACHINE,
  COLLAGEN_MACHINE,
  BILAYER_AQUAPORIN_MACHINE,
  ORGANELLE_MACHINES,
  CELL_MACHINES,
  TISSUE_MACHINES,
  BONUS_HERO_MACHINES,
  KINESIN_MICROTUBULE_MACHINE,
  CRISPR_CAS9_MACHINE,
};
