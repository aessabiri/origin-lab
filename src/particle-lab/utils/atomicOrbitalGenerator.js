import { ATOMIC_NUMBER_TO_TYPE } from '../../constants/periodicTableLayout.js';
import { PARTICLE_NAMES, PARTICLE_COLORS, PARTICLE_INFO } from '../../constants/particles.js';

export const ELEMENT_SYMBOLS = [
  '',
  'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne',
  'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca',
  'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn',
  'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr', 'Rb', 'Sr', 'Y', 'Zr',
  'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn',
  'Sb', 'Te', 'I', 'Xe', 'Cs', 'Ba', 'La', 'Ce', 'Pr', 'Nd',
  'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb',
  'Lu', 'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg',
  'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn', 'Fr', 'Ra', 'Ac', 'Th',
  'Pa', 'U', 'Np', 'Pu', 'Am', 'Cm', 'Bk', 'Cf', 'Es', 'Fm',
  'Md', 'No', 'Lr', 'Rf', 'Db', 'Sg', 'Bh', 'Hs', 'Mt', 'Ds',
  'Rg', 'Cn', 'Nh', 'Fl', 'Mc', 'Lv', 'Ts', 'Og',
];

export const ELEMENT_NAMES = [
  '',
  'Hydrogen', 'Helium', 'Lithium', 'Beryllium', 'Boron', 'Carbon', 'Nitrogen', 'Oxygen', 'Fluorine', 'Neon',
  'Sodium', 'Magnesium', 'Aluminium', 'Silicon', 'Phosphorus', 'Sulfur', 'Chlorine', 'Argon', 'Potassium', 'Calcium',
  'Scandium', 'Titanium', 'Vanadium', 'Chromium', 'Manganese', 'Iron', 'Cobalt', 'Nickel', 'Copper', 'Zinc',
  'Gallium', 'Germanium', 'Arsenic', 'Selenium', 'Bromine', 'Krypton', 'Rubidium', 'Strontium', 'Yttrium', 'Zirconium',
  'Niobium', 'Molybdenum', 'Technetium', 'Ruthenium', 'Rhodium', 'Palladium', 'Silver', 'Cadmium', 'Indium', 'Tin',
  'Antimony', 'Tellurium', 'Iodine', 'Xenon', 'Caesium', 'Barium', 'Lanthanum', 'Cerium', 'Praseodymium', 'Neodymium',
  'Promethium', 'Samarium', 'Europium', 'Gadolinium', 'Terbium', 'Dysprosium', 'Holmium', 'Erbium', 'Thulium', 'Ytterbium',
  'Lutetium', 'Hafnium', 'Tantalum', 'Tungsten', 'Rhenium', 'Osmium', 'Iridium', 'Platinum', 'Gold', 'Mercury',
  'Thallium', 'Lead', 'Bismuth', 'Polonium', 'Astatine', 'Radon', 'Francium', 'Radium', 'Actinium', 'Thorium',
  'Protactinium', 'Uranium', 'Neptunium', 'Plutonium', 'Americium', 'Curium', 'Berkelium', 'Californium', 'Einsteinium', 'Fermium',
  'Mendelevium', 'Nobelium', 'Lawrencium', 'Rutherfordium', 'Dubnium', 'Seaborgium', 'Bohrium', 'Hassium', 'Meitnerium', 'Darmstadtium',
  'Roentgenium', 'Copernicium', 'Nihonium', 'Flerovium', 'Moscovium', 'Livermorium', 'Tennessine', 'Oganesson',
];

const AUFBAU_SUBSHELLS = [
  { n: 1, l: 's', cap: 2 },
  { n: 2, l: 's', cap: 2 },
  { n: 2, l: 'p', cap: 6 },
  { n: 3, l: 's', cap: 2 },
  { n: 3, l: 'p', cap: 6 },
  { n: 4, l: 's', cap: 2 },
  { n: 3, l: 'd', cap: 10 },
  { n: 4, l: 'p', cap: 6 },
  { n: 5, l: 's', cap: 2 },
  { n: 4, l: 'd', cap: 10 },
  { n: 5, l: 'p', cap: 6 },
  { n: 6, l: 's', cap: 2 },
  { n: 4, l: 'f', cap: 14 },
  { n: 5, l: 'd', cap: 10 },
  { n: 6, l: 'p', cap: 6 },
  { n: 7, l: 's', cap: 2 },
  { n: 5, l: 'f', cap: 14 },
  { n: 6, l: 'd', cap: 10 },
  { n: 7, l: 'p', cap: 6 },
];

