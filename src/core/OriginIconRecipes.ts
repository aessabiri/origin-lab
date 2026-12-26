import type { KinematicAtom } from './OriginCraftEngine';

/**
 * OriginIconRecipes — Compact ClockworkBio 3D Icon Atom Generators
 * Covers Chemistry compounds, Particle Lab subatomic/nucleon species,
 * and all 11 Planetary Biosphere cladogram milestones without importing
 * any large conformer JSON or machine files.
 */

const TWO_PI = Math.PI * 2;

function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

const CHEM_TEMPLATES: Record<string, Array<[number, number, number, number, string, number?]>> = {
  water: [[0, 0.25, 0, 0.56, '#f43f5e', 0.12], [-0.62, -0.35, 0, 0.34, '#f1f5f9'], [0.62, -0.35, 0, 0.34, '#f1f5f9']],
  co2: [[0, 0, 0, 0.46, '#475569'], [-0.88, 0, 0, 0.48, '#f43f5e', 0.1], [0.88, 0, 0, 0.48, '#f43f5e', 0.1]],
  oxygen: [[-0.45, 0, 0, 0.5, '#f43f5e', 0.15], [0.45, 0, 0, 0.5, '#fb7185', 0.15]],
  hydrogen: [[-0.36, 0, 0, 0.38, '#e2e8f0', 0.12], [0.36, 0, 0, 0.38, '#f8fafc', 0.12]],
  nitrogen: [[-0.42, 0, 0, 0.48, '#3b82f6', 0.14], [0.42, 0, 0, 0.48, '#60a5fa', 0.14]],
  ammonia: [[0, 0.25, 0, 0.52, '#3b82f6', 0.12], [-0.65, -0.32, 0.25, 0.32, '#f1f5f9'], [0.65, -0.32, 0.25, 0.32, '#f1f5f9'], [0, -0.35, -0.62, 0.32, '#f1f5f9']],
  methane: [[0, 0, 0, 0.5, '#475569'], [0.65, 0.6, 0.4, 0.32, '#f1f5f9'], [-0.65, 0.6, -0.4, 0.32, '#f1f5f9'], [0.65, -0.6, -0.4, 0.32, '#f1f5f9'], [-0.65, -0.6, 0.4, 0.32, '#f1f5f9']],
  ethanol: [[-0.7, 0.1, 0, 0.42, '#475569'], [0.05, -0.1, 0, 0.42, '#475569'], [0.75, 0.3, 0, 0.44, '#f43f5e', 0.12], [1.18, -0.15, 0, 0.28, '#f1f5f9']],
  glucose: [[0.85, 0, 0, 0.38, '#f43f5e'], [0.42, 0.74, 0, 0.38, '#475569'], [-0.42, 0.74, 0, 0.38, '#475569'], [-0.85, 0, 0, 0.38, '#475569'], [-0.42, -0.74, 0, 0.38, '#475569'], [0.42, -0.74, 0, 0.38, '#475569']],
  glycine: [[-0.78, 0, 0, 0.4, '#3b82f6'], [-0.1, -0.15, 0, 0.4, '#475569'], [0.62, 0.15, 0, 0.4, '#475569'], [0.95, 0.75, 0, 0.34, '#f43f5e'], [1.05, -0.42, 0, 0.34, '#fb7185']],
  benzene: [[0.8, 0, 0, 0.38, '#475569'], [0.4, 0.7, 0, 0.38, '#475569'], [-0.4, 0.7, 0, 0.38, '#475569'], [-0.8, 0, 0, 0.38, '#475569'], [-0.4, -0.7, 0, 0.38, '#475569'], [0.4, -0.7, 0, 0.38, '#475569']],
  atp: [[-0.9, 0.2, 0, 0.36, '#3b82f6'], [-0.3, -0.2, 0, 0.36, '#f43f5e'], [0.35, 0.15, 0, 0.38, '#f97316', 0.35], [0.82, -0.15, 0, 0.38, '#fbbf24', 0.4], [1.2, 0.25, 0, 0.36, '#fde047', 0.5]],
  'nucleotide-a': [[-0.7, 0.3, 0, 0.38, '#3b82f6'], [0, -0.1, 0, 0.38, '#475569'], [0.7, 0.25, 0, 0.4, '#f97316', 0.28], [1.05, -0.35, 0, 0.32, '#f43f5e']],
  heme: [[0, 0, 0, 0.46, '#ef4444', 0.45], [0.72, 0, 0, 0.34, '#3b82f6'], [-0.72, 0, 0, 0.34, '#3b82f6'], [0, 0.72, 0, 0.34, '#3b82f6'], [0, -0.72, 0, 0.34, '#3b82f6']],
  phospholipid: [[0, 0.75, 0, 0.44, '#f97316', 0.25], [-0.42, 0.05, 0, 0.32, '#10b981'], [0.42, 0.05, 0, 0.32, '#10b981'], [-0.48, -0.58, 0, 0.3, '#d97706'], [0.48, -0.58, 0, 0.3, '#d97706']],
  salt: [[-0.45, 0, 0, 0.48, '#a855f7', 0.12], [0.45, 0, 0, 0.5, '#22c55e', 0.12]],
  'sulfuric-acid': [[0, 0, 0, 0.48, '#eab308', 0.2], [0.72, 0.5, 0, 0.36, '#f43f5e'], [-0.72, 0.5, 0, 0.36, '#f43f5e'], [0.72, -0.5, 0, 0.36, '#f43f5e'], [-0.72, -0.5, 0, 0.36, '#f43f5e']],
  'hydrochloric-acid': [[-0.38, 0, 0, 0.52, '#22c55e', 0.14], [0.58, 0, 0, 0.34, '#f1f5f9']],
  'sodium-hydroxide': [[-0.65, 0, 0, 0.5, '#a855f7', 0.12], [0.22, 0, 0, 0.42, '#f43f5e'], [0.85, 0, 0, 0.28, '#f1f5f9']],
  'phosphoric-acid': [[0, 0, 0, 0.48, '#f97316', 0.24], [0.7, 0.5, 0, 0.34, '#f43f5e'], [-0.7, 0.5, 0, 0.34, '#f43f5e'], [0, -0.78, 0, 0.34, '#fb7185']],
  'citric-acid': [[-0.7, 0, 0, 0.38, '#475569'], [0, 0.2, 0, 0.4, '#475569'], [0.7, 0, 0, 0.38, '#475569'], [0, 0.85, 0, 0.34, '#f43f5e'], [-0.95, -0.55, 0, 0.34, '#f43f5e'], [0.95, -0.55, 0, 0.34, '#f43f5e']],
  urea: [[0, 0.05, 0, 0.42, '#475569'], [0, 0.8, 0, 0.4, '#f43f5e'], [-0.72, -0.35, 0, 0.4, '#3b82f6'], [0.72, -0.35, 0, 0.4, '#3b82f6']],
  adenine: [[-0.45, 0.45, 0, 0.34, '#3b82f6'], [0.35, 0.55, 0, 0.34, '#475569'], [0.78, -0.1, 0, 0.34, '#3b82f6'], [0.15, -0.65, 0, 0.34, '#475569'], [-0.62, -0.35, 0, 0.34, '#3b82f6']],
  ribose: [[0, 0.65, 0, 0.38, '#f43f5e'], [0.68, 0.15, 0, 0.36, '#475569'], [0.42, -0.62, 0, 0.36, '#475569'], [-0.42, -0.62, 0, 0.36, '#475569'], [-0.68, 0.15, 0, 0.36, '#475569']],
  glycerol: [[-0.75, -0.15, 0, 0.38, '#475569'], [0, 0.2, 0, 0.38, '#475569'], [0.75, -0.15, 0, 0.38, '#475569'], [-0.95, 0.52, 0, 0.34, '#f43f5e'], [0, -0.52, 0, 0.34, '#f43f5e'], [0.95, 0.52, 0, 0.34, '#f43f5e']],
  'fatty-acid': [[-1.1, 0.2, 0, 0.34, '#f43f5e'], [-0.55, -0.1, 0, 0.34, '#d97706'], [0, 0.2, 0, 0.34, '#475569'], [0.55, -0.1, 0, 0.34, '#475569'], [1.1, 0.2, 0, 0.34, '#475569']],
  'glutamic-acid': [[-0.85, 0.1, 0, 0.36, '#3b82f6'], [-0.28, -0.25, 0, 0.36, '#475569'], [0.32, 0.15, 0, 0.36, '#475569'], [0.92, -0.2, 0, 0.36, '#f43f5e'], [0.92, 0.52, 0, 0.32, '#fb7185']],
  arginine: [[-0.95, 0, 0, 0.34, '#3b82f6'], [-0.42, 0.25, 0, 0.34, '#475569'], [0.15, -0.1, 0, 0.34, '#475569'], [0.72, 0.25, 0, 0.34, '#3b82f6'], [1.05, -0.32, 0, 0.34, '#60a5fa']],
  nadh: [[-0.8, 0.2, 0, 0.36, '#a855f7', 0.25], [-0.15, -0.2, 0, 0.36, '#3b82f6'], [0.45, 0.15, 0, 0.36, '#f97316', 0.25], [0.98, -0.15, 0, 0.38, '#fde047', 0.38]],
  dna: [[-0.6, 0.65, 0, 0.3, '#38bdf8'], [0.6, 0.65, 0, 0.3, '#f43f5e'], [-0.55, 0, 0, 0.28, '#10b981'], [0.55, 0, 0, 0.28, '#fbbf24'], [-0.6, -0.65, 0, 0.3, '#f43f5e'], [0.6, -0.65, 0, 0.3, '#38bdf8']],
};

