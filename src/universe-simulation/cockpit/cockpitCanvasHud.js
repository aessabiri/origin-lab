import * as THREE from "three";

export function fillRoundRect(ctx, x, y, w, h, r, fillStyle, strokeStyle = null, lineWidth = 1.5) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export function makeTextureSurface(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  if ('colorSpace' in texture && THREE.SRGBColorSpace) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
  return { canvas, ctx, texture };
}

export function createHullMicroTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    // Brushed titanium micro-grain + subtle carbon diagonal weave
    for (let y = 0; y < 256; y += 2) {
      const shade = 112 + ((y * 17) % 32);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let x = -256; x < 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 256, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  return tex;
}

export function drawVectorIcon(ctx, iconType, cx, cy, size, color, t = 0) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(1.6, size * 0.1);

  if (iconType === 'particle' || iconType === 'physics') {
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i * Math.PI) / 3 + t * 0.45);
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.48, size * 0.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else if (iconType === 'chemistry') {
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.14, cy - size * 0.44);
    ctx.lineTo(cx + size * 0.14, cy - size * 0.44);
    ctx.moveTo(cx - size * 0.1, cy - size * 0.44);
    ctx.lineTo(cx - size * 0.1, cy - size * 0.15);
    ctx.lineTo(cx - size * 0.42, cy + size * 0.38);
    ctx.lineTo(cx + size * 0.42, cy + size * 0.38);
    ctx.lineTo(cx + size * 0.1, cy - size * 0.15);
    ctx.lineTo(cx + size * 0.1, cy - size * 0.44);
    ctx.stroke();
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(cx - size * 0.08, cy + size * 0.18, size * 0.06, 0, Math.PI * 2);
    ctx.arc(cx + size * 0.1, cy + size * 0.1, size * 0.05, 0, Math.PI * 2);
    ctx.fill();
  } else if (iconType === 'biology') {
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) {
        const py = cy - size * 0.42 + (i / 10) * size * 0.84;
        const px = cx + Math.sin(i * 0.65 + t * 2.2) * size * 0.26 * s;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.lineWidth = Math.max(1.2, size * 0.07);
    for (let i = 2; i <= 8; i += 2) {
      const py = cy - size * 0.42 + (i / 10) * size * 0.84;
      const offset = Math.sin(i * 0.65 + t * 2.2) * size * 0.24;
      ctx.beginPath();
      ctx.moveTo(cx - offset, py);
      ctx.lineTo(cx + offset, py);
      ctx.stroke();
    }
  } else if (iconType === 'anatomy') {
    ctx.beginPath();
    ctx.arc(cx, cy - size * 0.3, size * 0.13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.15);
    ctx.lineTo(cx, cy + size * 0.22);
    ctx.moveTo(cx - size * 0.32, cy - size * 0.06);
    ctx.lineTo(cx + size * 0.32, cy - size * 0.06);
    ctx.moveTo(cx, cy + size * 0.22);
    ctx.lineTo(cx - size * 0.2, cy + size * 0.45);
    ctx.moveTo(cx, cy + size * 0.22);
    ctx.lineTo(cx + size * 0.2, cy + size * 0.45);
    ctx.stroke();
  } else if (iconType === 'planetary' || iconType === 'planet') {
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, size * 0.15, size * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.35);
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.52, size * 0.14, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (iconType === 'prev') {
    for (let k = -1; k <= 0; k++) {
      const ox = cx + k * size * 0.26 + size * 0.1;
      ctx.beginPath();
      ctx.moveTo(ox + size * 0.16, cy - size * 0.26);
      ctx.lineTo(ox - size * 0.12, cy);
      ctx.lineTo(ox + size * 0.16, cy + size * 0.26);
      ctx.stroke();
    }
  } else if (iconType === 'next') {
    for (let k = 0; k <= 1; k++) {
      const ox = cx + k * size * 0.26 - size * 0.14;
      ctx.beginPath();
      ctx.moveTo(ox - size * 0.14, cy - size * 0.26);
      ctx.lineTo(ox + size * 0.14, cy);
      ctx.lineTo(ox - size * 0.14, cy + size * 0.26);
      ctx.stroke();
    }
  } else if (iconType === 'warp') {
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.08, cy - size * 0.4);
    ctx.lineTo(cx - size * 0.2, cy + size * 0.02);
    ctx.lineTo(cx + size * 0.02, cy + size * 0.02);
    ctx.lineTo(cx - size * 0.1, cy + size * 0.4);
    ctx.lineTo(cx + size * 0.24, cy - size * 0.04);
    ctx.lineTo(cx + size * 0.02, cy - size * 0.04);
    ctx.closePath();
    ctx.fill();
  } else if (iconType === 'mission' || iconType === 'universe') {
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.44);
    ctx.lineTo(cx, cy + size * 0.44);
    ctx.moveTo(cx - size * 0.44, cy);
    ctx.lineTo(cx + size * 0.44, cy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else if (iconType === 'mode') {
    ctx.beginPath();
    ctx.arc(cx - size * 0.14, cy, size * 0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + size * 0.14, cy, size * 0.18, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export const EPOCH_META = [
  { id: 0, label: 'BANG', color: '#f43f5e' },
  { id: 1, label: 'PLASMA', color: '#fb923c' },
  { id: 2, label: 'STARS', color: '#38bdf8' },
  { id: 3, label: 'GALAXY', color: '#c084fc' },
  { id: 4, label: 'SOLAR', color: '#fbbf24' },
  { id: 5, label: 'EARTH', color: '#34d399' }
];

export const EPOCH_BRIDGE_LIGHTING = {
  0: { key: 0xa855f7, rim: 0x38bdf8, canopy: 0x818cf8 },
  1: { key: 0xfb923c, rim: 0x38bdf8, canopy: 0xf97316 },
  2: { key: 0x60a5fa, rim: 0xa855f7, canopy: 0x38bdf8 },
  3: { key: 0xfbbf24, rim: 0xec4899, canopy: 0xc084fc },
  4: { key: 0xfde047, rim: 0x22d3ee, canopy: 0x38bdf8 },
  5: { key: 0x34d399, rim: 0x38bdf8, canopy: 0x10b981 }
};

export const SHORT_OBJECTIVE_CUES = [
  'IGNITE STARS',
  'FORGE ATOMS',
  'MIX MONOMERS',
  'FOLD LIFE',
  'GROW CELLS',
  'SCAN & SEED',
  'OXIDIZE SEA',
  'EVOLVE MIND',
  'BUILD VESSEL',
  'AWAKEN'
];

export function drawLeftMonitorScreen(rig, s) {
    const scr = rig.screens.left;
    if (!scr || !scr.ctx) return;
    const { ctx, canvas, texture } = scr;
    const t = rig.screenAnimTime;
    const elements = s.elements || {};
    const compounds = s.compounds || {};
    const hoveredId = rig.hoveredScreenZone?.id;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    fillRoundRect(ctx, 4, 4, canvas.width - 8, canvas.height - 8, 16, 'rgba(4, 10, 22, 0.72)', '#0ea5e9', 2.5);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(256, 18);
    ctx.lineTo(256, 282);
    ctx.stroke();

    if (hoveredId === 'scr_particle' || hoveredId === 'holo_particle') {
      fillRoundRect(ctx, 12, 12, 236, 276, 12, 'rgba(56,189,248,0.12)', '#38bdf8', 2);
    } else if (hoveredId === 'scr_chemistry' || hoveredId === 'holo_chemistry') {
      fillRoundRect(ctx, 264, 12, 236, 276, 12, 'rgba(52,211,153,0.12)', '#34d399', 2);
    }

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PHYSICS', 130, 32);

    const ax = 130;
    const ay = 132;
    const pulseR = 11 + Math.sin(t * 3.5) * 2.2;
    const nucGlow = ctx.createRadialGradient(ax, ay, 2, ax, ay, 36);
    nucGlow.addColorStop(0, 'rgba(56, 189, 248, 0.95)');
    nucGlow.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = nucGlow;
    ctx.beginPath();
    ctx.arc(ax, ay, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(ax, ay, pulseR, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 3; i++) {
      const rot = (i * Math.PI) / 3 + t * 0.25;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(rot);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, 68, 25, 0, 0, Math.PI * 2);
      ctx.stroke();

      const eAngle = t * (2.0 + i * 0.65) + i * 2.1;
      const ex = Math.cos(eAngle) * 68;
      const ey = Math.sin(eAngle) * 25;
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(ex, ey, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const elList = [
      ['H', elements.hydrogen || 0, '#38bdf8'],
      ['He', elements.helium || 0, '#fbbf24'],
      ['C', elements.carbon || 0, '#34d399'],
      ['N', elements.nitrogen || 0, '#818cf8'],
      ['O', elements.oxygen || 0, '#fb7185'],
      ['Fe', elements.iron || 0, '#f97316']
    ];
    elList.forEach(([sym, count, col], idx) => {
      const ox = 36 + idx * 37;
      const oy = 250;
      const active = count > 0;
      ctx.fillStyle = active ? col : '#1e293b';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ox, oy, 13, 0, Math.PI * 2);
      ctx.fill();
      if (!active) ctx.stroke();

      ctx.fillStyle = active ? '#040a16' : '#64748b';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sym, ox, oy + 1);
    });

    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CHEMISTRY', 382, 32);

    const fx = 382;
    const fy = 136;
    const molScore = [
      compounds.water,
      compounds.glycine,
      compounds.phospholipid || compounds.lipid,
      compounds.heme,
      compounds.dna,
      compounds.glucose
    ].filter((v) => (v || 0) > 0).length;

    ctx.strokeStyle = 'rgba(52, 211, 153, 0.2)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(fx, fy, 70, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(fx, fy, 70, -Math.PI / 2, -Math.PI / 2 + Math.max(0.12, molScore / 6) * Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.fillStyle = 'rgba(16, 185, 129, 0.24)';
    ctx.beginPath();
    ctx.moveTo(fx - 26, fy + 10);
    ctx.lineTo(fx - 42, fy + 44);
    ctx.lineTo(fx + 42, fy + 44);
    ctx.lineTo(fx + 26, fy + 10);
    ctx.closePath();
    ctx.fill();

    for (let b = 0; b < 5; b++) {
      const prog = (t * 0.75 + b * 0.2) % 1.0;
      const bx = fx + Math.sin(b * 2.4 + t * 2) * 14 * (1 - prog);
      const by = fy + 40 - prog * 68;
      ctx.fillStyle = b % 2 === 0 ? '#6ee7b7' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(bx, by, 2.5 + (1 - prog) * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(fx - 14, fy - 42);
    ctx.lineTo(fx + 14, fy - 42);
    ctx.moveTo(fx - 10, fy - 42);
    ctx.lineTo(fx - 10, fy - 14);
    ctx.lineTo(fx - 44, fy + 45);
    ctx.lineTo(fx + 44, fy + 45);
    ctx.lineTo(fx + 10, fy - 14);
    ctx.lineTo(fx + 10, fy - 42);
    ctx.stroke();
    ctx.restore();

    for (let m = 0; m < 6; m++) {
      const active = m < molScore;
      ctx.fillStyle = active ? '#34d399' : '#1e293b';
      ctx.beginPath();
      ctx.arc(312 + m * 28, 250, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = 'left';
    texture.needsUpdate = true;
  }

export function drawCenterMonitorScreen(rig, s) {
    const scr = rig.screens.center;
    if (!scr || !scr.ctx) return;
    const { ctx, canvas, texture } = scr;
    const t = rig.screenAnimTime;
    const currentEpoch = s.currentEpoch ?? 1;
    const hoveredId = rig.hoveredScreenZone?.id;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    fillRoundRect(ctx, 4, 4, canvas.width - 8, canvas.height - 8, 16, 'rgba(4, 8, 20, 0.72)', '#a855f7', 2.5);

    const nodes = EPOCH_META.map((ep, idx) => {
      const nx = 68 + idx * 100;
      const ny = 68 - Math.sin((idx / 5) * Math.PI) * 22;
      return { ...ep, x: nx, y: ny };
    });

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    nodes.forEach((n, idx) => {
      if (idx === 0) ctx.moveTo(n.x, n.y);
      else ctx.lineTo(n.x, n.y);
    });
    ctx.stroke();

    if (currentEpoch > 0) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      nodes.slice(0, currentEpoch + 1).forEach((n, idx) => {
        if (idx === 0) ctx.moveTo(n.x, n.y);
        else ctx.lineTo(n.x, n.y);
      });
      ctx.stroke();
    }

    nodes.forEach((n, idx) => {
      const isActive = idx === currentEpoch;
      const isHovered = hoveredId === `scr_epoch_${idx}`;
      const r = isActive ? 20 : isHovered ? 18 : 14;

      if (isActive) {
        const pulse = 22 + Math.sin(t * 4) * 5;
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(n.x, n.y, pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = isActive || isHovered ? '#0f2744' : '#091224';
      ctx.strokeStyle = isActive ? '#ffffff' : isHovered ? '#22d3ee' : n.color;
      ctx.lineWidth = isActive ? 3 : 2;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const iconKind =
        idx === 0 ? 'mission' : idx === 1 ? 'warp' : idx === 2 ? 'physics' : idx === 3 ? 'universe' : idx === 4 ? 'mode' : 'planet';
      drawVectorIcon(ctx, iconKind, n.x, n.y, r * 1.15, isActive ? '#ffffff' : n.color, t);

      ctx.fillStyle = isActive ? '#ffffff' : '#94a3b8';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x, n.y + 34);
    });

    ctx.strokeStyle = 'rgba(168, 85, 247, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(20, 122);
    ctx.lineTo(620, 122);
    ctx.stroke();

    if (hoveredId === 'scr_planet_cycle' || hoveredId === 'holo_planet_orrery') {
      fillRoundRect(ctx, 18, 130, 290, 114, 12, 'rgba(52,211,153,0.12)', '#34d399', 2);
    }

    const planet = s.targetPlanet || { name: 'Earth', habitabilityScore: 88 };
    const habit = Math.max(0, Math.min(100, planet.habitabilityScore ?? 0));
    const gx = 92;
    const gy = 188;
    const gr = 38;
    const pColor = habit > 50 ? '#34d399' : '#fb923c';

    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(gx, gy, gr + 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = pColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(gx, gy, gr + 9, -Math.PI / 2, -Math.PI / 2 + (habit / 100) * Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = pColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.stroke();

    for (let l = -1; l <= 1; l++) {
      ctx.beginPath();
      const tilt = Math.abs(Math.sin(t * 0.7 + l * 0.8)) * gr;
      ctx.ellipse(gx, gy, Math.max(4, tilt), gr, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(gx, gy, gr, gr * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();

    const px = gx + Math.cos(t * 1.9) * (gr + 15);
    const py = gy + Math.sin(t * 1.9) * 14;
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText((planet.name || 'Earth').split(' ')[0].toUpperCase(), 156, 174);
    ctx.fillStyle = pColor;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(currentEpoch === 5 ? s.era || 'EARTH' : 'TAP TO SCAN', 156, 196);
    const astro = s.astrogation;
    const astroLine = astro
      ? `${astro.currentSectorCode || 'SEC-01'} • ${(astro.distanceKly ?? 48).toFixed(1)} KLY${
          astro.flightEnabled ? ` • ${(astro.flightSpeedC ?? 0).toFixed(1)}c` : ''
        }`
      : 'SEC-01 • 48.0 KLY';
    ctx.fillStyle = '#22d3ee';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(astroLine, 156, 220);

    if (hoveredId === 'scr_primary_mission') {
      fillRoundRect(ctx, 326, 130, 296, 114, 12, 'rgba(245,158,11,0.14)', '#f59e0b', 2);
    }

    const obj = s.nextObjective || { stepIndex: 1, totalSteps: 10, deckId: 'universe' };
    const stepIdx = Math.max(1, Math.min(10, obj.stepIndex || 1));
    const mx = 388;
    const my = 188;

    for (let seg = 0; seg < 10; seg++) {
      const a0 = -Math.PI / 2 + (seg / 10) * Math.PI * 2 + 0.05;
      const a1 = -Math.PI / 2 + ((seg + 1) / 10) * Math.PI * 2 - 0.05;
      ctx.strokeStyle = seg < stepIdx ? '#fbbf24' : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(mx, my, 42, a0, a1);
      ctx.stroke();
    }

    drawVectorIcon(ctx, obj.deckId || 'mission', mx, my, 42, '#fde68a', t);

    const cue = obj.isCampaignComplete
      ? 'SANDBOX'
      : obj.isReadyForBirth
      ? 'AWAKEN'
      : SHORT_OBJECTIVE_CUES[stepIdx - 1] || 'NEXT GOAL';

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('OBJECTIVE', 448, 172);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(cue, 448, 200);

    texture.needsUpdate = true;
  }

export function drawRightMonitorScreen(rig, s) {
    const scr = rig.screens.right;
    if (!scr || !scr.ctx) return;
    const { ctx, canvas, texture } = scr;
    const t = rig.screenAnimTime;
    const hoveredId = rig.hoveredScreenZone?.id;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    fillRoundRect(ctx, 4, 4, canvas.width - 8, canvas.height - 8, 16, 'rgba(4, 10, 22, 0.72)', '#2dd4bf', 2.5);

    ctx.strokeStyle = 'rgba(45, 212, 191, 0.2)';
    ctx.lineWidth = 1.5;
    [172, 340].forEach((vx) => {
      ctx.beginPath();
      ctx.moveTo(vx, 18);
      ctx.lineTo(vx, 282);
      ctx.stroke();
    });

    if (hoveredId === 'scr_biology' || hoveredId === 'holo_biology') {
      fillRoundRect(ctx, 10, 12, 156, 276, 12, 'rgba(45,212,191,0.12)', '#2dd4bf', 2);
    } else if (hoveredId === 'scr_anatomy' || hoveredId === 'holo_anatomy') {
      fillRoundRect(ctx, 178, 12, 156, 276, 12, 'rgba(244,63,94,0.12)', '#f43f5e', 2);
    } else if (hoveredId === 'scr_planetary' || hoveredId === 'holo_planetary') {
      fillRoundRect(ctx, 346, 12, 156, 276, 12, 'rgba(96,165,250,0.12)', '#60a5fa', 2);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#2dd4bf';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('BIOLOGY', 88, 32);

    const dx = 88;
    const dyTop = 58;
    const dyH = 128;
    for (let i = 0; i <= 12; i++) {
      const py = dyTop + (i / 12) * dyH;
      const phase = i * 0.55 + t * 2.6;
      const x1 = dx + Math.sin(phase) * 26;
      const x2 = dx - Math.sin(phase) * 26;

      ctx.strokeStyle = i % 2 === 0 ? '#5eead4' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, py);
      ctx.lineTo(x2, py);
      ctx.stroke();

      ctx.fillStyle = '#2dd4bf';
      ctx.beginPath();
      ctx.arc(x1, py, 3.5, 0, Math.PI * 2);
      ctx.arc(x2, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const bioProgress =
      (s.foldedProteins?.length > 0 ? 1 : 0) +
      (s.assembledOrganelles?.length > 0 ? 1 : 0) +
      (s.differentiatedCells?.length > 0 ? 1 : 0) +
      (s.engineeredTissues?.length > 0 ? 1 : 0);

    const cxCell = 88;
    const cyCell = 238;
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.25)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cxCell, cyCell, 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.arc(cxCell, cyCell, 26, -Math.PI / 2, -Math.PI / 2 + (bioProgress / 4) * Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = s.seededOrganism ? '#34d399' : '#0f272a';
    ctx.beginPath();
    ctx.arc(cxCell, cyCell, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fda4af';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('ANATOMY', 256, 32);

    const hx = 256;
    const hy = 112;
    const bones = s.assembledBonesCount || 0;
    const boneFrac = Math.min(1, bones / 206);

    ctx.strokeStyle = 'rgba(244, 63, 94, 0.22)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(hx, hy, 54, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(hx, hy, 54, -Math.PI / 2, -Math.PI / 2 + boneFrac * Math.PI * 2);
    ctx.stroke();

    drawVectorIcon(ctx, 'anatomy', hx, hy, 64, '#fda4af', t);

    const beatScale = 4.5 + Math.pow(Math.max(0, Math.sin(t * 4.5)), 8) * 4.5;
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(hx - 4, hy - 2, beatScale, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x <= 130; x += 2) {
      const px = 191 + x;
      const cycle = ((x * 0.045 - t * 2.8) % 1 + 1) % 1;
      let spike = 0;
      if (cycle > 0.35 && cycle < 0.42) spike = -14;
      else if (cycle >= 0.42 && cycle < 0.48) spike = 24;
      else if (cycle >= 0.48 && cycle < 0.54) spike = -8;
      const py = 236 - spike;
      if (x === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('BIOSPHERE', 424, 32);

    const bx = 424;
    const by = 138;
    const o2 = Math.min(30, s.atmosphere?.oxygen ?? 0);

    for (let w = 0; w < 2; w++) {
      const wp = (t * 0.45 + w * 0.5) % 1.0;
      ctx.strokeStyle = `rgba(96, 165, 250, ${(1 - wp) * 0.45})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, 44 + wp * 22, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(59, 130, 246, 0.14)';
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(bx, by, 44, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx, by - 26);
    ctx.moveTo(bx, by - 14);
    ctx.lineTo(bx - 16, by - 28);
    ctx.moveTo(bx, by - 18);
    ctx.lineTo(bx + 16, by - 30);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(96, 165, 250, 0.2)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(bx, 236, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(bx, 236, 26, -Math.PI / 2, -Math.PI / 2 + Math.max(0.08, o2 / 25) * Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 12px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('O₂', bx, 237);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    texture.needsUpdate = true;
  }

export function resolveCockpitScreenTouchZone(screenKey, uv) {
    if (!uv) return null;
    if (screenKey === 'left') {
      if (uv.x < 0.5) {
        return {
          id: 'scr_particle',
          action: 'launch_lab',
          targetView: 'particle',
          consoleSide: 'left',
          icon: '⚛️',
          shortTitle: 'PHYSICS',
          label: 'Physics Lab'
        };
      }
      return {
        id: 'scr_chemistry',
        action: 'launch_lab',
        targetView: 'chemistry',
        consoleSide: 'left',
        icon: '⚗️',
        shortTitle: 'CHEMISTRY',
        label: 'Chemistry Lab'
      };
    }

    if (screenKey === 'right') {
      if (uv.x < 0.34) {
        return {
          id: 'scr_biology',
          action: 'launch_lab',
          targetView: 'biology',
          consoleSide: 'right',
          icon: '🧬',
          shortTitle: 'BIOLOGY',
          label: 'Biology Lab'
        };
      }
      if (uv.x < 0.67) {
        return {
          id: 'scr_anatomy',
          action: 'launch_lab',
          targetView: 'anatomy',
          consoleSide: 'right',
          icon: '🫀',
          shortTitle: 'ANATOMY',
          label: 'Anatomy Lab'
        };
      }
      return {
        id: 'scr_planetary',
        action: 'launch_lab',
        targetView: 'planetary',
        consoleSide: 'right',
        icon: '🌍',
        shortTitle: 'PLANET',
        label: 'Planetary Biosphere'
      };
    }

    if (screenKey === 'center') {
      if (uv.y > 0.52) {
        const idx = Math.max(0, Math.min(5, Math.floor(uv.x * 6)));
        return {
          id: `scr_epoch_${idx}`,
          action: 'select_epoch',
          epochIndex: idx,
          consoleSide: 'center',
          icon: '🌌',
          shortTitle: EPOCH_META[idx].label,
          label: EPOCH_META[idx].label
        };
      }
      if (uv.x < 0.5) {
        return {
          id: 'scr_planet_cycle',
          action: 'cycle_planet_or_era',
          consoleSide: 'center',
          icon: '🪐',
          shortTitle: 'SCAN WORLD',
          label: 'Cycle World / Era'
        };
      }
      return {
        id: 'scr_primary_mission',
        action: 'primary_mission',
        consoleSide: 'center',
        icon: '🎯',
        shortTitle: 'GOAL',
        label: 'Launch Next Goal'
      };
    }

    return null;
  }
