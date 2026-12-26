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

export const ALL_BIO_MACHINES: ReadonlyArray<BioMachineDefinition> = [
  ATP_SYNTHASE_MACHINE,
  DNA_REPLICATION_MACHINE,
  ACTIN_MYOSIN_MACHINE,
  HEMOGLOBIN_MACHINE,
  ION_CHANNEL_MACHINE,
  COLLAGEN_MACHINE,
  BILAYER_AQUAPORIN_MACHINE,
];

export const BIO_MACHINES_BY_ID: Record<string, BioMachineDefinition> = Object.fromEntries(
  ALL_BIO_MACHINES.map((m) => [m.id, m])
);

export function getBioMachineForMolecule(moleculeId: string): BioMachineDefinition {
  return BIO_MACHINES_BY_ID[moleculeId] || ATP_SYNTHASE_MACHINE;
}

export {
  ATP_SYNTHASE_MACHINE,
  DNA_REPLICATION_MACHINE,
  ACTIN_MYOSIN_MACHINE,
  HEMOGLOBIN_MACHINE,
  ION_CHANNEL_MACHINE,
  COLLAGEN_MACHINE,
  BILAYER_AQUAPORIN_MACHINE,
};