const SUBATOMIC_IDS = new Set([
  'proton', 'neutron', 'electron', 'positron', 'photon', 'gluon',
  'neutrino', 'up_quark', 'down_quark', 'alpha', 'higgs', 'w_boson', 'z_boson',
]);

const CLADOGRAM_IDS = new Set([
  'luca', 'cyanobacteria', 'archaea', 'eukaryota', 'ediacaran',
  'cambrian', 'chordata', 'tetrapoda', 'mammalia', 'primates', 'hominini',
]);

export function hasExtendedOriginCraftIcon(id: string): boolean {
  return Boolean(CHEM_TEMPLATES[id] || SUBATOMIC_IDS.has(id) || CLADOGRAM_IDS.has(id));
}

export function buildExtendedOriginCraftIconAtoms(id: string, accentColor = '#38bdf8'): KinematicAtom[] | null {
  // 1. Chemistry & Codex CPK compound templates
  const tmpl = CHEM_TEMPLATES[id];
  if (tmpl) {
    return tmpl.map(([x, y, z, r, color, emissive]) => ({
      x,
      y,
      z,
      r,
      color,
      emissive: emissive ?? 0.08,
    }));
  }

  // 2. Particle Lab Subatomic / Nucleon / Boson icons
  if (SUBATOMIC_IDS.has(id)) {
    const atoms: KinematicAtom[] = [];
    if (id === 'proton' || id === 'neutron') {
      const cols = id === 'proton' ? ['#f43f5e', '#f43f5e', '#38bdf8'] : ['#38bdf8', '#38bdf8', '#f43f5e'];
      const pts: Array<[number, number]> = [[0, 0.62], [-0.56, -0.38], [0.56, -0.38]];
      pts.forEach(([x, y], i) => atoms.push({ x, y, z: 0, r: 0.48, color: cols[i], emissive: 0.25 }));
      atoms.push({ x: 0, y: 0.12, z: 0.18, r: 0.22, color: '#fde047', emissive: 0.65 });
      return atoms;
    }
    if (id === 'alpha') {
      const pts: Array<[number, number, number, string]> = [
        [-0.4, 0.35, 0.2, '#f43f5e'], [0.4, -0.35, 0.2, '#f43f5e'],
        [0.4, 0.35, -0.2, '#38bdf8'], [-0.4, -0.35, -0.2, '#38bdf8'],
      ];
      pts.forEach(([x, y, z, col]) => atoms.push({ x, y, z, r: 0.48, color: col, emissive: 0.22 }));
      return atoms;
    }
    // Single fundamental field orb + golden orbital ring
    atoms.push({ x: 0, y: 0, z: 0, r: 0.56, color: accentColor, emissive: 0.42 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TWO_PI;
      atoms.push({ x: Math.cos(a) * 0.92, y: Math.sin(a) * 0.55, z: Math.sin(a) * 0.45, r: 0.16, color: '#fde047', emissive: 0.55 });
    }
    return atoms;
  }

  // 3. Planetary Biosphere Cladogram icons (11 exact INITIAL_CLADOGRAM IDs)
  if (CLADOGRAM_IDS.has(id)) {
    const paletteMap: Record<string, [string, string, string]> = {
      luca: ['#14b8a6', '#38bdf8', '#fde047'],
      cyanobacteria: ['#10b981', '#34d399', '#22d3ee'],
      archaea: ['#f59e0b', '#fb923c', '#fde047'],
      eukaryota: ['#6366f1', '#a855f7', '#38bdf8'],
      ediacaran: ['#06b6d4', '#22d3ee', '#e879f9'],
      cambrian: ['#f43f5e', '#fbbf24', '#10b981'],
      chordata: ['#38bdf8', '#0284c7', '#fbbf24'],
      tetrapoda: ['#22c55e', '#10b981', '#fb923c'],
      mammalia: ['#fb7185', '#f59e0b', '#e2e8f0'],
      primates: ['#a855f7', '#38bdf8', '#fbbf24'],
      hominini: ['#fde047', '#38bdf8', '#f43f5e'],
    };
    const [c0, c1, c2] = paletteMap[id];
    const atoms: KinematicAtom[] = [];
    const seed = id.length * 37;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TWO_PI;
      const r = id === 'luca' || id === 'eukaryota' ? 0.85 : 0.68 + 0.25 * Math.sin(a * 3);
      atoms.push({
        x: Math.cos(a) * r,
        y: Math.sin(a) * r * (id === 'chordata' ? 0.55 : 0.9),
        z: Math.sin(a * 2 + seed) * 0.22,
        r: 0.26,
        color: i % 3 === 0 ? c0 : c1,
        emissive: i % 6 === 0 ? 0.25 : 0,
      });
    }
    for (let k = 0; k < 6; k++) {
      atoms.push({
        x: (pseudoRand(seed + k * 7) - 0.5) * 0.5,
        y: (pseudoRand(seed + k * 11) - 0.5) * 0.5,
        z: 0.16,
        r: 0.24,
        color: c2,
        emissive: 0.4,
      });
    }
    return atoms;
  }

  return null;
}