// Ground-state d-shell promotions (s -> d) & relativistic Period 7 anomalies (Th 6d², Lr 7p¹)
const AUFBAU_ANOMALIES = {
  24: { from: '4s', to: '3d', shift: 1 }, // Cr
  29: { from: '4s', to: '3d', shift: 1 }, // Cu
  41: { from: '5s', to: '4d', shift: 1 }, // Nb
  42: { from: '5s', to: '4d', shift: 1 }, // Mo
  46: { from: '5s', to: '4d', shift: 2 }, // Pd
  47: { from: '5s', to: '4d', shift: 1 }, // Ag
  78: { from: '6s', to: '5d', shift: 1 }, // Pt
  79: { from: '6s', to: '5d', shift: 1 }, // Au
  90: { from: '5f', to: '6d', shift: 2 }, // Th: [Rn] 6d² 7s²
  103: { from: '6d', to: '7p', shift: 1 }, // Lr: relativistic [Rn] 5f¹⁴ 7s² 7p¹
};

const EXACT_NEUTRONS = {
  1: 0, 2: 2, 3: 4, 4: 5, 5: 6, 6: 6, 7: 7, 8: 8, 9: 10, 10: 10,
  11: 12, 12: 12, 13: 14, 14: 14, 15: 16, 16: 16, 17: 18, 18: 22, 19: 20, 20: 20,
  24: 28, 26: 30, 28: 30, 29: 34, 30: 35, 47: 60, 60: 84, 79: 118, 82: 125, 92: 146, 94: 150, 118: 176,
};

const SUPERSCRIPTS = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const toSup = (num) => String(num).split('').map((c) => SUPERSCRIPTS[c] || c).join('');

const TYPE_TO_Z = Object.entries(ATOMIC_NUMBER_TO_TYPE).reduce((acc, [z, type]) => {
  acc[type] = Number(z);
  return acc;
}, {});

function computeSubshells(Z) {
  let rem = Z;
  const filled = [];
  for (const sub of AUFBAU_SUBSHELLS) {
    if (rem <= 0) break;
    const count = Math.min(sub.cap, rem);
    filled.push({ key: `${sub.n}${sub.l}`, n: sub.n, l: sub.l, count });
    rem -= count;
  }

  const anomaly = AUFBAU_ANOMALIES[Z];
  if (anomaly) {
    const src = filled.find((s) => s.key === anomaly.from);
    let dst = filled.find((s) => s.key === anomaly.to);
    if (!dst) {
      const def = AUFBAU_SUBSHELLS.find((s) => `${s.n}${s.l}` === anomaly.to);
      if (def) {
        dst = { key: anomaly.to, n: def.n, l: def.l, count: 0 };
        filled.push(dst);
      }
    }
    if (src && dst && src.count >= anomaly.shift) {
      src.count -= anomaly.shift;
      dst.count += anomaly.shift;
    }
  }
  return filled.filter((s) => s.count > 0);
}

function computeBetheWeizsackerMeVPerA(Z, N) {
  if (Z === 1 && N === 0) return 0.0;
  if (Z === 2 && N === 2) return 7.07;
  if (Z === 6 && N === 6) return 7.68;
  if (Z === 8 && N === 8) return 7.98;
  if (Z === 26 && N === 30) return 8.79;

  const A = Z + N;
  const av = 15.75;
  const as = 17.8;
  const ac = 0.711;
  const aa = 23.7;
  const ap = Z % 2 === 0 && N % 2 === 0 ? 11.18 : Z % 2 === 1 && N % 2 === 1 ? -11.18 : 0;

  const totalB =
    av * A -
    as * Math.pow(A, 2 / 3) -
    ac * ((Z * (Z - 1)) / Math.pow(A, 1 / 3)) -
    aa * (Math.pow(A - 2 * Z, 2) / A) +
    ap / Math.sqrt(A);

  return Number(Math.max(0, Math.min(8.8, totalB / A)).toFixed(2));
}

function getCategoryColor(Z) {
  if ([1, 6, 7, 8, 15, 16, 34].includes(Z)) return '#38bdf8';
  if ([2, 10, 18, 36, 54, 86, 118].includes(Z)) return '#a855f7';
  if ([3, 11, 19, 37, 55, 87].includes(Z)) return '#f43f5e';
  if ([4, 12, 20, 38, 56, 88].includes(Z)) return '#f59e0b';
  if ([5, 14, 32, 33, 51, 52].includes(Z)) return '#10b981';
  if (Z >= 57 && Z <= 71) return '#c084fc';
  if (Z >= 89 && Z <= 103) return '#e879f9';
  return '#60a5fa';
}

export function buildQuantumAtomDescriptor(keyOrZ) {
  let Z = 6;
  if (typeof keyOrZ === 'number' && Number.isFinite(keyOrZ)) {
    Z = Math.max(1, Math.min(118, Math.round(keyOrZ)));
  } else if (typeof keyOrZ === 'string') {
    const trimmed = keyOrZ.trim().toLowerCase();
    if (/^z_?\d+$/.test(trimmed)) {
      Z = Math.max(1, Math.min(118, Number(trimmed.replace(/\D/g, ''))));
    } else if (/^\d+$/.test(trimmed)) {
      Z = Math.max(1, Math.min(118, Number(trimmed)));
    } else if (TYPE_TO_Z[trimmed]) {
      Z = TYPE_TO_Z[trimmed];
    } else {
      const symIdx = ELEMENT_SYMBOLS.findIndex((s) => s.toLowerCase() === trimmed);
      if (symIdx > 0) {
        Z = symIdx;
      } else {
        const nameIdx = ELEMENT_NAMES.findIndex((n) => n.toLowerCase() === trimmed);
        if (nameIdx > 0) Z = nameIdx;
      }
    }
  }

  const type = ATOMIC_NUMBER_TO_TYPE[Z] || ELEMENT_NAMES[Z].toLowerCase();
  const symbol = ELEMENT_SYMBOLS[Z] || 'X';
  const baseName = PARTICLE_NAMES[type] || ELEMENT_NAMES[Z] || `Element-${Z}`;
  const N = EXACT_NEUTRONS[Z] ?? Math.round(Z + 0.0062 * Z * Z);
  const A = Z + N;
  const subshells = computeSubshells(Z);

  const shellMap = new Map();
  subshells.forEach((s) => {
    shellMap.set(s.n, (shellMap.get(s.n) || 0) + s.count);
  });
  const maxN = Math.max(1, ...Array.from(shellMap.keys()));
  const shells = [];
  for (let n = 1; n <= maxN; n++) {
    shells.push(shellMap.get(n) || 0);
  }

  const has2p = subshells.some((s) => s.l === 'p');
  const hasD = subshells.some((s) => s.l === 'd');
  const hasF = subshells.some((s) => s.l === 'f');
  const highestOrbital = hasF ? 'f' : hasD ? 'd' : has2p ? 'p' : 's';

  const config = subshells.map((s) => `${s.n}${s.l}${toSup(s.count)}`).join(' ');
  const compactConfig =
    subshells.length > 5
      ? `${subshells.slice(-4).map((s) => `${s.n}${s.l}${toSup(s.count)}`).join(' ')}`
      : config;

  const bindingMeV = computeBetheWeizsackerMeVPerA(Z, N);
  const color = PARTICLE_COLORS[type] || getCategoryColor(Z);
  const info = PARTICLE_INFO[type];

  return {
    id: type,
    symbol,
    name: `${baseName}-${A}`,
    Z,
    N,
    massU: Number((A * 1.0005).toFixed(3)),
    config: compactConfig,
    fullConfig: config,
    shells,
    subshells,
    highestOrbital,
    has2p,
    hasD,
    hasF,
    bindingMeV,
    color,
    category: info?.category || (hasF ? 'f-Block Rare Earth / Actinide' : hasD ? 'd-Block Transition Metal' : has2p ? 'p-Block Element' : 's-Block Element'),
    description:
      info?.description ||
      `${baseName} (Z=${Z}, N=${N}) — ${highestOrbital.toUpperCase()}-block quantum orbital configuration (${compactConfig}).`,
  };
}

export const ATOMIC_ORBITAL_DATA = {};
for (let z = 1; z <= 118; z++) {
  const desc = buildQuantumAtomDescriptor(z);
  ATOMIC_ORBITAL_DATA[desc.id] = desc;
}
